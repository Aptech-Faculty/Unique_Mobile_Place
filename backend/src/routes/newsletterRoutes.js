import { Router } from 'express';
import * as newsletter from '../controllers/newsletterController.js';
import { protect } from '../middleware/auth.js';
import adminOnly from '../middleware/admin.js';
import { body } from 'express-validator';
import validate from '../middleware/validate.js';

const router = Router();

router.post('/subscribe', [body('email').trim().isEmail().withMessage('A valid email is required')], validate, newsletter.subscribe);
router.get('/', protect, adminOnly, newsletter.getSubscribers);
router.delete('/:id', protect, adminOnly, newsletter.deleteSubscriber);

export default router;
