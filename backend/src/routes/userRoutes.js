import { Router } from 'express';
import * as users from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { addressValidator } from '../validators/commonValidators.js';

const router = Router();
router.use(protect);

router.get('/me/addresses', users.getAddresses);
router.post('/me/addresses', addressValidator, validate, users.addAddress);
router.put('/me/addresses/:addressId', users.updateAddress);
router.delete('/me/addresses/:addressId', users.deleteAddress);

export default router;
