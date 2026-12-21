import { Router } from 'express';
import * as orders from '../controllers/orderController.js';
import { protect } from '../middleware/auth.js';
import adminOnly from '../middleware/admin.js';
import validate from '../middleware/validate.js';
import { orderValidator, idParamValidator } from '../validators/commonValidators.js';

const router = Router();
router.use(protect);

router.post('/', orderValidator, validate, orders.createOrder);
router.get('/my', orders.getMyOrders);
router.get('/my/:id', idParamValidator, validate, orders.getMyOrder);
router.put('/my/:id/cancel', idParamValidator, validate, orders.cancelMyOrder);

router.get('/admin/all', adminOnly, orders.getAdminOrders);
router.get('/admin/:id', adminOnly, idParamValidator, validate, orders.getAdminOrder);
router.put('/admin/:id/status', adminOnly, idParamValidator, validate, orders.updateOrderStatus);

export default router;
