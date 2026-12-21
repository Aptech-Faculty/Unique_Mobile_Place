import mongoose from 'mongoose';

const storeSettingsSchema = new mongoose.Schema(
  {
    singletonKey: { type: String, default: 'store', unique: true, immutable: true },
    storeName: { type: String, default: 'UNIQUE MOBILE PLACE' },
    storeLogo: { type: String, default: '' },
    tagline: { type: String, default: 'Smartphones, accessories & more' },
    phone: { type: String, default: '' },
    whatsapp: { type: String, default: '' },
    email: { type: String, default: '' },
    address: { type: String, default: '' },
    city: { type: String, default: '' },
    currency: { type: String, default: 'PKR' },
    shippingFee: { type: Number, default: 250, min: 0 },
    freeShippingThreshold: { type: Number, default: 50000, min: 0 },
    taxRate: { type: Number, default: 0, min: 0, max: 100 },
    announcementText: {
      type: String,
      default: 'Welcome to UNIQUE MOBILE PLACE — Smartphones & Accessories at the best prices',
    },
    announcementEnabled: { type: Boolean, default: true },
    heroTitle: { type: String, default: 'Latest Smartphones & Accessories, All in One Place' },
    heroSubtitle: {
      type: String,
      default: 'Smartphones, earbuds, chargers and everyday mobile essentials from the brands you trust.',
    },
    heroPrimaryText: { type: String, default: 'Shop Now' },
    heroPrimaryLink: { type: String, default: '/shop' },
    heroSecondaryText: { type: String, default: 'Explore Products' },
    heroSecondaryLink: { type: String, default: '/shop?sort=latest' },
    heroImage: { type: String, default: '' },
    footerText: {
      type: String,
      default: 'Your trusted destination for smartphones, accessories and mobile essentials.',
    },
    socialLinks: {
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      tiktok: { type: String, default: '' },
      youtube: { type: String, default: '' },
    },
    codEnabled: { type: Boolean, default: true },
    onlinePaymentEnabled: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('StoreSettings', storeSettingsSchema);
