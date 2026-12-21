import crypto from 'crypto';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { signToken, cookieOptions } from '../middleware/auth.js';

function sendAuth(res, user, statusCode = 200, message = 'Success') {
  const token = signToken(user);
  res.cookie('token', token, cookieOptions());
  return res.status(statusCode).json({ success: true, message, data: { user: user.toSafeJSON(), token } });
}

export const register = asyncHandler(async (req, res) => {
  const { fullName, email, phone, password } = req.body;
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw new ApiError(409, 'An account with this email already exists');

  const user = await User.create({ fullName, email, phone, password });
  sendAuth(res, user, 201, 'Account created successfully');
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  if (!user.isActive) throw new ApiError(403, 'Your account has been deactivated. Please contact support');

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });
  sendAuth(res, user, 200, 'Logged in successfully');
});

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie('token', { ...cookieOptions(), maxAge: undefined });
  res.json({ success: true, message: 'Logged out successfully' });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user.toSafeJSON() } });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { fullName, phone, email } = req.body;
  if (email && email.toLowerCase() !== req.user.email) {
    const taken = await User.findOne({ email: email.toLowerCase(), _id: { $ne: req.user._id } });
    if (taken) throw new ApiError(409, 'That email is already in use');
    req.user.email = email.toLowerCase();
  }
  if (fullName) req.user.fullName = fullName;
  if (phone) req.user.phone = phone;
  await req.user.save();
  res.json({ success: true, message: 'Profile updated', data: { user: req.user.toSafeJSON() } });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) {
    throw new ApiError(400, 'Your current password is incorrect');
  }
  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: 'Password changed successfully' });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });
  const generic = { success: true, message: 'If an account exists for that email, a reset link has been generated' };
  if (!user) return res.json(generic);

  const rawToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  // Email delivery is not configured in this deployment. In development the reset link is returned
  // so the flow can be tested; in production it must be emailed to the customer.
  const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password/${rawToken}`;
  if (process.env.NODE_ENV !== 'production') {
    return res.json({ ...generic, data: { resetUrl } });
  }
  return res.json(generic);
});

export const resetPassword = asyncHandler(async (req, res) => {
  const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpires: { $gt: Date.now() },
  }).select('+password');
  if (!user) throw new ApiError(400, 'This reset link is invalid or has expired');

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();
  sendAuth(res, user, 200, 'Password reset successfully');
});
