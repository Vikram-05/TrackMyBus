
import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Play,
  Square,
  MapPin,
  QrCode,
  AlertTriangle,
  Clock,
  Navigation,
} from 'lucide-react';
import { toast } from 'sonner';

import api from '@/lib/api';
import { useGeolocation } from '@/hooks/useGeolocation';
import { getSocket } from '@/lib/socket';
import { SOCKET_EVENTS } from '@/constants/socketEvents';
import Modal from '@/components/ui/Modal';
import Loader from '@/components/shared/Loader';
import { useTripStore } from '@/store/trip.store';

// --------------------------------------------------
// API
// --------------------------------------------------

const tripApi = {
  current: () =>
    api.get('/trips/current').then((r) => r.data.data),

  start: (payload) =>
    api.post('/trips/start', payload).then((r) => r.data.data),

  end: (id) =>
    api.post(`/trips/${id}/end`).then((r) => r.data.data),

  toggleScan: (id, enabled) =>
    api.patch(`/trips/${id}/scan-toggle`, { enabled })
      .then((r) => r.data.data),
};

// --------------------------------------------------
// COMPONENT
// --------------------------------------------------

export default function TripControl() {
  const qc = useQueryClient();

  const {
    activeTrip,
    setActiveTrip,
    clearTrip,
  } = useTripStore();

  const [elapsed, setElapsed] = useState(0);
  const [scanEnabled, setScanEnabled] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);

  // Fetch current trip
  const {
    data: fetchedTrip,
    isLoading,
  } = useQuery({
    queryKey: ['driver-current-trip'],
    queryFn: tripApi.current,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  // Single source of truth
  const effectiveTrip = fetchedTrip || activeTrip;
  const isActive = effectiveTrip?.status === 'ACTIVE';

  // GPS
  const {
    position,
    error: geoError,
  } = useGeolocation(isActive);

  // --------------------------------------------------
  // SYNC TRIP STORE
  // --------------------------------------------------

  useEffect(() => {
    if (fetchedTrip?.status === 'ACTIVE') {
      setActiveTrip(fetchedTrip);
      setScanEnabled(fetchedTrip.qrScanEnabled ?? false);
    }

    if (fetchedTrip === null && activeTrip) {
      clearTrip();
    }
  }, [
    fetchedTrip,
    activeTrip,
    setActiveTrip,
    clearTrip,
  ]);

  // --------------------------------------------------
  // ELAPSED TIMER
  // --------------------------------------------------

  useEffect(() => {
    if (!effectiveTrip?.startedAt || !isActive) {
      setElapsed(0);
      return;
    }

    const start = new Date(effectiveTrip.startedAt).getTime();

    const tick = () => {
      setElapsed(
        Math.max(
          0,
          Math.floor((Date.now() - start) / 1000)
        )
      );
    };

    tick();

    const timer = setInterval(tick, 1000);

    return () => clearInterval(timer);
  }, [effectiveTrip?.startedAt, isActive]);

  // --------------------------------------------------
  // GPS SOCKET
  // --------------------------------------------------

  useEffect(() => {
    if (!position || !isActive || !effectiveTrip) return;

    const socket = getSocket();

    socket.emit(SOCKET_EVENTS.LOCATION_UPDATE, {
      tripId: effectiveTrip._id,
      lat: position.lat,
      lng: position.lng,
      heading: position.heading,
      speed: position.speed,
      accuracy: position.accuracy,
    });
  }, [position, isActive, effectiveTrip]);

  // --------------------------------------------------
  // START TRIP
  // --------------------------------------------------

  const startMutation = useMutation({
    mutationFn: () => tripApi.start({}),

    onSuccess: (data) => {
      setActiveTrip(data);
      setScanEnabled(data.qrScanEnabled ?? false);

      qc.setQueryData(
        ['driver-current-trip'],
        data
      );

      qc.invalidateQueries({
        queryKey: ['driver-current-trip'],
      });

      toast.success('Trip started');
    },

    onError: (error) => {
      toast.error(error.message);
    },
  });

  // --------------------------------------------------
  // END TRIP
  // --------------------------------------------------

  const endMutation = useMutation({
    mutationFn: () => tripApi.end(effectiveTrip._id),

    onSuccess: () => {
      clearTrip();

      qc.setQueryData(
        ['driver-current-trip'],
        null
      );

      qc.invalidateQueries({
        queryKey: ['driver-current-trip'],
      });

      setScanEnabled(false);
      setElapsed(0);
      setConfirmEnd(false);

      toast.success('Trip ended');
    },

    onError: (error) => {
      toast.error(error.message);
    },
  });

  // --------------------------------------------------
  // QR SCANNING TOGGLE
  // --------------------------------------------------

  const toggleMutation = useMutation({
    mutationFn: ({ enabled }) =>
      tripApi.toggleScan(
        effectiveTrip._id,
        enabled
      ),

    onSuccess: (_, variables) => {
      setScanEnabled(variables.enabled);

      toast.success(
        variables.enabled
          ? 'QR scanning enabled'
          : 'QR scanning disabled'
      );
    },

    onError: (error, variables) => {
      setScanEnabled(!variables.enabled);
      toast.error(error.message);
    },
  });

  // --------------------------------------------------
  // CALCULATIONS
  // --------------------------------------------------

  const mm = String(
    Math.floor(elapsed / 60)
  ).padStart(2, '0');

  const ss = String(
    elapsed % 60
  ).padStart(2, '0');

  const boarded = effectiveTrip?.boardedCount ?? 0;
  const expected = effectiveTrip?.expectedCount ?? 0;

  const progress =
    expected > 0
      ? Math.min((boarded / expected) * 100, 100)
      : 0;

  const gpsStatus = geoError
    ? 'GPS unavailable'
    : position
      ? 'GPS connected'
      : 'Connecting to GPS';

  if (isLoading) {
    return <Loader label="Loading trip..." />;
  }

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="min-h-full bg-[#FAFAF9] px-5 py-6 sm:px-8 sm:py-8">

      <div className="mx-auto w-full max-w-xl">

        {/* ==========================================
            HEADER
        ========================================== */}

        <header className="flex items-center justify-between border-b border-slate-100 pb-5">

          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Trip Control
            </h1>

            <p className="mt-1 text-sm text-slate-400">
              {isActive
                ? 'Manage your ongoing trip'
                : 'Ready when you are'}
            </p>
          </div>

          

          {!isActive && (
            <div className="rounded-full bg-slate-100 px-3 py-2 text-xs font-medium text-slate-500">
              Inactive
            </div>
          )}

        </header>

        {/* ==========================================
            NOT ACTIVE
        ========================================== */}

        {!isActive && (

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-12"
          >

            <div className="rounded-3xl border border-slate-100 bg-white px-6 py-8 text-center shadow-sm">

              <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <Play size={28} />
              </div>

              <h2 className="text-xl font-semibold text-slate-900">
                Ready to begin?
              </h2>

              <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-slate-500">
                Start your trip to enable live GPS tracking and student boarding.
              </p>

              <button
                onClick={() => startMutation.mutate()}
                disabled={startMutation.isPending}
                className="mt-8 flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-emerald-700 px-5 text-base font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Play size={19} />

                {startMutation.isPending
                  ? 'Starting trip...'
                  : 'Start trip'}
              </button>

            </div>

          </motion.div>
        )}

        {/* ==========================================
            ACTIVE TRIP
        ========================================== */}

        {isActive && (

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="pt-8"
          >

            {/* --------------------------------------
                BOARDING PROGRESS
            -------------------------------------- */}

            <section className="flex flex-col items-center">

              <div
                className="relative flex h-64 w-64 items-center justify-center rounded-full p-3"
                style={{
                  background: `conic-gradient(#15966f ${progress}%, #edf0f3 ${progress}%)`,
                }}
              >

                <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-white">

                  <div className="flex items-baseline gap-1">

                    <span className="text-7xl font-bold tracking-tight text-slate-950 tabular-nums">
                      {boarded}
                    </span>

                    <span className="text-7xl font-medium text-slate-400">
                      /{expected}
                    </span>

                  </div>

                  <span className="mt-2 text-lg font-medium text-slate-500">
                    boarded
                  </span>

                </div>

              </div>

              <span className="mt-4 text-xs font-medium uppercase tracking-widest text-slate-400">
                Boarding progress
              </span>

            </section>

            {/* --------------------------------------
                ELAPSED TIME
            -------------------------------------- */}

            <section className="mt-3 flex items-center justify-center gap-3">

              <Clock
                size={21}
                className="text-slate-400"
              />

              <span className="text-lg text-slate-500">
                Elapsed
              </span>

              <span className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                {mm}:{ss}
              </span>

            </section>

            {/* --------------------------------------
                GPS STATUS
            -------------------------------------- */}

            <div className="mt-5 flex items-center justify-center gap-2">

              <span
                className={`h-2 w-2 rounded-full ${
                  geoError
                    ? 'bg-red-500'
                    : position
                      ? 'bg-emerald-500'
                      : 'animate-pulse bg-amber-500'
                }`}
              />

              <span className="text-xs font-medium text-slate-500">
                {gpsStatus}
              </span>

              {position && (
                <span className="text-xs text-slate-400">
                  ±{Math.round(position.accuracy || 0)}m
                </span>
              )}

            </div>

            {/* GPS ERROR */}

            {geoError && (
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50 p-3">

                <AlertTriangle
                  size={17}
                  className="mt-0.5 shrink-0 text-amber-600"
                />

                <p className="text-xs leading-5 text-amber-800">
                  Location permission denied. Enable location access in your browser to share GPS with parents.
                </p>

              </div>
            )}

            {/* --------------------------------------
                BOARDING CONTROL
            -------------------------------------- */}

            <section className="mt-9">

              <div className="rounded-full bg-slate-100 p-1">

                <div className="grid grid-cols-2 gap-1">

                  {/* OFF */}

                  <button
                    onClick={() => {
                      if (scanEnabled) {
                        toggleMutation.mutate({
                          enabled: false,
                        });
                      }
                    }}
                    disabled={toggleMutation.isPending}
                    className={`h-12 rounded-full text-sm font-semibold transition-all duration-200 ${
                      !scanEnabled
                        ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Off
                  </button>

                  {/* BOARDING */}

                  <button
                    onClick={() => {
                      if (!scanEnabled) {
                        toggleMutation.mutate({
                          enabled: true,
                        });
                      }
                    }}
                    disabled={toggleMutation.isPending}
                    className={`h-12 rounded-full text-sm font-semibold transition-all duration-200 ${
                      scanEnabled
                        ? 'bg-emerald-700 text-white shadow-sm'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Boarding
                  </button>

                </div>

              </div>

              <p className="mt-4 text-center text-sm text-slate-500">
                {toggleMutation.isPending
                  ? 'Updating boarding status...'
                  : scanEnabled
                    ? 'Boarding is active. You can now scan students.'
                    : 'Turn on boarding to scan students.'}
              </p>

            </section>

            {/* --------------------------------------
                SCAN STUDENT BUTTON
            -------------------------------------- */}

            <section className="mt-10">

              <button
                onClick={() => {
                  window.location.href = '/driver/scan';
                }}
                disabled={!scanEnabled}
                className={`flex h-16 w-full items-center justify-center gap-3 rounded-2xl text-base font-semibold transition-all duration-200 ${
                  scanEnabled
                    ? 'bg-emerald-700 text-white shadow-sm hover:bg-emerald-800 active:scale-[0.99]'
                    : 'cursor-not-allowed bg-[#acd1ca] text-white opacity-90'
                }`}
              >

                <QrCode size={23} strokeWidth={2.2} />

                <span>
                  Scan student
                </span>

              </button>

              {!scanEnabled && (
                <p className="mt-3 text-center text-xs text-slate-400">
                  Enable boarding before scanning student QR codes.
                </p>
              )}

            </section>

            {/* --------------------------------------
                END TRIP
            -------------------------------------- */}

            <section className="mt-7 flex justify-center">

              <button
                onClick={() => setConfirmEnd(true)}
                className="flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
              >

                <Square size={15} />

                End trip

              </button>

            </section>

          </motion.div>
        )}

        {/* ==========================================
            END TRIP MODAL
        ========================================== */}

        <Modal
          open={confirmEnd}
          onClose={() => setConfirmEnd(false)}
          title="End trip?"
          size="sm"
        >

          <div className="space-y-4">

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertTriangle size={23} />
            </div>

            <p className="text-sm leading-6 text-slate-600">
              This will stop GPS sharing and close attendance for today. Parents will see the trip as ended.
            </p>

            <div className="flex gap-3 pt-2">

              <button
                onClick={() => setConfirmEnd(false)}
                disabled={endMutation.isPending}
                className="h-11 flex-1 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={() => endMutation.mutate()}
                disabled={endMutation.isPending}
                className="h-11 flex-1 rounded-xl bg-red-600 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {endMutation.isPending
                  ? 'Ending...'
                  : 'End trip'}
              </button>

            </div>

          </div>

        </Modal>

      </div>
    </div>
  );
}



// import { useEffect, useState, useRef } from 'react';
// import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
// import { motion } from 'framer-motion';
// import {
//   Play,
//   Square,
//   MapPin,
//   QrCode,
//   AlertTriangle,
//   Clock,
//   Navigation,
//   Activity,
// } from 'lucide-react';
// import { toast } from 'sonner';

// import api from '@/lib/api';
// import { useGeolocation } from '@/hooks/useGeolocation';
// import { getSocket } from '@/lib/socket';
// import { SOCKET_EVENTS } from '@/constants/socketEvents';
// import Modal from '@/components/ui/Modal';
// import Loader from '@/components/shared/Loader';
// import { useTripStore } from '@/store/trip.store';

// // --------------------------------------------------
// // API
// // --------------------------------------------------

// const tripApi = {
//   current: () =>
//     api.get('/trips/current').then((r) => r.data.data),

//   start: (payload) =>
//     api.post('/trips/start', payload).then((r) => r.data.data),

//   end: (id) =>
//     api.post(`/trips/${id}/end`).then((r) => r.data.data),

//   toggleScan: (id, enabled) =>
//     api.patch(`/trips/${id}/scan-toggle`, { enabled })
//       .then((r) => r.data.data),
// };

// // --------------------------------------------------
// // COMPONENT
// // --------------------------------------------------

// export default function TripControl() {
//   const qc = useQueryClient();

//   const {
//     activeTrip,
//     setActiveTrip,
//     clearTrip,
//   } = useTripStore();

//   const [elapsed, setElapsed] = useState(0);
//   const [scanEnabled, setScanEnabled] = useState(false);
//   const [confirmEnd, setConfirmEnd] = useState(false);

//   // --- SIMULATION STATE ---
//   const [isSimulating, setIsSimulating] = useState(false);
//   const [simulatedPos, setSimulatedPos] = useState(null);
//   const simPositionRef = useRef(null);

//   // Fetch current trip
//   const {
//     data: fetchedTrip,
//     isLoading,
//   } = useQuery({
//     queryKey: ['driver-current-trip'],
//     queryFn: tripApi.current,
//     staleTime: 0,
//     refetchOnWindowFocus: true,
//   });

//   // Single source of truth
//   const effectiveTrip = fetchedTrip || activeTrip;
//   const isActive = effectiveTrip?.status === 'ACTIVE';

//   // Real GPS
//   const {
//     position: realPosition,
//     error: geoError,
//   } = useGeolocation(isActive);

//   // Decide which position to use: real or simulated
//   const currentPosition = isSimulating ? simulatedPos : realPosition;

//   // --------------------------------------------------
//   // SIMULATION LOGIC
//   // --------------------------------------------------
//   useEffect(() => {
//     // If we turn on simulation and have real GPS, start from there.
//     // If no real GPS, start from Hyderabad default.
//     if (isSimulating && !simPositionRef.current) {
//       const startPos = realPosition 
//         ? { lat: realPosition.lat, lng: realPosition.lng } 
//         : { lat: 17.3850, lng: 78.4867 }; // Default Hyderabad
      
//       simPositionRef.current = startPos;
//       setSimulatedPos(startPos);
//     }
//   }, [isSimulating, realPosition]);

//   useEffect(() => {
//     let interval;
//     if (isSimulating && simPositionRef.current) {
//       console.log('▶️ [Driver Sim] Started moving...');
//       interval = setInterval(() => {
//         // Move ~10-20 meters randomly
//         const latOffset = (Math.random() - 0.9) * 0.002;
//         const lngOffset = (Math.random() - 0.9) * 0.002;
        
//         const newLat = simPositionRef.current.lat + latOffset;
//         const newLng = simPositionRef.current.lng + lngOffset;
        
//         const newPos = {
//           lat: newLat,
//           lng: newLng,
//           heading: Math.floor(Math.random() * 360), // Random heading for realism
//           speed: 30, // 30 km/h
//           accuracy: 5,
//         };

//         simPositionRef.current = newPos;
//         setSimulatedPos(newPos);
        
//         // console.log('🚌 [Driver Sim] New simulated position:', newPos);
//       }, 3000); // Every 3 seconds
//     }
//     return () => clearInterval(interval);
//   }, [isSimulating]);

//   // --------------------------------------------------
//   // SYNC TRIP STORE
//   // --------------------------------------------------

//   useEffect(() => {
//     if (fetchedTrip?.status === 'ACTIVE') {
//       setActiveTrip(fetchedTrip);
//       setScanEnabled(fetchedTrip.qrScanEnabled ?? false);
//     }

//     if (fetchedTrip === null && activeTrip) {
//       clearTrip();
//     }
//   }, [
//     fetchedTrip,
//     activeTrip,
//     setActiveTrip,
//     clearTrip,
//   ]);

//   // --------------------------------------------------
//   // ELAPSED TIMER
//   // --------------------------------------------------

//   useEffect(() => {
//     if (!effectiveTrip?.startedAt || !isActive) {
//       setElapsed(0);
//       return;
//     }

//     const start = new Date(effectiveTrip.startedAt).getTime();

//     const tick = () => {
//       setElapsed(
//         Math.max(
//           0,
//           Math.floor((Date.now() - start) / 1000)
//         )
//       );
//     };

//     tick();

//     const timer = setInterval(tick, 1000);

//     return () => clearInterval(timer);
//   }, [effectiveTrip?.startedAt, isActive]);

//   // --------------------------------------------------
//   // GPS SOCKET EMITTER (NOW USES currentPosition)
//   // --------------------------------------------------

//   useEffect(() => {
//     if (!currentPosition || !isActive || !effectiveTrip) return;

//     const socket = getSocket();

//     socket.emit(SOCKET_EVENTS.LOCATION_UPDATE, {
//       tripId: effectiveTrip._id,
//       lat: currentPosition.lat,
//       lng: currentPosition.lng,
//       busId: effectiveTrip.busId?._id,
//       heading: currentPosition.heading || 0,
//       speed: currentPosition.speed || 0,
//       accuracy: currentPosition.accuracy || 0,
//     });
    
//     // console.log('📡 Sent to socket:', currentPosition.lat, currentPosition.lng);
//   }, [currentPosition, isActive, effectiveTrip]);

//   // --------------------------------------------------
//   // START TRIP
//   // --------------------------------------------------

//   const startMutation = useMutation({
//     mutationFn: () => tripApi.start({}),

//     onSuccess: (data) => {
//       setActiveTrip(data);
//       setScanEnabled(data.qrScanEnabled ?? false);

//       qc.setQueryData(
//         ['driver-current-trip'],
//         data
//       );

//       qc.invalidateQueries({
//         queryKey: ['driver-current-trip'],
//       });

//       toast.success('Trip started');
//     },

//     onError: (error) => {
//       toast.error(error.message);
//     },
//   });

//   // --------------------------------------------------
//   // END TRIP
//   // --------------------------------------------------

//   const endMutation = useMutation({
//     mutationFn: () => tripApi.end(effectiveTrip._id),

//     onSuccess: () => {
//       clearTrip();

//       qc.setQueryData(
//         ['driver-current-trip'],
//         null
//       );

//       qc.invalidateQueries({
//         queryKey: ['driver-current-trip'],
//       });

//       setScanEnabled(false);
//       setElapsed(0);
//       setConfirmEnd(false);
//       setIsSimulating(false); // Stop simulation on end

//       toast.success('Trip ended');
//     },

//     onError: (error) => {
//       toast.error(error.message);
//     },
//   });

//   // --------------------------------------------------
//   // QR SCANNING TOGGLE
//   // --------------------------------------------------

//   const toggleMutation = useMutation({
//     mutationFn: ({ enabled }) =>
//       tripApi.toggleScan(
//         effectiveTrip._id,
//         enabled
//       ),

//     onSuccess: (_, variables) => {
//       setScanEnabled(variables.enabled);

//       toast.success(
//         variables.enabled
//           ? 'QR scanning enabled'
//           : 'QR scanning disabled'
//       );
//     },

//     onError: (error, variables) => {
//       setScanEnabled(!variables.enabled);
//       toast.error(error.message);
//     },
//   });

//   // --------------------------------------------------
//   // CALCULATIONS
//   // --------------------------------------------------

//   const mm = String(
//     Math.floor(elapsed / 60)
//   ).padStart(2, '0');

//   const ss = String(
//     elapsed % 60
//   ).padStart(2, '0');

//   const boarded = effectiveTrip?.boardedCount ?? 0;
//   const expected = effectiveTrip?.expectedCount ?? 0;

//   const progress =
//     expected > 0
//       ? Math.min((boarded / expected) * 100, 100)
//       : 0;

//   // Adjust GPS status text if simulating
//   const gpsStatus = isSimulating
//     ? 'Simulated GPS Active'
//     : geoError
//       ? 'GPS unavailable'
//       : realPosition
//         ? 'GPS connected'
//         : 'Connecting to GPS';

//   if (isLoading) {
//     return <Loader label="Loading trip..." />;
//   }

//   // --------------------------------------------------
//   // UI
//   // --------------------------------------------------

//   return (
//     <div className="min-h-full bg-[#FAFAF9] px-5 py-6 sm:px-8 sm:py-8">

//       <div className="mx-auto w-full max-w-xl">

//         {/* ==========================================
//             HEADER
//         ========================================== */}

//         <header className="flex items-center justify-between border-b border-slate-100 pb-5">

//           <div>
//             <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
//               Trip Control
//             </h1>

//             <p className="mt-1 text-sm text-slate-400">
//               {isActive
//                 ? 'Manage your ongoing trip'
//                 : 'Ready when you are'}
//             </p>
//           </div>

//           {/* SIMULATION TOGGLE (Only show if active) */}
//           {isActive && (
//             <button
//               onClick={() => setIsSimulating(!isSimulating)}
//               className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
//                 isSimulating
//                   ? 'bg-orange-100 text-orange-700 ring-1 ring-orange-200'
//                   : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
//               }`}
//             >
//               <Activity size={14} />
//               {isSimulating ? 'Stop Sim' : 'Simulate GPS'}
//             </button>
//           )}

//           {!isActive && (
//             <div className="rounded-full bg-slate-100 px-3 py-2 text-xs font-medium text-slate-500">
//               Inactive
//             </div>
//           )}

//         </header>

//         {/* ==========================================
//             NOT ACTIVE
//         ========================================== */}

//         {!isActive && (

//           <motion.div
//             initial={{ opacity: 0, y: 12 }}
//             animate={{ opacity: 1, y: 0 }}
//             className="mt-12"
//           >

//             <div className="rounded-3xl border border-slate-100 bg-white px-6 py-8 text-center shadow-sm">

//               <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
//                 <Play size={28} />
//               </div>

//               <h2 className="text-xl font-semibold text-slate-900">
//                 Ready to begin?
//               </h2>

//               <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-slate-500">
//                 Start your trip to enable live GPS tracking and student boarding.
//               </p>

//               <button
//                 onClick={() => startMutation.mutate()}
//                 disabled={startMutation.isPending}
//                 className="mt-8 flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-emerald-700 px-5 text-base font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
//               >
//                 <Play size={19} />

//                 {startMutation.isPending
//                   ? 'Starting trip...'
//                   : 'Start trip'}
//               </button>

//             </div>

//           </motion.div>
//         )}

//         {/* ==========================================
//             ACTIVE TRIP
//         ========================================== */}

//         {isActive && (

//           <motion.div
//             initial={{ opacity: 0, y: 12 }}
//             animate={{ opacity: 1, y: 0 }}
//             className="pt-8"
//           >

//             {/* --------------------------------------
//                 BOARDING PROGRESS
//             -------------------------------------- */}

//             <section className="flex flex-col items-center">

//               <div
//                 className="relative flex h-64 w-64 items-center justify-center rounded-full p-3"
//                 style={{
//                   background: `conic-gradient(#15966f ${progress}%, #edf0f3 ${progress}%)`,
//                 }}
//               >

//                 <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-white">

//                   <div className="flex items-baseline gap-1">

//                     <span className="text-7xl font-bold tracking-tight text-slate-950 tabular-nums">
//                       {boarded}
//                     </span>

//                     <span className="text-7xl font-medium text-slate-400">
//                       /{expected}
//                     </span>

//                   </div>

//                   <span className="mt-2 text-lg font-medium text-slate-500">
//                     boarded
//                   </span>

//                 </div>

//               </div>

//               <span className="mt-4 text-xs font-medium uppercase tracking-widest text-slate-400">
//                 Boarding progress
//               </span>

//             </section>

//             {/* --------------------------------------
//                 ELAPSED TIME
//             -------------------------------------- */}

//             <section className="mt-3 flex items-center justify-center gap-3">

//               <Clock
//                 size={21}
//                 className="text-slate-400"
//               />

//               <span className="text-lg text-slate-500">
//                 Elapsed
//               </span>

//               <span className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
//                 {mm}:{ss}
//               </span>

//             </section>

//             {/* --------------------------------------
//                 GPS STATUS
//             -------------------------------------- */}

//             <div className="mt-5 flex items-center justify-center gap-2">

//               <span
//                 className={`h-2 w-2 rounded-full ${
//                   isSimulating
//                     ? 'bg-orange-500 animate-pulse'
//                     : geoError
//                       ? 'bg-red-500'
//                       : realPosition
//                         ? 'bg-emerald-500'
//                         : 'animate-pulse bg-amber-500'
//                 }`}
//               />

//               <span className={`text-xs font-medium ${isSimulating ? 'text-orange-600' : 'text-slate-500'}`}>
//                 {gpsStatus}
//               </span>

//               {currentPosition && (
//                 <span className="text-xs text-slate-400">
//                   ±{Math.round(currentPosition.accuracy || 0)}m
//                 </span>
//               )}

//             </div>

//             {/* GPS ERROR (Only show if not simulating) */}
//             {geoError && !isSimulating && (
//               <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50 p-3">

//                 <AlertTriangle
//                   size={17}
//                   className="mt-0.5 shrink-0 text-amber-600"
//                 />

//                 <p className="text-xs leading-5 text-amber-800">
//                   Location permission denied. Enable location access in your browser to share GPS with parents.
//                 </p>

//               </div>
//             )}

//             {/* --------------------------------------
//                 BOARDING CONTROL
//             -------------------------------------- */}

//             <section className="mt-9">

//               <div className="rounded-full bg-slate-100 p-1">

//                 <div className="grid grid-cols-2 gap-1">

//                   {/* OFF */}

//                   <button
//                     onClick={() => {
//                       if (scanEnabled) {
//                         toggleMutation.mutate({
//                           enabled: false,
//                         });
//                       }
//                     }}
//                     disabled={toggleMutation.isPending}
//                     className={`h-12 rounded-full text-sm font-semibold transition-all duration-200 ${
//                       !scanEnabled
//                         ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200'
//                         : 'text-slate-500 hover:text-slate-800'
//                     }`}
//                   >
//                     Off
//                   </button>

//                   {/* BOARDING */}

//                   <button
//                     onClick={() => {
//                       if (!scanEnabled) {
//                         toggleMutation.mutate({
//                           enabled: true,
//                         });
//                       }
//                     }}
//                     disabled={toggleMutation.isPending}
//                     className={`h-12 rounded-full text-sm font-semibold transition-all duration-200 ${
//                       scanEnabled
//                         ? 'bg-emerald-700 text-white shadow-sm'
//                         : 'text-slate-500 hover:text-slate-800'
//                     }`}
//                   >
//                     Boarding
//                   </button>

//                 </div>

//               </div>

//               <p className="mt-4 text-center text-sm text-slate-500">
//                 {toggleMutation.isPending
//                   ? 'Updating boarding status...'
//                   : scanEnabled
//                     ? 'Boarding is active. You can now scan students.'
//                     : 'Turn on boarding to scan students.'}
//               </p>

//             </section>

//             {/* --------------------------------------
//                 SCAN STUDENT BUTTON
//             -------------------------------------- */}

//             <section className="mt-10">

//               <button
//                 onClick={() => {
//                   window.location.href = '/driver/scan';
//                 }}
//                 disabled={!scanEnabled}
//                 className={`flex h-16 w-full items-center justify-center gap-3 rounded-2xl text-base font-semibold transition-all duration-200 ${
//                   scanEnabled
//                     ? 'bg-emerald-700 text-white shadow-sm hover:bg-emerald-800 active:scale-[0.99]'
//                     : 'cursor-not-allowed bg-[#acd1ca] text-white opacity-90'
//                 }`}
//               >

//                 <QrCode size={23} strokeWidth={2.2} />

//                 <span>
//                   Scan student
//                 </span>

//               </button>

//               {!scanEnabled && (
//                 <p className="mt-3 text-center text-xs text-slate-400">
//                   Enable boarding before scanning student QR codes.
//                 </p>
//               )}

//             </section>

//             {/* --------------------------------------
//                 END TRIP
//             -------------------------------------- */}

//             <section className="mt-7 flex justify-center">

//               <button
//                 onClick={() => setConfirmEnd(true)}
//                 className="flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
//               >

//                 <Square size={15} />

//                 End trip

//               </button>

//             </section>

//           </motion.div>
//         )}

//         {/* ==========================================
//             END TRIP MODAL
//         ========================================== */}

//         <Modal
//           open={confirmEnd}
//           onClose={() => setConfirmEnd(false)}
//           title="End trip?"
//           size="sm"
//         >

//           <div className="space-y-4">

//             <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
//               <AlertTriangle size={23} />
//             </div>

//             <p className="text-sm leading-6 text-slate-600">
//               This will stop GPS sharing and close attendance for today. Parents will see the trip as ended.
//             </p>

//             <div className="flex gap-3 pt-2">

//               <button
//                 onClick={() => setConfirmEnd(false)}
//                 disabled={endMutation.isPending}
//                 className="h-11 flex-1 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
//               >
//                 Cancel
//               </button>

//               <button
//                 onClick={() => endMutation.mutate()}
//                 disabled={endMutation.isPending}
//                 className="h-11 flex-1 rounded-xl bg-red-600 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
//               >
//                 {endMutation.isPending
//                   ? 'Ending...'
//                   : 'End trip'}
//               </button>

//             </div>

//           </div>

//         </Modal>

//       </div>
//     </div>
//   );
// }