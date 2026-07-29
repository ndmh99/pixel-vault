import { Worker } from 'bullmq';
import { createQueueConnection, IMAGE_PROCESSING_QUEUE, RETENTION_CLEANUP_JOB } from '@pixel-vault/queue';
import { processImageJob } from './process-job';
import { processRetentionCleanup } from './retention-cleanup';
import { createLogger } from './logger';

const logger = createLogger('worker');

async function main() {
  const connection = createQueueConnection();
  const concurrency = parseInt(process.env.WORKER_CONCURRENCY ?? '2', 10);
  const jobTimeout = parseInt(process.env.WORKER_JOB_TIMEOUT_MS ?? '60000', 10);

  logger.info(`Starting worker: concurrency=${concurrency}, timeout=${jobTimeout}ms`);

  const worker = new Worker(
    IMAGE_PROCESSING_QUEUE,
    async (job) => {
      logger.info({ jobId: job.id, data: job.data }, 'Processing job');
      await processImageJob(job.data);
    },
    {
      connection,
      concurrency,
      lockDuration: jobTimeout,
      maxStalledCount: 3,
    }
  );

  worker.on('completed', (job) => {
    logger.info({ jobId: job.id }, 'Job completed');
  });

  worker.on('failed', (job, error) => {
    logger.error({ jobId: job?.id, error: error.message }, 'Job failed');
  });

  // Handle retention cleanup as a separate worker
  const retentionWorker = new Worker(
    'retention-cleanup',
    async (job) => {
      if (job.name === RETENTION_CLEANUP_JOB) {
        logger.info('Running retention cleanup');
        await processRetentionCleanup();
      }
    },
    { connection, concurrency: 1 }
  );

  logger.info('Worker ready');

  // Graceful shutdown
  process.on('SIGTERM', async () => {
    logger.info('Shutting down...');
    await worker.close();
    await retentionWorker.close();
    await connection.quit();
    process.exit(0);
  });

  process.on('SIGINT', async () => {
    logger.info('Shutting down...');
    await worker.close();
    await retentionWorker.close();
    await connection.quit();
    process.exit(0);
  });
}

main().catch((err) => {
  logger.error({ error: err.message }, 'Worker failed to start');
  process.exit(1);
});
