import ProductCard from './ProductCard';
import { ProductSkeleton } from '../common/Loaders';
import EmptyState from '../common/EmptyState';

export default function ProductGrid({ products = [], loading = false, skeletonCount = 8, emptyTitle = 'No products found', emptyDescription = 'Try changing your filters or search terms.', emptyAction = '/shop', emptyActionLabel = 'Browse all products' }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <ProductSkeleton key={i} />
        ))}
      </div>
    );
  }
  if (!products.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} actionLabel={emptyActionLabel} />;
  }
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((product, index) => (
        <ProductCard key={product._id} product={product} index={index} />
      ))}
    </div>
  );
}
