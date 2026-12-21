import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="container-page flex flex-col items-center justify-center py-24 text-center">
      <span className="font-display text-7xl font-bold text-primary">404</span>
      <h1 className="mt-3 font-display text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-muted">
        The page you are looking for doesn't exist or may have moved. Let's get you back on track.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary"><Home className="h-4 w-4" /> Back to home</Link>
        <Link to="/shop" className="btn-outline"><Compass className="h-4 w-4" /> Browse the shop</Link>
      </div>
    </div>
  );
}
