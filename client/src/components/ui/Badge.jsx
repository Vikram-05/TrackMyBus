import { cn } from '@/lib/utils';

const tones = {
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-danger/10 text-danger',
  primary: 'bg-primary-50 text-primary-700',
  neutral: 'bg-slate-100 text-slate-600',
};

export default function Badge({ tone = 'neutral', className, children }) {
  return (
    <span className={cn('inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium', tones[tone], className)}>
      {children}
    </span>
  );
}