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

const CHUNK_THRESHOLD = 8 * 1024 * 1024; // 8MB

/**
 * Run the full image processing pipeline inline (synchronously within the
 * request lifecycle). Used when there's no Redis/BullMQ worker running
 * (typically local dev without Docker).
 *
 * The API route calls this asynchronously after responding to the client,
 * so the user gets an immediate jobId and the SSE endpoint polls for progress.
 */
export async function processInline(assetId: string, jobId: string, settings: Record<string, any>) {
  // Update job to RUNNING
  await updateProgress(jobId, 'RUNNING', 0);

  try {
    const storage = createStorageProvider();

    // Step 1: Fetch original bytes from storage
    await updateProgress(jobId, 'RUNNING', 10);
    const asset = await prisma.asset.findUnique({ where: { id: assetId } });
    if (!asset) throw new ProcessingError(ErrorCodes.NOT_FOUND, 'Asset not found');

    const stream = await storage.get(asset.objectKey);
    const chunks: Buffer[] = [];
    for await (const chunk of stream) chunks.push(Buffer.from(chunk));
    const originalBuffer = Buffer.concat(chunks);

    // Step 2: Validate content
    await updateProgress(jobId, 'RUNNING', 20);
    const detectedMime = await sniffMimeFromBuffer(originalBuffer);
    console.log(`[inline-process] asset=${assetId} mime=${detectedMime}`);

    // Step 3: Extract metadata
    await updateProgress(jobId, 'RUNNING', 30);
    const metadata = await extractMetadata(originalBuffer);
    console.log(`[inline-process] format=${metadata.format} ${metadata.width}x${metadata.height}`);

    // Step 4: Decode raster (if requested)
    let decodeResult;
    let encodedPayload: string | undefined;
    let chunkResult;
    const payloadEncoding = settings.payloadEncoding ?? 'base64';

    if (settings.includeDecodedRaster) {
      await updateProgress(jobId, 'RUNNING', 50);
      decodeResult = await decodeImage(originalBuffer, {
        applyExifOrientation: settings.applyExifOrientation ?? false,
        colorNormalization: settings.colorNormalization ?? 'none',
        frameMode: settings.decodeAnimation === 'reject' ? 'first-frame' : (settings.decodeAnimation ?? 'first-frame'),
      });

      // Step 5: Encode payload
      await updateProgress(jobId, 'RUNNING', 70);
      const frameBuffers = decodeResult.frames.map((f: any) => f.buffer);
      const combinedBuffer = Buffer.concat(frameBuffers);

      if (payloadEncoding === 'hex') {
        encodedPayload = encodeHex(combinedBuffer);
      } else if (payloadEncoding === 'binary') {
        encodedPayload = encodeBinary(combinedBuffer);
      } else {
        encodedPayload = encodeBase64(combinedBuffer);
      }

      // Step 6: Chunk if needed
      await updateProgress(jobId, 'RUNNING', 80);
      if (encodedPayload.length > CHUNK_THRESHOLD) {
        const chunkSize = settings.chunkSize ?? CHUNK_THRESHOLD;
        chunkResult = chunkBuffer(Buffer.from(encodedPayload), chunkSize);
      }
    }

    // Step 7: Generate thumbnail
    await updateProgress(jobId, 'RUNNING', 85);
    let thumbnailUrl: string | undefined;
    try {
      const sharp = (await import('sharp')).default;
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
      console.warn(`[inline-process] thumbnail failed: ${(err as Error).message}`);
    }

    // Step 8: Build manifest
    await updateProgress(jobId, 'RUNNING', 90);
    const encodedSample = encodedPayload
      ? encodedPayload.slice(0, 1024) + (encodedPayload.length > 1024 ? '…' : '')
      : '';

    const manifest = buildManifest({
      assetId,
      originalFileName: asset.originalFileName,
      mimeType: asset.mimeType,
      fileSizeBytes: Number(asset.fileSizeBytes),
      fileSha256: asset.sha256 ?? '',
      uploadedAt: asset.createdAt.toISOString(),
      metadata,
      includeOriginalFile: settings.includeOriginalFile ?? true,
      includeDecodedRaster: settings.includeDecodedRaster ?? true,
      decodeResult,
      encodedPayload,
      payloadEncoding,
      chunks: chunkResult?.chunks,
      thumbnailUrl,
      previewSample: encodedSample,
      previewTruncated: encodedPayload ? encodedPayload.length > 1024 : false,
      processorVersion: '0.1.0 (inline)',
      exifOrientationApplied: settings.applyExifOrientation ?? false,
      colorNormalization: settings.colorNormalization ?? 'none',
      frameMode: settings.decodeAnimation === 'all-frames' ? 'all-frames' : 'first-frame',
    });

    // Step 9: Upload manifest to storage
    const manifestKey = `artifacts/${assetId}/${jobId}/manifest.json`;
    const manifestBuffer = Buffer.from(JSON.stringify(manifest, null, 2));
    await storage.put(manifestKey, manifestBuffer, 'application/json');

    // Step 10: Create artifact records
    await updateProgress(jobId, 'RUNNING', 95);
    const manifestHasher = createSha256Hasher();
    manifestHasher.update(manifestBuffer);
    await prisma.artifact.create({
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

    if (decodeResult && encodedPayload) {
      // Store the decoded raster data as a separate JSON file
      const rasterPayload = JSON.stringify({
        format: 'decoded-raster',
        width: decodeResult.width,
        height: decodeResult.height,
        pixelFormat: decodeResult.pixelFormat,
        encoding: payloadEncoding,
        frameMode: decodeResult.frameMode,
        totalFrames: decodeResult.totalFrames,
        frames: decodeResult.frames.map((f: any) => ({
          index: f.index,
          width: f.width,
          height: f.height,
        })),
        data: encodedPayload,
      });
      const rasterBuffer = Buffer.from(rasterPayload);
      const rasterKey = `artifacts/${assetId}/${jobId}/decoded-raster.json`;
      await storage.put(rasterKey, rasterBuffer, 'application/json');

      const rasterHasher = createSha256Hasher();
      rasterHasher.update(rasterBuffer);
      await prisma.artifact.create({
        data: {
          jobId,
          assetId,
          type: 'DECODED_RASTER_JSON',
          objectKey: rasterKey,
          contentType: 'application/json',
          byteSize: rasterBuffer.length,
          sha256: rasterHasher.digest(),
        },
      });
    }

    // Step 11: Mark complete
    await updateProgress(jobId, 'COMPLETED', 100);
    console.log(`[inline-process] Job ${jobId} completed successfully`);
  } catch (error) {
    const errCode = error instanceof ProcessingError ? error.code : ErrorCodes.DECODE_FAILED;
    const errMsg = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[inline-process] Job ${jobId} failed: ${errMsg} (${errCode})`);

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

async function updateProgress(jobId: string, status: string, progress: number) {
  try {
    await prisma.processingJob.update({
      where: { id: jobId },
      data: {
        status,
        progress,
        ...(status === 'RUNNING'
          ? { startedAt: new Date() }
          : status === 'COMPLETED' || status === 'FAILED'
            ? { completedAt: new Date() }
            : {}),
      },
    });
  } catch (err) {
    console.error(`[inline-process] progress update failed: ${(err as Error).message}`);
  }
}
