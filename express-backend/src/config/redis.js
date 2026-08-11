import Redis from 'ioredis';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

let redis = null;

export const connectRedis = () => {
  try {
    redis = new Redis(env.REDIS_URL, {
      maxRetriesPerRequest: 3,
      retryStrategy(times) {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
    });

    redis.on('connect', () => {
      logger.info('Redis Connected successfully.');
    });

    redis.on('error', (err) => {
      logger.error(`Redis connection error: ${err.message}`);
    });

    return redis;
  } catch (error) {
    logger.error(`Redis connection establishment failed: ${error.message}`);
    return null;
  }
};

export const getRedisClient = () => {
  if (!redis) {
    logger.warn('Redis client requested before initialization. Initializing now...');
    return connectRedis();
  }
  return redis;
};
