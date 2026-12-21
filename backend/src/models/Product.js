import mongoose from 'mongoose';

const specSchema = new mongoose.Schema(
  { label: { type: String, required: true, trim: true }, value: { type: String, required: true, trim: true } },
  { _id: false }
);

const ratingSchema = new mongoose.Schema(
  { average: { type: Number, default: 0, min: 0, max: 5 }, count: { type: Number, default: 0, min: 0 } },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true, maxlength: 140 },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    brand: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand', required: true, index: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    model: { type: String, trim: true, default: '' },
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, required: [true, 'Description is required'], trim: true },
    images: { type: [String], default: [] },
    price: { type: Number, required: true, min: 0 },
    discountPrice: {
      type: Number,
      min: 0,
      default: null,
      validate: {
        validator(value) {
          return value === null || value === undefined || value < this.price;
        },
        message: 'Discount price must be lower than the regular price',
      },
    },
    specifications: { type: [specSchema], default: [] },
    finalPrice: { type: Number, min: 0, index: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    lowStockThreshold: { type: Number, default: 5, min: 0 },
    isFeatured: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    ratings: { type: ratingSchema, default: () => ({ average: 0, count: 0 }) },
    soldCount: { type: Number, default: 0, min: 0 },
    dataNote: { type: String, default: '' },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

productSchema.virtual('effectivePrice').get(function effectivePrice() {
  return this.discountPrice ?? this.price;
});

productSchema.pre('save', function setFinalPrice() {
  this.finalPrice = this.discountPrice ?? this.price;
});

productSchema.index({ name: 'text', model: 'text', description: 'text' });
productSchema.index({ isActive: 1, createdAt: -1 });
productSchema.index({ category: 1, price: 1 });
productSchema.index({ brand: 1, price: 1 });
productSchema.index({ isFeatured: 1, isActive: 1 });
productSchema.index({ isTrending: 1, isActive: 1 });

export default mongoose.model('Product', productSchema);
