import { cn } from '../../lib/utils';

export default function Card({ children, className, title, subtitle, action }) {
  return (
    <div className={cn('card', className)}>
      {(title || action) && (
        <div className="flex items-center justify-between border-b border-[#e8edf4] bg-gradient-to-b from-[#fafbfd] to-white px-5 py-4 dark:border-gray-800 dark:from-gray-900 dark:to-gray-900">
          <div>
            {title && <h3 className="text-[15px] font-extrabold text-navy dark:text-gray-100">{title}</h3>}
            {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      <div className={cn(title || action ? 'p-5' : 'p-5')}>{children}</div>
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, color = 'brand' }) {
  const colors = {
    brand: 'bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400',
    green: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    orange: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    red: 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400',
    purple: 'bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400',
  };

  return (
    <div className="rounded-2xl border border-[#e3e9f2]/80 bg-white p-5 shadow-stat-card dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-start gap-4">
        {Icon && (
          <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px]', colors[color])}>
            <Icon className="h-5 w-5" />
          </div>
        )}
        <div className="min-w-0">
          <p className="text-[13px] text-muted">{label}</p>
          <p className="text-[26px] font-black tracking-tight text-navy dark:text-gray-100">{value ?? 0}</p>
        </div>
      </div>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-[#e3e9f2]/80 bg-white p-5 shadow-stat-card dark:border-gray-800 dark:bg-gray-900">
      <div className="space-y-3">
        <div className="skeleton h-4 w-1/3" />
        <div className="skeleton h-8 w-1/2" />
      </div>
    </div>
  );
}
