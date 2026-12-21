import Breadcrumbs from '../components/common/Breadcrumbs';
import WishlistContent from '../components/store/WishlistContent';

export default function WishlistPage() {
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: 'Wishlist' }]} />
      <h1 className="mt-4 font-display text-2xl font-semibold sm:text-3xl">My wishlist</h1>
      <p className="mt-1 text-sm text-muted">Products you saved for later.</p>
      <div className="mt-6">
        <WishlistContent />
      </div>
    </div>
  );
}
