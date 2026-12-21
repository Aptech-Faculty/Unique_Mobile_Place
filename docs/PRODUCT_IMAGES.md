# Product Image Inventory

Source folder: `C:\Users\Muhammad Usaid\Documents\Unique_Mobile_Place\Images`
Originals are **never modified**. Copies used by the site live in `frontend/public/images/products/`.

18 photos → **11 unique products**. Duplicate shots are grouped as gallery images of the same product.

| # | Original file(s) | Copied as | Brand | Product | Type | Model |
|---|---|---|---|---|---|---|
| 1 | `WhatsApp Image 2026-12-21 at 1.13.56 AM.jpeg` | `sovo-gamo-sbt-922-1.jpeg` | SOVO | GAMO Series Wireless Gaming Earbuds | Earbuds | SBT-922 |
| 2 | `…1.13.57 AM (1).jpeg`, `…1.13.57 AM.jpeg` | `sovo-beat-sbs-505-1.jpeg`, `sovo-beat-sbs-505-2.jpeg` | SOVO | BEAT Wireless Speaker | Speaker | SBS-505 |
| 3 | `…1.13.59 AM (1).jpeg` | `apple-usb-c-lightning-cable-1.jpeg` | Apple | USB-C to Lightning Cable (1 m) | Cable | — |
| 4 | `…1.13.59 AM.jpeg`, `…1.14.00 AM (1).jpeg`, `…1.14.00 AM.jpeg` | `apple-usb-c-20w-adapter-1.jpeg`, `-2`, `-3` | Apple | USB-C 20W Power Adapter | Charger | 20W |
| 5 | `…1.14.01 AM (1).jpeg` | `zictro-jogo-pro-1.jpeg` | ZICTRO | JOGo PRO Gaming Earbuds | Earbuds | JOGo PRO |
| 6 | `…1.14.01 AM.jpeg` | `zictro-nova-pro-1.jpeg` | ZICTRO | NOVA PRO Earbuds | Earbuds | NOVA PRO |
| 7 | `…1.14.07 AM (1).jpeg`, `…1.14.07 AM.jpeg` | `nubia-a36-1.jpeg`, `nubia-a36-2.jpeg` | nubia | A36 Smartphone | Smartphone | A36 |
| 8 | `…1.14.07 AM (2).jpeg`, `…1.14.08 AM.jpeg` | `redmi-note-14-1.jpeg`, `redmi-note-14-2.jpeg` | Xiaomi (Redmi) | Redmi Note 14 Smartphone | Smartphone | Note 14 |
| 9 | `…1.14.11 AM (1).jpeg`, `…1.14.11 AM.jpeg`, `…1.14.14 AM.jpeg` | `samsung-galaxy-a07-1.jpeg`, `-2`, `-3` | Samsung | Galaxy A07 Smartphone | Smartphone | Galaxy A07 |
| 10 | `…1.14.32 AM.jpeg` | `realme-note-60x-1.jpeg` | realme | Note 60x Smartphone | Smartphone | Note 60x |
| 11 | `…1.14.34 AM.jpeg` | `itel-a100c-1.jpeg` | itel | A100C Smartphone | Smartphone | A100C |

## Derived categories

- **Smartphones** (5): nubia A36, Redmi Note 14, Samsung Galaxy A07, realme Note 60x, itel A100C
- **Earbuds** (3): SOVO GAMO SBT-922, ZICTRO JOGo PRO, ZICTRO NOVA PRO
- **Chargers & Cables** (2): Apple 20W adapter, Apple USB-C to Lightning cable
- **Speakers** (1): SOVO BEAT SBS-505

## Display enhancements

The copies in `frontend/public/images/products/` were enhanced for the web storefront while the originals stay untouched in `Images/`:

- subject-focused crop derived from a background-removal mask (less shop clutter, product fills the frame),
- automatic white/black level correction,
- slight saturation boost and unsharp-mask sharpening,
- resized to a web-friendly maximum of 1200 px.

The process is repeatable: keep the originals and regenerate the display copies any time.

## Videos (not used)

9 MP4 clips are present in the source folder. Their content cannot be visually verified with the available tooling, so they were **not** mapped to products or copied into the app. They remain untouched in `Images/`. If you want them on product pages, tell us which product each clip belongs to.

## Product identity rules used

- Brand and product names come from the packaging in the photo.
- No invented model numbers. Where no model is printed (Apple accessories), the model field is empty.
- Specifications come only from text visible on the packaging.
- Where a fact was not visible, the field is left empty rather than guessed.
- Prices and stock are clearly marked provisional placeholders (`dataNote`) and are editable in the admin dashboard.
