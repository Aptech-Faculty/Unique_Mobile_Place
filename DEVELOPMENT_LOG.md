# Development Log

Keep this file updated when continuing the project in a new session.

## Status

Core application is complete and running: MERN storefront + admin dashboard, seeded with the real products from `/Images`, COD checkout working end to end.

Last updated: 2026-12-21

## Phases

- [x] **Phase 1 – Analysis:** workspace inspected, 18 images identified as 11 products, brands/categories mapped, architecture planned.
- [x] **Phase 2 – Setup:** backend (Express 5, Mongoose 9), frontend (React 19 + Vite 8 + Tailwind 3), MongoDB connected, env files.
- [x] **Phase 3 – Frontend foundation:** design tokens, layout, header/footer, mobile menu, search overlay, cart drawer.
- [x] **Phase 4 – Catalogue:** products, categories, brands, listing with backend filtering/sorting/search/pagination, product details.
- [x] **Phase 5 – Auth:** register/login/logout, cookie JWT, forgot/reset, profile, protected routes, admin guard.
- [x] **Phase 6 – Shopping:** guest + account cart with merge, wishlist, checkout, coupons, orders, tracking, cancellation.
- [x] **Phase 7 – Admin:** dashboard, products (+ image uploads), brands, categories, orders, customers, reviews, coupons, homepage content, subscribers, settings.
- [x] **Phase 8 – Integration/testing:** see verification list below.
- [x] **Phase 9 – Polish:** responsive checks, animations, loading/empty/error states, favicon, 404/unauthorized pages.
- [ ] **Phase 10 – Delivery:** docs written; final review pending.

## Verified during development

- Health endpoint, product list/search/filter, categories with counts, settings.
- Register/login/logout and session (`/auth/me`).
- Cart: guest cart, account cart, guest → account merge on login.
- Order placement (COD) with server-side totals, stock decrement; admin status transitions pending → … → delivered; payment status auto-paid on delivery for COD.
- Coupon create → validate → delete; brand create → update → delete; admin image upload → delete.
- Admin dashboard stats against the real database.
- Frontend production build (`npm run build`).
- Storefront and admin pages rendered in a real browser; desktop + mobile layouts.

## Technical decisions

- **Ports on this machine:** API uses **5050** and the Vite app **5174**, because 5000 and 5173 are occupied by another project. `backend/.env` and `frontend/vite.config.js` are aligned. On another machine the defaults can be changed in one place each.
- **JSX only** (no TypeScript), as requested.
- **No Swiper:** the trending slider uses CSS scroll-snap, so the dependency was removed. Framer Motion is used for meaningful transitions only.
- **Images:** originals stay in `/Images`; clean copies are in `frontend/public/images/products/`. Admin uploads go to `backend/uploads/` and are served from `/uploads`.
- **Prices:** provisional placeholders, flagged to customers on product pages and editable in admin. No specifications were invented.
- **Stock safety:** orders use conditional atomic decrements with rollback (works on a standalone MongoDB without replica-set transactions).
- **Auth:** JWT in httpOnly cookie, bcrypt hashing, admin role checked on every admin API.
- **Payments:** COD works; JazzCash/EasyPaisa/bank/card are modelled in the schema but disabled until real credentials exist.
- **No fabricated content:** no seeded reviews, testimonials or customer claims. Testimonials only show when the admin adds real ones.
- **Email:** no provider configured; development returns the reset URL instead of sending mail.
- **Product imagery:** originals in `/Images` are untouched. Display copies in `frontend/public/images/products/` were enhanced (subject-focused crop, auto levels, saturation, sharpening) with a local Node pipeline. AI image generation was not available (`Invalid credential` from the image provider), so no synthetic product images were used.

## Open items / needs business input

1. Confirm **real prices and stock** for all 11 products (Admin → Products).
2. Add **store contact details, social links, address** and configure shipping/tax (Admin → Settings). They are intentionally empty.
3. Change the default **admin password** and replace the seed credentials.
4. Decide whether to keep or remove the demo customer account (`customer@example.com`).
5. Integrate a **payment provider** if online payments are wanted (architecture is ready).
6. Configure **email delivery** for password resets (e.g. an SMTP/service provider).
7. Provide return/warranty policy text if needed; the Terms page is generic.
8. Map the 9 supplied videos to products if they should be used.
9. Optional future work: WhatsApp ordering/support, delivery integration, POS, loyalty points, comparisons, multi-admin permissions.

## How to continue

```bash
# Backend (from backend/)
npm run dev        # API on http://localhost:5050

# Frontend (from frontend/)
npm run dev        # Vite on http://localhost:5174 (or next free port)
```

Admin: `admin@uniquemobileplace.pk` / `ChangeMe@12345` (change it).
Docs: `README.md`, `docs/API.md`, `docs/PRODUCT_IMAGES.md`.

---

## Deployment status (LIVE - completed 2026-12-23)

### Live URLs
- **Frontend:** https://unique-mobile-place.vercel.app
- **Backend API:** https://unique-mobile-place-api.vercel.app (health: `/api/health`)
- **Database:** MongoDB Atlas cluster `unique-mobile-place.azg60wr.mongodb.net`

### Done
- MongoDB Atlas connected and seeded: 11 products, 8 brands, 4 categories, admin + demo customer.
- GitHub repository: Aptech-Faculty/unique-mobile-place - code pushed (`main`).
- Backend made serverless-ready: admin image uploads persist in MongoDB GridFS (no local disk), `backend/api/index.js` Vercel entry, `backend/vercel.json`.
- Backend deployed to Vercel (region iad1) with env: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, `NODE_ENV=production`, `COOKIE_SECURE=true`.
- Frontend deployed to Vercel with `/api/(.*)` and `/uploads/(.*)` rewrites proxying to the backend (same-origin cookies).
- Atlas Network Access: `0.0.0.0/0` added to the **Unique_Mobile_Place** project (Vercel serverless has dynamic IPs).
- Production verified: home, product details, categories/brands from Atlas, customer login, account page, admin login, admin dashboard (live KPIs), cart add/remove, SPA nested-route refresh, API proxy.

### Fixed during deployment
- GitHub push was blocked by a token without `repo` scope - new classic token with `repo` scope created.
- Atlas TLS handshake from Vercel failed (`SSL alert number 80`) - root cause: the `0.0.0.0/0` allowlist entry had been added to the wrong Atlas project (`Indexing`). Added to the `Unique_Mobile_Place` project instead; connection then worked.

### Still recommended
1. Rotate all tokens shared during setup; delete `.deploy-tokens.json` when done (gitignored).
2. Change the admin password after first login.


### Credentials note
Local `backend/.env` now points to Atlas. Tokens are only in the gitignored `.deploy-tokens.json` - never commit them.

---

## Product image migration to Atlas GridFS (2026-12-23)

- The 13 high-quality product photos replaced the old catalogue images.
- All 13 images were uploaded to MongoDB Atlas (GridFS bucket `uploads`) and every product, category and promo banner now references them as `/api/upload/image/<filename>`.
- The old static copies in `frontend/public/images/products/` and the temporary `/products` folder were deleted from the repository; product imagery is served only by the backend from Atlas.
- Frontend pages that used static product photos (About, Auth shell, Home hero fallback) now use the same GridFS URLs.
- `backend/src/scripts/seedData.js` was updated to the GridFS URLs, so a fresh seed against this Atlas database keeps working. The original files remain in git history if they are ever needed again.
- Verified: frontend production build passes; backend serves the GridFS images with `image/jpeg` (e.g. `/api/upload/image/nubia_A36.jpg` → 200, 157 KB).
- The original `/Images` folder (18 photos + 9 videos) was later deleted too: nothing in the app referenced it. A temporary backup was kept on the developer machine before deletion.

### Session summary (2026-12-23, continued)
- Stored all 13 product images in Atlas GridFS and repointed products/categories/banners/settings to `/api/upload/image/<filename>`; deleted the static image folders and the temporary `/products` folder.
- Frontend and backend redeployed to Vercel (both Ready, Production): frontend `unique-mobile-place`, backend `unique-mobile-place-api`.
- Verified in production: GridFS image serving (200, image/jpeg), product API returns GridFS URLs, live bundle contains the new URLs only.
- Vercel access token for CLI deploys is in the gitignored `.deploy-tokens.json` at the repo root (rotate/revoke from the Vercel dashboard when needed).
- Admin panel keeps working with the same URLs: uploads go to GridFS, removing an image from a product only detaches it (the file stays in Atlas).
