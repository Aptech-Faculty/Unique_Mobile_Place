import multer from 'multer';
import ApiError from '../utils/ApiError.js';

// Images are kept in memory and persisted to MongoDB (GridFS) by the upload
// controller. This works on serverless hosts (Vercel) where disk is ephemeral.
const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

export const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED.has(file.mimetype)) {
      return cb(new ApiError(400, 'Only JPEG, PNG, WEBP or GIF images are allowed'));
    }
    cb(null, true);
  },
});

export default uploadImage;
