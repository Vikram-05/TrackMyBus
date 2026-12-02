import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { logger } from '../config/logger.js';
import { EVENTS, room } from './events.js';

// ── Inline cookie parser (no external dependency, no version issues) ──
function parseCookie(str) {
  if (!str) return {};
  return str.split(';').reduce((acc, part) => {
    const [key, ...rest] = part.trim().split('=');
    if (key) acc[key] = decodeURIComponent(rest.join('='));
    return acc;
  }, {});
}

export function setupSocket(io) {
  io.use((socket, next) => {
    try {
      console.log('══════════ SOCKET HANDSHAKE ══════════');
      console.log('origin:', socket.handshake.headers.origin);
      console.log('cookie header present:', !!socket.handshake.headers.cookie);

      const cookies = parseCookie(socket.handshake.headers.cookie || '');
      console.log('parsed cookie keys:', Object.keys(cookies));
      console.log('at present:', !!cookies.at);

      const token = cookies.at || socket.handshake.auth?.token;
      if (!token) {
        console.warn('❌ NO TOKEN');
        return next(new Error('No token'));
      }

      const payload = jwt.verify(token, config.jwt.accessSecret);
      socket.user = {
        id: payload.sub,
        role: payload.role,
        schoolId: payload.schoolId,
      };
      console.log('✅ AUTH OK:', socket.user);
      next();
    } catch (err) {
      console.error('❌ AUTH FAILED:', err.message);
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    console.log('🎉 CONNECTED:', socket.id, socket.user);

    socket.join(room.user(socket.user.id));

    socket.on(EVENTS.JOIN_TRIP, ({ tripId }) => {
      if (!tripId) return;
      if (['PARENT', 'DRIVER'].includes(socket.user.role)) {
        socket.join(room.trip(tripId));
      }
    });

    socket.on(EVENTS.LEAVE_TRIP, ({ tripId }) => {
      if (tripId) socket.leave(room.trip(tripId));
    });
  });
}