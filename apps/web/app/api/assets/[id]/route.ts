import { NextRequest } from 'next/server';
import { prisma } from '@pixel-vault/db';
import { createStorageProvider } from '@pixel-vault/core';
import { apiError, apiSuccess, ApiErrorCodes } from '@/lib/api-error';

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const asset = await prisma.asset.findUnique({
      where: { id: params.id },
      include: {
        processingJobs: { orderBy: { createdAt: 'desc' } },
        artifacts: true,
      },
    });

    if (!asset) {
      return apiError(ApiErrorCodes.NOT_FOUND, 'Asset not found', 404);
    }

    return apiSuccess({
      id: asset.id,
      originalFileName: asset.originalFileName,
      mimeType: asset.mimeType,
      fileSizeBytes: asset.fileSizeBytes.toString(),
      sha256: asset.sha256,
      uploadStatus: asset.uploadStatus,
      pinned: asset.pinned,
      createdAt: asset.createdAt.toISOString(),
      updatedAt: asset.updatedAt?.toISOString() ?? null,
      processingJobs: asset.processingJobs.map((j) => ({
        id: j.id,
        status: j.status,
        progress: j.progress,
        createdAt: j.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error('Asset fetch failed:', error instanceof Error ? error.message : error);
    return apiError(ApiErrorCodes.UPLOAD_FAILED, 'Failed to fetch asset', 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const asset = await prisma.asset.findUnique({ where: { id: params.id } });
    if (!asset) {
      return apiError(ApiErrorCodes.NOT_FOUND, 'Asset not found', 404);
    }

    // Delete storage objects
    const storage = createStorageProvider();
    const keysToDelete = [asset.objectKey];

    const artifacts = await prisma.artifact.findMany({
      where: { assetId: params.id },
    });
    keysToDelete.push(...artifacts.map((a) => a.objectKey));

    // Attempt deletion in parallel, don't block on failures
    await Promise.allSettled(keysToDelete.map((key) => storage.delete(key)));

    // Cascade delete via Prisma (jobs, artifacts, asset)
    await prisma.asset.delete({ where: { id: params.id } });

    return apiSuccess({ success: true });
  } catch (error) {
    console.error('Asset deletion failed:', error instanceof Error ? error.message : error);
    return apiError(ApiErrorCodes.UPLOAD_FAILED, 'Failed to delete asset', 500);
  }
}
