import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getAddresses = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { addresses: req.user.addresses } });
});

export const addAddress = asyncHandler(async (req, res) => {
  const { label, fullName, phone, address, city, postalCode, isDefault } = req.body;
  if (isDefault) req.user.addresses.forEach((a) => (a.isDefault = false));
  if (req.user.addresses.length === 0) req.body.isDefault = true;
  req.user.addresses.push({ label, fullName, phone, address, city, postalCode, isDefault: !!isDefault });
  await req.user.save();
  res.status(201).json({ success: true, message: 'Address added', data: { addresses: req.user.addresses } });
});

export const updateAddress = asyncHandler(async (req, res) => {
  const addr = req.user.addresses.id(req.params.addressId);
  if (!addr) throw new ApiError(404, 'Address not found');
  if (req.body.isDefault) req.user.addresses.forEach((a) => (a.isDefault = false));
  const fields = ['label', 'fullName', 'phone', 'address', 'city', 'postalCode', 'isDefault'];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) addr[f] = req.body[f];
  });
  await req.user.save();
  res.json({ success: true, message: 'Address updated', data: { addresses: req.user.addresses } });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const addr = req.user.addresses.id(req.params.addressId);
  if (!addr) throw new ApiError(404, 'Address not found');
  addr.deleteOne();
  await req.user.save();
  res.json({ success: true, message: 'Address removed', data: { addresses: req.user.addresses } });
});
