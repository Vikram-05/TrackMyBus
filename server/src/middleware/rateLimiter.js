import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { getRedis } from '../config/redis.js';

export const rateLimiter = (opts = {}) =>
  rateLimit({
    windowMs: opts.windowMs || 60_000,
    limit: opts.limit || 120,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    store: new RedisStore({
      sendCommand: (...args) => getRedis().call(...args),
    }),
  });