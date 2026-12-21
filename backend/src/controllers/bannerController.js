import Banner from '../models/Banner.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getPublicBanners = asyncHandler(async (req, res) => {
  const filter = { isActive: true };
  if (req.query.placement) filter.placement = req.query.placement;
  const banners = await Banner.find(filter).sort({ sortOrder: 1, createdAt: -1 }).lean();
  res.json({ success: true, data: { banners } });
});

export const getAdminBanners = asyncHandler(async (req, res) => {
  const banners = await Banner.find().sort({ placement: 1, sortOrder: 1 }).lean();
  res.json({ success: true, data: { banners } });
});

export const createBanner = asyncHandler(async (req, res) => {
  if (!req.body.title) throw new ApiError(422, 'Banner title is required');
  const banner = await Banner.create(req.body);
  res.status(201).json({ success: true, message: 'Banner created', data: { banner } });
});

export const updateBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findById(req.params.id);
  if (!banner) throw new ApiError(404, 'Banner not found');
  ['title', 'subtitle', 'description', 'image', 'link', 'buttonText', 'placement', 'isActive', 'sortOrder'].forEach((f) => {
    if (req.body[f] !== undefined) banner[f] = req.body[f];
  });
  await banner.save();
  res.json({ success: true, message: 'Banner updated', data: { banner } });
});

export const deleteBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findByIdAndDelete(req.params.id);
  if (!banner) throw new ApiError(404, 'Banner not found');
  res.json({ success: true, message: 'Banner deleted' });
});
