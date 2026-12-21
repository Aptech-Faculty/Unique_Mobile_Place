import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Coupon from '../models/Coupon.js';
import Cart from '../models/Cart.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { generateOrderNumber, paginationMeta, roundMoney } from '../utils/helpers.js';
import { getStoreSettings } from '../services/settingsService.js';
import { resolveCoupon, computeTotals } from '../services/orderPricing.js';

const ALLOWED_TRANSITIONS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

function snapshotItem(product, quantity) {
  return {
    product: product._id,
    name: product.name,
    image: product.images?.[0] || '',
    sku: product.sku,
    price: product.finalPrice ?? product.discountPrice ?? product.price,
    quantity,
  };
}

export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod = 'cod', couponCode = '' } = req.body;
  if (!Array.isArray(items) || items.length === 0) throw new ApiError(422, 'Your cart is empty');
  if (items.length > 50) throw new ApiError(422, 'Too many items in one order');
  if (!['cod', 'jazzcash', 'easypaisa', 'bank', 'card'].includes(paymentMethod))
    throw new ApiError(422, 'Unsupported payment method');

  const required = ['fullName', 'phone', 'email', 'address', 'city'];
  for (const field of required) {
    if (!shippingAddress?.[field] || !String(shippingAddress[field]).trim())
      throw new ApiError(422, `Shipping ${field} is required`);
  }

  const settings = await getStoreSettings();
  if (paymentMethod !== 'cod' && !settings.onlinePaymentEnabled) {
    throw new ApiError(400, 'Online payment is not available yet. Please choose Cash on Delivery.');
  }

  // Load fresh product data - never trust prices sent by the client
  const ids = [...new Set(items.map((i) => String(i.product)))];
  const products = await Product.find({ _id: { $in: ids }, isActive: true });
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  let subtotal = 0;
  const orderItems = [];
  for (const raw of items) {
    const product = productMap.get(String(raw.product));
    const qty = Math.max(1, parseInt(raw.quantity, 10) || 1);
    if (!product) throw new ApiError(409, 'One of the products in your cart is no longer available');
    if (product.stock < qty) throw new ApiError(409, `${product.name}: only ${product.stock} unit(s) left in stock`);
    subtotal += (product.finalPrice ?? product.price) * qty;
    orderItems.push(snapshotItem(product, qty));
  }
  subtotal = roundMoney(subtotal);

  const { coupon, discount } = await resolveCoupon(couponCode, subtotal);
  const totals = computeTotals({ subtotal, discount, settings });

  // Atomically decrement stock; roll back if any item fails
  const applied = [];
  try {
    for (const item of orderItems) {
      const result = await Product.updateOne(
        { _id: item.product, isActive: true, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity, soldCount: item.quantity } }
      );
      if (result.modifiedCount !== 1) {
        throw new ApiError(409, `${item.name} no longer has enough stock`);
      }
      applied.push(item);
    }

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user._id,
      items: orderItems,
      shippingAddress: {
        fullName: shippingAddress.fullName,
        phone: shippingAddress.phone,
        email: shippingAddress.email,
        address: shippingAddress.address,
        city: shippingAddress.city,
        postalCode: shippingAddress.postalCode || '',
        instructions: shippingAddress.instructions || '',
      },
      subtotal: totals.subtotal,
      discount: totals.discount,
      shippingCost: totals.shippingCost,
      tax: totals.tax,
      totalAmount: totals.totalAmount,
      couponCode: coupon ? coupon.code : '',
      paymentMethod,
      orderStatus: 'pending',
      statusHistory: [{ status: 'pending', note: 'Order placed', changedBy: req.user._id }],
    });

    if (coupon) await Coupon.updateOne({ _id: coupon._id }, { $inc: { usedCount: 1 } });
    await Cart.updateOne({ user: req.user._id }, { $set: { items: [] } });

    res.status(201).json({ success: true, message: 'Order placed successfully', data: { order } });
  } catch (err) {
    // Roll back inventory for items already decremented
    for (const item of applied) {
      await Product.updateOne(
        { _id: item.product },
        { $inc: { stock: item.quantity, soldCount: -item.quantity } }
      );
    }
    throw err;
  }
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(30, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const filter = { user: req.user._id };
  if (req.query.status) filter.orderStatus = req.query.status;

  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Order.countDocuments(filter),
  ]);
  res.json({ success: true, data: { orders, pagination: paginationMeta(total, page, limit) } });
});

export const getMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) throw new ApiError(404, 'Order not found');
  res.json({ success: true, data: { order } });
});

export const cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) throw new ApiError(404, 'Order not found');
  if (!['pending', 'confirmed'].includes(order.orderStatus))
    throw new ApiError(400, 'This order can no longer be cancelled. Please contact support.');

  await restoreStock(order);
  order.orderStatus = 'cancelled';
  order.cancelReason = req.body.reason || 'Cancelled by customer';
  order.statusHistory.push({ status: 'cancelled', note: order.cancelReason, changedBy: req.user._id });
  await order.save();
  res.json({ success: true, message: 'Order cancelled', data: { order } });
});

async function restoreStock(order) {
  for (const item of order.items) {
    await Product.updateOne(
      { _id: item.product },
      { $inc: { stock: item.quantity, soldCount: -item.quantity } }
    );
  }
  if (order.couponCode) await Coupon.updateOne({ code: order.couponCode }, { $inc: { usedCount: -1 } });
}

export const getAdminOrders = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const filter = {};
  if (req.query.status) filter.orderStatus = req.query.status;
  if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;
  if (req.query.search) {
    const term = new RegExp(String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { orderNumber: term },
      { 'shippingAddress.fullName': term },
      { 'shippingAddress.phone': term },
      { 'shippingAddress.email': term },
    ];
  }
  const [orders, total] = await Promise.all([
    Order.find(filter).populate('user', 'fullName email').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Order.countDocuments(filter),
  ]);
  res.json({ success: true, data: { orders, pagination: paginationMeta(total, page, limit) } });
});

export const getAdminOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'fullName email phone');
  if (!order) throw new ApiError(404, 'Order not found');
  res.json({ success: true, data: { order } });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note = '', paymentStatus } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');

  if (status && status !== order.orderStatus) {
    const allowed = ALLOWED_TRANSITIONS[order.orderStatus] || [];
    if (!allowed.includes(status)) {
      throw new ApiError(400, `Cannot change order status from "${order.orderStatus}" to "${status}"`);
    }
    if (status === 'cancelled') await restoreStock(order);
    order.orderStatus = status;
    order.statusHistory.push({ status, note, changedBy: req.user._id });
    if (status === 'delivered' && order.paymentMethod === 'cod') order.paymentStatus = 'paid';
  }
  if (paymentStatus && ['unpaid', 'paid', 'refunded', 'failed'].includes(paymentStatus)) {
    order.paymentStatus = paymentStatus;
  }
  await order.save();
  res.json({ success: true, message: 'Order updated', data: { order } });
});
