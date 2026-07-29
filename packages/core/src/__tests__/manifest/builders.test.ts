import { describe, it, expect } from 'vitest';
import { buildManifest, ManifestInput } from '../../manifest/builders';
import { sha256 } from '../../hashing/sha256';

function makeInput(overrides: Partial<ManifestInput> = {}): ManifestInput {
  return {
    assetId: 'test-asset-1',
    originalFileName: 'test.png',
    mimeType: 'image/png',
    fileSizeBytes: 1024,
    fileSha256: 'abc123def456'.repeat(4), // 48 chars (not valid but ok for test)
    uploadedAt: '2026-07-27T00:00:00.000Z',
    metadata: {
      width: 100,
      height: 200,
      format: 'png',
      channels: 4,
      hasAlpha: true,
      space: 'srgb',
    },
    includeOriginalFile: true,
    includeDecodedRaster: true,
    decodeResult: {
      frames: [
        {
          index: 0,
          width: 100,
          height: 200,
          buffer: Buffer.alloc(100 * 200 * 4, 0x80),
        },
      ],
      width: 100,
      height: 200,
      pixelFormat: 'rgba8',
      bitsPerChannel: 8,
      channelOrder: ['R', 'G', 'B', 'A'] as const,
      rowOrder: 'top-to-bottom',
      pixelOrder: 'row-major',
      origin: 'top-left',
      alphaMode: 'straight',
      exifOrientationApplied: false,
      colorNormalization: 'none',
      frameMode: 'first-frame',
      totalFrames: 1,
    },
    encodedPayload: 'cGF5bG9hZCBkYXRh', // "payload data" in base64
    payloadEncoding: 'base64',
    previewSample: 'cGF5bG9hZCBkYXRh',
    previewTruncated: false,
    processorVersion: '0.1.0',
    exifOrientationApplied: false,
    colorNormalization: 'none',
    frameMode: 'first-frame',
    ...overrides,
  };
}

describe('buildManifest', () => {
  it('should build a minimal manifest structure', () => {
    const manifest = buildManifest(makeInput());
    expect(manifest.format).toBe('image-preservation-v1');
    expect(manifest.manifestVersion).toBe(1);
    expect(manifest.source.assetId).toBe('test-asset-1');
    expect(manifest.source.originalFileName).toBe('test.png');
    expect(manifest.source.mimeType).toBe('image/png');
    expect(manifest.source.fileSizeBytes).toBe(1024);
    expect(manifest.source.sha256).toBeDefined();
    expect(manifest.source.uploadedAt).toBeDefined();
  });

  it('should include original file info when requested', () => {
    const manifest = buildManifest(makeInput({ includeOriginalFile: true }));
    expect(manifest.originalFile.included).toBe(true);
    expect(manifest.originalFile.byteLength).toBe(1024);
    expect(manifest.originalFile.sha256).toBeDefined();
  });

  it('should exclude original file details when not included', () => {
    const manifest = buildManifest(makeInput({ includeOriginalFile: false }));
    expect(manifest.originalFile.included).toBe(false);
    expect(manifest.originalFile.byteLength).toBeUndefined();
    expect(manifest.originalFile.sha256).toBeUndefined();
  });

  it('should include decoded raster with correct metadata', () => {
    const manifest = buildManifest(makeInput());
    expect(manifest.decodedRaster?.included).toBe(true);
    expect(manifest.decodedRaster?.width).toBe(100);
    expect(manifest.decodedRaster?.height).toBe(200);
    expect(manifest.decodedRaster?.pixelFormat).toBe('rgba8');
    expect(manifest.decodedRaster?.encoding).toBe('base64');
    expect(manifest.decodedRaster?.totalBytes).toBe(100 * 200 * 4);
    expect(manifest.decodedRaster?.sha256).toBeDefined();
    expect(manifest.decodedRaster?.data).toBe('cGF5bG9hZCBkYXRh');
  });

  it('should exclude decoded raster when not requested', () => {
    const manifest = buildManifest(makeInput({ includeDecodedRaster: false, decodeResult: undefined }));
    expect(manifest.decodedRaster).toBeUndefined();
  });

  it('should use single-frame mode by default', () => {
    const manifest = buildManifest(makeInput());
    expect(manifest.decodedRaster?.frameMode).toBe('single-frame');
    expect(manifest.frames).toBeUndefined();
  });

  it('should include per-frame data in all-frames mode with multiple frames', () => {
    const frame0 = Buffer.alloc(100 * 200 * 4, 0x80);
    const frame1 = Buffer.alloc(100 * 200 * 4, 0x40);
    const combined = Buffer.concat([frame0, frame1]);

    const manifest = buildManifest(
      makeInput({
        frameMode: 'all-frames',
        decodeResult: {
          frames: [
            { index: 0, width: 100, height: 200, buffer: frame0 },
            { index: 1, width: 100, height: 200, buffer: frame1 },
          ],
          width: 100,
          height: 200,
          pixelFormat: 'rgba8',
          bitsPerChannel: 8,
          channelOrder: ['R', 'G', 'B', 'A'] as const,
          rowOrder: 'top-to-bottom',
          pixelOrder: 'row-major',
          origin: 'top-left',
          alphaMode: 'straight',
          exifOrientationApplied: false,
          colorNormalization: 'none',
          frameMode: 'all-frames',
          totalFrames: 2,
        },
        encodedPayload: 'encoded-multi-frame-payload',
        payloadEncoding: 'base64',
      })
    );

    expect(manifest.frames).toHaveLength(2);
    expect(manifest.frames![0].index).toBe(0);
    expect(manifest.frames![1].index).toBe(1);
    expect(manifest.decodedRaster?.frameMode).toBe('all-frames');
    expect(manifest.frames![0].sha256).toBe(sha256(frame0));
    expect(manifest.frames![1].sha256).toBe(sha256(frame1));
  });

  it('should add chunk info when chunks exist', () => {
    const manifest = buildManifest(
      makeInput({
        chunks: [
          { index: 0, byteOffset: 0, byteLength: 10, sha256: 'a'.repeat(64) },
          { index: 1, byteOffset: 10, byteLength: 5, sha256: 'b'.repeat(64) },
        ],
      })
    );

    expect(manifest.decodedRaster?.chunks).toHaveLength(2);
    expect(manifest.decodedRaster?.chunks![0].byteOffset).toBe(0);
    expect(manifest.decodedRaster?.chunks![0].byteLength).toBe(10);
    expect(manifest.decodedRaster?.chunks![1].byteOffset).toBe(10);
  });

  it('should include container metadata', () => {
    const manifest = buildManifest(makeInput());
    expect(manifest.containerMetadata.orientation).toBeNull();
    expect(manifest.containerMetadata.animated).toBeNull();
    expect(manifest.containerMetadata.frameCount).toBeNull();
    expect(manifest.containerMetadata.exif).toBeNull();
    expect(manifest.containerMetadata.iccProfile).toBeNull();
  });

  it('should include preview info', () => {
    const manifest = buildManifest(makeInput());
    expect(manifest.preview.sampleData).toBe('cGF5bG9hZCBkYXRh');
    expect(manifest.preview.sampleTruncated).toBe(false);
    expect(manifest.preview.sampleEncoding).toBe('base64');
    expect(manifest.preview.thumbnailUrl).toBeUndefined();
  });

  it('should include processing metadata', () => {
    const manifest = buildManifest(makeInput());
    expect(manifest.processing.processorVersion).toBe('0.1.0');
    expect(manifest.processing.deterministic).toBe(true);
    expect(manifest.processing.createdAt).toBeDefined();
  });

  it('should preserve EXIF orientation flag', () => {
    const manifest = buildManifest(makeInput({ exifOrientationApplied: true }));
    expect(manifest.decodedRaster?.exifOrientationApplied).toBe(true);
  });

  it('should preserve color normalization', () => {
    const manifest = buildManifest(
      makeInput({ colorNormalization: 'srgb' as const })
    );
    expect(manifest.decodedRaster?.colorNormalization).toBe('srgb');
  });
});
