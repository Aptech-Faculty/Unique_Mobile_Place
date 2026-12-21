import { body, param } from 'express-validator';

export const productValidator = [
  body('name').optional().trim().isLength({ min: 2, max: 140 }).withMessage('Name must be 2-140 characters'),
  body('brand').optional().isMongoId().withMessage('Valid brand is required'),
  body('category').optional().isMongoId().withMessage('Valid category is required'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be 0 or more'),
  body('discountPrice')
    .optional({ nullable: true, checkFalsy: true })
    .isFloat({ min: 0 })
    .withMessage('Discount price must be 0 or more'),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be 0 or more'),
  body('images').optional().isArray().withMessage('Images must be an array'),
  body('specifications').optional().isArray(),
];

export const idParamValidator = [param('id').isMongoId().withMessage('Invalid id')];

export const reviewValidator = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').trim().isLength({ min: 3, max: 2000 }).withMessage('Comment must be 3-2000 characters'),
  body('title').optional().trim().isLength({ max: 120 }),
];

export const addressValidator = [
  body('fullName').trim().notEmpty().withMessage('Full name is required'),
  body('phone').trim().notEmpty().withMessage('Phone is required'),
  body('address').trim().notEmpty().withMessage('Address is required'),
  body('city').trim().notEmpty().withMessage('City is required'),
];

export const couponValidator = [
  body('code').trim().notEmpty().withMessage('Coupon code is required'),
  body('discountType').isIn(['percentage', 'fixed']).withMessage('Discount type must be percentage or fixed'),
  body('discountValue').isFloat({ min: 0 }).withMessage('Discount value must be 0 or more'),
];

export const orderValidator = [
  body('items').isArray({ min: 1 }).withMessage('Order must contain items'),
  body('shippingAddress.fullName').trim().notEmpty().withMessage('Full name is required'),
  body('shippingAddress.phone').trim().notEmpty().withMessage('Phone is required'),
  body('shippingAddress.email').trim().isEmail().withMessage('Valid email is required'),
  body('shippingAddress.address').trim().notEmpty().withMessage('Address is required'),
  body('shippingAddress.city').trim().notEmpty().withMessage('City is required'),
  body('paymentMethod').optional().isIn(['cod', 'jazzcash', 'easypaisa', 'bank', 'card']),
];

export const brandValidator = [body('name').trim().notEmpty().withMessage('Brand name is required')];
export const categoryValidator = [body('name').trim().notEmpty().withMessage('Category name is required')];
