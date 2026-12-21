import { Router } from 'express';
import * as brands from '../controllers/brandController.js';
import { protect } from '../middleware/auth.js';
import adminOnly from '../middleware/admin.js';
import validate from '../middleware/validate.js';
import { brandValidator, idParamValidator } from '../validators/commonValidators.js';

const router = Router();

router.get('/', brands.getBrands);
router.get('/admin/all', protect, adminOnly, brands.getAllBrandsAdmin);
router.post('/', protect, adminOnly, brandValidator, validate, brands.createBrand);
router.put('/:id', protect, adminOnly, idParamValidator, validate, brands.updateBrand);
router.delete('/:id', protect, adminOnly, idParamValidator, validate, brands.deleteBrand);
router.get('/:slug', brands.getBrandBySlug);

export default router;
