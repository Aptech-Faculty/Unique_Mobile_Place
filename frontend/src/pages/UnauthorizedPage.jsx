import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export default function UnauthorizedPage() {
  return (
    <div className="container-page flex flex-col items-center justify-center py-24 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-red-50 text-danger">
        <ShieldAlert className="h-8 w-8" />
      </span>
      <h1 className="mt-4 font-display text-2xl font-semibold">Access denied</h1>
      <p className="mt-2 max-w-md text-sm text-muted">
        You don't have permission to view this page. Admin areas are restricted to store administrators.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">Back to home</Link>
        <Link to="/account" className="btn-outline">Go to my account</Link>
      </div>
    </div>
  );
}
