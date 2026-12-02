import { Queue, Worker } from 'bullmq';
import { getRedis } from '../config/redis.js';
import { RefreshToken } from '../models/index.js';
import { logger } from '../config/logger.js';

export const cleanupQueue = new Queue('cleanup', { connection: getRedis() });

export function startCleanupWorker() {
  new Worker('cleanup', async (job) => {
    if (job.name === 'purge-revoked-tokens') {
      const res = await RefreshToken.deleteMany({
        $or: [
          { expiresAt: { $lt: new Date() } },
          { revokedAt: { $lt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
        ],
      });
      logger.info({ deleted: res.deletedCount }, 'Purged tokens');
    }
  }, { connection: getRedis() });
}