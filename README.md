# UNIQUE MOBILE PLACE

A complete MERN-stack e-commerce application for a mobile-phone and accessories store, built with the provided product photos as the real catalogue.

- **Frontend:** React 19 (JSX only, no TypeScript) + Vite + Tailwind CSS + React Router + Axios + Framer Motion + Recharts
- **Backend:** Node.js + Express 5 + MongoDB + Mongoose + JWT (httpOnly cookie) + bcrypt + Multer + express-validator + Helmet + rate limiting
- **Brand:** primary `#15D8B3`, white, dark ink `#171717`

---

## Features

### Customer storefront
- Homepage: hero, dynamic categories, featured products, brand strip, trending products, admin-managed promo banners, trust section, testimonials (only when real content exists), newsletter.
- Shop with **server-side** search, filters (brand, category, price, availability, on-sale), sorting and pagination.
- Product details: image gallery, stock-aware quantity, wishlist, specs, reviews, related products.
- Cart for guests (localStorage) that **merges into the account cart** on login; server-validated prices and stock.
- Wishlist, checkout with saved addresses, coupons, COD, order confirmation and tracking.
- Customer account: overview, profile, orders, order details + cancellation, wishlist, addresses, password change.
- Auth: register, login, logout, forgot/reset password.

### Admin dashboard (`/admin`)
- Live KPIs and charts from MongoDB (Recharts): revenue, orders, customers, products, pending/delivered, low stock, 6-month sales, order status, category performance, top sellers.
- Products: create/edit/delete, multi-image gallery with uploads, pricing, discount, stock, specs, brand/category, featured/trending/active flags.
- Brands and categories with delete protection when products reference them.
- Orders: search/filter, details, guarded status transitions, payment status, stock restore on cancellation.
- Customers, review moderation, coupons, homepage content (hero, announcement, banners, testimonials), newsletter subscribers, store settings.

---

## Project structure

```
Unique_Mobile_Place/
├── backend/
│   ├── src/
│   │   ├── config/          # MongoDB connection
│   │   ├── controllers/     # request handlers
│   │   ├── middleware/      # auth, admin, validation, uploads, errors
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # REST routes
│   │   ├── scripts/         # seed + seed data (image → product mapping)
│   │   ├── services/        # pricing, settings
│   │   ├── utils/           # helpers, ApiError
│   │   ├── validators/      # express-validator chains
│   │   ├── app.js
│   │   └── server.js
│   ├── uploads/             # admin-uploaded images (runtime)
│   └── .env.example
├── frontend/
│   ├── public/images/products/   # product photos copied from /Images
│   └── src/
│       ├── admin/           # admin pages (lazy-loaded)
│       ├── components/      # common, store, admin
│       ├── context/         # Auth, Cart, Wishlist, Settings, Toast
│       ├── hooks/
│       ├── layouts/         # Store, Account, Admin
│       ├── pages/           # storefront + account pages
│       ├── routes/          # ProtectedRoute, AdminRoute
│       ├── services/        # Axios API layer
│       ├── styles/
│       └── utils/
├── Images/                  # original supplied images (untouched)
└── docs/
```

---

## Requirements

- Node.js 20+ (developed on Node 26)
- MongoDB running locally, or a MongoDB Atlas URI
- npm

On Windows PowerShell, if `npm` is blocked by the execution policy, use `npm.cmd`.

---

## Setup

### 1. Backend

```bash
cd backend
npm install
copy .env.example .env        # Windows
# cp .env.example .env       # macOS/Linux
npm run seed                 # imports products, brands, categories, admin, demo customer
npm run dev                  # http://localhost:5050
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                  # http://localhost:5173 (Vite picks the next free port if busy)
```

The Vite dev server proxies `/api` and `/uploads` to `http://localhost:5050`.

### Production build

```bash
cd frontend && npm run build
cd ../backend && NODE_ENV=production npm start
```

In production the Express server serves `frontend/dist` automatically when it exists.

---

## Environment variables (`backend/.env`)

| Variable | Purpose | Example |
|---|---|---|
| `PORT` | API port | `5050` |
| `NODE_ENV` | environment | `development` |
| `CLIENT_URL` | allowed origin(s), comma separated | `http://localhost:5173` |
| `MONGO_URI` | MongoDB connection | `mongodb://127.0.0.1:27017/uniquemobileplace` |
| `JWT_SECRET` | token signing secret | long random string |
| `JWT_EXPIRES_IN` | session length | `7d` |
| `COOKIE_SECURE` | force secure cookies | `false` locally |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PHONE`, `ADMIN_PASSWORD` | initial admin created by the seed | see `.env.example` |
| `SEED_DEMO_CUSTOMER`, `DEMO_CUSTOMER_EMAIL`, `DEMO_CUSTOMER_PASSWORD` | optional demo customer | `true` |

Frontend optionally supports `VITE_API_URL` (default `/api`) and `VITE_API_ORIGIN` (for uploaded images when the API is on another domain).

> **Never commit a real `.env`.** It is already gitignored.

---

## Initial admin account

Created by `npm run seed` from the environment values:

- Email: `admin@uniquemobileplace.pk`
- Password: `ChangeMe@12345` (default in `.env.example`)

**Change this password after your first login** (Admin → account / My account → Change password). Public registration can never create an admin.

---

## Seeding and resetting

`npm run seed` is idempotent: existing products are left untouched, so admin edits are preserved.

To start from scratch (deletes all store data):

```bash
cd backend
node --input-type=module -e "import mongoose from 'mongoose'; await mongoose.connect('mongodb://127.0.0.1:27017/uniquemobileplace'); await mongoose.connection.dropDatabase(); await mongoose.disconnect();"
npm run seed
```

---

## Product catalogue and images

The catalogue was built from the 18 photos in `Images/`: 11 unique products, all mapped in [`docs/PRODUCT_IMAGES.md`](docs/PRODUCT_IMAGES.md). Originals are untouched; copies live in `frontend/public/images/products/` with clean filenames.

Brands identified: SOVO, Apple, ZICTRO, nubia, Xiaomi (Redmi), Samsung, realme, itel.

> **Placeholder data:** prices and stock for the imported products are provisional placeholders and each product carries a customer-visible note saying so. Update them in the admin dashboard. Descriptions and specs contain only details readable from the packaging.

---

## Documentation

- [`docs/API.md`](docs/API.md) – REST API reference
- [`docs/PRODUCT_IMAGES.md`](docs/PRODUCT_IMAGES.md) – image inventory and mapping
- [`DEVELOPMENT_LOG.md`](DEVELOPMENT_LOG.md) – completed phases, decisions, what is left

---

## What is intentionally not finished

These need real business credentials/decisions before they can be real features (see the development log):

- Online payments (JazzCash, EasyPaisa, bank, card) – COD is fully working; other methods are blocked until a provider is integrated.
- Password-reset **email delivery** – tokens work, but no email provider is configured.
- Store contact details, social links, shipping/tax configuration – editable from Admin → Settings once the business confirms them.
- WhatsApp ordering/support, delivery integration, POS, loyalty points – future extensions.
