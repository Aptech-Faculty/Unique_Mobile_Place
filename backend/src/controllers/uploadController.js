import crypto from 'crypto';
import mongoose from 'mongoose';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const EXTENSIONS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };

function bucket() {
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'uploads' });
}

export const uploadSingleImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No image file uploaded');
  const ext = EXTENSIONS[req.file.mimetype] || 'bin';
  const filename = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;

  await new Promise((resolve, reject) => {
    const stream = bucket().openUploadStream(filename, { metadata: { contentType: req.file.mimetype } });
    stream.on('finish', resolve);
    stream.on('error', reject);
    stream.end(req.file.buffer);
  });

  res.status(201).json({ success: true, message: 'Image uploaded', data: { url: `/api/upload/image/${filename}` } });
});

export const serveUploadedImage = asyncHandler(async (req, res) => {
  const filename = req.params.filename;
  const files = await bucket().find({ filename }).limit(1).toArray();
  if (!files.length) throw new ApiError(404, 'Image not found');
  res.set('Content-Type', files[0].metadata?.contentType || files[0].contentType || 'application/octet-stream');
  res.set('Cache-Control', 'public, max-age=31536000, immutable');
  bucket().openDownloadStreamByName(filename).pipe(res);
});

export const deleteUploadedImage = asyncHandler(async (req, res) => {
  const url = String(req.query.url || '');
  const filename = url.split('/').filter(Boolean).pop();
  if (!filename) throw new ApiError(422, 'Image URL is required');
  const files = await bucket().find({ filename }).toArray();
  for (const file of files) await bucket().delete(file._id);
  res.json({ success: true, message: 'Image removed' });
});
