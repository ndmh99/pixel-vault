import { ImagePreservationManifestV1 } from './schema';
import { DecodeResult } from '../image/decode';
import { ImageMetadata } from '../image/metadata';
import { ChunkDescriptor } from '../image/chunking';
import { sha256 } from '../hashing/sha256';

export interface ManifestInput {
  assetId: string;
  originalFileName: string;
  mimeType: string;
  fileSizeBytes: number;
  fileSha256: string;
  uploadedAt: string;
  metadata: ImageMetadata;
  includeOriginalFile: boolean;
  includeDecodedRaster: boolean;
  decodeResult?: DecodeResult;
  encodedPayload?: string;
  payloadEncoding: 'base64' | 'hex' | 'binary';
  chunks?: ChunkDescriptor[];
  thumbnailUrl?: string;
  previewSample: string;
  previewTruncated: boolean;
  processorVersion: string;
  exifOrientationApplied: boolean;
  colorNormalization: 'none' | 'srgb';
  frameMode: 'first-frame' | 'all-frames';
}

/**
 * Build a complete ImagePreservationManifestV1 from processing outputs.
 */
export function buildManifest(input: ManifestInput): ImagePreservationManifestV1 {
  const manifest: ImagePreservationManifestV1 = {
    format: 'image-preservation-v1',
    manifestVersion: 1,

    source: {
      assetId: input.assetId,
      originalFileName: input.originalFileName,
      mimeType: input.mimeType,
      fileSizeBytes: input.fileSizeBytes,
      sha256: input.fileSha256,
      uploadedAt: input.uploadedAt,
    },

    originalFile: {
      included: input.includeOriginalFile,
    },

    containerMetadata: {
      exif: null,
      iccProfile: null,
      orientation: input.metadata.orientation ?? null,
      animated: input.metadata.isAnimated ?? null,
      frameCount: input.metadata.frameCount ?? null,
    },

    preview: {
      thumbnailUrl: input.thumbnailUrl,
      sampleEncoding: input.payloadEncoding,
      sampleData: input.previewSample,
      sampleTruncated: input.previewTruncated,
    },

    processing: {
      processorVersion: input.processorVersion,
      createdAt: new Date().toISOString(),
      deterministic: true,
    },
  };

  // Add original file details if included
  if (input.includeOriginalFile) {
    manifest.originalFile = {
      ...manifest.originalFile,
      byteLength: input.fileSizeBytes,
      sha256: input.fileSha256,
    };
  }

  // Add decoded raster if requested
  if (input.includeDecodedRaster && input.decodeResult) {
    const totalBytes = input.decodeResult.frames.reduce((sum, f) => sum + f.buffer.length, 0);
    const payloadHash = input.encodedPayload ? sha256(Buffer.from(input.encodedPayload)) : '';

    if (input.frameMode === 'all-frames' && input.decodeResult.frames.length > 1) {
      // Multi-frame: include per-frame data
      manifest.frames = input.decodeResult.frames.map((frame) => ({
        index: frame.index,
        width: frame.width,
        height: frame.height,
        encoding: input.payloadEncoding,
        totalBytes: frame.buffer.length,
        sha256: sha256(frame.buffer),
      }));

      manifest.decodedRaster = {
        included: true,
        width: input.decodeResult.width,
        height: input.decodeResult.height,
        pixelFormat: 'rgba8',
        bitsPerChannel: 8,
        channelOrder: ['R', 'G', 'B', 'A'],
        rowOrder: 'top-to-bottom',
        pixelOrder: 'row-major',
        origin: 'top-left',
        alphaMode: 'straight',
        exifOrientationApplied: input.exifOrientationApplied,
        colorNormalization: input.colorNormalization,
        frameMode: 'all-frames',
        encoding: input.payloadEncoding,
        totalBytes,
        sha256: payloadHash,
        data: input.encodedPayload,
      };
    } else {
      // Single frame
      manifest.decodedRaster = {
        included: true,
        width: input.decodeResult.width,
        height: input.decodeResult.height,
        pixelFormat: 'rgba8',
        bitsPerChannel: 8,
        channelOrder: ['R', 'G', 'B', 'A'],
        rowOrder: 'top-to-bottom',
        pixelOrder: 'row-major',
        origin: 'top-left',
        alphaMode: 'straight',
        exifOrientationApplied: input.exifOrientationApplied,
        colorNormalization: input.colorNormalization,
        frameMode: 'single-frame',
        encoding: input.payloadEncoding,
        totalBytes,
        sha256: payloadHash,
        data: input.encodedPayload,
      };
    }

    // Add chunk info if chunks exist
    if (input.chunks && input.chunks.length > 0) {
      manifest.decodedRaster.chunks = input.chunks.map((chunk) => ({
        index: chunk.index,
        byteOffset: chunk.byteOffset,
        byteLength: chunk.byteLength,
        sha256: chunk.sha256,
      }));
    }
  }

  return manifest;
}
