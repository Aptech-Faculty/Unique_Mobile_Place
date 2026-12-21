import Coupon from '../models/Coupon.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { resolveCoupon } from '../services/orderPricing.js';

export const validateCoupon = asyncHandler(async (req, res) => {
  const { code, subtotal } = req.body;
  if (!code) throw new ApiError(422, 'Coupon code is required');
  const { coupon, discount } = await resolveCoupon(code, Number(subtotal) || 0);
  res.json({
    success: true,
    message: 'Coupon applied',
    data: {
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discount,
    },
  });
});

export const getCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: { coupons } });
});

export const createCoupon = asyncHandler(async (req, res) => {
  const code = String(req.body.code || '').trim().toUpperCase();
  if (!code) throw new ApiError(422, 'Coupon code is required');
  if (await Coupon.findOne({ code })) throw new ApiError(409, 'A coupon with this code already exists');
  const coupon = await Coupon.create({ ...req.body, code });
  res.status(201).json({ success: true, message: 'Coupon created', data: { coupon } });
});

export const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) throw new ApiError(404, 'Coupon not found');
  const fields = ['description', 'discountType', 'discountValue', 'minOrderAmount', 'maxDiscount', 'expiresAt', 'usageLimit', 'isActive'];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) coupon[f] = req.body[f] === '' ? null : req.body[f];
  });
  if (req.body.code) coupon.code = String(req.body.code).toUpperCase();
  await coupon.save();
  res.json({ success: true, message: 'Coupon updated', data: { coupon } });
});

export const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) throw new ApiError(404, 'Coupon not found');
  res.json({ success: true, message: 'Coupon deleted' });
});
