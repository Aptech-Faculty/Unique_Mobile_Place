import fs from 'fs';
import path from 'path';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { UPLOAD_DIR } from '../middleware/upload.js';

export const uploadSingleImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No image file uploaded');
  res.status(201).json({ success: true, message: 'Image uploaded', data: { url: `/uploads/${req.file.filename}` } });
});

export const deleteUploadedImage = asyncHandler(async (req, res) => {
  const filename = path.basename(String(req.query.url || ''));
  if (!filename) throw new ApiError(422, 'Image URL is required');
  const filePath = path.join(UPLOAD_DIR, filename);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  res.json({ success: true, message: 'Image removed' });
});
