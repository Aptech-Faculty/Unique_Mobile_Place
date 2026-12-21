import { useEffect, useState } from 'react';
import { Check, EyeOff, MessageSquareQuote, Star, Trash2 } from 'lucide-react';
import AdminPageHeader from '../components/admin/AdminPageHeader';
import Pagination from '../components/common/Pagination';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import { SkeletonBlock } from '../components/common/Loaders';
import { useToast } from '../context/ToastContext';
import { adminService } from '../services/adminService';
import { formatDate } from '../utils/format';

const TABS = [
  { value: '', label: 'All reviews' },
  { value: 'false', label: 'Pending' },
  { value: 'true', label: 'Approved' },
];

export default function AdminReviews() {
  const toast = useToast();
  const [reviews, setReviews] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [approved, setApproved] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    adminService
      .reviews({ page, limit: 8, approved: approved || undefined })
      .then(({ data }) => {
        setReviews(data.data.reviews);
        setPagination(data.data.pagination);
      })
      .catch((err) => toast.error(err.friendlyMessage || 'Could not load reviews'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, approved]);

  const setApproval = async (review) => {
    try {
      const { data } = await adminService.setReviewApproval(review._id, !review.isApproved);
      toast.success(data.message);
      setReviews((list) => list.map((r) => (r._id === review._id ? { ...r, isApproved: !r.isApproved } : r)));
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update the review');
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await adminService.deleteReview(deleteTarget._id);
      toast.success('Review deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not delete the review');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <AdminPageHeader title="Reviews" description="Approve, hide or delete customer reviews. Ratings update automatically." />

      <div className="mb-4 flex gap-1.5">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => { setApproved(tab.value); setPage(1); }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${approved === tab.value ? 'bg-ink text-white' : 'border border-line bg-white text-ink/70 hover:border-ink'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <SkeletonBlock key={i} className="h-28" />)}</div>
      ) : reviews.length === 0 ? (
        <EmptyState icon={MessageSquareQuote} title="No reviews here" description="Customer reviews will appear once submitted." />
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <article key={review._id} className="rounded-card border border-line bg-white p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold">{review.user?.fullName || 'Customer'}</span>
                    <span className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} className={`h-3.5 w-3.5 ${n <= review.rating ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200'}`} />
                      ))}
                    </span>
                    {review.isVerifiedPurchase && <span className="chip bg-emerald-50 text-emerald-700">Verified purchase</span>}
                    <span className={`chip ${review.isApproved ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{review.isApproved ? 'Approved' : 'Pending'}</span>
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    {review.product?.name ? (
                      <a href={`/product/${review.product.slug}`} target="_blank" rel="noreferrer" className="hover:text-ink hover:underline">{review.product.name}</a>
                    ) : 'Product removed'} · {formatDate(review.createdAt)}
                  </p>
                </div>
                <div className="flex gap-1">
                  <button type="button" onClick={() => setApproval(review)} className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1.5 text-xs font-semibold hover:border-ink">
                    {review.isApproved ? <EyeOff className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
                    {review.isApproved ? 'Hide' : 'Approve'}
                  </button>
                  <button type="button" onClick={() => setDeleteTarget(review)} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-red-50 hover:text-danger" aria-label="Delete review">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              {review.title && <h3 className="mt-3 text-sm font-semibold">{review.title}</h3>}
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{review.comment}</p>
            </article>
          ))}
          <Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} />
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={remove}
        loading={deleting}
        title="Delete this review?"
        message="The review is permanently removed and the product rating recalculated."
        confirmLabel="Delete review"
      />
    </div>
  );
}
