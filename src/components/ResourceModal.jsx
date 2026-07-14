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

  if (!open) return null;

  const isView = mode === 'view';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-elevated dark:bg-gray-900">
        <div className="flex items-center justify-between border-b px-4 py-3 dark:border-gray-800">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-1 hover:bg-gray-100 dark:hover:bg-gray-800">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4 p-4"
        >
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
                  <p className="text-sm font-medium">{String(display)}</p>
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

          <div className="flex justify-end gap-2 border-t pt-4 dark:border-gray-800">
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
