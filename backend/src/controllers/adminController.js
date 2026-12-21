import mongoose from 'mongoose';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { paginationMeta } from '../utils/helpers.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [
    totalProducts, totalOrders, totalCustomers, pendingOrders, completedOrders,
    lowStockProducts, recentOrders, revenueAgg, monthlyRevenue, statusBreakdown,
    topSellingProducts, categoryPerformance,
  ] = await Promise.all([
    Product.countDocuments(),
    Order.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Order.countDocuments({ orderStatus: 'pending' }),
    Order.countDocuments({ orderStatus: 'delivered' }),
    Product.countDocuments({ isActive: true, stock: { $lte: 5 } }),
    Order.find().populate('user', 'fullName email').sort({ createdAt: -1 }).limit(6).lean(),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'cancelled' } } },
      { $group: { _id: null, revenue: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
    ]),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'cancelled' }, createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
    Product.find().sort({ soldCount: -1 }).select('name images soldCount finalPrice stock').limit(5).lean(),
    Product.aggregate([
      { $group: { _id: '$category', products: { $sum: 1 }, sold: { $sum: '$soldCount' } } },
      { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'category' } },
      { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
      { $project: { name: { $ifNull: ['$category.name', 'Uncategorised'] }, products: 1, sold: 1 } },
      { $sort: { sold: -1 } },
    ]),
  ]);

  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const found = monthlyRevenue.find((m) => m._id.year === d.getFullYear() && m._id.month === d.getMonth() + 1);
    months.push({
      month: d.toLocaleString('en', { month: 'short' }),
      revenue: found?.revenue || 0,
      orders: found?.orders || 0,
    });
  }

  res.json({
    success: true,
    data: {
      totals: {
        products: totalProducts,
        orders: totalOrders,
        customers: totalCustomers,
        revenue: revenueAgg[0]?.revenue || 0,
        pendingOrders,
        completedOrders,
        lowStockProducts,
      },
      recentOrders,
      monthlyRevenue: months,
      orderStatusBreakdown: statusBreakdown.map((s) => ({ status: s._id, count: s.count })),
      topSellingProducts,
      categoryPerformance,
    },
  });
});

export const getCustomers = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const filter = { role: 'customer' };
  if (req.query.search) {
    const term = new RegExp(String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ fullName: term }, { email: term }, { phone: term }];
  }
  if (req.query.isActive === 'true') filter.isActive = true;
  if (req.query.isActive === 'false') filter.isActive = false;

  const [customers, total] = await Promise.all([
    User.find(filter).select('fullName email phone isActive createdAt').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    User.countDocuments(filter),
  ]);

  const stats = await Order.aggregate([
    { $match: { user: { $in: customers.map((c) => c._id) }, orderStatus: { $ne: 'cancelled' } } },
    { $group: { _id: '$user', orders: { $sum: 1 }, spend: { $sum: '$totalAmount' } } },
  ]);
  const statMap = Object.fromEntries(stats.map((s) => [String(s._id), s]));

  res.json({
    success: true,
    data: {
      customers: customers.map((c) => ({
        ...c,
        orderCount: statMap[String(c._id)]?.orders || 0,
        totalSpent: statMap[String(c._id)]?.spend || 0,
      })),
      pagination: paginationMeta(total, page, limit),
    },
  });
});

export const getCustomerDetail = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, 'Invalid customer id');
  const customer = await User.findOne({ _id: req.params.id, role: 'customer' }).select('-password').lean();
  if (!customer) throw new ApiError(404, 'Customer not found');
  const orders = await Order.find({ user: customer._id }).sort({ createdAt: -1 }).limit(50).lean();
  res.json({ success: true, data: { customer, orders } });
});

export const setCustomerActive = asyncHandler(async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, role: 'customer' });
  if (!user) throw new ApiError(404, 'Customer not found');
  user.isActive = Boolean(req.body.isActive);
  await user.save({ validateBeforeSave: false });
  res.json({
    success: true,
    message: user.isActive ? 'Customer activated' : 'Customer deactivated',
    data: { customer: user.toSafeJSON() },
  });
});
