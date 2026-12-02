
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Clock,
  QrCode,
  ChevronRight,
} from 'lucide-react';

import api from '@/lib/api';
import Loader from '@/components/shared/Loader';
import { listContainer, listItem } from '@/animations/variants';
import { formatTime, initials } from '@/lib/utils';

const attendanceApi = {
  current: () =>
    api.get('/trips/current').then((r) => r.data.data),

  today: (tripId) =>
    api.get(`/attendance/today/${tripId}`).then((r) => {
      const d = r.data.data;
      return Array.isArray(d) ? d : [];
    }),
};

export default function DriverAttendance() {
  const {
    data: trip,
    isLoading: loadingTrip,
  } = useQuery({
    queryKey: ['driver-current-trip'],
    queryFn: attendanceApi.current,
  });

  const {
    data: attendance = [],
    isLoading: loadingAtt,
  } = useQuery({
    queryKey: ['attendance-today', trip?._id],
    queryFn: () => attendanceApi.today(trip._id),
    enabled: !!trip?._id,
  });

  const checkIns = attendance.filter(
    (a) => a.type === 'CHECK_IN'
  );

  const checkOuts = attendance.filter(
    (a) => a.type === 'CHECK_OUT'
  );

  const boarded = trip?.boardedCount ?? 0;
  const expected = trip?.expectedCount ?? 0;

  const progress =
    expected > 0
      ? Math.min((boarded / expected) * 100, 100)
      : 0;

  if (loadingTrip) return <Loader />;

  if (!trip) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-5 text-center">
        <p className="text-sm text-[#999999]">
          No active trip
        </p>

        <h2 className="mt-3 text-2xl font-medium tracking-tight text-[#171717]">
          No attendance to show
        </h2>

        <p className="mt-2 text-sm text-[#858585]">
          Start a trip to view today's student records.
        </p>

        <Link
          to="/driver/trip"
          className="mt-6 text-sm font-medium text-[#171717] underline underline-offset-4"
        >
          Go to Trip Control
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-[#FAFAF9] px-5 py-6 sm:px-8 sm:py-8">
      <div className="mx-auto max-w-2xl">

        {/* HEADER */}

        <header className="flex items-center gap-4">
          <Link
            to="/driver/home"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#444444] transition hover:bg-[#F5F5F5]"
            aria-label="Go back"
          >
            <ArrowLeft size={19} />
          </Link>

          <div className="flex-1">
            <h1 className="text-xl font-semibold tracking-tight text-[#171717]">
              Attendance
            </h1>

            <p className="mt-0.5 text-xs text-[#999999]">
              Bus {trip.busId?.number || '—'}
            </p>
          </div>

        </header>

        <div className="mt-7 border-t border-[#EEEEEE]" />

        {/* SUMMARY */}

        <section className="pt-7">

          <p className="mb-5 text-xs font-medium uppercase tracking-[0.12em] text-[#999999]">
            Trip overview
          </p>

          <div className="grid grid-cols-3 ">

            <div className="border-r border-[#EEEEEE] pr-3">
              <p className="text-3xl font-medium tracking-tight text-[#171717] tabular-nums">
                {expected}
              </p>

              <p className="mt-1.5 text-xs text-[#858585]">
                Expected
              </p>
            </div>

            <div className="border-r border-[#EEEEEE] px-4">
              <p className="text-3xl font-medium tracking-tight text-emerald-700 tabular-nums">
                {boarded}
              </p>

              <p className="mt-1.5 text-xs text-[#858585]">
                Boarded
              </p>
            </div>

            <div className="pl-4">
              <p className="text-3xl font-medium tracking-tight text-[#171717] tabular-nums">
                {checkOuts.length}
              </p>

              <p className="mt-1.5 text-xs text-[#858585]">
                Dropped
              </p>
            </div>

          </div>

          {/* PROGRESS */}

          <div className="mt-7">

            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs text-[#858585]">
                Boarding progress
              </span>

              <span className="text-xs font-medium text-[#444444] tabular-nums">
                {Math.round(progress)}%
              </span>
            </div>

            <div className="h-[3px] w-full bg-[#EEEEEE]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5 }}
                className="h-full bg-emerald-600"
              />
            </div>

          </div>

        </section>

        {/* ATTENDANCE LIST */}

        <section className="mt-10">

          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold tracking-tight text-[#171717]">
              Student activity
            </h2>

            {!loadingAtt && attendance.length > 0 && (
              <span className="text-xs text-[#999999]">
                {attendance.length} records
              </span>
            )}
          </div>

          <div className="mt-4 border-t border-[#EEEEEE]">

            {/* LOADING */}

            {loadingAtt && (
              <div className="py-10">
                <Loader />
              </div>
            )}

            {/* EMPTY */}

            {!loadingAtt && attendance.length === 0 && (
              <div className="py-12 text-center">

                <QrCode
                  size={25}
                  strokeWidth={1.5}
                  className="mx-auto text-[#AAAAAA]"
                />

                <h3 className="mt-4 text-sm font-medium text-[#333333]">
                  No scans yet
                </h3>

                <p className="mt-1.5 text-xs text-[#999999]">
                  Student activity will appear here.
                </p>

                <Link
                  to="/driver/scan"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-[#171717] underline underline-offset-4"
                >
                  Open scanner
                  <ChevronRight size={15} />
                </Link>

              </div>
            )}

            {/* RECORDS */}

            {!loadingAtt && attendance.length > 0 && (
              <motion.div
                variants={listContainer}
                initial="initial"
                animate="animate"
              >
                {attendance.map((a) => {
                  const isIn = a.type === 'CHECK_IN';

                  const student =
                    a.studentId || a.student || {};

                  return (
                    <motion.div
                      key={a._id}
                      variants={listItem}
                      className="flex items-center gap-3 border-b border-[#EEEEEE] py-4"
                    >

                      {/* INITIALS */}

                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F5F5F5] text-xs font-semibold text-[#555555]">
                        {initials(student.name || 'S')}
                      </div>

                      {/* STUDENT */}

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-[#222222]">
                          {student.name || 'Student'}
                        </p>

                        <p className="mt-1 text-xs text-[#999999]">
                          {student.grade || 'Student'}
                        </p>
                      </div>

                      {/* STATUS */}

                      <div className="flex shrink-0 flex-col items-end gap-1.5">

                        <span
                          className={`flex items-center gap-1 text-xs font-medium ${
                            isIn
                              ? 'text-emerald-700'
                              : 'text-[#C47743]'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isIn
                                ? 'bg-emerald-600'
                                : 'bg-[#C47743]'
                            }`}
                          />

                          {isIn ? 'Boarded' : 'Dropped'}
                        </span>

                        <span className="text-[11px] text-[#999999] tabular-nums">
                          {formatTime(a.timestamp)}
                        </span>

                      </div>

                    </motion.div>
                  );
                })}
              </motion.div>
            )}

          </div>

        </section>

        {/* FOOTER */}

        <footer className="mt-8 border-t border-[#EEEEEE] pt-5">

          <Link
            to="/driver/trip"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#555555] transition hover:text-black"
          >
            <ArrowLeft size={15} />
            Back to Trip Control
          </Link>

        </footer>

      </div>
    </div>
  );
}
