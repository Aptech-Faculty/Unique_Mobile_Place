# REST API Reference

Base URL: `http://localhost:5050/api`

All responses are JSON in the shape:

```json
{ "success": true, "message": "…", "data": { } }
```

Errors:

```json
{ "success": false, "message": "Human readable error", "details": [{ "field": "email", "message": "…" }] }
```

Authentication uses an **httpOnly `token` cookie** (also returned as `data.token`). Send `Authorization: Bearer <token>` if you prefer a header. Requests from the browser need `credentials: 'include'`.

Roles: `customer`, `admin`. Admin routes require both a valid session and the admin role.

---

## Auth `/auth`

| Method | Path | Auth | Body |
|---|---|---|---|
| POST | `/register` | public | `fullName, email, phone, password` |
| POST | `/login` | public | `email, password` |
| POST | `/logout` | public | – |
| GET | `/me` | user | – |
| PUT | `/profile` | user | `fullName?, email?, phone?` |
| PUT | `/password` | user | `currentPassword, newPassword` |
| POST | `/forgot-password` | public | `email` — in non-production the response includes `data.resetUrl` because email delivery is not configured |
| POST | `/reset-password/:token` | public | `password` |

## Users `/users`

| Method | Path | Auth | Body |
|---|---|---|---|
| GET | `/me/addresses` | user | – |
| POST | `/me/addresses` | user | `label, fullName, phone, address, city, postalCode, isDefault` |
| PUT | `/me/addresses/:addressId` | user | any address field |
| DELETE | `/me/addresses/:addressId` | user | – |

## Products `/products`

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/` | public | Query: `search, brand, category, minPrice, maxPrice, availability=in_stock\|out_of_stock, discount=true, featured=true, trending=true, sort=featured\|latest\|price_asc\|price_desc\|name_asc\|popular, page, limit` |
| GET | `/suggestions?q=` | public | Search suggestions (max 8) |
| GET | `/:slug` | public | Product + approved reviews + related products |
| GET | `/admin/list` | admin | Same filters + `isActive`, `lowStock=true` |
| GET | `/admin/:id` | admin | Single product by id |
| POST | `/` | admin | Product fields (see below) |
| PUT | `/:id` | admin | Partial update |
| DELETE | `/:id` | admin | Removes the product, cart and wishlist references |

Product fields: `name, brand (id), category (id), model, sku, description, images[], price, discountPrice, specifications[{label,value}], stock, lowStockThreshold, isFeatured, isTrending, isActive, dataNote`. `slug`, `sku` (when empty) and `finalPrice` are generated server-side.

## Brands `/brands` and Categories `/categories`

| Method | Path | Auth |
|---|---|---|
| GET | `/` | public (with `productCount`) |
| GET | `/admin/all` | admin |
| GET | `/:slug` | public |
| POST | `/` | admin (`name, description, logo/image, isActive`) |
| PUT | `/:id` | admin |
| DELETE | `/:id` | admin – rejected with 409 while products use it |

## Cart `/cart` (all require login)

| Method | Path | Body |
|---|---|---|
| GET | `/` | – (recalculates prices from the database) |
| POST | `/` | `productId, quantity` |
| POST | `/merge` | `items: [{ product, quantity }]` (guest cart merge) |
| PUT | `/:productId` | `quantity` (0 removes) |
| DELETE | `/:productId` | – |
| DELETE | `/` | – |

## Wishlist `/wishlist` (login)

`GET /`, `POST /:productId`, `DELETE /:productId`

## Orders `/orders` (login)

| Method | Path | Auth | Body |
|---|---|---|---|
| POST | `/` | user | `items:[{product,quantity}], shippingAddress{fullName,phone,email,address,city,postalCode,instructions}, paymentMethod, couponCode?` |
| GET | `/my?page&limit&status` | user | – |
| GET | `/my/:id` | user | – |
| PUT | `/my/:id/cancel` | user | `reason?` – only pending/confirmed |
| GET | `/admin/all?page&limit&status&paymentStatus&search` | admin | – |
| GET | `/admin/:id` | admin | – |
| PUT | `/admin/:id/status` | admin | `status?, paymentStatus?, note?` |

Status flow: `pending → confirmed → processing → shipped → delivered`; `cancelled` is allowed before shipping. Invalid transitions return 400. Cancelling restores stock.

Prices, discounts, shipping, tax and stock are always recalculated on the server. Stock is decremented atomically with rollback if any item fails.

## Reviews `/reviews`

| Method | Path | Auth | Body |
|---|---|---|---|
| GET | `/product/:productId?page&limit` | public | approved only |
| POST | `/product/:productId` | user | `rating (1-5), title?, comment` |
| GET | `/admin/all?page&limit&approved` | admin | – |
| PUT | `/admin/:id/approval` | admin | `isApproved?` (toggles when omitted) |
| DELETE | `/admin/:id` | admin | – |

A review gets `isVerifiedPurchase: true` when the reviewer has a non-cancelled order containing that product. Approving/deleting recalculates the product rating.

## Coupons `/coupons`

| Method | Path | Auth |
|---|---|---|
| POST | `/validate` (body `code, subtotal`) | public (preview only) |
| GET | `/` | admin |
| POST | `/` | admin |
| PUT | `/:id` | admin |
| DELETE | `/:id` | admin |

Coupon fields: `code, description, discountType (percentage|fixed), discountValue, minOrderAmount, maxDiscount, expiresAt, usageLimit, usedCount, isActive`.

## Newsletter `/newsletter`

`POST /subscribe` (public, `email`), `GET /` (admin), `DELETE /:id` (admin)

## Settings `/settings`

`GET /public`, `GET /admin` (admin), `PUT /admin` (admin)

Editable: `storeName, storeLogo, tagline, phone, whatsapp, email, address, city, currency, shippingFee, freeShippingThreshold, taxRate, announcementText, announcementEnabled, heroTitle, heroSubtitle, heroPrimaryText, heroPrimaryLink, heroSecondaryText, heroSecondaryLink, heroImage, footerText, socialLinks{facebook,instagram,tiktok,youtube}, codEnabled, onlinePaymentEnabled`.

## Content `/content`

Banners: `GET /banners/public?placement=`, `GET /banners/admin`, `POST /banners`, `PUT /banners/:id`, `DELETE /banners/:id`

Testimonials: `GET /testimonials/public`, `GET /testimonials/admin`, `POST /testimonials`, `PUT /testimonials/:id`, `DELETE /testimonials/:id`

## Admin `/admin` (admin)

| Method | Path | Notes |
|---|---|---|
| GET | `/dashboard` | KPIs, charts, recent orders, top products, category performance |
| GET | `/customers?page&limit&search&isActive` | with order count and spend |
| GET | `/customers/:id` | customer + orders |
| PUT | `/customers/:id/status` | `isActive` |

## Uploads `/upload` (admin)

| Method | Path | Notes |
|---|---|---|
| POST | `/image` | multipart field `image`, JPEG/PNG/WEBP/GIF ≤ 5 MB → `{ url: "/uploads/…" }` |
| DELETE | `/image?url=` | deletes an uploaded file |

Uploaded files are served from `/uploads`.

## Other

`GET /health` → `{ success: true, message: "UNIQUE MOBILE PLACE API is running" }`
