import Testimonial from '../models/Testimonial.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getPublicTestimonials = asyncHandler(async (req, res) => {
  const testimonials = await Testimonial.find({ isActive: true }).sort({ createdAt: -1 }).limit(12).lean();
  res.json({ success: true, data: { testimonials } });
});

export const getAdminTestimonials = asyncHandler(async (req, res) => {
  const testimonials = await Testimonial.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: { testimonials } });
});

export const createTestimonial = asyncHandler(async (req, res) => {
  if (!req.body.name || !req.body.message) throw new ApiError(422, 'Name and message are required');
  const testimonial = await Testimonial.create(req.body);
  res.status(201).json({ success: true, message: 'Testimonial created', data: { testimonial } });
});

export const updateTestimonial = asyncHandler(async (req, res) => {
  const testimonial = await Testimonial.findById(req.params.id);
  if (!testimonial) throw new ApiError(404, 'Testimonial not found');
  ['name', 'location', 'message', 'rating', 'isActive'].forEach((f) => {
    if (req.body[f] !== undefined) testimonial[f] = req.body[f];
  });
  await testimonial.save();
  res.json({ success: true, message: 'Testimonial updated', data: { testimonial } });
});

export const deleteTestimonial = asyncHandler(async (req, res) => {
  const testimonial = await Testimonial.findByIdAndDelete(req.params.id);
  if (!testimonial) throw new ApiError(404, 'Testimonial not found');
  res.json({ success: true, message: 'Testimonial deleted' });
});
