import { Server } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { config } from './env.js';
import { createRedisClient } from './redis.js';
import { logger } from './logger.js';

let io;

export function initSocket(httpServer) {
  // ALWAYS strip trailing slash from client URL
  const clientUrl = config.client.url.replace(/\/$/, '');

  logger.info({ corsOrigin: clientUrl }, 'Initializing Socket.IO');

  io = new Server(httpServer, {
    cors: {
      origin: clientUrl,          // ✅ exact match, no trailing slash, no wildcard
      credentials: true,          // ✅ REQUIRED for cookies
      methods: ['GET', 'POST'],
    },
    // Let the client use polling first, then upgrade to WebSocket
    transports: ['polling', 'websocket'],
    // Increase handshake timeout for slow networks
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  const pubClient = createRedisClient();
  const subClient = pubClient.duplicate();
  io.adapter(createAdapter(pubClient, subClient));

  logger.info('✅ Socket.IO initialized');
  return io;
}

export function getIO() {
  if (!io) throw new Error('Socket.IO not initialized');
  return io;
}