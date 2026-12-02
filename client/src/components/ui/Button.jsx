import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const styles = {
  primary: 'bg-primary-600 text-white hover:bg-primary-700',
  secondary: 'bg-white text-ink border border-border hover:bg-slate-50',
  danger: 'bg-danger text-white hover:bg-red-700',
  ghost: 'bg-transparent text-ink hover:bg-slate-100',
};

const sizes = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
  xl: 'h-16 px-8 text-lg',
};

const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', className, children, ...props },
  ref
) {
  return (
    <motion.button
      ref={ref}
      whileTap={{ scale: 0.97 }}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-input font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none',
        styles[variant], sizes[size], className
      )}
      {...props}
    >
      {children}
    </motion.button>
  );
});

export default Button;