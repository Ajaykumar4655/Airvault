import { ORDER_STATUS_STYLES } from '../../utils/constants';

export default function OrderStatusBadge({ status = 'pending' }) {
  const cls = ORDER_STATUS_STYLES[status] || ORDER_STATUS_STYLES.pending;
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${cls}`}>
      {status}
    </span>
  );
}
