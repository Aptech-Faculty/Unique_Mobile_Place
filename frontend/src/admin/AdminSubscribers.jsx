import { useEffect, useState } from 'react';
import { Mail, Trash2 } from 'lucide-react';
import AdminPageHeader from '../components/admin/AdminPageHeader';
import EmptyState from '../components/common/EmptyState';
import { SkeletonBlock } from '../components/common/Loaders';
import { useToast } from '../context/ToastContext';
import { adminService } from '../services/adminService';
import { formatDate } from '../utils/format';

export default function AdminSubscribers() {
  const toast = useToast();
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    adminService
      .subscribers()
      .then(({ data }) => setSubscribers(data.data.subscribers))
      .catch((err) => toast.error(err.friendlyMessage || 'Could not load subscribers'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deleteSubscriber = async (id) => {
    try {
      await adminService.deleteSubscriber(id);
      setSubscribers((list) => list.filter((s) => s._id !== id));
      toast.success('Subscriber removed');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not remove the subscriber');
    }
  };

  return (
    <div>
      <AdminPageHeader title="Newsletter subscribers" description={`${subscribers.length} email${subscribers.length === 1 ? '' : 's'} subscribed from the storefront.`} />

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <SkeletonBlock key={i} className="h-12" />)}</div>
      ) : subscribers.length === 0 ? (
        <EmptyState icon={Mail} title="No subscribers yet" description="Emails collected by the newsletter form will appear here." />
      ) : (
        <div className="overflow-hidden rounded-card border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Subscribed</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {subscribers.map((s) => (
                <tr key={s._id} className="hover:bg-surface/50">
                  <td className="px-4 py-3 font-medium">{s.email}</td>
                  <td className="px-4 py-3 text-xs text-muted">{formatDate(s.createdAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <button type="button" onClick={() => deleteSubscriber(s._id)} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-red-50 hover:text-danger" aria-label={`Remove ${s.email}`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
