import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Map, History, Bell, User, ArrowUpRight, Bus } from 'lucide-react';
import api from '@/lib/api';
import Loader from '@/components/shared/Loader';
import EmptyState from '@/components/shared/EmptyState';
import { listContainer, listItem } from '@/animations/variants';
import { formatTime, initials } from '@/lib/utils';
import { useAuthStore } from '@/store/auth.store';
import { UserRound, Sparkles } from 'lucide-react';

const parentApi = {
  children: () =>
    api.get('/parents/me/children').then((r) => {
      const d = r.data.data;
      return Array.isArray(d) ? d : [];
    }),
  activeTrip: () => api.get('/tracking/my-bus').then((r) => r.data.data ?? null),
};

export default function ParentHome() {
  const user = useAuthStore((s) => s.user);

  const { data: children = [], isLoading: loadingChildren } = useQuery({
    queryKey: ['my-children'],
    queryFn: parentApi.children,
  });

  const { data: activeTrip, isLoading: loadingTrip } = useQuery({
    queryKey: ['my-active-bus'],
    queryFn: parentApi.activeTrip,
    refetchInterval: 30_000,
  });

  if (loadingChildren || loadingTrip) return <Loader label="Loading dashboard…" />;

  const quickActions = [
    { to: '/parent/tracking', label: 'Live map', icon: Map },
    { to: '/parent/history', label: 'History', icon: History },
    { to: '/parent/notifications', label: 'Alerts', icon: Bell },
    { to: '/parent/profile', label: 'Account', icon: User },
  ];

  return (
    <div className="min-h-[calc(100dvh-3.75rem)] bg-white text-slate-900 pb-24">
      <div className="max-w-2xl mx-auto px-5 md:px-8 pt-6 md:pt-8 space-y-8">
        {/* Minimalist Header */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">Welcome back</p>
            <h1 className="text-2xl md:text-3xl font-normal tracking-tight text-slate-900 mt-0.5">
              {user?.name?.split(' ')[0] || 'Parent'}
            </h1>
          </div>
          <Link
            to="/parent/profile"
            className="w-11 h-11 rounded-full bg-white border border-slate-200 text-slate-900 grid place-items-center text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            {initials(user?.name || 'P')}
          </Link>
        </div>

        {/* Active Trip Hero Card */}
        {activeTrip?.activeTrip ? (
          <Link to="/parent/tracking" className="block group">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-[24px] bg-white border border-slate-100 shadow-[0_6px_24px_rgba(0,0,0,0.04)] p-5 md:p-6 transition-shadow group-hover:shadow-[0_10px_30px_rgba(0,0,0,0.07)]"
            >
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-50 border border-slate-100">
                  <span className="w-2 h-2 rounded-full bg-[#EA580C] animate-pulse" />
                  <span className="text-xs font-medium text-slate-800">In transit</span>
                </div>
                <span className="text-xs text-slate-400 lowercase">
                  {formatTime(activeTrip.activeTrip.updatedAt || Date.now())}
                </span>
              </div>

              <div className="mt-4 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-400">Bus {activeTrip.bus?.number}</p>
                  <h2 className="text-2xl font-normal tracking-tight text-slate-900 mt-0.5">
                    {activeTrip.student?.name
                      ? `${activeTrip.student.name}’s bus`
                      : `Bus ${activeTrip.bus?.number}`}
                  </h2>
                </div>
                <div className="w-10 h-10 rounded-full bg-[#111111] text-white grid place-items-center shrink-0 group-hover:scale-105 transition-transform">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400">
                  Boarded:{' '}
                  <strong className="font-medium text-slate-900 tabular-nums">
                    {activeTrip.activeTrip.boardedCount ?? 0}/{activeTrip.activeTrip.expected ?? 0}
                  </strong>
                </span>
                <span className="font-medium text-slate-900">Open live map</span>
              </div>
            </motion.div>
          </Link>
        ) : (
          <div className="rounded-[24px] bg-white border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-5 md:p-6 flex items-center gap-4">
            <div className="w-11 h-11 rounded-full border border-slate-200 bg-white grid place-items-center text-slate-500 shrink-0">
              <Bus className="w-5 h-5 stroke-[1.6]" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-900">No active trip</p>
              <p className="text-xs text-slate-400 mt-0.5">
                Your child&apos;s bus isn&apos;t in transit right now.
              </p>
            </div>
          </div>
        )}

        {/* Quick Access — Minimalist Horizontal Pill Strip */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          {quickActions.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-white border border-slate-200/80 text-xs font-medium text-slate-800 hover:border-slate-900 hover:bg-slate-900 hover:text-white transition-colors shrink-0"
            >
              <Icon className="w-3.5 h-3.5 stroke-[1.8]" />
              <span>{label}</span>
            </Link>
          ))}
        </div>

        {/* Linked Children — Clean Box-Free Rows */}

        {/* Linked Children — Creative Minimalist Cards */}
        <div className="pt-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-normal tracking-tight text-slate-900">
                My children
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Your little ones, always connected
              </p>
            </div>

            <Link
              to="/parent/children"
              className="text-xs font-medium text-slate-900 hover:underline"
            >
              View all ↗
            </Link>
          </div>

          {children.length === 0 ? (
            <div className="py-8 border-t border-slate-100">
              <EmptyState
                title="No children linked"
                description="Ask your school admin to link your account to your child."
              />
            </div>
          ) : (
            <motion.div
              variants={listContainer}
              initial="initial"
              animate="animate"
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              {children.slice(0, 4).map(({ student, relation }, index) => (
                <motion.div
                  key={student._id}
                  variants={listItem}
                  className="min-w-0"
                >
                  <div className="relative overflow-hidden rounded-[24px] border border-slate-100 bg-white transition-all duration-300 hover:shadow-[0_10px_30px_rgba(0,0,0,0.06)]">

                    {/* Decorative background */}
                    <div
                      className={`relative h-28 overflow-hidden ${index % 2 === 0
                          ? 'bg-[#FFF1E9]'
                          : 'bg-[#EEF5FF]'
                        }`}
                    >
                      {/* Decorative circles */}
                      <div className="absolute -right-5 -top-10 w-36 h-36 rounded-full bg-white/40" />
                      <div className="absolute right-16 -bottom-10 w-24 h-24 rounded-full bg-white/50" />
                      <div className="absolute left-5 -bottom-8 w-20 h-20 rounded-full bg-white/30" />

                      {/* Decorative stars */}
                      <div className="absolute top-4 right-10 text-[#EA580C]/40 text-xl">
                        ✦
                      </div>
                      <div className="absolute top-12 right-28 text-[#EA580C]/30 text-sm">
                        ✧
                      </div>
                      <div className="absolute top-5 left-1/2 text-slate-400/40 text-sm">
                        ✦
                      </div>

                      {/* Child avatar illustration */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="relative w-[76px] h-[76px] rounded-full bg-white shadow-sm border-4 border-white grid place-items-center">
                          <div
                            className={`w-full h-full rounded-full grid place-items-center ${index % 2 === 0
                                ? 'bg-[#FFE2D2] text-[#EA580C]'
                                : 'bg-[#DCEAFF] text-[#3976C9]'
                              }`}
                          >
                            <UserRound className="w-9 h-9 stroke-[1.5]" />
                          </div>


                        </div>
                      </div>

                      {/* Relation label */}
                      {relation && (
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/80 backdrop-blur-sm text-[10px] font-medium text-slate-600">
                          {relation}
                        </span>
                      )}
                    </div>

                    {/* Student details */}
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-base font-medium text-slate-900 truncate">
                            {student.name}
                          </h3>
                          <p className="text-xs text-slate-400 mt-1">
                            Grade {student.grade || '—'}
                            {student.rollNumber && ` · Roll ${student.rollNumber}`}
                          </p>
                        </div>

                        <div className="w-9 h-9 rounded-full border border-slate-100 grid place-items-center shrink-0">
                          <ArrowUpRight className="w-4 h-4 text-slate-500" />
                        </div>
                      </div>

                      {/* Bus information */}
                      <div className="mt-4 flex items-center gap-3 rounded-xl bg-slate-50/80 p-3">
                        <div className="w-9 h-9 rounded-full bg-white grid place-items-center shrink-0">
                          <Bus className="w-4 h-4 text-slate-600" />
                        </div>

                        <div className="min-w-0">
                          <p className="text-[10px] text-slate-400">
                            Transport
                          </p>
                          <p className="text-xs font-medium text-slate-800 truncate">
                            {student.busId?.number
                              ? `Bus ${student.busId.number}`
                              : 'Not assigned'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>

      </div>
    </div>
  );
}