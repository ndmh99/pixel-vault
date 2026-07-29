import IORedis from 'ioredis';

let connection: IORedis | null = null;

/**
 * Create (or reuse) a Redis connection for BullMQ.
 * Reads `REDIS_URL` env var by default.
 */
export function createQueueConnection(redisUrl?: string): IORedis {
  if (connection) return connection;

  const url = redisUrl ?? process.env.REDIS_URL ?? 'redis://localhost:6379';
  connection = new IORedis(url, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
  });

  return connection;
}

/**
 * Get the existing Redis connection, or throw if not created.
 */
export function getQueueConnection(): IORedis {
  if (!connection) {
    throw new Error('Queue connection not initialized. Call createQueueConnection() first.');
  }
  return connection;
}
