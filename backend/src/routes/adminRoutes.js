import { Router } from 'express';
import * as admin from '../controllers/adminController.js';
import { protect } from '../middleware/auth.js';
import adminOnly from '../middleware/admin.js';
import validate from '../middleware/validate.js';
import { idParamValidator } from '../validators/commonValidators.js';

const router = Router();
router.use(protect, adminOnly);

router.get('/dashboard', admin.getDashboardStats);
router.get('/customers', admin.getCustomers);
router.get('/customers/:id', idParamValidator, validate, admin.getCustomerDetail);
router.put('/customers/:id/status', idParamValidator, validate, admin.setCustomerActive);

export default router;
