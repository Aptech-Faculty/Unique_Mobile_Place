import { Router } from 'express';
import * as upload from '../controllers/uploadController.js';
import { protect } from '../middleware/auth.js';
import adminOnly from '../middleware/admin.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();

// Public: product images are embedded in the storefront
router.get('/image/:filename', upload.serveUploadedImage);

router.post('/image', protect, adminOnly, uploadImage.single('image'), upload.uploadSingleImage);
router.delete('/image', protect, adminOnly, upload.deleteUploadedImage);

export default router;
