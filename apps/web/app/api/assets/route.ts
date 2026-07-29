import { NextRequest } from 'next/server';
import { prisma } from '@pixel-vault/db';
import { apiError, apiSuccess, ApiErrorCodes } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const page = Math.max(1, parseInt(url.searchParams.get('page') ?? '1'));
    const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get('limit') ?? '20')));
    const skip = (page - 1) * limit;

    const [assets, total] = await Promise.all([
      prisma.asset.findMany({
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          processingJobs: {
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
      }),
      prisma.asset.count(),
    ]);

    return apiSuccess({
      assets: assets.map((a) => ({
        id: a.id,
        originalFileName: a.originalFileName,
        mimeType: a.mimeType,
        fileSizeBytes: a.fileSizeBytes.toString(),
        sha256: a.sha256,
        uploadStatus: a.uploadStatus,
        pinned: a.pinned,
        createdAt: a.createdAt.toISOString(),
        latestJob: a.processingJobs[0]
          ? { id: a.processingJobs[0].id, status: a.processingJobs[0].status }
          : null,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Asset list failed:', error instanceof Error ? error.message : error);
    return apiError(ApiErrorCodes.UPLOAD_FAILED, 'Failed to list assets', 500);
  }
}
