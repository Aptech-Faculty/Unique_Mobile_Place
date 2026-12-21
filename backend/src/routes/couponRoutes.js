import { Router } from 'express';
import * as coupons from '../controllers/couponController.js';
import { protect } from '../middleware/auth.js';
import adminOnly from '../middleware/admin.js';
import validate from '../middleware/validate.js';
import { couponValidator, idParamValidator } from '../validators/commonValidators.js';

const router = Router();

router.post('/validate', coupons.validateCoupon);

router.get('/', protect, adminOnly, coupons.getCoupons);
router.post('/', protect, adminOnly, couponValidator, validate, coupons.createCoupon);
router.put('/:id', protect, adminOnly, idParamValidator, validate, coupons.updateCoupon);
router.delete('/:id', protect, adminOnly, idParamValidator, validate, coupons.deleteCoupon);

export default router;
