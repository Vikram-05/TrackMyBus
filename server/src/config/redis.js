import Redis from 'ioredis';
import { config } from './env.js';
import { logger } from './logger.js';

let redis;
export function getRedis() {
  if (!redis) {
    redis = new Redis(config.redisUrl, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
    });
    redis.on('connect', () => logger.info('✅ Redis connected'));
    redis.on('error', (err) => logger.error({ err }, 'Redis error'));
  }
  return redis;
}

export function createRedisClient() {
  return new Redis(config.redisUrl, { maxRetriesPerRequest: null, enableReadyCheck: false });
}