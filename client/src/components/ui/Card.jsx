import { cn } from '@/lib/utils';

export default function Card({ className, children, ...props }) {
  return (
    <div className={cn('bg-surface border border-border rounded-card shadow-soft', className)} {...props}>
      {children}
    </div>
  );
}