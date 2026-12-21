import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { roundMoney } from '../utils/helpers.js';

async function getPopulatedCart(userId) {
  const cart = await Cart.findOneAndUpdate(
    { user: userId },
    { $setOnInsert: { user: userId, items: [] } },
    { returnDocument: 'after', upsert: true }
  ).populate({ path: 'items.product', populate: { path: 'brand', select: 'name slug' } });

  // Drop items whose product no longer exists
  const validItems = cart.items.filter((item) => item.product);
  if (validItems.length !== cart.items.length) {
    cart.items = validItems.map((i) => ({ product: i.product._id, quantity: i.quantity }));
    await cart.save();
    return getPopulatedCart(userId);
  }

  const items = cart.items.map((item) => {
    const p = item.product;
    const unitPrice = p.finalPrice ?? p.discountPrice ?? p.price;
    return {
      product: {
        _id: p._id, name: p.name, slug: p.slug, images: p.images, price: p.price,
        discountPrice: p.discountPrice, finalPrice: unitPrice, stock: p.stock, isActive: p.isActive,
        brand: p.brand, sku: p.sku,
      },
      quantity: item.quantity,
      lineTotal: roundMoney(unitPrice * item.quantity),
    };
  });
  const subtotal = roundMoney(items.reduce((sum, i) => sum + i.lineTotal, 0));
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  return { _id: cart._id, items, subtotal, itemCount };
}

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getPopulatedCart(req.user._id);
  res.json({ success: true, data: { cart } });
});

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const qty = Math.max(1, parseInt(quantity, 10) || 1);
  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) throw new ApiError(404, 'Product not found or unavailable');
  if (product.stock < 1) throw new ApiError(400, 'This product is out of stock');

  const cart = await Cart.findOneAndUpdate(
    { user: req.user._id },
    { $setOnInsert: { user: req.user._id } },
    { returnDocument: 'after', upsert: true }
  );
  const existing = cart.items.find((i) => String(i.product) === String(product._id));
  const nextQty = (existing ? existing.quantity : 0) + qty;
  if (nextQty > product.stock) throw new ApiError(400, `Only ${product.stock} unit(s) available in stock`);

  if (existing) existing.quantity = nextQty;
  else cart.items.push({ product: product._id, quantity: qty });
  await cart.save();

  res.json({ success: true, message: 'Added to cart', data: { cart: await getPopulatedCart(req.user._id) } });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const quantity = parseInt(req.body.quantity, 10);
  if (Number.isNaN(quantity)) throw new ApiError(422, 'Quantity is required');

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new ApiError(404, 'Cart is empty');
  const item = cart.items.find((i) => String(i.product) === req.params.productId);
  if (!item) throw new ApiError(404, 'Item not in cart');

  if (quantity <= 0) {
    item.deleteOne();
  } else {
    const product = await Product.findById(item.product);
    if (!product) throw new ApiError(404, 'Product no longer exists');
    if (quantity > product.stock) throw new ApiError(400, `Only ${product.stock} unit(s) available in stock`);
    item.quantity = quantity;
  }
  await cart.save();
  res.json({ success: true, message: 'Cart updated', data: { cart: await getPopulatedCart(req.user._id) } });
});

export const removeCartItem = asyncHandler(async (req, res) => {
  await Cart.updateOne({ user: req.user._id }, { $pull: { items: { product: req.params.productId } } });
  res.json({ success: true, message: 'Item removed', data: { cart: await getPopulatedCart(req.user._id) } });
});

export const clearCart = asyncHandler(async (req, res) => {
  await Cart.updateOne({ user: req.user._id }, { $set: { items: [] } });
  res.json({ success: true, message: 'Cart cleared', data: { cart: await getPopulatedCart(req.user._id) } });
});

export const mergeGuestCart = asyncHandler(async (req, res) => {
  const incoming = Array.isArray(req.body.items) ? req.body.items.slice(0, 50) : [];
  const cart = await Cart.findOneAndUpdate(
    { user: req.user._id },
    { $setOnInsert: { user: req.user._id, items: [] } },
    { returnDocument: 'after', upsert: true }
  );
  for (const raw of incoming) {
    const product = await Product.findOne({ _id: raw.product, isActive: true });
    if (!product) continue;
    const qty = Math.min(product.stock, Math.max(1, parseInt(raw.quantity, 10) || 1));
    const existing = cart.items.find((i) => String(i.product) === String(product._id));
    if (existing) existing.quantity = Math.min(product.stock, existing.quantity + qty);
    else cart.items.push({ product: product._id, quantity: qty });
  }
  await cart.save();
  res.json({ success: true, message: 'Guest cart merged', data: { cart: await getPopulatedCart(req.user._id) } });
});
