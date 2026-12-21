import { Router } from 'express';
import * as categories from '../controllers/categoryController.js';
import { protect } from '../middleware/auth.js';
import adminOnly from '../middleware/admin.js';
import validate from '../middleware/validate.js';
import { categoryValidator, idParamValidator } from '../validators/commonValidators.js';

const router = Router();

router.get('/', categories.getCategories);
router.get('/admin/all', protect, adminOnly, categories.getAllCategoriesAdmin);
router.post('/', protect, adminOnly, categoryValidator, validate, categories.createCategory);
router.put('/:id', protect, adminOnly, idParamValidator, validate, categories.updateCategory);
router.delete('/:id', protect, adminOnly, idParamValidator, validate, categories.deleteCategory);
router.get('/:slug', categories.getCategoryBySlug);

export default router;
