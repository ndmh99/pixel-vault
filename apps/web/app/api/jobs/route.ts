import { NextRequest } from 'next/server';
import { prisma } from '@pixel-vault/db';
import { addImageProcessingJob } from '@pixel-vault/queue';
import { apiError, apiSuccess, ApiErrorCodes } from '@/lib/api-error';

// In dev mode without Docker/Redis, process jobs inline instead of via BullMQ
const DEV_MODE = process.env.DEV_MODE === 'true' || process.env.DEV_MODE === '1';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return apiError(ApiErrorCodes.VALIDATION_ERROR, 'Invalid JSON body', 400);
    }

    const { assetId, settings } = body;

    if (!assetId || typeof assetId !== 'string') {
      return apiError(ApiErrorCodes.VALIDATION_ERROR, 'assetId is required', 400);
    }

    if (!settings || typeof settings !== 'object') {
      return apiError(ApiErrorCodes.VALIDATION_ERROR, 'settings is required', 400);
    }

    const asset = await prisma.asset.findUnique({ where: { id: assetId } });
    if (!asset) {
      return apiError(ApiErrorCodes.NOT_FOUND, 'Asset not found', 404);
    }

    if (asset.uploadStatus !== 'STORED') {
      return apiError(
        ApiErrorCodes.VALIDATION_ERROR,
        `Asset must be STORED before processing (current: ${asset.uploadStatus})`,
        400
      );
    }

    const job = await prisma.processingJob.create({
      data: {
        assetId,
        mode: settings.includeDecodedRaster ? 'FULL_EXPORT' : 'MANIFEST_ONLY',
        status: 'QUEUED',
        settings: JSON.stringify(settings),
      },
    });

    // Add to BullMQ queue (fire-and-forget; queue worker handles retries)
    if (DEV_MODE) {
      // Dev mode: process inline (no Redis/BullMQ needed)
      const { processInline } = await import('@/lib/inline-process');
      processInline(assetId, job.id, settings).catch((err: Error) => {
        console.error('Inline processing failed:', err.message);
      });
    } else {
      await addImageProcessingJob({
        assetId,
        jobId: job.id,
        settings: {
          includeOriginalFile: settings.includeOriginalFile ?? true,
          includeDecodedRaster: settings.includeDecodedRaster ?? true,
          payloadEncoding: settings.payloadEncoding ?? 'base64',
          applyExifOrientation: settings.applyExifOrientation ?? false,
          decodeAnimation: settings.decodeAnimation ?? 'first-frame',
          colorNormalization: settings.colorNormalization ?? 'none',
          chunkSize: settings.chunkSize,
        },
      }).catch((err) => {
        console.error('Failed to enqueue job:', err);
      });
    }

    return apiSuccess({ jobId: job.id }, 201);
  } catch (error) {
    console.error('Job creation failed:', error instanceof Error ? error.message : error);
    return apiError(ApiErrorCodes.UPLOAD_FAILED, 'Failed to create job', 500);
  }
}
