import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, default: '' },
    discountType: { type: String, enum: ['percentage', 'fixed'], required: true },
    discountValue: { type: Number, required: true, min: 0 },
    minOrderAmount: { type: Number, default: 0, min: 0 },
    maxDiscount: { type: Number, default: null, min: 0 },
    expiresAt: { type: Date, default: null },
    usageLimit: { type: Number, default: null, min: 1 },
    usedCount: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

couponSchema.methods.isUsable = function isUsable() {
  if (!this.isActive) return { ok: false, message: 'This coupon is not active' };
  if (this.expiresAt && this.expiresAt < new Date()) return { ok: false, message: 'This coupon has expired' };
  if (this.usageLimit !== null && this.usedCount >= this.usageLimit)
    return { ok: false, message: 'This coupon has reached its usage limit' };
  return { ok: true };
};

export default mongoose.model('Coupon', couponSchema);
