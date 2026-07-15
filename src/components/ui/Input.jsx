import { forwardRef, useId } from 'react';
import { cn } from '../../lib/utils';

export const inputClass =
  'input w-full font-[inherit] text-sm';

const Input = forwardRef(
  ({ label, error, className, id: idProp, ...props }, ref) => {
    const autoId = useId();
    const id = idProp || autoId;

    return (
      <div className={cn('flex flex-col gap-1.5', className)}>
        {label && (
          <label htmlFor={id} className="label mb-0">
            {label}
          </label>
        )}

        <input
          ref={ref}
          id={id}
          className={cn(inputClass, error && 'border-red-400 focus:border-red-500 focus:ring-red-500/15')}
          aria-invalid={error ? 'true' : undefined}
          {...props}
        />

        {error && (
          <p className="text-[11px] text-red-600" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;

export const Select = forwardRef(
  ({ label, error, options = [], className, id: idProp, ...props }, ref) => {
    const autoId = useId();
    const id = idProp || autoId;

    return (
      <div className={cn('flex flex-col gap-1.5', className)}>
        {label && (
          <label htmlFor={id} className="label mb-0">
            {label}
          </label>
        )}

        <select
          ref={ref}
          id={id}
          className={cn(inputClass, error && 'border-red-400 focus:border-red-500 focus:ring-red-500/15')}
          aria-invalid={error ? 'true' : undefined}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {error && (
          <p className="text-[11px] text-red-600" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';

export const Textarea = forwardRef(
  ({ label, error, className, id: idProp, ...props }, ref) => {
    const autoId = useId();
    const id = idProp || autoId;

    return (
      <div className={cn('flex flex-col gap-1.5', className)}>
        {label && (
          <label htmlFor={id} className="label mb-0">
            {label}
          </label>
        )}

        <textarea
          ref={ref}
          id={id}
          className={cn(inputClass, 'min-h-[100px]', error && 'border-red-400 focus:border-red-500 focus:ring-red-500/15')}
          aria-invalid={error ? 'true' : undefined}
          {...props}
        />

        {error && (
          <p className="text-[11px] text-red-600" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
