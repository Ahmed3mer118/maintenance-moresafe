import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { X } from 'lucide-react';
import Button from './ui/Button';
import Input, { Select, Textarea } from './ui/Input';

export default function ResourceModal({
  open,
  mode = 'view',
  title,
  fields = [],
  initialData = {},
  onClose,
  onSubmit,
  loading,
  extraContent,
}) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    if (open) {
      const values = {};
      fields.forEach((f) => {
        const val = initialData[f.name];
        if (f.type === 'select' && val && typeof val === 'object') {
          values[f.name] = val._id || '';
        } else if (f.name === 'isActive' || f.name === 'isAvailable') {
          values[f.name] = String(val ?? true);
        } else {
          values[f.name] = val ?? f.defaultValue ?? '';
        }
      });
      reset(values);
    }
  }, [open, initialData, fields, reset]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isView = mode === 'view';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[rgba(15,36,64,0.52)] p-4 backdrop-blur-sm sm:items-center"
      role="presentation"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl dark:bg-gray-900"
        role="dialog"
        aria-modal="true"
        aria-labelledby="resource-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#e8edf4] bg-gradient-to-b from-[#f8fafc] to-white px-6 py-5 dark:border-gray-800 dark:from-gray-900 dark:to-gray-900">
          <h2 id="resource-modal-title" className="text-lg font-extrabold tracking-tight text-navy dark:text-gray-100">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#e3e9f2] text-muted hover:bg-[#f9fbfe] dark:border-gray-700 dark:hover:bg-gray-800"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 px-6 py-5">
          {fields.map((field) => {
            if (isView) {
              const val = initialData[field.name];
              const display =
                field.type === 'select' && val && typeof val === 'object'
                  ? val.name || val.label || val._id
                  : val ?? '-';
              return (
                <div key={field.name}>
                  <p className="label">{field.label}</p>
                  <p className="text-sm font-medium text-navy dark:text-gray-200">{String(display)}</p>
                </div>
              );
            }

            const rules = field.required ? { required: `${field.label} is required` } : {};
            const isReadOnly = field.readOnlyOnEdit && mode === 'edit';

            if (field.type === 'select') {
              return (
                <Select
                  key={field.name}
                  label={field.label}
                  options={field.options || []}
                  error={errors[field.name]?.message}
                  disabled={isReadOnly}
                  {...register(field.name, rules)}
                />
              );
            }

            if (field.type === 'textarea') {
              return (
                <Textarea
                  key={field.name}
                  label={field.label}
                  error={errors[field.name]?.message}
                  disabled={isReadOnly}
                  {...register(field.name, rules)}
                />
              );
            }

            return (
              <Input
                key={field.name}
                label={field.label}
                type={field.type || 'text'}
                error={errors[field.name]?.message}
                disabled={isReadOnly}
                {...register(field.name, rules)}
              />
            );
          })}

          {extraContent && !isView && extraContent}

          <div className="flex justify-end gap-2 border-t border-[#e3e9f2] bg-[#f8fafc] px-6 py-4 -mx-6 -mb-5 mt-2 dark:border-gray-800 dark:bg-gray-900/50">
            <Button type="button" variant="secondary" onClick={onClose}>
              {isView ? 'Close' : 'Cancel'}
            </Button>
            {!isView && (
              <Button type="submit" loading={loading}>
                {mode === 'add' ? 'Add' : 'Update'}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
