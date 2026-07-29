import { Queue } from 'bullmq';
import { createQueueConnection } from './connection';

export const IMAGE_PROCESSING_QUEUE = 'image-processing';
export const RETENTION_CLEANUP_JOB = 'retention-cleanup';

export interface ImageProcessingJobData {
  assetId: string;
  jobId: string;
  settings: {
    includeOriginalFile: boolean;
    includeDecodedRaster: boolean;
    payloadEncoding: 'base64' | 'hex' | 'binary';
    applyExifOrientation: boolean;
    decodeAnimation: 'first-frame' | 'all-frames' | 'reject';
    colorNormalization: 'none' | 'srgb';
    chunkSize?: number;
  };
}

export interface ImageProcessingResult {
  assetId: string;
  jobId: string;
  manifestUrl?: string;
  artifactIds: string[];
}

/**
 * Get or create the image processing job queue.
 */
export function getImageProcessingQueue(): Queue {
  const connection = createQueueConnection();
  return new Queue(IMAGE_PROCESSING_QUEUE, {
    connection,
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
      removeOnComplete: 100,
      removeOnFail: 50,
    },
  });
}

/**
 * Add an image processing job to the queue.
 */
export async function addImageProcessingJob(
  data: ImageProcessingJobData
): Promise<string> {
  const queue = getImageProcessingQueue();
  const job = await queue.add(IMAGE_PROCESSING_QUEUE, data, {
    jobId: `${data.assetId}-${data.jobId}`,
  });
  return job.id ?? '';
}

/**
 * Get queue for the retention cleanup repeatable job.
 */
export function getRetentionCleanupQueue(): Queue {
  const connection = createQueueConnection();
  return new Queue('retention-cleanup', {
    connection,
    defaultJobOptions: {
      attempts: 2,
      removeOnComplete: 10,
      removeOnFail: 10,
    },
  });
}

/**
 * Register the daily retention cleanup repeatable job.
 */
export async function scheduleRetentionCleanup(): Promise<void> {
  const queue = getRetentionCleanupQueue();
  await queue.upsertJobScheduler(
    RETENTION_CLEANUP_JOB,
    { pattern: '0 0 * * *' }, // daily at midnight
    { name: RETENTION_CLEANUP_JOB, data: {} }
  );
}
