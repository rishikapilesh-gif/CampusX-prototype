import mongoose from 'mongoose';
import { env } from './env.js';

let memoryServer: { getUri: () => string; stop: () => Promise<boolean> } | null = null;

export async function connectDB(): Promise<void> {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  let uri = env.mongodbUri;
  const shouldUseMemory =
    env.nodeEnv === 'test' ||
    (!uri && env.nodeEnv !== 'production') ||
    (env.useMemoryDb && !uri.startsWith('mongodb'));

  if (shouldUseMemory) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const server = await MongoMemoryServer.create();
    memoryServer = server;
    uri = server.getUri();
    if (env.nodeEnv !== 'test') {
      console.log('[DB] Using local MongoMemoryServer (set MONGODB_URI in .env for MongoDB Atlas)');
    }
  }

  if (!uri) {
    throw new Error('MONGODB_URI is required in production.');
  }

  mongoose.connection.on('error', (err) => {
    console.error('[DB] Mongoose connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    if (env.nodeEnv !== 'test') {
      console.warn('[DB] Mongoose disconnected.');
    }
  });

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });

  if (env.nodeEnv !== 'test') {
    console.log('[DB] Connected to MongoDB');
  }
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

export function isUsingMemoryDB(): boolean {
  return memoryServer !== null;
}
