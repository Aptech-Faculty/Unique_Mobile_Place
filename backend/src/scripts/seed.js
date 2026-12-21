import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../config/db.js';
import Brand from '../models/Brand.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import StoreSettings from '../models/StoreSettings.js';
import Banner from '../models/Banner.js';
import { brands, categories, products, banners, dataNote } from './seedData.js';
import { slugify, generateSku } from '../utils/helpers.js';

async function seed() {
  await connectDB();

  // Brands
  const brandMap = {};
  for (const b of brands) {
    const doc = await Brand.findOneAndUpdate(
      { slug: slugify(b.name) },
      { $setOnInsert: { ...b, slug: slugify(b.name), isActive: true } },
      { upsert: true, returnDocument: 'after' }
    );
    brandMap[b.name] = doc;
  }
  console.log(`Brands ready: ${Object.keys(brandMap).length}`);

  // Categories
  const categoryMap = {};
  for (const c of categories) {
    const doc = await Category.findOneAndUpdate(
      { slug: slugify(c.name) },
      { $setOnInsert: { ...c, slug: slugify(c.name), isActive: true } },
      { upsert: true, returnDocument: 'after' }
    );
    categoryMap[c.name] = doc;
  }
  console.log(`Categories ready: ${Object.keys(categoryMap).length}`);

  // Products (never overwrite existing records - admin edits are preserved)
  let created = 0;
  let skipped = 0;
  for (const p of products) {
    const slug = slugify(p.name);
    const exists = await Product.findOne({ slug });
    if (exists) {
      skipped += 1;
      continue;
    }
    const brand = brandMap[p.brand];
    const category = categoryMap[p.category];
    if (!brand || !category) {
      console.warn(`Skipping ${p.name}: missing brand/category`);
      continue;
    }
    await Product.create({
      name: p.name,
      slug,
      brand: brand._id,
      category: category._id,
      model: p.model || '',
      sku: generateSku(p.name, p.model),
      description: p.description,
      images: p.images,
      price: p.price,
      discountPrice: null,
      finalPrice: p.price,
      specifications: p.specifications || [],
      stock: p.stock ?? 10,
      isFeatured: !!p.isFeatured,
      isTrending: !!p.isTrending,
      isActive: true,
      dataNote,
    });
    created += 1;
  }
  console.log(`Products: ${created} created, ${skipped} already existed (left untouched)`);

  // Default promotional banners (skipped if one with the same title exists)
  for (const banner of banners) {
    const exists = await Banner.findOne({ title: banner.title, placement: banner.placement });
    if (!exists) await Banner.create(banner);
  }
  console.log('Promo banners ready');

  // Store settings
  const settings = await StoreSettings.findOne({ singletonKey: 'store' });
  if (!settings) await StoreSettings.create({ singletonKey: 'store' });
  console.log('Store settings ready');

  // Admin account
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@uniquemobileplace.pk').toLowerCase();
  const admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    await User.create({
      fullName: process.env.ADMIN_NAME || 'Store Administrator',
      email: adminEmail,
      phone: process.env.ADMIN_PHONE || '03001234567',
      password: process.env.ADMIN_PASSWORD || 'ChangeMe@12345',
      role: 'admin',
    });
    console.log(`Admin account created: ${adminEmail}`);
    if (!process.env.ADMIN_PASSWORD) console.log('  Default password: ChangeMe@12345  (change it after first login!)');
  } else if (admin.role !== 'admin') {
    console.warn(`User ${adminEmail} exists but is not an admin. Escalate manually if intended.`);
  } else {
    console.log(`Admin account already exists: ${adminEmail}`);
  }

  // Optional demo customer
  if (process.env.SEED_DEMO_CUSTOMER === 'true') {
    const email = (process.env.DEMO_CUSTOMER_EMAIL || 'customer@example.com').toLowerCase();
    if (!(await User.findOne({ email }))) {
      await User.create({
        fullName: 'Demo Customer',
        email,
        phone: '03001112223',
        password: process.env.DEMO_CUSTOMER_PASSWORD || 'Customer@12345',
        role: 'customer',
      });
      console.log(`Demo customer created: ${email}`);
    }
  }

  console.log('\nSeed complete.');
  await disconnectDB();
  await mongoose.connection.close().catch(() => {});
  process.exit(0);
}

seed().catch(async (err) => {
  console.error('Seed failed:', err);
  await disconnectDB().catch(() => {});
  process.exit(1);
});
