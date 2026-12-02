import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Bell, CheckCheck, UserCheck, UserMinus, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import PageHeader from '@/components/shared/PageHeader';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Loader from '@/components/shared/Loader';
import EmptyState from '@/components/shared/EmptyState';
import { listContainer, listItem } from '@/animations/variants';
import { formatTime, formatDate } from '@/lib/utils';

const notifApi = {
  list: () =>
    api.get('/notifications').then((r) => {
      const d = r.data.data;
      return Array.isArray(d) ? d : d.items ?? [];
    }),
  markRead: (id) => api.post(`/notifications/${id}/read`),
  markAllRead: () => api.post('/notifications/read-all'),
};

const iconFor = (type) => {
  if (type === 'CHECK_IN') return { Icon: UserCheck, tone: 'bg-success/10 text-success' };
  if (type === 'CHECK_OUT') return { Icon: UserMinus, tone: 'bg-primary-50 text-primary-700' };
  return { Icon: AlertTriangle, tone: 'bg-warning/10 text-warning' };
};

export default function Notifications() {
  const qc = useQueryClient();

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: notifApi.list,
    refetchInterval: 20_000,
  });

  const markReadMutation = useMutation({
    mutationFn: notifApi.markRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const markAllMutation = useMutation({
    mutationFn: notifApi.markAllRead,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
      toast.success('All marked as read');
    },
  });

  const unreadCount = notifications.filter((n) => !n.readAt).length;

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <PageHeader
        title="Notifications"
        description={unreadCount ? `${unreadCount} unread` : 'All caught up'}
        action={
          unreadCount > 0 && (
            <Button variant="secondary" size="sm" onClick={() => markAllMutation.mutate()}>
              <CheckCheck className="w-4 h-4" /> Mark all read
            </Button>
          )
        }
      />

      {isLoading && <Loader />}

      {!isLoading && notifications.length === 0 && (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="You'll get notified when your child boards or exits the bus."
        />
      )}

      <motion.div
        variants={listContainer}
        initial="initial"
        animate="animate"
        className="space-y-2"
      >
        {notifications.map((n) => {
          const { Icon, tone } = iconFor(n.type);
          const unread = !n.readAt;
          return (
            <motion.div key={n._id} variants={listItem}>
              <button
                onClick={() => unread && markReadMutation.mutate(n._id)}
                className={`w-full text-left ${unread ? '' : 'opacity-70'}`}
              >
                <Card
                  className={`p-4 flex gap-3 transition-colors ${
                    unread ? 'border-primary-200 bg-primary-50/30' : ''
                  }`}
                >
                  <div className={`w-10 h-10 rounded-full grid place-items-center shrink-0 ${tone}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm ${unread ? 'font-semibold' : 'font-medium'}`}>
                        {n.title}
                      </p>
                      {unread && <span className="w-2 h-2 rounded-full bg-primary-600 shrink-0 mt-1.5" />}
                    </div>
                    {n.body && <p className="text-xs text-muted mt-0.5 line-clamp-2">{n.body}</p>}
                    <p className="text-[11px] text-muted mt-1.5">
                      {formatDate(n.createdAt)} · {formatTime(n.createdAt)}
                    </p>
                  </div>
                </Card>
              </button>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}