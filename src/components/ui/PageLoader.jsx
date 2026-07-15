export default function PageLoader({ label = 'Loading…' }) {
  return (
    <div
      className="flex min-h-[40vh] flex-col items-center justify-center gap-4 p-8"
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#e8edf4] border-t-brand-500" />
      <p className="text-sm font-medium text-muted">{label}</p>
    </div>
  );
}
