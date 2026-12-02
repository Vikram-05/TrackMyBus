import mongoose from 'mongoose';
import { config } from './env.js';
import { logger } from './logger.js';

export async function connectDB() {
  mongoose.set('strictQuery', true);
  try {
    await mongoose.connect(config.mongoUri, { autoIndex: config.env !== 'production' });
    logger.info('✅ MongoDB connected');
  } catch (err) {
    logger.error({ err }, '❌ MongoDB connection failed');
    process.exit(1);
  }
  mongoose.connection.on('disconnected', () => logger.warn('⚠️ MongoDB disconnected'));
  mongoose.connection.on('reconnected', () => logger.info('🔄 MongoDB reconnected'));
}

export async function disconnectDB() {
  await mongoose.connection.close();
}