import { Link } from 'react-router-dom';
import { BadgeCheck, HandCoins, Headset, ShieldCheck, Smartphone, Sparkles, Truck } from 'lucide-react';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { useSettings } from '../context/SettingsContext';

const VALUES = [
  { icon: BadgeCheck, title: 'Branded products', text: 'We stock genuine products from recognised brands, with the brand and model shown exactly as printed by the manufacturer.' },
  { icon: HandCoins, title: 'Honest listings', text: 'If a specification or price is not confirmed yet, we mark it as provisional instead of inventing details.' },
  { icon: Truck, title: 'Cash on Delivery', text: 'Order online and pay when your parcel reaches your door.' },
  { icon: ShieldCheck, title: 'Secure accounts', text: 'Your account is protected with hashed passwords and secure sessions.' },
  { icon: Headset, title: 'Human support', text: 'Questions about a product? Reach the store directly from the contact page.' },
  { icon: Sparkles, title: 'Curated range', text: 'Smartphones, earbuds, chargers, speakers and everyday accessories in one place.' },
];

export default function AboutPage() {
  const { settings, categories } = useSettings();
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: 'About us' }]} />

      <section className="mt-6 grid items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-dark">About the store</p>
          <h1 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            Your local destination for smartphones and mobile accessories.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
            {settings.storeName} brings together the phones and accessories people actually use every day:
            smartphones, earbuds, headphones, chargers, cables, speakers and more. Our catalogue is built around
            real products from real brands, and our team is always a call or message away when you need help
            choosing the right item.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link key={c._id} to={`/shop?category=${c.slug}`} className="rounded-full border border-line px-3.5 py-1.5 text-xs font-medium hover:border-primary hover:text-primary-dark">
                {c.name}
              </Link>
            ))}
          </div>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/shop" className="btn-primary"><Smartphone className="h-4 w-4" /> Browse products</Link>
            <Link to="/contact" className="btn-outline">Contact us</Link>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <img src="/images/products/samsung-galaxy-a07-2.jpeg" alt="Samsung Galaxy A07" className="aspect-[3/4] w-full rounded-2xl border border-line bg-surface object-contain p-4" />
          <img src="/images/products/apple-usb-c-20w-adapter-1.jpeg" alt="Apple USB-C 20W Power Adapter" className="mt-8 aspect-[3/4] w-full rounded-2xl border border-line bg-surface object-contain p-4" />
          <img src="/images/products/zictro-nova-pro-1.jpeg" alt="ZICTRO NOVA PRO earbuds" className="-mt-4 aspect-[3/4] w-full rounded-2xl border border-line bg-surface object-contain p-4" />
          <img src="/images/products/sovo-beat-sbs-505-1.jpeg" alt="SOVO BEAT speaker" className="mt-4 aspect-[3/4] w-full rounded-2xl border border-line bg-surface object-contain p-4" />
        </div>
      </section>

      <section className="section">
        <h2 className="font-display text-2xl font-semibold">What we stand for</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {VALUES.map((value) => (
            <div key={value.title} className="rounded-card border border-line bg-white p-5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-light text-primary-dark"><value.icon className="h-5 w-5" /></span>
              <h3 className="mt-4 text-sm font-semibold">{value.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{value.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
