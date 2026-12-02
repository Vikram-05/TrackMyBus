import { cn } from '@/lib/utils';

export default function Skeleton({ className }) {
  return (
    <div className={cn('relative overflow-hidden bg-slate-100 rounded-md', className)}>
      <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/60 to-transparent animate-[shimmer_1.2s_infinite]" />
    </div>
  );
}