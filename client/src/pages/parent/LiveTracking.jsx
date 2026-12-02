import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Phone, RefreshCw, ChevronDown, Bus } from 'lucide-react';
import api from '@/lib/api';
import { useLiveLocation } from '@/features/tracking/hooks/useLiveLocation';
import Button from '@/components/ui/Button';
import Loader from '@/components/shared/Loader';
import EmptyState from '@/components/shared/EmptyState';
import { formatTime, initials } from '@/lib/utils';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Minimalist bus marker with soft halo
const busIcon = new L.DivIcon({
  html: `<div style="width:52px; height:52px; border-radius:50%; background:rgba(234, 88, 12, 0.14); display:flex; align-items:center; justify-content:center;">
    <div style="width:36px; height:36px; border-radius:50%; background:#EA580C; border:2.5px solid #FFFFFF; box-shadow:0 4px 12px rgba(234, 88, 12, 0.35); display:flex; align-items:center; justify-content:center; color:#FFFFFF;">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M8 6v6M15 6v6M2 12h19.6M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v8c0 .4.1.8.2 1.2.3 1.1.8 2.8.8 2.8h3"/>
        <circle cx="7" cy="18" r="2"/>
        <circle cx="17" cy="18" r="2"/>
      </svg>
    </div>
  </div>`,
  className: '',
  iconSize: [52, 52],
  iconAnchor: [26, 26],
  popupAnchor: [0, -26],
});

const trackingApi = {
  myBus: () => api.get('/tracking/my-bus').then((r) => r.data.data),
};

function RecenterMap({ coords }) {
  const map = useMap();
  const lat = coords?.[0];
  const lng = coords?.[1];

  useEffect(() => {
    if (typeof lat !== 'number' || typeof lng !== 'number') return;
    map.invalidateSize();
    map.flyTo([lat, lng], map.getZoom() || 15, { duration: 1.0 });
  }, [lat, lng, map]);

  return null;
}

export default function LiveTracking() {
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['my-active-bus'],
    queryFn: trackingApi.myBus,
    refetchInterval: 5_000,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
    staleTime: 0,
  });

  const tripId = data?.activeTrip?._id;
  const liveLocation = useLiveLocation(tripId);
  const [expanded, setExpanded] = useState(true);

  const coordinates = (() => {
    const isValid = (lng, lat) =>
      typeof lng === 'number' &&
      typeof lat === 'number' &&
      !Number.isNaN(lng) &&
      !Number.isNaN(lat) &&
      lng >= -180 &&
      lng <= 180 &&
      lat >= -90 &&
      lat <= 90 &&
      !(lng === 0 && lat === 0);

    const liveLat = liveLocation?.lat ?? liveLocation?.latitude;
    const liveLng = liveLocation?.lng ?? liveLocation?.longitude;
    if (isValid(liveLng, liveLat)) {
      return [liveLat, liveLng];
    }
    const liveGeo = liveLocation?.coordinates ?? liveLocation?.location?.coordinates;
    if (Array.isArray(liveGeo) && isValid(liveGeo[0], liveGeo[1])) {
      return [liveGeo[1], liveGeo[0]];
    }

    const tripLast = data?.activeTrip?.lastLocation?.coordinates;
    if (Array.isArray(tripLast) && isValid(tripLast[0], tripLast[1])) {
      return [tripLast[1], tripLast[0]];
    }

    const busLast = data?.bus?.lastLocation?.coordinates;
    if (Array.isArray(busLast) && isValid(busLast[0], busLast[1])) {
      return [busLast[1], busLast[0]];
    }

    return null;
  })();

  const lastUpdatedTimestamp =
    liveLocation?.updatedAt ||
    liveLocation?.timestamp ||
    data?.activeTrip?.lastLocation?.updatedAt ||
    data?.activeTrip?.updatedAt ||
    Date.now();

  if (isLoading) return <Loader label="Loading your bus…" />;

  if (isError) {
    return (
      <div className="p-4 min-h-[80vh] grid place-items-center bg-white">
        <EmptyState
          title="Could not load your bus"
          description={error?.message || 'Please try again.'}
          action={<Button onClick={() => refetch()}>Retry</Button>}
        />
      </div>
    );
  }

  if (!data?.activeTrip) {
    return (
      <div className="min-h-[80vh] grid place-items-center p-4 bg-white">
        <EmptyState
          title="No active trip"
          description={
            data?.students?.length === 0
              ? 'No children are linked to your account yet. Ask your school to link them.'
              : "Your child's bus isn't running right now."
          }
          action={
            <Link to="/parent/home">
              <Button variant="secondary">Back to home</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="relative h-[calc(100dvh-3.75rem)] w-full overflow-hidden bg-white">
      {/* LEAFLET OPENSTREETMAP */}
      {coordinates ? (
        <MapContainer
          center={coordinates}
          zoom={15}
          style={{ height: '100%', width: '100%' }}
          zoomControl={false}
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={coordinates} icon={busIcon}>
            <Popup>Bus {data.bus?.number}</Popup>
          </Marker>
          <RecenterMap coords={coordinates} />
        </MapContainer>
      ) : (
        <div className="absolute inset-0 grid place-items-center bg-white p-6">
          <EmptyState
            title="Waiting for GPS"
            description="The bus hasn't sent its location yet. This updates automatically every few seconds."
          />
        </div>
      )}

      {/* TOP BAR */}
      <div className="absolute top-3.5 inset-x-0 px-3.5 md:px-5 flex items-center gap-2.5 z-[1000]">
        <Link
          to="/parent/home"
          aria-label="Back to home"
          className="w-11 h-11 rounded-full bg-white border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.05)] grid place-items-center text-slate-800 hover:bg-slate-50 transition-colors shrink-0"
        >
          <ArrowLeft className="w-4 h-4 stroke-[1.8]" />
        </Link>

        <div className="flex-1 bg-white border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.05)] rounded-full h-11 px-4 md:px-5 flex items-center justify-between min-w-0">
          <span className="text-[15px] font-medium text-slate-900 truncate">
            Bus {data.bus?.number}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <span className="w-2 h-2 rounded-full bg-[#EA580C]" />
            <span className="text-xs font-medium text-slate-700">In transit</span>
          </div>
        </div>

        <button
          onClick={() => refetch()}
          aria-label="Refresh location"
          className="w-11 h-11 rounded-full bg-white border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.05)] grid place-items-center text-slate-800 hover:bg-slate-50 transition-colors shrink-0"
        >
          <RefreshCw className={`w-4 h-4 stroke-[1.8] ${isFetching ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* FLOATING CARD */}
      <div className="absolute bottom-4 inset-x-3.5 md:inset-x-auto md:left-6 md:bottom-7 md:w-[380px] z-[1000] pointer-events-none">
        <motion.div
          layout
          transition={{ type: 'spring', stiffness: 340, damping: 32 }}
          className="pointer-events-auto bg-white rounded-[24px] border border-slate-100 shadow-[0_8px_30px_rgba(0,0,0,0.07)] p-5 md:p-6"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Live location</span>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#EA580C] animate-pulse" />
              <span className="text-xs font-medium text-slate-700">Live</span>
              <button
                onClick={() => setExpanded((prev) => !prev)}
                aria-label={expanded ? 'Collapse details' : 'Expand details'}
                className="ml-1 p-1 rounded-full text-slate-500 hover:bg-slate-50 transition-colors"
              >
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    expanded ? 'rotate-0' : 'rotate-180'
                  }`}
                />
              </button>
            </div>
          </div>

          <h2 className="mt-1.5 text-2xl font-normal tracking-tight text-slate-900 truncate capitalize">
            {data.student?.name ? `${data.student.name}’s bus` : `Bus ${data.bus?.number}`}
          </h2>

          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                key="details"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="my-4 border-t border-slate-100" />

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-400">Boarded</p>
                    <p className="mt-1 text-[28px] leading-tight font-normal tracking-tight text-slate-900 tabular-nums">
                      {data.activeTrip.boardedCount ?? 0}/{data.activeTrip.expected ?? 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Last update</p>
                    <p className="mt-1 text-[28px] leading-tight font-normal tracking-tight text-slate-900 lowercase">
                      {formatTime(lastUpdatedTimestamp)}
                    </p>
                  </div>
                </div>

                {data.bus?.number && (
                  <>
                    <div className="my-4 border-t border-slate-100" />
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-slate-400">Bus number</p>
                        <p className="mt-1 text-sm font-normal text-slate-900 tracking-wide truncate">
                          {data.bus.number}
                        </p>
                      </div>
                      <Bus className="w-4 h-4 text-slate-400 shrink-0 stroke-[1.75]" />
                    </div>
                  </>
                )}

                <div className="my-4 border-t border-slate-100" />

                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-full border border-slate-200 bg-white text-slate-800 grid place-items-center text-sm font-medium uppercase shrink-0">
                      {initials(data.driver?.name || 'D')}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate capitalize">
                        {data.driver?.name || 'Driver'}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5 truncate tabular-nums">
                        {data.driver?.phone || 'No phone available'}
                      </p>
                    </div>
                  </div>

                  {data.driver?.phone && (
                    <a
                      href={`tel:${data.driver.phone}`}
                      aria-label={`Call ${data.driver.name || 'driver'}`}
                      className="w-11 h-11 rounded-full bg-[#111111] text-white hover:bg-slate-800 transition-colors grid place-items-center shrink-0"
                    >
                      <Phone className="w-4 h-4 stroke-[1.8]" />
                    </a>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}