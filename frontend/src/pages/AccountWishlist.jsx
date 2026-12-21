import WishlistContent from '../components/store/WishlistContent';

export default function AccountWishlist() {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-semibold">My wishlist</h2>
        <p className="mt-1 text-sm text-muted">Saved products, ready when you are.</p>
      </div>
      <WishlistContent />
    </div>
  );
}
