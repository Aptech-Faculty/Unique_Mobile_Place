import { ORDER_STATUS_LABELS, ORDER_STATUS_STYLES } from '../../utils/constants';

export default function StatusBadge({ status }) {
  return (
    <span className={`chip ${ORDER_STATUS_STYLES[status] || 'bg-slate-100 text-slate-700'}`}>
      {ORDER_STATUS_LABELS[status] || status}
    </span>
  );
}
