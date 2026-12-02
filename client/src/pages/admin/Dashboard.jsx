import { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Search, Play, Pause } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { dashboardApi } from '@/features/dashboard/dashboard.api';
import { useLiveLocation } from '@/features/tracking/hooks/useLiveLocation';

// --- Fix Leaflet Default Icon ---
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// --- Bus Icon (Exact same as LiveTracking.jsx) ---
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

// --- Map Controller ---
function MapController({ center, tripId }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] !== 0 && center[1] !== 0) {
      map.flyTo(center, 15, { duration: 1.5 });
    }
  }, [tripId]); // Only fly when selected trip changes
  return null;
}

const MapStyles = () => (
  <style>{`
    .leaflet-container { background-color: #F3F4F6 !important; font-family: inherit; z-index: 0; }
    .leaflet-tile-pane { filter: grayscale(100%) opacity(60%) contrast(110%); }
    .leaflet-control-zoom { border: 1px solid #E5E7EB !important; box-shadow: none !important; border-radius: 6px !important; margin-top: 20px !important; margin-right: 20px !important; }
    .leaflet-control-zoom a { background-color: #FFFFFF !important; color: #1A1A1A !important; border-bottom: 1px solid #E5E7EB !important; }
    .leaflet-marker-pane { z-index: 600 !important; }
  `}</style>
);

export default function Dashboard() {
  const navigate = useNavigate();
  const [selectedTrip, setSelectedTrip] = useState(null);

  const { data: stats, isLoading: statsLoading } = useQuery({ 
    queryKey: ['stats'], 
    queryFn: dashboardApi.stats 
  });
  
  const { data: activeTrips = [], isLoading: tripsLoading } = useQuery({ 
    queryKey: ['active-trips'], 
    queryFn: dashboardApi.activeTrips,
    refetchInterval: 5000, // Poll for updates
  });

  // Auto-select the first trip if nothing is selected
  const currentTrip = selectedTrip || activeTrips[0] || null;

  // --- LIVE LOCATION HOOK (Exact same as Parent) ---
  const liveLocation = useLiveLocation(currentTrip?._id);

  // --- COORDINATE RESOLUTION (Exact same logic as Parent) ---
  const getTripCoordinates = (trip) => {
    if (!trip) return null;

    const isValid = (lng, lat) =>
      typeof lng === 'number' && typeof lat === 'number' &&
      !Number.isNaN(lng) && !Number.isNaN(lat) &&
      lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90 &&
      !(lng === 0 && lat === 0);

    // 1. Live hook location (if this is the selected trip)
    if (trip._id === currentTrip?._id) {
      const liveLat = liveLocation?.lat ?? liveLocation?.latitude;
      const liveLng = liveLocation?.lng ?? liveLocation?.longitude;
      if (isValid(liveLng, liveLat)) {
        return [liveLat, liveLng];
      }

      const liveGeo = liveLocation?.coordinates ?? liveLocation?.location?.coordinates;
      if (Array.isArray(liveGeo) && isValid(liveGeo[0], liveGeo[1])) {
        return [liveGeo[1], liveGeo[0]];
      }
    }

    // 2. Trip's last location (from API)
    const tripLast = trip?.lastLocation?.coordinates;
    if (Array.isArray(tripLast) && isValid(tripLast[0], tripLast[1])) {
      return [tripLast[1], tripLast[0]];
    }

    // 3. Bus's last location
    const busLast = trip?.busId?.lastLocation?.coordinates;
    if (Array.isArray(busLast) && isValid(busLast[0], busLast[1])) {
      return [busLast[1], busLast[0]];
    }

    return null;
  };

  const selectedCoords = getTripCoordinates(currentTrip);
  const defaultCenter = [17.3850, 78.4867];

  // --- Formatting Helpers ---
  const formatTime = (dateString) => {
    if (!dateString) return '--:--';
    return new Date(dateString).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const formatBusNumber = (num) => num ? num.toUpperCase() : 'UNKNOWN';

  // --- Export CSV Handler ---
  const handleExport = () => {
    if (activeTrips.length === 0) return alert('No active trips to export.');
    const headers = ['Bus Number', 'Driver', 'Route', 'Occupancy'];
    const rows = activeTrips.map(trip => [
      formatBusNumber(trip.busId?.number),
      trip.driverId?.name || 'N/A',
      trip.routeId?.name || 'N/A',
      `${trip.boardedCount}/${trip.expectedCount || 0}`
    ]);

    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `active_trips_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex-1 min-h-screen bg-[#FAFAF9] text-[#1A1A1A] font-sans pb-24 lg:pb-10">
      <MapStyles />

      {/* HEADER */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between px-5 lg:px-10 py-3 lg:py-4  gap-6">
        <div>
          <div className="flex lg:hidden items-center justify-between mb-6">
            <span className="text-[15px] font-medium tracking-tight">BusTrack</span>
          </div>
          
          <h1 className="text-[32px] lg:text-[40px] font-light tracking-tight mb-1 lg:mb-2">Overview</h1>
          <p className="text-[13px] text-gray-500 font-medium">
            {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        
        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-6">
          
          <button onClick={() => navigate('/admin/reports')} className="px-5 py-1.5 rounded-full border border-gray-300 text-[13px] font-medium hover:bg-gray-50">Reports</button>
          <button onClick={handleExport} className="px-5 py-1.5 rounded-full bg-black text-white text-[13px] font-medium hover:bg-gray-800">Export report</button>
        </div>

        {/* Mobile Actions */}
        <div className="flex lg:hidden items-center justify-right gap-3">
          
          <button onClick={() => navigate('/admin/reports')} className="px-4 py-2 rounded-md border border-gray-300 text-[13px] font-medium bg-white whitespace-nowrap">Reports</button>
          <button onClick={handleExport} className="px-4 py-2 rounded-md bg-black text-white text-[13px] font-medium whitespace-nowrap">Export</button>
        </div>
      </header>

      {/* STATS ROW */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 px-5 lg:px-10 py-8 lg:py-10 border-b border-gray-200">
        <div>
          <p className="text-[11px] font-semibold text-gray-500 mb-1 lg:mb-2 uppercase tracking-wider">Total buses</p>
          <p className="text-[32px] lg:text-[36px] font-light leading-none mb-1 lg:mb-2">{statsLoading ? '—' : stats?.totalBuses || 0}</p>
          <p className="text-[11px] text-gray-500">Registered</p>
        </div>
        <div>
          <p className="text-[11px] font-semibold text-gray-500 mb-1 lg:mb-2 uppercase tracking-wider">Active trips</p>
          <p className="text-[32px] lg:text-[36px] font-light leading-none mb-1 lg:mb-2">
            {statsLoading ? '—' : stats?.activeTrips || 0} <span className="text-[13px] lg:text-[15px] text-gray-400">of {stats?.totalBuses || 0}</span>
          </p>
          <p className="text-[11px] text-gray-500">On road</p>
        </div>
        <div>
          <p className="text-[11px] font-semibold text-gray-500 mb-1 lg:mb-2 uppercase tracking-wider">On time</p>
          <p className="text-[32px] lg:text-[36px] font-light leading-none mb-1 lg:mb-2">{statsLoading ? '—' : `${stats?.onTimePercent || 0}%`}</p>
          <p className="text-[11px] text-gray-500">Fleet avg</p>
        </div>
        <div>
          <p className="text-[11px] font-semibold text-gray-500 mb-1 lg:mb-2 uppercase tracking-wider">Alerts</p>
          <p className="text-[32px] lg:text-[36px] font-light leading-none mb-1 lg:mb-2">{statsLoading ? '—' : stats?.alerts || 0}</p>
          <p className="text-[11px] text-gray-500">{stats?.alerts > 0 ? 'Attention' : 'All normal'}</p>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 px-5 lg:px-10 py-8 lg:py-10">
        
        {/* LEFT COLUMN */}
        <div className="col-span-1 lg:col-span-8 space-y-10">
          
          {/* MAP SECTION */}
          <div>
            <div className="flex items-center justify-between mb-3 lg:mb-4">
              <p className="text-[11px] lg:text-[12px] font-semibold text-gray-500">
                Live fleet map {currentTrip ? `· Tracking ${formatBusNumber(currentTrip.busId?.number)}` : ''}
              </p>
            </div>
            
            <div className="relative w-full aspect-[4/3] lg:aspect-[16/9] bg-[#F3F4F6] rounded-lg overflow-hidden border border-gray-200 z-0">
              <MapContainer center={selectedCoords || defaultCenter} zoom={15} style={{ height: '100%', width: '100%' }} zoomControl={true}>
                <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                
                <MapController center={selectedCoords || defaultCenter} tripId={currentTrip?._id} />

                {activeTrips.map((trip) => {
                  const position = getTripCoordinates(trip);
                  if (!position) return null;
                  
                  return (
                    <Marker 
                      key={trip._id} 
                      position={position} 
                      icon={busIcon}
                      eventHandlers={{ click: () => setSelectedTrip(trip) }}
                    >
                      <Popup>Bus {formatBusNumber(trip.busId?.number)}</Popup>
                    </Marker>
                  );
                })}
              </MapContainer>

              {currentTrip && (
                <div className="absolute top-4 left-4 lg:top-6 lg:left-6 bg-white shadow-sm border border-gray-100 rounded-md p-2 lg:p-3 flex flex-col lg:flex-row lg:items-center gap-1 lg:gap-6 z-[400]">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 lg:w-2 lg:h-2 rounded-full bg-[#EA580C]" />
                    <span className="text-[12px] lg:text-[13px] font-medium">Bus {formatBusNumber(currentTrip.busId?.number)}</span>
                  </div>
                  <div className="text-[10px] lg:text-[11px] text-gray-500 flex gap-2 lg:gap-3">
                    <span>Boarded <strong className="text-black">{currentTrip.boardedCount}/{currentTrip.expectedCount || 0}</strong></span>
                    {!selectedCoords && <span className="text-red-500 font-medium ml-2">No GPS Signal</span>}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ACTIVE TRIP DETAILS (Mobile) */}
          <div className="lg:hidden block space-y-8">
            <p className="text-[12px] font-semibold text-gray-500 mb-4">Active trips</p>
            {activeTrips.length === 0 && <div className="text-[13px] text-gray-400">No active trips right now.</div>}
            
            {activeTrips.map((trip) => (
              <div 
                key={trip._id} 
                className={`pb-6 border-b border-gray-200 last:border-0 ${currentTrip?._id === trip._id ? 'bg-orange-50/30 -mx-4 px-4 pt-2 rounded-lg' : ''}`}
                onClick={() => setSelectedTrip(trip)}
              >
                <h3 className="text-[18px] font-medium mb-1">Bus {formatBusNumber(trip.busId?.number)}</h3>
                <p className="text-[13px] text-gray-500 mb-4">
                  {trip.routeId?.name || 'No Route'} · {trip.driverId?.name || 'No Driver'} · {trip.boardedCount}/{trip.expectedCount || 0} onboard
                </p>
                <div className="flex items-center justify-between text-[11px] font-semibold mb-2">
                  <span>{Math.round((trip.boardedCount / (trip.expectedCount || 1)) * 100)}% complete</span>
                </div>
                <div className="w-full bg-gray-200 h-px mb-6 relative">
                  <div className="absolute top-0 left-0 h-px bg-black" style={{ width: `${(trip.boardedCount / (trip.expectedCount || 1)) * 100}%` }} />
                </div>

                {/* NEW: Started at & On board for Mobile */}
                <div className="grid grid-cols-2 gap-2 text-[13px]">
                  <div>
                    <p className="text-[11px] text-gray-500 mb-1">Started at</p>
                    <p className="font-medium">{formatTime(trip.startedAt)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-gray-500 mb-1">On board</p>
                    <p className="font-medium">{trip.boardedCount}/{trip.expectedCount || 0}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* FLEET LIST */}
          <div>
            <p className="text-[12px] font-semibold text-gray-500 mb-4">Fleet status</p>
            <div className="w-full text-[13px]">
              {tripsLoading ? (
                <div className="py-4 text-gray-400">Loading...</div>
              ) : activeTrips.length === 0 ? (
                <div className="py-4 text-gray-400">No active buses.</div>
              ) : (
                activeTrips.map((trip) => (
                  <div 
                    key={trip._id} 
                    onClick={() => setSelectedTrip(trip)}
                    className={`flex flex-col py-4 border-b border-gray-100 cursor-pointer transition-colors ${currentTrip?._id === trip._id ? 'bg-gray-50' : 'hover:bg-gray-50'}`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <p className={`font-medium ${currentTrip?._id === trip._id ? 'text-[#EA580C]' : 'text-black'}`}>
                        Bus {formatBusNumber(trip.busId?.number)}
                      </p>
                      <div className="flex items-center gap-2 text-[11px] font-medium">
                        <div className={`w-1.5 h-1.5 rounded-full ${currentTrip?._id === trip._id ? 'bg-[#EA580C] animate-pulse' : 'bg-gray-400'}`} />
                        {trip.status || 'ACTIVE'}
                      </div>
                    </div>
                    <p className="text-[11px] text-gray-500">
                      {trip.driverId?.name || 'Unassigned'} · {trip.routeId?.name || 'No route'} · {trip.boardedCount}/{trip.expectedCount || 0}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (Desktop only) */}
        <div className="hidden lg:block col-span-4 pl-8 border-l border-gray-200 space-y-8">
          <div>
            <p className="text-[12px] font-semibold text-gray-500 mb-4">Active trips</p>
            {activeTrips.length === 0 && <p className="text-[13px] text-gray-400">No active trips right now</p>}
            
            {activeTrips.map((trip) => (
              <div 
                key={trip._id}
                onClick={() => setSelectedTrip(trip)}
                className={`mb-6 pb-6 border-b border-gray-100 last:border-0 cursor-pointer transition-colors p-3 rounded-lg ${currentTrip?._id === trip._id ? 'bg-orange-50/40 border border-orange-100' : 'hover:bg-gray-50'}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-[17px] font-medium">Bus {formatBusNumber(trip.busId?.number)}</h3>
                  {currentTrip?._id === trip._id && <span className="text-[10px] bg-[#EA580C] text-white px-2 py-0.5 rounded-full">Tracking</span>}
                </div>
                <p className="text-[12px] text-gray-500 mb-4">{trip.routeId?.name || 'No route'} · {trip.driverId?.name || 'No driver'}</p>

                <div className="flex items-center justify-between text-[11px] font-semibold mb-2">
                  <span>Trip progress</span>
                  <span>{Math.round((trip.boardedCount / (trip.expectedCount || 1)) * 100)}%</span>
                </div>
                <div className="w-full bg-gray-200 h-px mb-4 relative">
                  <div className="absolute top-0 left-0 h-px bg-black" style={{ width: `${(trip.boardedCount / (trip.expectedCount || 1)) * 100}%` }} />
                </div>

                <div className="grid grid-cols-2 gap-2 text-[13px]">
                  <div>
                    <p className="text-[11px] text-gray-500 mb-1">Started at</p>
                    <p className="font-medium">{formatTime(trip.startedAt)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-gray-500 mb-1">On board</p>
                    <p className="font-medium">{trip.boardedCount}/{trip.expectedCount || 0}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      
    </div>
  );
}