import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { History as HistoryIcon, CheckCircle2, Clock, XCircle } from 'lucide-react';
import api from '@/lib/api';
import PageHeader from '@/components/shared/PageHeader';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Loader from '@/components/shared/Loader';
import EmptyState from '@/components/shared/EmptyState';
import { listContainer, listItem } from '@/animations/variants';
import { formatTime, formatDate } from '@/lib/utils';

const historyApi = {
  attendance: (studentId) =>
    api.get(`/attendance/student/${studentId}`).then((r) => {
      const d = r.data.data;
      return Array.isArray(d) ? d : d.items ?? [];
    }),
  children: () =>
    api.get('/parents/me/children').then((r) => {
      const d = r.data.data;
      return Array.isArray(d) ? d : [];
    }),
};

export default function History() {
  const [activeStudentId, setActiveStudentId] = useState(null);

  const { data: children = [] } = useQuery({
    queryKey: ['my-children'],
    queryFn: historyApi.children,
  });

  const selectedId = activeStudentId || children[0]?.student?._id;

  const { data: history = [], isLoading } = useQuery({
    queryKey: ['attendance-history', selectedId],
    queryFn: () => historyApi.attendance(selectedId),
    enabled: !!selectedId,
  });

  // Group by date
  const grouped = history.reduce((acc, item) => {
    const key = new Date(item.timestamp).toDateString();
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <PageHeader title="History" description="Past trips and attendance" />

      {/* Student selector */}
      {children.length > 1 && (
        <div className="mb-4 flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {children.map(({ student }) => (
            <button
              key={student._id}
              onClick={() => setActiveStudentId(student._id)}
              className={`shrink-0 h-8 px-3 rounded-full text-sm font-medium transition-colors ${
                selectedId === student._id
                  ? 'bg-primary-600 text-white'
                  : 'bg-white border border-border text-muted'
              }`}
            >
              {student.name.split(' ')[0]}
            </button>
          ))}
        </div>
      )}

      {isLoading && <Loader />}

      {!isLoading && history.length === 0 && (
        <EmptyState
          icon={HistoryIcon}
          title="No history yet"
          description="Past trips and attendance will show up here."
        />
      )}

      {!isLoading && Object.keys(grouped).length > 0 && (
        <div className="space-y-6">
          {Object.entries(grouped).map(([date, items]) => (
            <div key={date}>
              <p className="text-xs font-medium text-muted uppercase tracking-wide mb-2 sticky top-0 bg-bg py-1">
                {formatDate(date)}
              </p>
              <motion.div
                variants={listContainer}
                initial="initial"
                animate="animate"
                className="relative pl-6 space-y-2"
              >
                {/* Vertical line */}
                <div className="absolute left-2 top-2 bottom-2 w-px bg-border" />
                {items.map((item) => {
                  const isIn = item.type === 'CHECK_IN';
                  return (
                    <motion.div key={item._id} variants={listItem} className="relative">
                      {/* Dot */}
                      <div
                        className={`absolute -left-[18px] top-3 w-3 h-3 rounded-full border-2 border-white shadow ${
                          isIn ? 'bg-success' : 'bg-primary-500'
                        }`}
                      />
                      <Card className="p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            {isIn ? (
                              <CheckCircle2 className="w-4 h-4 text-success" />
                            ) : (
                              <Clock className="w-4 h-4 text-primary-600" />
                            )}
                            <span className="font-medium text-sm">
                              {isIn ? 'Boarded' : 'Dropped off'}
                            </span>
                          </div>
                          <span className="text-xs text-muted tabular-nums">
                            {formatTime(item.timestamp)}
                          </span>
                        </div>
                        {item.tripId?.busId?.number && (
                          <p className="text-xs text-muted mt-1 pl-6">
                            Bus {item.tripId.busId.number}
                          </p>
                        )}
                      </Card>
                    </motion.div>
                  );
                })}
              </motion.div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}