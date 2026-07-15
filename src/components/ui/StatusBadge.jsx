import { cn, STATUS_COLORS, formatStatus } from '../../lib/utils';

export default function StatusBadge({ status, className }) {
  const colorClass = STATUS_COLORS[status] || 'bg-gray-50 text-gray-600 border-gray-200/90';
  return (
    <span className={cn('badge', colorClass, className)}>
      {formatStatus(status)}
    </span>
  );
}
