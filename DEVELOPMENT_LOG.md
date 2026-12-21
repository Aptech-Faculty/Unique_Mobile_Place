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

## Deployment status (paused 2026-12-21)

### Done
- MongoDB Atlas connected and seeded: 11 products, 8 brands, 4 categories, admin + demo customer.
- GitHub repository created: Aptech-Faculty/unique-mobile-place (private).
- Local git repo initialized; 2 commits on branch `main`.
- Backend made serverless-ready: admin image uploads now persist in MongoDB GridFS (no local disk), `backend/api/index.js` Vercel entry, `backend/vercel.json`.
- `frontend/vercel.json` created (SPA rewrites).
- Header/footer logo now reads `storeLogo` / `storeName` from settings.
- Vercel access token verified (user `uaaptechfaculty-2409`).

### Pending (continue tomorrow)
1. Push to GitHub - blocked: the fine-grained GitHub token has no access to the new private repo. Grant the token access to the repo (or use a token with `repo` scope / the browser session).
2. Deploy `backend/` to Vercel (set env: MONGO_URI, JWT_SECRET, JWT_EXPIRES_IN, CLIENT_URL, NODE_ENV=production, COOKIE_SECURE=true).
3. Add `/api/(.*)` rewrite in `frontend/vercel.json` pointing to the deployed API, then deploy `frontend/` to Vercel.
4. Set backend `CLIENT_URL` to the live frontend URL and redeploy.
5. Verify live site: browse, login, cart, checkout, admin, logo.
6. Rotate all tokens shared during setup; delete `.deploy-tokens.json` when done (gitignored).

### Credentials note
Local `backend/.env` now points to Atlas. Tokens are only in the gitignored `.deploy-tokens.json` - never commit them.
