import { useEffect, useRef, useState } from 'react';
import { watchDriverLocation } from '@/lib/geolocation';

export function useGeolocation(enabled = true) {
  const [position, setPosition] = useState(null);
  const [error, setError] = useState(null);
  const stopRef = useRef(null);

  useEffect(() => {
    if (!enabled) return;
    stopRef.current = watchDriverLocation(setPosition, setError);
    return () => stopRef.current?.();
  }, [enabled]);

  return { position, error };
}