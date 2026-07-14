import { cn, STATUS_COLORS, formatStatus } from '../../lib/utils';

export default function StatusBadge({ status, className }) {
  const colorClass = STATUS_COLORS[status] || 'bg-gray-400 text-white';
  return (
    <span className={cn('badge', colorClass, className)}>
      {formatStatus(status)}
    </span>
  );
}
