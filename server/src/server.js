import http from 'http';
import { createApp } from './app.js';
import { config } from './config/env.js';
import { logger } from './config/logger.js';
import { connectDB } from './config/db.js';
import { initSocket } from './config/socket.js';
import { setupSocket } from './sockets/index.js';
import { registerTrackingHandlers } from './modules/tracking/tracking.gateway.js';
import { startCleanupWorker, cleanupQueue } from './jobs/cleanupTokens.job.js';
import { startTripReminderWorker, tripReminderQueue } from './jobs/tripReminder.job.js';
import './config/passport.js'; 

async function bootstrap() {
  await connectDB();

  const app = createApp();
  const server = http.createServer(app);

  const io = initSocket(server);
  setupSocket(io);

  // Attach feature gateway handlers per socket
  io.on('connection', (socket) => {
    registerTrackingHandlers(io, socket);
  });

  // Background jobs
  startCleanupWorker();
  startTripReminderWorker();
  await cleanupQueue.add('purge-revoked-tokens', {}, {
    repeat: { every: 24 * 60 * 60 * 1000 },
    jobId: 'purge-revoked-tokens',
  });
  await tripReminderQueue.add('scan-active-trips', {}, {
    repeat: { every: 60 * 1000 },
    jobId: 'scan-active-trips',
  });

  server.listen(config.port, () => {
    logger.info(`🚀 Server running on http://localhost:${config.port}${config.apiPrefix}`);
  });

  const shutdown = async () => {
    logger.info('Shutting down…');
    io.close();
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Fatal boot error', err);
  process.exit(1);
});