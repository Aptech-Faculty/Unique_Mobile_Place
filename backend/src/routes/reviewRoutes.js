import { Router } from 'express';
import * as reviews from '../controllers/reviewController.js';
import { protect } from '../middleware/auth.js';
import adminOnly from '../middleware/admin.js';
import validate from '../middleware/validate.js';
import { reviewValidator, idParamValidator } from '../validators/commonValidators.js';

const router = Router();

router.get('/product/:productId', reviews.getProductReviews);
router.post('/product/:productId', protect, reviewValidator, validate, reviews.createReview);

router.get('/admin/all', protect, adminOnly, reviews.getAdminReviews);
router.put('/admin/:id/approval', protect, adminOnly, idParamValidator, validate, reviews.setReviewApproval);
router.delete('/admin/:id', protect, adminOnly, idParamValidator, validate, reviews.deleteReview);

export default router;
