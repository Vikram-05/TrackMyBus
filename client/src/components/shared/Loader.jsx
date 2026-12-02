import { Loader2 } from 'lucide-react';

export default function Loader({ label = 'Loading…' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3">
      <Loader2 className="w-6 h-6 text-primary-600 animate-spin" />
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}