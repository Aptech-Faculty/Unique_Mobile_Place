import { Router } from 'express';
import * as upload from '../controllers/uploadController.js';
import { protect } from '../middleware/auth.js';
import adminOnly from '../middleware/admin.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();
router.use(protect, adminOnly);

router.post('/image', uploadImage.single('image'), upload.uploadSingleImage);
router.delete('/image', upload.deleteUploadedImage);

export default router;
