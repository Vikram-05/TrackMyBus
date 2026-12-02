import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import pinoHttp from 'pino-http';
import passport from 'passport';
import { config } from './config/env.js';
import { logger } from './config/logger.js';
import { rateLimiter } from './middleware/rateLimiter.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

import authRoutes from './modules/auth/auth.route.js';
import userRoutes from './modules/users/user.route.js';
import schoolRoutes from './modules/schools/school.route.js';
import busRoutes from './modules/buses/bus.route.js';
import busRouteRoutes from './modules/routes/route.route.js';
import driverRoutes from './modules/drivers/driver.route.js';
import studentRoutes from './modules/students/student.route.js';
import parentRoutes from './modules/parents/parent.route.js';
import tripRoutes from './modules/trips/trip.route.js';
import attendanceRoutes from './modules/attendance/attendance.route.js';
import trackingRoutes from './modules/tracking/tracking.route.js';
import notificationRoutes from './modules/notifications/notification.route.js';
import analyticsRoutes from './modules/analytics/analytics.route.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: config.client.url, credentials: true }));
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(pinoHttp({ logger }));
  app.use(passport.initialize());
  app.use(rateLimiter());

  app.get('/health', (req, res) => res.json({ ok: true, ts: Date.now() }));

  const api = express.Router();
  api.use('/auth', authRoutes);
  api.use('/users', userRoutes);
  api.use('/schools', schoolRoutes);
  api.use('/buses', busRoutes);
  api.use('/routes', busRouteRoutes);
  api.use('/drivers', driverRoutes);
  api.use('/students', studentRoutes);
  api.use('/parents', parentRoutes);
  api.use('/trips', tripRoutes);
  api.use('/attendance', attendanceRoutes);
  api.use('/tracking', trackingRoutes);
  api.use('/notifications', notificationRoutes);
  api.use('/analytics', analyticsRoutes);

  app.use(config.apiPrefix, api);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}