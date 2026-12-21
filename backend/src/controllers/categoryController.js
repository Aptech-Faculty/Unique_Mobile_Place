import Category from '../models/Category.js';
import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { slugify } from '../utils/helpers.js';

async function uniqueSlug(name, excludeId = null) {
  const base = slugify(name) || 'category';
  let slug = base;
  let i = 2;
  while (await Category.findOne({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) slug = `${base}-${i++}`;
  return slug;
}

export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ name: 1 }).lean();
  const counts = await Product.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  res.json({
    success: true,
    data: { categories: categories.map((c) => ({ ...c, productCount: map[String(c._id)] || 0 })) },
  });
});

export const getAllCategoriesAdmin = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ name: 1 }).lean();
  const counts = await Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  res.json({
    success: true,
    data: { categories: categories.map((c) => ({ ...c, productCount: map[String(c._id)] || 0 })) },
  });
});

export const getCategoryBySlug = asyncHandler(async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug });
  if (!category) throw new ApiError(404, 'Category not found');
  const productCount = await Product.countDocuments({ category: category._id, isActive: true });
  res.json({ success: true, data: { category, productCount } });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, image, isActive } = req.body;
  if (!name) throw new ApiError(422, 'Category name is required');
  if (await Category.findOne({ name: name.trim() })) throw new ApiError(409, 'This category already exists');
  const category = await Category.create({ name, slug: await uniqueSlug(name), description, image, isActive });
  res.status(201).json({ success: true, message: 'Category created', data: { category } });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');
  if (req.body.name && req.body.name !== category.name) {
    if (await Category.findOne({ name: req.body.name.trim(), _id: { $ne: category._id } }))
      throw new ApiError(409, 'Another category already uses this name');
    category.name = req.body.name;
    category.slug = await uniqueSlug(req.body.name, category._id);
  }
  ['description', 'image', 'isActive'].forEach((f) => {
    if (req.body[f] !== undefined) category[f] = req.body[f];
  });
  await category.save();
  res.json({ success: true, message: 'Category updated', data: { category } });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');
  const count = await Product.countDocuments({ category: category._id });
  if (count > 0) throw new ApiError(409, `This category is used by ${count} product(s). Reassign them first.`);
  await category.deleteOne();
  res.json({ success: true, message: 'Category deleted' });
});
