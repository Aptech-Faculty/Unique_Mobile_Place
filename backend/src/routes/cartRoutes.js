import { Router } from 'express';
import * as cart from '../controllers/cartController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.get('/', cart.getCart);
router.post('/', cart.addToCart);
router.post('/merge', cart.mergeGuestCart);
router.put('/:productId', cart.updateCartItem);
router.delete('/:productId', cart.removeCartItem);
router.delete('/', cart.clearCart);

export default router;
