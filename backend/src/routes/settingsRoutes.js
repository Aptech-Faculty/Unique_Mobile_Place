import { Router } from 'express';
import * as settings from '../controllers/settingsController.js';
import { protect } from '../middleware/auth.js';
import adminOnly from '../middleware/admin.js';

const router = Router();

router.get('/public', settings.getPublicSettings);
router.get('/admin', protect, adminOnly, settings.getAdminSettings);
router.put('/admin', protect, adminOnly, settings.updateSettings);

export default router;
