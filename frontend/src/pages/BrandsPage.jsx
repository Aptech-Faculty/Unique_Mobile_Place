import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { SkeletonBlock } from '../components/common/Loaders';
import EmptyState from '../components/common/EmptyState';
import { brandService } from '../services/catalogService';
import { resolveImage } from '../utils/images';

export default function BrandsPage() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    brandService
      .list()
      .then(({ data }) => {
        if (!ignore) setBrands(data.data.brands);
      })
      .catch(() => {})
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: 'Brands' }]} />
      <div className="mt-4 max-w-2xl">
        <h1 className="font-display text-2xl font-semibold sm:text-3xl">Shop by brand</h1>
        <p className="mt-2 text-sm text-muted">We stock products from the brands our customers trust.</p>
      </div>

      {loading ? (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <SkeletonBlock key={i} className="h-32" />)}
        </div>
      ) : brands.length === 0 ? (
        <div className="mt-8"><EmptyState title="No brands yet" description="Brands will appear here once added by the store." action="/shop" actionLabel="Browse products" /></div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {brands.map((brand) => (
            <Link
              key={brand._id}
              to={`/shop?brand=${brand.slug}`}
              className="group flex items-center gap-3 rounded-card border border-line bg-white p-4 transition-all hover:-translate-y-0.5 hover:shadow-lift"
            >
              {brand.logo ? (
                <img src={resolveImage(brand.logo)} alt="" className="h-12 w-12 rounded-xl object-contain" />
              ) : (
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary-light font-display text-lg font-bold text-primary-dark">
                  {brand.name.slice(0, 1)}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{brand.name}</span>
                <span className="text-xs text-muted">{brand.productCount} product{brand.productCount === 1 ? '' : 's'}</span>
              </span>
              <ChevronRight className="h-4 w-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary-dark" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
