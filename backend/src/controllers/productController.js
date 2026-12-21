import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Brand from '../models/Brand.js';
import Category from '../models/Category.js';
import Cart from '../models/Cart.js';
import Wishlist from '../models/Wishlist.js';
import Review from '../models/Review.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { slugify, generateSku, paginationMeta } from '../utils/helpers.js';

const escapeRegex = (value = '') => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const SORTS = {
  featured: { isFeatured: -1, createdAt: -1 },
  latest: { createdAt: -1 },
  price_asc: { finalPrice: 1, name: 1 },
  price_desc: { finalPrice: -1, name: 1 },
  name_asc: { name: 1 },
  popular: { soldCount: -1, 'ratings.average': -1 },
};

async function resolveRef(Model, value) {
  if (!value) return null;
  if (mongoose.isValidObjectId(value)) {
    const doc = await Model.findById(value).select('_id');
    if (doc) return doc._id;
  }
  const doc = await Model.findOne({ slug: String(value).toLowerCase() }).select('_id');
  return doc ? doc._id : null;
}

async function buildFilter(query, { includeInactive = false } = {}) {
  const filter = {};
  if (!includeInactive) filter.isActive = true;

  const { brand, category, minPrice, maxPrice, availability, discount, featured, trending, search } = query;

  if (brand) {
    const id = await resolveRef(Brand, brand);
    filter.brand = id || new mongoose.Types.ObjectId(); // no match -> empty result
  }
  if (category) {
    const id = await resolveRef(Category, category);
    filter.category = id || new mongoose.Types.ObjectId();
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.finalPrice = {};
    if (minPrice !== undefined && minPrice !== '') filter.finalPrice.$gte = Number(minPrice);
    if (maxPrice !== undefined && maxPrice !== '') filter.finalPrice.$lte = Number(maxPrice);
  }
  if (availability === 'in_stock') filter.stock = { $gt: 0 };
  if (availability === 'out_of_stock') filter.stock = 0;
  if (discount === 'true') filter.discountPrice = { $ne: null };
  if (featured === 'true') filter.isFeatured = true;
  if (trending === 'true') filter.isTrending = true;

  if (search && String(search).trim()) {
    const term = new RegExp(escapeRegex(String(search).trim()), 'i');
    const [brands, categories] = await Promise.all([
      Brand.find({ name: term }).select('_id').lean(),
      Category.find({ name: term }).select('_id').lean(),
    ]);
    filter.$or = [
      { name: term },
      { model: term },
      { sku: term },
      { description: term },
      { brand: { $in: brands.map((b) => b._id) } },
      { category: { $in: categories.map((c) => c._id) } },
    ];
  }
  return filter;
}

export const getProducts = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(48, Math.max(1, parseInt(req.query.limit, 10) || 12));
  const sort = SORTS[req.query.sort] ? req.query.sort : 'featured';
  const filter = await buildFilter(req.query);

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('brand', 'name slug')
      .populate('category', 'name slug')
      .sort(SORTS[sort])
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: { products, pagination: paginationMeta(total, page, limit), sort },
  });
});

export const getAdminProducts = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 12));
  const filter = await buildFilter(req.query, { includeInactive: true });
  if (req.query.isActive === 'true') filter.isActive = true;
  if (req.query.isActive === 'false') filter.isActive = false;
  if (req.query.lowStock === 'true') filter.stock = { $lte: 5 };

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('brand', 'name slug')
      .populate('category', 'name slug')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  res.json({ success: true, data: { products, pagination: paginationMeta(total, page, limit) } });
});

export const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true })
    .populate('brand', 'name slug logo')
    .populate('category', 'name slug');
  if (!product) throw new ApiError(404, 'Product not found');

  const [reviews, related] = await Promise.all([
    Review.find({ product: product._id, isApproved: true })
      .populate('user', 'fullName')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean(),
    Product.find({ category: product.category._id, _id: { $ne: product._id }, isActive: true })
      .populate('brand', 'name slug')
      .sort({ soldCount: -1, createdAt: -1 })
      .limit(8)
      .lean(),
  ]);

  res.json({ success: true, data: { product, reviews, related } });
});

export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  res.json({ success: true, data: { product } });
});

export const getSearchSuggestions = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) return res.json({ success: true, data: { suggestions: [] } });
  const term = new RegExp(escapeRegex(q), 'i');
  const products = await Product.find({ isActive: true, $or: [{ name: term }, { model: term }] })
    .select('name slug images finalPrice')
    .limit(8)
    .lean();
  res.json({ success: true, data: { suggestions: products } });
});

async function uniqueSlug(name, excludeId = null) {
  const base = slugify(name) || 'product';
  let slug = base;
  let i = 2;
  while (true) {
    const exists = await Product.findOne({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) });
    if (!exists) return slug;
    slug = `${base}-${i++}`;
  }
}

async function uniqueSku(sku) {
  let candidate = sku;
  let i = 2;
  while (await Product.findOne({ sku: candidate })) candidate = `${sku}-${i++}`;
  return candidate;
}

function pickProductFields(body) {
  const fields = [
    'name', 'brand', 'category', 'model', 'description', 'images', 'price', 'discountPrice',
    'specifications', 'stock', 'lowStockThreshold', 'isFeatured', 'isTrending', 'isActive', 'dataNote',
  ];
  const data = {};
  fields.forEach((f) => {
    if (body[f] !== undefined) data[f] = body[f];
  });
  if (data.discountPrice === '' || data.discountPrice === null) data.discountPrice = null;
  return data;
}

export const createProduct = asyncHandler(async (req, res) => {
  const data = pickProductFields(req.body);
  if (!data.name || !data.brand || !data.category || data.price === undefined || !data.description) {
    throw new ApiError(422, 'Name, brand, category, description and price are required');
  }
  const [brand, category] = await Promise.all([Brand.findById(data.brand), Category.findById(data.category)]);
  if (!brand || !category) throw new ApiError(422, 'Selected brand or category does not exist');

  data.slug = await uniqueSlug(data.name);
  data.sku = await uniqueSku(req.body.sku ? String(req.body.sku).toUpperCase() : generateSku(data.name, data.model));
  data.finalPrice = data.discountPrice ?? data.price;

  const product = await Product.create(data);
  res.status(201).json({ success: true, message: 'Product created', data: { product } });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  const data = pickProductFields(req.body);
  if (data.brand && !(await Brand.exists({ _id: data.brand }))) throw new ApiError(422, 'Brand does not exist');
  if (data.category && !(await Category.exists({ _id: data.category }))) throw new ApiError(422, 'Category does not exist');

  if (data.name && data.name !== product.name) data.slug = await uniqueSlug(data.name, product._id);
  if (req.body.sku && req.body.sku !== product.sku) data.sku = await uniqueSku(String(req.body.sku).toUpperCase());

  Object.assign(product, data);
  product.finalPrice = product.discountPrice ?? product.price;
  await product.save();

  res.json({ success: true, message: 'Product updated', data: { product } });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  await Promise.all([
    product.deleteOne(),
    Cart.updateMany({}, { $pull: { items: { product: product._id } } }),
    Wishlist.updateMany({}, { $pull: { products: product._id } }),
  ]);
  res.json({ success: true, message: 'Product deleted' });
});
