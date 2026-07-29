import { NextRequest } from 'next/server';
import { prisma } from '@pixel-vault/db';
import { createStorageProvider } from '@pixel-vault/core';
import { apiError, apiSuccess, ApiErrorCodes } from '@/lib/api-error';

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const asset = await prisma.asset.findUnique({ where: { id: params.id } });
    if (!asset) {
      return apiError(ApiErrorCodes.NOT_FOUND, 'Asset not found', 404);
    }

    // Find the latest completed job
    const latestJob = await prisma.processingJob.findFirst({
      where: { assetId: params.id, status: 'COMPLETED' },
      orderBy: { completedAt: 'desc' },
      include: { artifacts: true },
    });

    if (!latestJob) {
      return apiError(ApiErrorCodes.NOT_FOUND, 'No completed processing job found', 404);
    }

    // Find the manifest artifact
    const manifestArtifact = latestJob.artifacts.find(
      (a) => a.type === 'MANIFEST_JSON'
    );

    if (manifestArtifact) {
      const storage = createStorageProvider();
      const stream = await storage.get(manifestArtifact.objectKey);
      const chunks: Buffer[] = [];
      for await (const chunk of stream) {
        chunks.push(Buffer.from(chunk));
      }
      const manifest = JSON.parse(Buffer.concat(chunks).toString());
      return apiSuccess(manifest);
    }

    // Fallback: return basic info
    return apiSuccess({
      format: 'image-preservation-v1',
      manifestVersion: 1,
      source: {
        assetId: asset.id,
        originalFileName: asset.originalFileName,
        mimeType: asset.mimeType,
        fileSizeBytes: Number(asset.fileSizeBytes),
        sha256: asset.sha256,
        uploadedAt: asset.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error('Manifest fetch failed:', error instanceof Error ? error.message : error);
    return apiError(ApiErrorCodes.MANIFEST_BUILD_FAILED, 'Failed to fetch manifest', 500);
  }
}
