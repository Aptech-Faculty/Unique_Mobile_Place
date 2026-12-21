import Review from '../models/Review.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { paginationMeta } from '../utils/helpers.js';

async function recalcProductRatings(productId) {
  const stats = await Review.aggregate([
    { $match: { product: productId, isApproved: true } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  const average = stats[0] ? Math.round(stats[0].avg * 10) / 10 : 0;
  const count = stats[0] ? stats[0].count : 0;
  await Product.updateOne({ _id: productId }, { $set: { 'ratings.average': average, 'ratings.count': count } });
}

export const getProductReviews = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(30, parseInt(req.query.limit, 10) || 10);
  const filter = { product: req.params.productId, isApproved: true };
  const [reviews, total] = await Promise.all([
    Review.find(filter).populate('user', 'fullName').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Review.countDocuments(filter),
  ]);
  res.json({ success: true, data: { reviews, pagination: paginationMeta(total, page, limit) } });
});

export const createReview = asyncHandler(async (req, res) => {
  const { rating, title = '', comment } = req.body;
  const product = await Product.findById(req.params.productId);
  if (!product) throw new ApiError(404, 'Product not found');

  const existing = await Review.findOne({ product: product._id, user: req.user._id });
  if (existing) throw new ApiError(409, 'You have already reviewed this product');

  const purchased = await Order.exists({
    user: req.user._id,
    'items.product': product._id,
    orderStatus: { $ne: 'cancelled' },
  });

  const review = await Review.create({
    product: product._id,
    user: req.user._id,
    rating,
    title,
    comment,
    isVerifiedPurchase: Boolean(purchased),
    isApproved: false,
  });
  res.status(201).json({
    success: true,
    message: 'Thanks! Your review will appear after approval.',
    data: { review },
  });
});

export const getAdminReviews = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, parseInt(req.query.limit, 10) || 10);
  const filter = {};
  if (req.query.approved === 'true') filter.isApproved = true;
  if (req.query.approved === 'false') filter.isApproved = false;

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate('user', 'fullName email')
      .populate('product', 'name slug')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Review.countDocuments(filter),
  ]);
  res.json({ success: true, data: { reviews, pagination: paginationMeta(total, page, limit) } });
});

export const setReviewApproval = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found');
  review.isApproved = req.body.isApproved !== undefined ? Boolean(req.body.isApproved) : !review.isApproved;
  await review.save();
  await recalcProductRatings(review.product);
  res.json({ success: true, message: review.isApproved ? 'Review approved' : 'Review hidden', data: { review } });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found');
  const productId = review.product;
  await review.deleteOne();
  await recalcProductRatings(productId);
  res.json({ success: true, message: 'Review deleted' });
});
