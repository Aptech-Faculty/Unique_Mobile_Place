import { Router } from 'express';
import * as banners from '../controllers/bannerController.js';
import * as testimonials from '../controllers/testimonialController.js';
import { protect } from '../middleware/auth.js';
import adminOnly from '../middleware/admin.js';

const router = Router();

// Banners
router.get('/banners/public', banners.getPublicBanners);
router.get('/banners/admin', protect, adminOnly, banners.getAdminBanners);
router.post('/banners', protect, adminOnly, banners.createBanner);
router.put('/banners/:id', protect, adminOnly, banners.updateBanner);
router.delete('/banners/:id', protect, adminOnly, banners.deleteBanner);

// Testimonials
router.get('/testimonials/public', testimonials.getPublicTestimonials);
router.get('/testimonials/admin', protect, adminOnly, testimonials.getAdminTestimonials);
router.post('/testimonials', protect, adminOnly, testimonials.createTestimonial);
router.put('/testimonials/:id', protect, adminOnly, testimonials.updateTestimonial);
router.delete('/testimonials/:id', protect, adminOnly, testimonials.deleteTestimonial);

export default router;
