import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

const Input = forwardRef(function Input({ className, error, label, ...props }, ref) {
  return (
    <div className="w-full">
      {label && <label className="block mb-1.5 text-sm font-medium text-ink">{label}</label>}
      <input
        ref={ref}
        className={cn(
          'w-full h-10 px-3 rounded-input border bg-white text-sm outline-none transition-all',
          'focus:border-primary-500 focus:ring-4 focus:ring-primary-500/15',
          error ? 'border-danger' : 'border-border',
          className
        )}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-danger">{error}</p>}
    </div>
  );
});

export default Input;