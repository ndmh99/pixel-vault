import { prisma } from '@pixel-vault/db';
import {
  createStorageProvider,
  decodeImage,
  extractMetadata,
  sniffMimeFromBuffer,
  createSha256Hasher,
  chunkBuffer,
  buildManifest,
  encodeBase64,
  encodeHex,
  encodeBinary,
  ProcessingError,
  ErrorCodes,
} from '@pixel-vault/core';
import { ImageProcessingJobData } from '@pixel-vault/queue';
import { createLogger } from './logger';

const logger = createLogger('process-job');
const CHUNK_THRESHOLD = 8 * 1024 * 1024; // 8MB

export async function processImageJob(data: ImageProcessingJobData) {
  const { assetId, jobId, settings } = data;

  // Update job to RUNNING
  await updateJobProgress(jobId, 'RUNNING', 0);

  try {
    const storage = createStorageProvider();

    // Step 1: Fetch original bytes from storage
    await updateJobProgress(jobId, 'RUNNING', 10);
    const asset = await prisma.asset.findUnique({ where: { id: assetId } });
    if (!asset) throw new ProcessingError(ErrorCodes.NOT_FOUND, 'Asset not found');

    const stream = await storage.get(asset.objectKey);
    const chunks: Buffer[] = [];
    for await (const chunk of stream) chunks.push(Buffer.from(chunk));
    const originalBuffer = Buffer.concat(chunks);

    // Step 2: Validate content
    await updateJobProgress(jobId, 'RUNNING', 20);
    const detectedMime = await sniffMimeFromBuffer(originalBuffer);
    logger.info({ assetId, detectedMime }, 'Content validation');

    // Step 3: Extract metadata
    await updateJobProgress(jobId, 'RUNNING', 30);
    const metadata = await extractMetadata(originalBuffer);
    logger.info({ assetId, format: metadata.format, dimensions: `${metadata.width}x${metadata.height}` }, 'Metadata extracted');

    // Step 4: Decode raster (always, for artifact download)
    let decodeResult;
    let encodedPayload: string | undefined;
    let chunkResult;
    let rasterBuffer: Buffer | undefined;
    let rasterEncoding: string | undefined;
    const payloadEncoding = settings.payloadEncoding;

    await updateJobProgress(jobId, 'RUNNING', 50);
    decodeResult = await decodeImage(originalBuffer, {
      applyExifOrientation: settings.applyExifOrientation,
      colorNormalization: settings.colorNormalization,
      frameMode: settings.decodeAnimation === 'reject' ? 'first-frame' : settings.decodeAnimation,
    });

    logger.info({ assetId, frames: decodeResult.frames.length }, 'Image decoded');

    // Step 5: Encode payload for artifact storage
    await updateJobProgress(jobId, 'RUNNING', 70);
    const frameBuffers = decodeResult.frames.map((f) => f.buffer);
    const combinedBuffer = Buffer.concat(frameBuffers);

    if (payloadEncoding === 'hex') {
      encodedPayload = encodeHex(combinedBuffer);
      rasterEncoding = 'hex';
    } else if (payloadEncoding === 'binary') {
      encodedPayload = encodeBinary(combinedBuffer);
      rasterEncoding = 'binary';
    } else {
      encodedPayload = encodeBase64(combinedBuffer);
      rasterEncoding = 'base64';
    }

    // Always store the raw planar RGBA8 as a binary artifact
    rasterBuffer = combinedBuffer;

    // Step 6: Chunk if needed (only relevant when embedding in manifest)
    await updateJobProgress(jobId, 'RUNNING', 80);
    if (encodedPayload.length > CHUNK_THRESHOLD) {
      const chunkSize = settings.chunkSize ?? CHUNK_THRESHOLD;
      chunkResult = chunkBuffer(Buffer.from(encodedPayload), chunkSize);
      logger.info({ assetId, chunks: chunkResult.chunks.length }, 'Payload chunked');
    }

    // Step 7: Generate thumbnail
    await updateJobProgress(jobId, 'RUNNING', 85);
    let thumbnailUrl: string | undefined;
    try {
      const { default: sharp } = await import('sharp');
      const thumbnail = await sharp(originalBuffer)
        .resize(256, 256, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 80 })
        .toBuffer();

      const thumbKey = `artifacts/${assetId}/${jobId}/thumbnail.jpg`;
      await storage.put(thumbKey, thumbnail, 'image/jpeg');
      thumbnailUrl = await storage.getSignedGetUrl(thumbKey, 3600);

      const thumbHasher = createSha256Hasher();
      thumbHasher.update(thumbnail);
      await prisma.artifact.create({
        data: {
          jobId,
          assetId,
          type: 'THUMBNAIL',
          objectKey: thumbKey,
          contentType: 'image/jpeg',
          byteSize: thumbnail.length,
          sha256: thumbHasher.digest(),
        },
      });
    } catch (err) {
      logger.warn({ assetId, error: (err as Error).message }, 'Thumbnail generation failed');
    }

    // Step 8: Build manifest
    await updateJobProgress(jobId, 'RUNNING', 90);
    const encodedSample = encodedPayload
      ? encodedPayload.slice(0, 1024) + (encodedPayload.length > 1024 ? '…' : '')
      : '';

    // Only embed the full payload in manifest JSON when explicitly requested
    const manifestPayload = settings.includeDecodedRaster ? encodedPayload : undefined;
    const manifestChunks = settings.includeDecodedRaster ? chunkResult?.chunks : undefined;

    const manifest = buildManifest({
      assetId,
      originalFileName: asset.originalFileName,
      mimeType: asset.mimeType,
      fileSizeBytes: Number(asset.fileSizeBytes),
      fileSha256: asset.sha256 ?? '',
      uploadedAt: asset.createdAt.toISOString(),
      metadata,
      includeOriginalFile: settings.includeOriginalFile,
      includeDecodedRaster: settings.includeDecodedRaster,
      decodeResult,
      encodedPayload: manifestPayload,
      payloadEncoding,
      chunks: manifestChunks,
      thumbnailUrl,
      previewSample: encodedSample,
      previewTruncated: encodedPayload ? encodedPayload.length > 1024 : false,
      processorVersion: '0.1.0',
      exifOrientationApplied: settings.applyExifOrientation,
      colorNormalization: settings.colorNormalization,
      frameMode: settings.decodeAnimation === 'all-frames' ? 'all-frames' : 'first-frame',
    });

    // Step 9: Upload manifest to storage
    const manifestKey = `artifacts/${assetId}/${jobId}/manifest.json`;
    const manifestBuffer = Buffer.from(JSON.stringify(manifest, null, 2));
    await storage.put(manifestKey, manifestBuffer, 'application/json');
    logger.info({ assetId, manifestKey }, 'Manifest stored');

    // Step 10: Create artifact records
    await updateJobProgress(jobId, 'RUNNING', 95);
    const manifestHasher = createSha256Hasher();
    manifestHasher.update(manifestBuffer);
    const manifestArtifact = await prisma.artifact.create({
      data: {
        jobId,
        assetId,
        type: 'MANIFEST_JSON',
        objectKey: manifestKey,
        contentType: 'application/json',
        byteSize: manifestBuffer.length,
        sha256: manifestHasher.digest(),
      },
    });

    // Store decoded raster as a downloadable binary artifact
    if (rasterBuffer) {
      const rasterKey = `artifacts/${assetId}/${jobId}/decoded-raster.bin`;
      await storage.put(rasterKey, rasterBuffer, 'application/octet-stream');

      const rasterHasher = createSha256Hasher();
      rasterHasher.update(rasterBuffer);
      await prisma.artifact.create({
        data: {
          jobId,
          assetId,
          type: 'DECODED_RASTER',
          objectKey: rasterKey,
          contentType: 'application/octet-stream',
          byteSize: rasterBuffer.length,
          sha256: rasterHasher.digest(),
        },
      });
    }

    // Step 11: Mark complete
    await updateJobProgress(jobId, 'COMPLETED', 100);
    logger.info({ assetId, jobId }, 'Job completed successfully');
  } catch (error) {
    // Handle errors
    const errCode = error instanceof ProcessingError ? error.code : ErrorCodes.DECODE_FAILED;
    const errMsg = error instanceof Error ? error.message : 'Unknown error';

    logger.error({ assetId, jobId, error: errMsg, code: errCode }, 'Job failed');

    await prisma.processingJob.update({
      where: { id: jobId },
      data: {
        status: 'FAILED',
        errorCode: errCode,
        errorMessage: errMsg,
        completedAt: new Date(),
      },
    });
  }
}

async function updateJobProgress(jobId: string, status: string, progress: number) {
  try {
    await prisma.processingJob.update({
      where: { id: jobId },
      data: {
        status,
        progress,
        ...(status === 'RUNNING' && !(await prisma.processingJob.findUnique({ where: { id: jobId } }))?.startedAt
          ? { startedAt: new Date() }
          : {}),
        ...(status === 'COMPLETED' || status === 'FAILED' ? { completedAt: new Date() } : {}),
      },
    });
  } catch (err) {
    logger.error({ jobId, error: (err as Error).message }, 'Failed to update job progress');
  }
}
