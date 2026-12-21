import NewsletterSubscriber from '../models/NewsletterSubscriber.js';
import asyncHandler from '../utils/asyncHandler.js';

export const subscribe = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const existing = await NewsletterSubscriber.findOne({ email });
  if (existing) {
    return res.json({ success: true, message: 'You are already subscribed to our newsletter' });
  }
  await NewsletterSubscriber.create({ email });
  res.status(201).json({ success: true, message: 'Subscribed! Thanks for joining our newsletter.' });
});

export const getSubscribers = asyncHandler(async (req, res) => {
  const subscribers = await NewsletterSubscriber.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: { subscribers } });
});

export const deleteSubscriber = asyncHandler(async (req, res) => {
  await NewsletterSubscriber.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Subscriber removed' });
});
