import { motion } from 'framer-motion';
import Card from '@/components/ui/Card';

export default function StatCard({ label, value, delta, tone = 'primary', icon: Icon }) {
  const tones = {
    primary: 'bg-primary-50 text-primary-700',
    success: 'bg-success/10 text-success',
    warning: 'bg-warning/10 text-warning',
    danger: 'bg-danger/10 text-danger',
  };
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-muted uppercase tracking-wide">{label}</p>
          <motion.p
            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
            className="mt-2 text-3xl font-semibold tabular-nums text-ink"
          >
            {value}
          </motion.p>
          {delta && <p className="mt-1 text-xs text-muted">{delta}</p>}
        </div>
        {Icon && (
          <div className={`w-10 h-10 rounded-lg grid place-items-center ${tones[tone]}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </Card>
  );
}