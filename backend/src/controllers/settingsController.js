import asyncHandler from '../utils/asyncHandler.js';
import { getStoreSettings } from '../services/settingsService.js';

export const getPublicSettings = asyncHandler(async (req, res) => {
  const settings = await getStoreSettings();
  res.json({ success: true, data: { settings } });
});

export const getAdminSettings = asyncHandler(async (req, res) => {
  const settings = await getStoreSettings();
  res.json({ success: true, data: { settings } });
});

const EDITABLE = [
  'storeName', 'storeLogo', 'tagline', 'phone', 'whatsapp', 'email', 'address', 'city', 'currency',
  'shippingFee', 'freeShippingThreshold', 'taxRate', 'announcementText', 'announcementEnabled',
  'heroTitle', 'heroSubtitle', 'heroPrimaryText', 'heroPrimaryLink', 'heroSecondaryText',
  'heroSecondaryLink', 'heroImage', 'footerText', 'socialLinks', 'codEnabled', 'onlinePaymentEnabled',
];

export const updateSettings = asyncHandler(async (req, res) => {
  const settings = await getStoreSettings();
  EDITABLE.forEach((field) => {
    if (req.body[field] !== undefined) settings[field] = req.body[field];
  });
  await settings.save();
  res.json({ success: true, message: 'Settings saved', data: { settings } });
});
