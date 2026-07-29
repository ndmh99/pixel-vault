import { NextRequest } from 'next/server';
import { prisma } from '@pixel-vault/db';
import { apiError, apiSuccess, ApiErrorCodes } from '@/lib/api-error';

export async function GET(
  _request: NextRequest,
  { params }: { params: { jobId: string } }
) {
  try {
    if (!params.jobId || typeof params.jobId !== 'string') {
      return apiError(ApiErrorCodes.VALIDATION_ERROR, 'jobId is required', 400);
    }

    const job = await prisma.processingJob.findUnique({
      where: { id: params.jobId },
      include: { artifacts: true },
    });

    if (!job) {
      return apiError(ApiErrorCodes.NOT_FOUND, 'Job not found', 404);
    }

    return apiSuccess({
      id: job.id,
      assetId: job.assetId,
      status: job.status,
      progress: job.progress,
      mode: job.mode,
      settings: job.settings,
      errorCode: job.errorCode,
      errorMessage: job.errorMessage,
      createdAt: job.createdAt.toISOString(),
      startedAt: job.startedAt?.toISOString() ?? null,
      completedAt: job.completedAt?.toISOString() ?? null,
      artifacts: job.artifacts.map((a) => ({
        id: a.id,
        type: a.type,
        contentType: a.contentType,
        byteSize: a.byteSize.toString(),
        sha256: a.sha256,
      })),
    });
  } catch (error) {
    console.error('Job fetch failed:', error instanceof Error ? error.message : error);
    return apiError(ApiErrorCodes.UPLOAD_FAILED, 'Failed to fetch job', 500);
  }
}
