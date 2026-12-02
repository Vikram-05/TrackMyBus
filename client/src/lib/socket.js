import { io } from 'socket.io-client';
import { SOCKET_EVENTS } from '@/constants/socketEvents';

let socket = null;

export function connectSocket() {
  if (socket?.connected) return socket;

  console.log('🔌 [socket] connecting to', import.meta.env.VITE_SOCKET_URL);

  socket = io(import.meta.env.VITE_SOCKET_URL, {
    // 👇 DON'T force websocket only — allow polling fallback
    withCredentials: true,
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });

  socket.on('connect', () => {
    console.log('✅ [socket] connected:', socket.id);
  });

  socket.on('connect_error', (err) => {
    console.error('❌ [socket] connect_error:', err.message);
  });

  socket.on('disconnect', (reason) => {
    console.warn('⚠️ [socket] disconnected:', reason);
  });

  return socket;
}

export function getSocket() {
  return socket || connectSocket();
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}