import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getSocket } from '@/lib/socket';
import { SOCKET_EVENTS } from '@/constants/socketEvents';

// Fix the issue of Leaflet default marker icons not displaying
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom bus icon
const busIcon = new L.DivIcon({
  html: `<div style="background:#0D9488; width:30px; height:30px; border-radius:50%; display:flex; align-items:center; justify-content:center; border:2px solid white; box-shadow:0 2px 8px rgba(0,0,0,0.3);">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M8 6v6M15 6v6M2 12h19.6M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v8c0 .4.1.8.2 1.2.3 1.1.8 2.8.8 2.8h3"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>
  </div>`,
  className: '',
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

// Component for real-time updates using Leaflet instance
function LiveUpdater({ markersRef }) {
  const map = useMap();
  useEffect(() => {
    const socket = getSocket();
    const handler = ({ busId, lat, lng }) => {
      const marker = markersRef.current.get(busId);
      if (marker) marker.setLatLng([lat, lng]);
    };
    socket.on(SOCKET_EVENTS.LOCATION_UPDATE, handler);
    return () => socket.off(SOCKET_EVENTS.LOCATION_UPDATE, handler);
  }, [map, markersRef]);
  return null;
}

export default function FleetMap({ buses = [] }) {
  const markersRef = useRef(new Map());

  // Filter buses with valid coordinates
  const validBuses = buses.filter(
    (b) => b.lastLocation?.coordinates?.length === 2 &&
           !(b.lastLocation.coordinates[0] === 0 && b.lastLocation.coordinates[1] === 0)
  );

  // Calculate map center point
  const center = validBuses.length > 0
    ? [validBuses[0].lastLocation.coordinates[1], validBuses[0].lastLocation.coordinates[0]]
    : [17.385, 78.4867]; // Default Hyderabad

  return (
    <MapContainer
      center={center}
      zoom={13}
      style={{ height: '100%', width: '100%', borderRadius: '0.5rem' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {validBuses.map((bus) => {
        const [lng, lat] = bus.lastLocation.coordinates;
        return (
          <Marker
            key={bus._id}
            position={[lat, lng]}
            icon={busIcon}
            ref={(ref) => {
              if (ref) markersRef.current.set(bus._id, ref);
            }}
          >
            <Popup>
              Bus {bus.number} <br /> {bus.routeId?.name || 'No route'}
            </Popup>
          </Marker>
        );
      })}
      <LiveUpdater markersRef={markersRef} />
    </MapContainer>
  );
}