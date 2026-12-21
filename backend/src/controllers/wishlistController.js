import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

async function getPopulated(userId) {
  const wishlist = await Wishlist.findOneAndUpdate(
    { user: userId },
    { $setOnInsert: { user: userId, products: [] } },
    { returnDocument: 'after', upsert: true }
  ).populate({ path: 'products', populate: [{ path: 'brand', select: 'name slug' }, { path: 'category', select: 'name slug' }] });
  const products = wishlist.products.filter(Boolean);
  return { _id: wishlist._id, products };
}

export const getWishlist = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { wishlist: await getPopulated(req.user._id) } });
});

export const addToWishlist = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) throw new ApiError(404, 'Product not found');
  await Wishlist.findOneAndUpdate(
    { user: req.user._id },
    { $setOnInsert: { user: req.user._id }, $addToSet: { products: product._id } },
    { upsert: true }
  );
  res.json({ success: true, message: 'Added to wishlist', data: { wishlist: await getPopulated(req.user._id) } });
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  await Wishlist.updateOne({ user: req.user._id }, { $pull: { products: req.params.productId } });
  res.json({ success: true, message: 'Removed from wishlist', data: { wishlist: await getPopulated(req.user._id) } });
});
