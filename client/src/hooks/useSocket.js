import { useEffect, useState } from 'react';
import { connectSocket } from '@/lib/socket';

export function useSocket() {
  const [socket, setSocket] = useState(null);
  useEffect(() => {
    const s = connectSocket();
    setSocket(s);
  }, []);
  return socket;
}