import { NextRequest } from 'next/server';
import { prisma } from '@pixel-vault/db';
import { createStorageProvider } from '@pixel-vault/core';
import { apiError, apiSuccess, ApiErrorCodes } from '@/lib/api-error';

export async function GET(
  _request: NextRequest,
  { params }: { params: { artifactId: string } }
) {
  try {
    if (!params.artifactId || typeof params.artifactId !== 'string') {
      return apiError(ApiErrorCodes.VALIDATION_ERROR, 'artifactId is required', 400);
    }

    const artifact = await prisma.artifact.findUnique({
      where: { id: params.artifactId },
    });

    if (!artifact) {
      return apiError(ApiErrorCodes.NOT_FOUND, 'Artifact not found', 404);
    }

    const storage = createStorageProvider();
    const signedUrl = await storage.getSignedGetUrl(artifact.objectKey, 3600); // 1 hour TTL

    return apiSuccess({ url: signedUrl });
  } catch (error) {
    console.error('Artifact download failed:', error instanceof Error ? error.message : error);
    return apiError(ApiErrorCodes.UPLOAD_FAILED, 'Failed to generate download URL', 500);
  }
}
