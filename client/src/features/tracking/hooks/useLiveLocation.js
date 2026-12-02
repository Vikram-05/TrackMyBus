import { useEffect, useRef, useState } from 'react';
import { getSocket } from '@/lib/socket';
import { SOCKET_EVENTS } from '@/constants/socketEvents';

export function useLiveLocation(tripId) {
  const [location, setLocation] = useState(null);
  const prevRef = useRef(null);

  useEffect(() => {
    if (!tripId) return;
    const socket = getSocket();

    socket.emit(SOCKET_EVENTS.JOIN_TRIP, { tripId });
    const handler = (payload) => {
      if (payload.tripId !== tripId) return;
      prevRef.current = location;
      setLocation({ lat: payload.lat, lng: payload.lng, heading: payload.heading, ts: payload.ts });
    };
    socket.on(SOCKET_EVENTS.LOCATION_UPDATE, handler);

    return () => {
      socket.off(SOCKET_EVENTS.LOCATION_UPDATE, handler);
      socket.emit(SOCKET_EVENTS.LEAVE_TRIP, { tripId });
    };
  }, [tripId]);

  return location;
}