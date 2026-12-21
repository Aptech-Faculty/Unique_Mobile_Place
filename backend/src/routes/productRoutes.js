import { Router } from 'express';
import * as products from '../controllers/productController.js';
import { protect } from '../middleware/auth.js';
import adminOnly from '../middleware/admin.js';
import validate from '../middleware/validate.js';
import { productValidator, idParamValidator } from '../validators/commonValidators.js';

const router = Router();

router.get('/', products.getProducts);
router.get('/suggestions', products.getSearchSuggestions);

// Admin routes must be declared before /:slug
router.get('/admin/list', protect, adminOnly, products.getAdminProducts);
router.get('/admin/:id', protect, adminOnly, idParamValidator, validate, products.getProductById);
router.post('/', protect, adminOnly, productValidator, validate, products.createProduct);
router.put('/:id', protect, adminOnly, idParamValidator, productValidator, validate, products.updateProduct);
router.delete('/:id', protect, adminOnly, idParamValidator, validate, products.deleteProduct);

router.get('/:slug', products.getProductBySlug);

export default router;
