import Brand from '../models/Brand.js';
import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { slugify } from '../utils/helpers.js';

async function uniqueSlug(name, excludeId = null) {
  const base = slugify(name) || 'brand';
  let slug = base;
  let i = 2;
  while (await Brand.findOne({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) slug = `${base}-${i++}`;
  return slug;
}

export const getBrands = asyncHandler(async (req, res) => {
  const brands = await Brand.find({ isActive: true }).sort({ name: 1 }).lean();
  const counts = await Product.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$brand', count: { $sum: 1 } } },
  ]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  res.json({ success: true, data: { brands: brands.map((b) => ({ ...b, productCount: map[String(b._id)] || 0 })) } });
});

export const getAllBrandsAdmin = asyncHandler(async (req, res) => {
  const brands = await Brand.find().sort({ name: 1 }).lean();
  const counts = await Product.aggregate([{ $group: { _id: '$brand', count: { $sum: 1 } } }]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  res.json({ success: true, data: { brands: brands.map((b) => ({ ...b, productCount: map[String(b._id)] || 0 })) } });
});

export const getBrandBySlug = asyncHandler(async (req, res) => {
  const brand = await Brand.findOne({ slug: req.params.slug });
  if (!brand) throw new ApiError(404, 'Brand not found');
  const productCount = await Product.countDocuments({ brand: brand._id, isActive: true });
  res.json({ success: true, data: { brand, productCount } });
});

export const createBrand = asyncHandler(async (req, res) => {
  const { name, description, logo, isActive } = req.body;
  if (!name) throw new ApiError(422, 'Brand name is required');
  if (await Brand.findOne({ name: name.trim() })) throw new ApiError(409, 'This brand already exists');
  const brand = await Brand.create({ name, slug: await uniqueSlug(name), description, logo, isActive });
  res.status(201).json({ success: true, message: 'Brand created', data: { brand } });
});

export const updateBrand = asyncHandler(async (req, res) => {
  const brand = await Brand.findById(req.params.id);
  if (!brand) throw new ApiError(404, 'Brand not found');
  if (req.body.name && req.body.name !== brand.name) {
    if (await Brand.findOne({ name: req.body.name.trim(), _id: { $ne: brand._id } }))
      throw new ApiError(409, 'Another brand already uses this name');
    brand.name = req.body.name;
    brand.slug = await uniqueSlug(req.body.name, brand._id);
  }
  ['description', 'logo', 'isActive'].forEach((f) => {
    if (req.body[f] !== undefined) brand[f] = req.body[f];
  });
  await brand.save();
  res.json({ success: true, message: 'Brand updated', data: { brand } });
});

export const deleteBrand = asyncHandler(async (req, res) => {
  const brand = await Brand.findById(req.params.id);
  if (!brand) throw new ApiError(404, 'Brand not found');
  const count = await Product.countDocuments({ brand: brand._id });
  if (count > 0) throw new ApiError(409, `This brand is used by ${count} product(s). Reassign them first.`);
  await brand.deleteOne();
  res.json({ success: true, message: 'Brand deleted' });
});
