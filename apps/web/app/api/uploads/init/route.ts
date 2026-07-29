import { NextRequest } from 'next/server';
import { prisma } from '@pixel-vault/db';
import { createStorageProvider } from '@pixel-vault/core';
import { apiError, apiSuccess, ApiErrorCodes } from '@/lib/api-error';

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return apiError(ApiErrorCodes.VALIDATION_ERROR, 'Invalid JSON body', 400);
    }

    const { fileName, mimeType, fileSizeBytes } = body;

    if (!fileName || typeof fileName !== 'string' || fileName.length > 255) {
      return apiError(ApiErrorCodes.VALIDATION_ERROR, 'fileName is required (max 255 chars)', 400);
    }

    if (!mimeType || typeof mimeType !== 'string') {
      return apiError(ApiErrorCodes.VALIDATION_ERROR, 'mimeType is required', 400);
    }

    if (!fileSizeBytes || typeof fileSizeBytes !== 'number' || fileSizeBytes <= 0) {
      return apiError(ApiErrorCodes.VALIDATION_ERROR, 'fileSizeBytes must be a positive number', 400);
    }

    if (fileSizeBytes > MAX_FILE_SIZE) {
      return apiError(
        ApiErrorCodes.FILE_TOO_LARGE,
        `File exceeds ${MAX_FILE_SIZE / 1024 / 1024} MB limit`,
        400
      );
    }

    // Sanitize file name — strip path separators
    const sanitizedFileName = fileName.replace(/[/\\]/g, '_');

    const asset = await prisma.asset.create({
      data: {
        originalFileName: sanitizedFileName,
        mimeType,
        fileSizeBytes,
        objectKey: '',
        uploadStatus: 'PENDING',
      },
    });

    const storageKey = `uploads/${asset.id}/original`;
    const storage = createStorageProvider();
    const signedUrl = await storage.getSignedPutUrl(storageKey, 900); // 15 min TTL

    await prisma.asset.update({
      where: { id: asset.id },
      data: { objectKey: storageKey },
    });

    return apiSuccess({
      assetId: asset.id,
      uploadUrl: signedUrl,
      objectKey: storageKey,
    });
  } catch (error) {
    console.error('Upload init failed:', error instanceof Error ? error.message : error);
    return apiError(ApiErrorCodes.UPLOAD_FAILED, 'Failed to initialize upload', 500);
  }
}
