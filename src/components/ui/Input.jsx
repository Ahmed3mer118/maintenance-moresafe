import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

const Input = forwardRef(
  ({ label, error, className, ...props }, ref) => {
    return (
      <div className={className}>
        {label && <label className="label">{label}</label>}

        <input
          ref={ref}
          className={cn('input', error && 'border-red-500')}
          {...props}
        />

        {error && (
          <p className="mt-1 text-xs text-red-500">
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
  ({ label, error, options = [], className, ...props }, ref) => (
    <div className={className}>
      {label && <label className="label">{label}</label>}

      <select
        ref={ref}
        className={cn('input', error && 'border-red-500')}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {error && (
        <p className="mt-1 text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  )
);

Select.displayName = 'Select';
export const Textarea = forwardRef(
  ({ label, error, className, ...props }, ref) => (
    <div className={className}>
      {label && <label className="label">{label}</label>}

      <textarea
        ref={ref}
        className={cn('input min-h-[100px]', error && 'border-red-500')}
        {...props}
      />

      {error && (
        <p className="mt-1 text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  )
);

Textarea.displayName = 'Textarea';