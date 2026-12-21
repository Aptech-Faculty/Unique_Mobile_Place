import Coupon from '../models/Coupon.js';
import ApiError from '../utils/ApiError.js';
import { roundMoney } from '../utils/helpers.js';

export function computeCouponDiscount(coupon, subtotal) {
  if (subtotal < coupon.minOrderAmount) {
    throw new ApiError(400, `This coupon requires a minimum order of ${coupon.minOrderAmount}`);
  }
  let discount =
    coupon.discountType === 'percentage' ? (subtotal * coupon.discountValue) / 100 : coupon.discountValue;
  if (coupon.maxDiscount !== null && coupon.maxDiscount !== undefined) {
    discount = Math.min(discount, coupon.maxDiscount);
  }
  discount = Math.min(discount, subtotal);
  return roundMoney(discount);
}

export async function resolveCoupon(code, subtotal) {
  if (!code) return { coupon: null, discount: 0 };
  const coupon = await Coupon.findOne({ code: String(code).trim().toUpperCase() });
  if (!coupon) throw new ApiError(400, 'Invalid coupon code');
  const usable = coupon.isUsable();
  if (!usable.ok) throw new ApiError(400, usable.message);
  const discount = computeCouponDiscount(coupon, subtotal);
  return { coupon, discount };
}

export function computeTotals({ subtotal, discount, settings }) {
  const shippingCost =
    settings.freeShippingThreshold > 0 && subtotal - discount >= settings.freeShippingThreshold
      ? 0
      : settings.shippingFee;
  const taxable = Math.max(0, subtotal - discount);
  const tax = roundMoney((taxable * (settings.taxRate || 0)) / 100);
  const totalAmount = roundMoney(taxable + shippingCost + tax);
  return { subtotal: roundMoney(subtotal), discount: roundMoney(discount), shippingCost, tax, totalAmount };
}
