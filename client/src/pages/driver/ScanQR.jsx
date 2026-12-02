
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Html5Qrcode } from 'html5-qrcode';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  QrCode,
  Camera,
} from 'lucide-react';

import api from '@/lib/api';
import Loader from '@/components/shared/Loader';
import { formatTime } from '@/lib/utils';

const scanApi = {
  checkin: (payload) =>
    api.post('/attendance/scan', payload).then((r) => r.data.data),

  current: () =>
    api.get('/trips/current').then((r) => r.data.data),
};

export default function ScanQR() {
  const scannerRef = useRef(null);
  const processingRef = useRef(false);
  const scannedRef = useRef(new Set());
  const mountedRef = useRef(false);

  const [result, setResult] = useState(null);
  const [scanType, setScanType] = useState('CHECK_IN');
  const [cameraError, setCameraError] = useState('');

  const { data: trip, isLoading } = useQuery({
    queryKey: ['driver-current-trip'],
    queryFn: scanApi.current,
  });

  const isActive = trip?.status === 'ACTIVE';
  const canScan = isActive && trip?.qrScanEnabled;

  useEffect(() => {
    if (!canScan) return;

    let mounted = true;
    let scanner;

    const startScanner = async () => {
      try {
        scanner = new Html5Qrcode('qr-reader');
        scannerRef.current = scanner;

        await scanner.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 230, height: 230 },
            aspectRatio: 1,
          },
          async (decodedText) => {
            if (
              !mounted ||
              processingRef.current ||
              scannedRef.current.has(decodedText)
            ) {
              return;
            }

            processingRef.current = true;

            try {
              await scanner.pause(true);

              const res = await scanApi.checkin({
                tripId: trip._id,
                qrToken: decodedText,
                type: scanType,
              });

              scannedRef.current.add(decodedText);

              setResult({
                ok: true,
                student: res.student,
                type: scanType,
              });
            } catch (err) {
              setResult({
                ok: false,
                message: err.message || 'Unable to process QR code',
              });
            }

            setTimeout(async () => {
              if (!mounted) return;

              setResult(null);
              processingRef.current = false;

              try {
                await scanner.resume();
              } catch {
                // Scanner may already have stopped.
              }
            }, 1800);
          },
          () => {}
        );

      } catch (err) {
        if (mounted) {
          setCameraError(
            err?.message || 'Camera unavailable. Check camera permissions.'
          );
        }
      }
    };

    startScanner();

    return () => {
      mounted = false;

      if (scanner?.isScanning) {
        scanner.stop().catch(() => {});
      }
    };
  }, [canScan, trip?._id, scanType]);

  if (isLoading) return <Loader />;

  if (!isActive || !trip?.qrScanEnabled) {
    return (
      <div className="min-h-[70vh] bg-[#FAFAF9] flex flex-col items-center justify-center px-6 text-center">

        <QrCode
          size={30}
          strokeWidth={1.4}
          className="text-[#999999]"
        />

        <h2 className="mt-5 text-xl font-semibold text-[#171717]">
          {!isActive ? 'No active trip' : 'Scanning is disabled'}
        </h2>

        <p className="mt-2 max-w-xs text-sm leading-6 text-[#858585]">
          {!isActive
            ? 'Start a trip before scanning student QR codes.'
            : 'Enable QR scanning in Trip Control to continue.'}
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
    <div className="min-h-screen bg-[#FAFAF9] px-5 py-5 sm:px-8">

      <div className="mx-auto max-w-xl">

        {/* HEADER */}

        <header className="flex items-center gap-3 border-b border-[#EEEEEE] pb-5">

          <Link
            to="/driver/home"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#444444] transition hover:bg-[#F5F5F5]"
            aria-label="Go back"
          >
            <ArrowLeft size={19} />
          </Link>

          <div className="flex-1">
            <h1 className="text-lg font-semibold tracking-tight text-[#171717]">
              Scan QR
            </h1>

            <p className="mt-0.5 text-xs text-[#999999]">
              Bus {trip.busId?.number || '—'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
            Camera ready
          </div>

        </header>

        {/* SCAN TYPE */}

        <section className="mt-7">

          <p className="mb-3 text-xs font-medium uppercase tracking-wider text-[#999999]">
            Scanning mode
          </p>

          <div className="flex border-b border-[#EEEEEE]">

            <button
              onClick={() => setScanType('CHECK_IN')}
              className={`relative flex-1 py-3 text-sm font-medium transition ${
                scanType === 'CHECK_IN'
                  ? 'text-[#171717]'
                  : 'text-[#999999]'
              }`}
            >
              Boarding

              {scanType === 'CHECK_IN' && (
                <motion.span
                  layoutId="scan-mode"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#171717]"
                />
              )}
            </button>

            <button
              onClick={() => setScanType('CHECK_OUT')}
              className={`relative flex-1 py-3 text-sm font-medium transition ${
                scanType === 'CHECK_OUT'
                  ? 'text-[#171717]'
                  : 'text-[#999999]'
              }`}
            >
              Dropping off

              {scanType === 'CHECK_OUT' && (
                <motion.span
                  layoutId="scan-mode"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#171717]"
                />
              )}
            </button>

          </div>

        </section>

        {/* CAMERA */}

        <section className="mt-7">

          <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-[#111111] sm:aspect-[5/4]">

            <div
              id="qr-reader"
              className="h-full w-full [&_video]:h-full [&_video]:w-full [&_video]:object-cover [&_video]:!border-0 [&_img]:hidden"
            />

            {/* SCAN OVERLAY */}

            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">

              <div className="relative h-[65%] aspect-square max-h-[280px]">

                {/* Corners */}

                <div className="absolute left-0 top-0 h-8 w-8 rounded-tl-xl border-l-[3px] border-t-[3px] border-white" />

                <div className="absolute right-0 top-0 h-8 w-8 rounded-tr-xl border-r-[3px] border-t-[3px] border-white" />

                <div className="absolute bottom-0 left-0 h-8 w-8 rounded-bl-xl border-b-[3px] border-l-[3px] border-white" />

                <div className="absolute bottom-0 right-0 h-8 w-8 rounded-br-xl border-b-[3px] border-r-[3px] border-white" />

                {/* Animated scanning line */}

                <motion.div
                  animate={{ top: ['0%', '100%', '0%'] }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="absolute left-2 right-2 h-[2px] bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]"
                />

              </div>

            </div>

            {/* CAMERA ERROR */}

            {cameraError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#111111] px-6 text-center text-white">

                <Camera size={30} className="text-white/60" />

                <p className="mt-4 text-sm font-medium">
                  Camera unavailable
                </p>

                <p className="mt-2 text-xs leading-5 text-white/60">
                  {cameraError}
                </p>

              </div>
            )}

          </div>

          {/* INSTRUCTIONS */}

          <div className="mt-5 flex items-start gap-3">

            <QrCode
              size={20}
              strokeWidth={1.5}
              className="mt-0.5 shrink-0 text-[#777777]"
            />

            <div>
              <p className="text-sm font-medium text-[#333333]">
                Position the QR code inside the frame
              </p>

              <p className="mt-1 text-xs leading-5 text-[#999999]">
                Hold the student's ID card steady until the code is detected.
              </p>
            </div>

          </div>

          {/* MODE INFO */}

          <div className="mt-7 flex items-center justify-between border-t border-[#EEEEEE] pt-4">

            <span className="text-xs text-[#999999]">
              Current mode
            </span>

            <span className="text-xs font-medium text-[#333333]">
              {scanType === 'CHECK_IN' ? 'Student boarding' : 'Student drop-off'}
            </span>

          </div>

        </section>

      </div>

      {/* RESULT FEEDBACK */}

      <AnimatePresence>
        {result && (

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-6 backdrop-blur-sm"
          >

            <motion.div
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 12, opacity: 0 }}
              className="w-full max-w-xs bg-white p-7 text-center"
            >

              {result.ok ? (

                <>
                  <CheckCircle2
                    size={42}
                    strokeWidth={1.5}
                    className="mx-auto text-emerald-600"
                  />

                  <h2 className="mt-4 text-lg font-semibold text-[#171717]">
                    {result.student?.name || 'Student scanned'}
                  </h2>

                  <p className="mt-1 text-sm text-emerald-700">
                    {result.type === 'CHECK_IN'
                      ? 'Successfully boarded'
                      : 'Successfully dropped off'}
                  </p>

                  <p className="mt-2 text-xs text-[#999999]">
                    {formatTime(Date.now())}
                  </p>
                </>

              ) : (

                <>
                  <XCircle
                    size={42}
                    strokeWidth={1.5}
                    className="mx-auto text-red-500"
                  />

                  <h2 className="mt-4 text-lg font-semibold text-[#171717]">
                    Scan failed
                  </h2>

                  <p className="mt-2 text-sm leading-5 text-[#858585]">
                    {result.message}
                  </p>
                </>

              )}

            </motion.div>

          </motion.div>

        )}
      </AnimatePresence>

    </div>
  );
}
