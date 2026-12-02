import { Queue, Worker } from 'bullmq';
import { getRedis } from '../config/redis.js';
import { Trip, User } from '../models/index.js';
import { logger } from '../config/logger.js';

export const tripReminderQueue = new Queue('trip-reminder', {
  connection: getRedis(),
});

export function startTripReminderWorker() {
  new Worker('trip-reminder', async (job) => {
    if (job.name === 'scan-active-trips') {
      const active = await Trip.find({ status: 'ACTIVE' }).select('driverId startedAt');
      logger.debug({ count: active.length }, 'Active trips checked');
    }
  }, { connection: getRedis() });
}