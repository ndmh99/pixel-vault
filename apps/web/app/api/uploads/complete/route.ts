import { NextRequest } from 'next/server';
import { prisma } from '@pixel-vault/db';
import {
  createStorageProvider,
  sniffMimeFromBuffer,
  createSha256Hasher,
  isSupportedImageMime,
} from '@pixel-vault/core';
import { apiError, apiSuccess, ApiErrorCodes } from '@/lib/api-error';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return apiError(ApiErrorCodes.VALIDATION_ERROR, 'Invalid JSON body', 400);
    }

    const { assetId } = body;
    if (!assetId || typeof assetId !== 'string') {
      return apiError(ApiErrorCodes.VALIDATION_ERROR, 'assetId is required', 400);
    }

    const asset = await prisma.asset.findUnique({ where: { id: assetId } });
    if (!asset) {
      return apiError(ApiErrorCodes.NOT_FOUND, 'Asset not found', 404);
    }

    if (asset.uploadStatus !== 'PENDING') {
      return apiError(
        ApiErrorCodes.VALIDATION_ERROR,
        `Upload already completed (status: ${asset.uploadStatus})`,
        400
      );
    }

    const storage = createStorageProvider();
    const exists = await storage.exists(asset.objectKey);
    if (!exists) {
      return apiError(ApiErrorCodes.UPLOAD_FAILED, 'File not found in storage', 400);
    }

    // Stream the file to compute SHA-256 and sniff MIME
    const stream = await storage.get(asset.objectKey);
    const chunks: Buffer[] = [];
    const hasher = createSha256Hasher();

    for await (const chunk of stream) {
      const buf = Buffer.from(chunk);
      chunks.push(buf);
      hasher.update(buf);
    }

    const fileBuffer = Buffer.concat(chunks);
    const sha256 = hasher.digest();
    const detectedMime = await sniffMimeFromBuffer(fileBuffer);

    if (!isSupportedImageMime(detectedMime)) {
      return apiError(
        ApiErrorCodes.MIME_MISMATCH,
        `Detected MIME type "${detectedMime}" is not a supported image format`,
        400
      );
    }

    const updated = await prisma.asset.update({
      where: { id: assetId },
      data: {
        sha256,
        uploadStatus: 'STORED',
        mimeType: detectedMime ?? asset.mimeType,
      },
    });

    return apiSuccess({
      assetId: updated.id,
      sha256: updated.sha256,
      mimeType: updated.mimeType,
    });
  } catch (error) {
    console.error('Upload complete failed:', error instanceof Error ? error.message : error);
    return apiError(ApiErrorCodes.UPLOAD_FAILED, 'Failed to complete upload', 500);
  }
}
