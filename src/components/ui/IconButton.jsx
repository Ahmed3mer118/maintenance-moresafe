import { cn } from '../../lib/utils';

const variants = {
  default: 'text-muted hover:bg-[#f9fbfe] dark:text-gray-400 dark:hover:bg-gray-800',
  primary: 'text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/30',
  danger: 'text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30',
};

export default function IconButton({
  icon: Icon,
  label,
  variant = 'default',
  className,
  ...props
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={cn(
        'inline-flex h-9 w-9 items-center justify-center rounded-xl border border-transparent transition-colors',
        variants[variant],
        className
      )}
      {...props}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}
