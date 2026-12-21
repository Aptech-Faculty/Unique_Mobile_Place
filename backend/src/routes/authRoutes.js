import { Router } from 'express';
import * as auth from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import {
  registerValidator, loginValidator, forgotPasswordValidator, resetPasswordValidator,
  changePasswordValidator, updateProfileValidator,
} from '../validators/authValidators.js';

const router = Router();

router.post('/register', registerValidator, validate, auth.register);
router.post('/login', loginValidator, validate, auth.login);
router.post('/logout', auth.logout);
router.get('/me', protect, auth.getMe);
router.put('/profile', protect, updateProfileValidator, validate, auth.updateProfile);
router.put('/password', protect, changePasswordValidator, validate, auth.changePassword);
router.post('/forgot-password', forgotPasswordValidator, validate, auth.forgotPassword);
router.post('/reset-password/:token', resetPasswordValidator, validate, auth.resetPassword);

export default router;
