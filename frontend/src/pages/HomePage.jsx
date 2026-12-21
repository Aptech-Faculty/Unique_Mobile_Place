import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BadgeCheck, ChevronRight, CreditCard, Headset, PackageSearch, ShieldCheck, Truck } from 'lucide-react';
import { brandService, categoryService, settingsService, productService } from '../services/catalogService';
import { useSettings } from '../context/SettingsContext';
import SectionHeading from '../components/common/SectionHeading';
import ProductGrid from '../components/store/ProductGrid';
import ProductCard from '../components/store/ProductCard';
import NewsletterForm from '../components/store/NewsletterForm';
import RatingStars from '../components/common/RatingStars';
import { resolveImage } from '../utils/images';

const TRUST_POINTS = [
  { icon: ShieldCheck, title: 'Secure checkout', text: 'Protected accounts and server-validated orders.' },
  { icon: Truck, title: 'Cash on delivery', text: 'Pay when your order arrives at your door.' },
  { icon: PackageSearch, title: 'Order tracking', text: 'Follow every order from pending to delivered.' },
  { icon: Headset, title: 'Customer support', text: 'Reach us by phone, email or WhatsApp.' },
];

function Section({ children, className = '' }) {
  return <section className={`section ${className}`}>{children}</section>;
}

export default function HomePage() {
  const { settings } = useSettings();
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [promoBanners, setPromoBanners] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const [catRes, brandRes, featuredRes, trendingRes, bannerRes] = await Promise.all([
          categoryService.list(),
          brandService.list(),
          productService.list({ featured: 'true', limit: 4 }),
          productService.list({ trending: 'true', limit: 8, sort: 'popular' }),
          settingsService.banners('promo'),
        ]);
        if (ignore) return;
        setCategories(catRes.data.data.categories);
        setBrands(brandRes.data.data.brands);
        setFeatured(featuredRes.data.data.products);
        setTrending(trendingRes.data.data.products);
        setPromoBanners(bannerRes.data.data.banners);
      } catch {
        // Sections stay empty on failure
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, []);

  const heroProduct = featured[0] || trending[0] || null;
  const heroImage = settings.heroImage || heroProduct?.images?.[0] || '/images/products/nubia-a36-1.jpeg';

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary-light/70 via-white to-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/20 blur-3xl" aria-hidden="true" />
        <div className="container-page grid items-center gap-10 py-10 lg:grid-cols-2 lg:py-16">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-white px-3.5 py-1.5 text-xs font-semibold text-primary-dark">
              <BadgeCheck className="h-3.5 w-3.5" /> Smartphones · Accessories · Trusted Brands
            </span>
            <h1 className="mt-5 max-w-xl font-display text-4xl font-semibold leading-[1.06] tracking-tight text-ink text-balance sm:text-5xl lg:text-6xl">
              {settings.heroTitle}
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted">{settings.heroSubtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={settings.heroPrimaryLink || '/shop'} className="btn-primary">
                {settings.heroPrimaryText || 'Shop Now'} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to={settings.heroSecondaryLink || '/shop?sort=latest'} className="btn-outline">
                {settings.heroSecondaryText || 'Explore Products'}
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3 text-xs font-medium text-muted">
              <span className="inline-flex items-center gap-1.5"><Truck className="h-4 w-4 text-primary-dark" /> Cash on Delivery</span>
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-primary-dark" /> Secure checkout</span>
              <span className="inline-flex items-center gap-1.5"><CreditCard className="h-4 w-4 text-primary-dark" /> Pay at your door</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative mx-auto w-full max-w-md"
          >
            <div className="relative overflow-hidden rounded-[2rem] border border-line bg-white shadow-soft">
              <div className="absolute left-5 top-5 z-10 rounded-full bg-ink px-3 py-1.5 text-[11px] font-semibold text-white">
                {heroProduct?.brand?.name || 'Latest arrivals'}
              </div>
              <img
                src={resolveImage(heroImage)}
                alt={heroProduct?.name || 'Featured mobile product'}
                className="aspect-[4/5] w-full object-contain p-8 pt-14"
              />
            </div>
            {heroProduct && (
              <div className="absolute -bottom-5 left-4 right-4 rounded-2xl border border-line bg-white/95 p-4 shadow-lift backdrop-blur">
                <p className="line-clamp-1 text-sm font-semibold">{heroProduct.name}</p>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-sm font-bold text-primary-dark">
                    Rs {Number(heroProduct.finalPrice).toLocaleString('en-PK')}
                  </span>
                  <Link to={`/product/${heroProduct.slug}`} className="inline-flex items-center gap-1 text-xs font-semibold text-ink hover:text-primary-dark">
                    View product <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* CATEGORIES */}
      {categories.length > 0 && (
        <Section className="container-page">
          <SectionHeading eyebrow="Browse by" title="Shop by category" action="/shop" actionLabel="All products" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((category, index) => (
              <motion.div
                key={category._id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <Link
                  to={`/shop?category=${category.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-white transition-all hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-surface">
                    <img
                      src={resolveImage(category.image)}
                      alt={category.name}
                      loading="lazy"
                      className="h-full w-full object-contain p-4 transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex items-center justify-between border-t border-line px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold">{category.name}</p>
                      <p className="text-xs text-muted">{category.productCount} product{category.productCount === 1 ? '' : 's'}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary-dark" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </Section>
      )}

      {/* FEATURED */}
      <Section className="container-page">
        <SectionHeading eyebrow="Hand picked" title="Featured products" action="/shop?sort=featured" />
        <ProductGrid products={featured} loading={loading} skeletonCount={4} emptyTitle="Featured products coming soon" emptyDescription="New featured products will appear here once added by the store." />
      </Section>

      {/* BRANDS STRIP */}
      {brands.length > 0 && (
        <div className="border-y border-line bg-surface">
          <div className="container-page flex flex-wrap items-center justify-center gap-2 py-6">
            {brands.map((brand) => (
              <Link
                key={brand._id}
                to={`/shop?brand=${brand.slug}`}
                className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-primary hover:text-primary-dark"
              >
                {brand.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* TRENDING */}
      <Section className="container-page">
        <SectionHeading eyebrow="Popular right now" title="Trending products" action="/shop?sort=popular" />
        {trending.length > 0 ? (
          <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-4 no-scrollbar sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
            {trending.slice(0, 8).map((product, index) => (
              <div key={product._id} className="w-64 shrink-0 snap-start sm:w-auto">
                <ProductCard product={product} index={index} />
              </div>
            ))}
          </div>
        ) : (
          <ProductGrid products={[]} loading={loading} skeletonCount={4} emptyTitle="Nothing trending yet" emptyDescription="Trending products are managed from the admin dashboard." />
        )}
      </Section>

      {/* PROMO */}
      <Section className="container-page">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-10 text-white sm:px-10 sm:py-14">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-primary/30 blur-3xl" aria-hidden="true" />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Why UNIQUE MOBILE PLACE</p>
              <h2 className="mt-3 max-w-xl font-display text-3xl font-semibold leading-tight sm:text-4xl">
                Everything for your phone, from the brands you trust.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/70">
                Smartphones, earbuds, chargers, cables and everyday accessories from brands like Samsung, Apple, Xiaomi, realme, nubia, itel, SOVO and ZICTRO.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/shop" className="btn-primary">Browse the store <ArrowRight className="h-4 w-4" /></Link>
                <Link to="/contact" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10">
                  Contact us
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {TRUST_POINTS.map((point) => (
                <div key={point.title} className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                  <point.icon className="h-5 w-5 text-primary" />
                  <p className="mt-3 text-sm font-semibold">{point.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-white/60">{point.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* PROMO BANNERS (managed from the admin dashboard) */}
      {promoBanners.length > 0 && (
        <Section className="container-page">
          <div className={`grid gap-4 ${promoBanners.length > 1 ? 'lg:grid-cols-2' : ''}`}>
            {promoBanners.slice(0, 2).map((banner) => (
              <div key={banner._id} className="relative overflow-hidden rounded-[2rem] border border-line bg-ink text-white">
                {banner.image && (
                  <img src={resolveImage(banner.image)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/30" aria-hidden="true" />
                <div className="relative flex h-full flex-col p-7 sm:p-9">
                  {banner.subtitle && <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{banner.subtitle}</p>}
                  <h2 className="mt-2 max-w-md font-display text-2xl font-semibold leading-tight sm:text-3xl">{banner.title}</h2>
                  {banner.description && <p className="mt-3 max-w-md text-sm leading-relaxed text-white/70">{banner.description}</p>}
                  {banner.link && (
                    <Link to={banner.link} className="btn-primary mt-6 w-fit text-xs">
                      {banner.buttonText || 'Shop Now'} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* TESTIMONIALS (only if real content exists) */}
      <TestimonialsSection />

      {/* NEWSLETTER */}
      <Section className="container-page">
        <div className="rounded-[2rem] border border-primary/30 bg-primary-light/60 px-6 py-10 sm:px-10">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-display text-2xl font-semibold sm:text-3xl">Stay in the loop</h2>
              <p className="mt-2 max-w-xl text-sm text-muted">
                Subscribe for new arrivals and exclusive offers. No spam, just the good stuff.
              </p>
            </div>
            <NewsletterForm />
          </div>
        </div>
      </Section>
    </div>
  );
}

function TestimonialsSection() {
  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    let ignore = false;
    settingsService
      .testimonials()
      .then(({ data }) => {
        if (!ignore) setTestimonials(data.data.testimonials);
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, []);

  if (!testimonials.length) return null;

  return (
    <Section className="container-page">
      <SectionHeading eyebrow="From our customers" title="What people say" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {testimonials.map((t) => (
          <figure key={t._id} className="rounded-card border border-line bg-white p-5">
            <RatingStars value={t.rating} />
            <blockquote className="mt-3 text-sm leading-relaxed text-ink/80">“{t.message}”</blockquote>
            <figcaption className="mt-4 text-sm font-semibold">
              {t.name}
              {t.location && <span className="font-normal text-muted"> · {t.location}</span>}
            </figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}
