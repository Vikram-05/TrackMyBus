
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  PlayCircle,
  QrCode,
  ClipboardList,
  ChevronRight,
} from 'lucide-react';
import api from '@/lib/api';
import Loader from '@/components/shared/Loader';
import { listContainer, listItem } from '@/animations/variants';
import { initials } from '@/lib/utils';
import { useAuthStore } from '@/store/auth.store';

const driverApi = {
  current: () => api.get('/trips/current').then((r) => r.data.data),
};

export default function DriverHome() {
  const user = useAuthStore((s) => s.user);

  const { data: trip, isLoading } = useQuery({
    queryKey: ['driver-current-trip'],
    queryFn: driverApi.current,
    refetchInterval: 30_000,
  });

  const isActive = trip?.status === 'ACTIVE';

  const actions = [
    {
      to: '/driver/trip',
      label: isActive ? 'Trip in progress' : 'Start trip',
      desc: isActive ? 'Manage your active trip' : 'Begin your route',
      icon: PlayCircle,
      disabled: false,
    },
    {
      to: '/driver/scan',
      label: 'Scan QR',
      desc: 'Mark student boarding',
      icon: QrCode,
      disabled: !isActive,
    },
    {
      to: '/driver/attendance',
      label: 'Attendance',
      desc: "Today's roster",
      icon: ClipboardList,
      disabled: !isActive,
    },
  ];

  return (
    <main className="min-h-screen bg-[#FAFAF9] text-[#171717]">
      <div className="max-w-lg mx-auto px-5 sm:px-7 pt-7 pb-24">

        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div>
            <p className="text-sm text-[#888888]">Welcome back</p>
            <h1 className="text-[34px] leading-tight font-normal tracking-tight mt-1">
              {user?.name?.split(' ')[0] || 'Driver'}
            </h1>
          </div>

          <Link
            to="/driver/profile"
            aria-label="Open profile"
            className="w-12 h-12 rounded-full border border-[#DADADA] flex items-center justify-center text-base font-medium"
          >
            {initials(user?.name || 'D')}
          </Link>
        </header>

        <div className="border-t border-[#262626]" />

        {/* Active trip */}
        <section className="pt-5">
          {isLoading ? (
            <div className="py-6">
              <Loader />
            </div>
          ) : isActive ? (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
              <div className="flex items-center gap-2 mb-5">
                <span className="w-2 h-2 rounded-full bg-[#E76F45]" />
                <span className="text-sm font-medium">Trip active</span>
              </div>

              <h2 className="text-[30px] leading-tight font-normal tracking-tight">
                Bus {trip.busId?.number || '—'}
              </h2>

              <p className="text-sm text-[#858585] mt-2">
                {trip.boardedCount}/{trip.expectedCount} boarded
              </p>

              <div className="border-t border-[#E5E5E5] mt-5 pt-5">
                <Link
                  to="/driver/trip"
                  className="flex items-center justify-between rounded-full bg-[#111111] text-white px-6 py-4 hover:bg-[#292929] transition-colors"
                >
                  <span className="text-base font-medium">Manage trip</span>
                  <ChevronRight size={21} />
                </Link>
              </div>
            </motion.div>
          ) : (
            <div>
              <div className="flex items-center gap-2 mb-5">
                <span className="w-2 h-2 rounded-full bg-[#A3A3A3]" />
                <span className="text-sm font-medium text-[#666666]">
                  No active trip
                </span>
              </div>

              <h2 className="text-[30px] leading-tight font-normal tracking-tight">
                Ready to begin?
              </h2>

              <p className="text-sm text-[#858585] mt-2">
                Start your first trip of the day.
              </p>

              <div className="border-t border-[#E5E5E5] mt-5 pt-5">
                <Link
                  to="/driver/trip"
                  className="flex items-center justify-between rounded-full bg-[#111111] text-white px-6 py-4 hover:bg-[#292929] transition-colors"
                >
                  <span className="text-base font-medium">Start trip</span>
                  <ChevronRight size={21} />
                </Link>
              </div>
            </div>
          )}
        </section>

        {/* Quick actions */}
        <section className="mt-9 ">
          <h2 className="text-sm text-[#858585] mb-2">
            Quick actions
          </h2>

          <motion.div
            variants={listContainer}
            initial="initial"
            animate="animate"
          >
            {actions.map(({ to, label, desc, icon: Icon, disabled }) => (
              <motion.div key={to} variants={listItem}>
                <Link
                  to={disabled ? '#' : to}
                  onClick={(e) => disabled && e.preventDefault()}
                  aria-disabled={disabled}
                  className={`flex items-center gap-4 py-4 border-t border-[#E7E7E7] group ${
                    disabled ? 'opacity-40 pointer-events-none' : ''
                  }`}
                >
                  <Icon
                    size={22}
                    strokeWidth={1.8}
                    className="shrink-0 text-[#202020]"
                  />

                  <div className="flex-1 min-w-0">
                    <p className="text-[15px] font-medium">
                      {label}
                    </p>
                    <p className="text-sm text-[#858585] mt-0.5">
                      {desc}
                    </p>
                  </div>

                  <ChevronRight
                    size={19}
                    strokeWidth={1.6}
                    className="text-[#888888] shrink-0 group-hover:translate-x-0.5 transition-transform"
                  />
                </Link>
              </motion.div>
            ))}
          </motion.div>

          <div className="border-t border-[#E7E7E7]" />
        </section>

        {/* Today's route */}
        {isActive && trip?.routeId?.stops?.length > 0 && (
          <section className="mt-8">
            <h2 className="text-sm text-[#858585] mb-2">
              Today's route
            </h2>

            {trip.routeId.stops.slice(0, 5).map((stop, i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-3 py-3 border-t border-[#E7E7E7] "
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xs text-[#A3A3A3]">
                    {i + 1}
                  </span>
                  <span className="text-sm font-medium truncate">
                    {stop.name}
                  </span>
                </div>

                {stop.etaMinutes && (
                  <span className="text-xs text-[#858585] shrink-0">
                    ~{stop.etaMinutes} min
                  </span>
                )}
              </div>
            ))}

            <div className="border-t border-[#E7E7E7]" />
          </section>
        )}
      </div>
    </main>
  );
}


