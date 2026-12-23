// Product catalogue seeded from the actual images supplied in /Images.
// Every product below was identified from the photo of its retail box.
// Prices and stock are PLACEHOLDERS (clearly marked in dataNote) and must be
// verified and updated from the admin dashboard before going live.

// Images live in MongoDB Atlas (GridFS bucket "uploads") and are served by the
// backend at /api/upload/image/<filename>.
const img = (filename) => `/api/upload/image/${filename}`;

export const brands = [
  { name: 'SOVO', description: 'Pakistani mobile accessories brand.' },
  { name: 'Apple', description: 'Apple accessories for iPhone and iPad.' },
  { name: 'ZICTRO', description: 'Audio accessories brand.' },
  { name: 'nubia', description: 'Smartphone brand by ZTE.' },
  { name: 'Xiaomi', description: 'Parent brand of Redmi smartphones.' },
  { name: 'Samsung', description: 'Samsung Galaxy smartphones.' },
  { name: 'realme', description: 'realme smartphones.' },
  { name: 'itel', description: 'itel smartphones.' },
];

export const categories = [
  {
    name: 'Smartphones',
    description: 'Latest smartphones from the brands you trust.',
    image: img('nubia_A36.jpg'),
  },
  {
    name: 'Earbuds',
    description: 'Wireless earbuds for music, calls and gaming.',
    image: img('gamo.jpg'),
  },
  {
    name: 'Chargers & Cables',
    description: 'Fast chargers, adapters and durable cables.',
    image: img('usb_c_20W_power_adapter_green.jpg'),
  },
  {
    name: 'Speakers',
    description: 'Portable Bluetooth speakers.',
    image: img('beat.jpg'),
  },
];

export const products = [
  {
    name: 'SOVO GAMO Series Wireless Gaming Earbuds',
    brand: 'SOVO',
    category: 'Earbuds',
    model: 'SBT-922',
    price: 4500,
    stock: 10,
    isFeatured: true,
    isTrending: true,
    images: [img('gamo.jpg')],
    description:
      'SOVO GAMO Series wireless gaming earbuds (SBT-922) with ENC noise reduction, four microphones and a dedicated gaming mode. Tap four times to switch to game mode.',
    specifications: [
      { label: 'Microphones', value: 'Four microphones' },
      { label: 'Noise Reduction', value: 'ENC (Environmental Noise Cancellation)' },
      { label: 'Mode', value: 'Gaming mode' },
      { label: 'Series', value: 'GAMO Series' },
    ],
  },
  {
    name: 'SOVO BEAT Wireless Speaker',
    brand: 'SOVO',
    category: 'Speakers',
    model: 'SBS-505',
    price: 3800,
    stock: 10,
    isFeatured: true,
    images: [img('beat.jpg')],
    description:
      'SOVO BEAT portable wireless speaker (SBS-505) with Bluetooth 5.4, TF card support and a 2000mAh battery for up to 4 hours of music time.',
    specifications: [
      { label: 'Bluetooth', value: '5.4' },
      { label: 'Music Time', value: 'Up to 4 hours' },
      { label: 'Battery', value: '2000mAh' },
      { label: 'Speaker', value: '2.5 inch' },
      { label: 'Extras', value: 'TF card slot' },
    ],
  },
  {
    name: 'Apple USB-C to Lightning Cable (1 m)',
    brand: 'Apple',
    category: 'Chargers & Cables',
    model: '',
    price: 6500,
    stock: 10,
    isFeatured: true,
    images: [img('usb_c_to_lightning.jpg')],
    description:
      'Apple USB-C to Lightning cable, 1 metre, for charging and syncing compatible iPhone and iPad devices.',
    specifications: [{ label: 'Length', value: '1 m' }, { label: 'Connectors', value: 'USB-C to Lightning' }],
  },
  {
    name: 'Apple USB-C 20W Power Adapter',
    brand: 'Apple',
    category: 'Chargers & Cables',
    model: '',
    price: 5500,
    stock: 10,
    isFeatured: true,
    isTrending: true,
    images: [
      img('usb_c_20W_power_adapter_green.jpg'),
      img('usb_c_20W_power_adapter_red.jpg'),
      img('usb_c_20W_power_adapter_green.jpg'),
    ],
    description: 'Apple 20W USB-C power adapter for fast charging compatible iPhone and iPad models.',
    specifications: [
      { label: 'Power', value: '20W' },
      { label: 'Port', value: 'USB-C' },
      { label: 'NFC', value: 'Supported' },
    ],
  },
  {
    name: 'ZICTRO JOGo PRO Gaming Earbuds',
    brand: 'ZICTRO',
    category: 'Earbuds',
    model: 'JOGo PRO',
    price: 3500,
    stock: 10,
    isTrending: true,
    images: [img('zictro_jogo_pro.jpg')],
    description:
      'ZICTRO JOGo PRO gaming earbuds with 40ms ultra-low latency, InstaCharge technology, up to 6 hours music time and IPX5 sweat resistance.',
    specifications: [
      { label: 'Latency', value: '40ms ultra-low latency' },
      { label: 'Music Time', value: 'Up to 6 hours' },
      { label: 'Water Resistance', value: 'IPX5 sweat resistant' },
      { label: 'Charging', value: 'InstaCharge technology' },
      { label: 'Warranty', value: '12 months (as printed on box)' },
    ],
  },
  {
    name: 'ZICTRO NOVA PRO Earbuds',
    brand: 'ZICTRO',
    category: 'Earbuds',
    model: 'NOVA PRO',
    price: 3000,
    stock: 10,
    images: [img('zictro_nova_pro.jpg')],
    description:
      'ZICTRO NOVA PRO earbuds with quad-mic ENC, up to 7 hours music time, IPX6 splash resistance and rapid charge technology.',
    specifications: [
      { label: 'Microphones', value: 'Quad mic ENC' },
      { label: 'Music Time', value: 'Up to 7 hours' },
      { label: 'Water Resistance', value: 'IPX6 splash resistant' },
      { label: 'Charging', value: 'Rapid charge technology' },
      { label: 'Warranty', value: '12 months (as printed on box)' },
    ],
  },
  {
    name: 'nubia A36 Smartphone',
    brand: 'nubia',
    category: 'Smartphones',
    model: 'A36',
    price: 44999,
    stock: 5,
    isFeatured: true,
    images: [img('nubia_A36.jpg'), img('nubia_A36.jpg')],
    description:
      'nubia A36 smartphone with a 6.75-inch display. Colour shown in the photo: light blue. Full specifications will be published once confirmed.',
    specifications: [
      { label: 'Display', value: '6.75 inch' },
      { label: 'Claimed', value: '50 months smooth performance (as printed on box)' },
    ],
  },
  {
    name: 'Redmi Note 14 Smartphone',
    brand: 'Xiaomi',
    category: 'Smartphones',
    model: 'Note 14',
    price: 49999,
    stock: 5,
    isFeatured: true,
    isTrending: true,
    images: [img('redmi_note14.jpg'), img('redmi_note14.jpg')],
    description:
      'Redmi Note 14 smartphone from Xiaomi, shown in Midnight Black. Full specifications will be published once confirmed.',
    specifications: [],
  },
  {
    name: 'Samsung Galaxy A07 Smartphone',
    brand: 'Samsung',
    category: 'Smartphones',
    model: 'Galaxy A07',
    price: 29999,
    stock: 5,
    isFeatured: true,
    images: [
      img('galaxy_A07-blue.jpg'),
      img('galaxy_A07_black.jpg'),
      img('galaxy_A07_blue.jpg'),
    ],
    description:
      'Samsung Galaxy A07 smartphone. Full specifications will be published once confirmed by the store.',
    specifications: [],
  },
  {
    name: 'realme Note 60x Smartphone',
    brand: 'realme',
    category: 'Smartphones',
    model: 'Note 60x',
    price: 27999,
    stock: 5,
    images: [img('note_60X.jpg')],
    description:
      'realme Note 60x smartphone with a 5000mAh battery, 64GB storage and ArmorShell protection. Colour shown: green.',
    specifications: [
      { label: 'Memory', value: '12GB (dynamic) + 64GB (as printed on box)' },
      { label: 'Battery', value: '5000mAh' },
      { label: 'Protection', value: 'Dust & water resistant, ArmorShell Protection' },
    ],
  },
  {
    name: 'itel A100C Smartphone',
    brand: 'itel',
    category: 'Smartphones',
    model: 'A100C',
    price: 16999,
    stock: 5,
    images: [img('itel_A100C.jpg')],
    description:
      'itel A100C smartphone with a 6.6-inch 90Hz display, 64GB storage and DTS sound. Colour shown: light blue.',
    specifications: [
      { label: 'Display', value: '6.6 inch, 90Hz' },
      { label: 'Memory', value: '6GB (2+4GB RAM) + 64GB ROM' },
      { label: 'Audio', value: 'DTS sound' },
      { label: 'Extras', value: 'IR remote control' },
      { label: 'Build', value: 'MIL-STD 810H (as printed on box)' },
    ],
  },
];

export const dataNote =
  'Price and stock shown are provisional placeholders. Please confirm the final price and availability with the store.';

// Generic storefront promo content (not an offer, not customer content).
// It can be edited or removed from Admin → Homepage content.
export const banners = [
  {
    title: 'Accessories for every device',
    subtitle: 'Chargers · Cables · Audio',
    description: 'Browse chargers, cables, earbuds and speakers from the brands you trust.',
    image: img('usb_c_20W_power_adapter_green.jpg'),
    link: '/shop',
    buttonText: 'Shop accessories',
    placement: 'promo',
    isActive: true,
    sortOrder: 0,
  },
];
