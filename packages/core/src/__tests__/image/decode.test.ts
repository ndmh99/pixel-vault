import { describe, it, expect, beforeAll } from 'vitest';
import { decodeImage, DEFAULT_DECODE_SETTINGS } from '../../image/decode';
import { createTestPng, createCheckeredPng } from '../fixtures';

describe('Image Decode', () => {
  let pngBuf: Buffer;
  let checkeredBuf: Buffer;

  beforeAll(async () => {
    pngBuf = await createTestPng();
    checkeredBuf = await createCheckeredPng();
  });

  describe('basic decode', () => {
    it('should decode a 1x1 PNG to RGBA8', async () => {
      const result = await decodeImage(pngBuf);
      expect(result.frames).toHaveLength(1);
      expect(result.frames[0].width).toBe(1);
      expect(result.frames[0].height).toBe(1);
      expect(result.frames[0].buffer).toHaveLength(4); // RGBA = 4 bytes
    });

    it('should decode a 2x2 checkered PNG', async () => {
      const result = await decodeImage(checkeredBuf);
      expect(result.frames).toHaveLength(1);
      expect(result.frames[0].width).toBe(2);
      expect(result.frames[0].height).toBe(2);
      expect(result.frames[0].buffer).toHaveLength(16); // 2*2*4 = 16 bytes
    });

    it('should return correct pixel format metadata', async () => {
      const result = await decodeImage(pngBuf);
      expect(result.pixelFormat).toBe('rgba8');
      expect(result.bitsPerChannel).toBe(8);
      expect(result.channelOrder).toEqual(['R', 'G', 'B', 'A']);
      expect(result.rowOrder).toBe('top-to-bottom');
      expect(result.pixelOrder).toBe('row-major');
      expect(result.origin).toBe('top-left');
      expect(result.alphaMode).toBe('straight');
    });

    it('should default to first-frame mode', async () => {
      const result = await decodeImage(pngBuf);
      expect(result.frameMode).toBe('first-frame');
      expect(result.totalFrames).toBe(1);
    });
  });

  describe('decode settings', () => {
    it('should respect applyExifOrientation option', async () => {
      const result = await decodeImage(pngBuf, { applyExifOrientation: true });
      expect(result.exifOrientationApplied).toBe(true);
    });

    it('should default exifOrientationApplied to false', async () => {
      const result = await decodeImage(pngBuf);
      expect(result.exifOrientationApplied).toBe(false);
    });

    it('should accept colorNormalization srgb', async () => {
      const result = await decodeImage(pngBuf, { colorNormalization: 'srgb' });
      expect(result.colorNormalization).toBe('srgb');
    });

    it('should default colorNormalization to none', async () => {
      const result = await decodeImage(pngBuf);
      expect(result.colorNormalization).toBe('none');
    });

    it('should support all-frames mode for static images (single frame)', async () => {
      const result = await decodeImage(pngBuf, { frameMode: 'all-frames' });
      expect(result.frameMode).toBe('all-frames');
      expect(result.frames).toHaveLength(1);
    });
  });

  describe('pixel limit', () => {
    it('should respect custom maxPixels', async () => {
      const err = await decodeImage(checkeredBuf, { maxPixels: 1 }) // 2*2 = 4 > 1
        .catch((e) => e);
      expect(err.code).toBe('PIXEL_LIMIT_EXCEEDED');
    });

    it('should allow images within pixel limit', async () => {
      const result = await decodeImage(checkeredBuf, { maxPixels: 100 });
      expect(result.frames).toHaveLength(1);
    });

    it('should use DEFAULT_DECODE_SETTINGS.maxPixels by default', () => {
      expect(DEFAULT_DECODE_SETTINGS.maxPixels).toBe(100_000_000);
    });
  });

  describe('frame limits', () => {
    it('should respect custom maxFrames', async () => {
      // Static image has 1 page, so 0 maxFrames would fail
      const err = await decodeImage(pngBuf, { maxFrames: 0 })
        .catch((e) => e);
      expect(err.code).toBe('TOO_MANY_FRAMES');
    });
  });

  describe('error handling', () => {
    it('should reject invalid buffers', async () => {
      await expect(decodeImage(Buffer.from('not-an-image'))).rejects.toThrow();
    });

    it('should throw ProcessingError for empty buffer', async () => {
      await expect(decodeImage(Buffer.alloc(0))).rejects.toThrow();
    });
  });

  describe('defaults', () => {
    it('should have the correct DEFAULT_DECODE_SETTINGS', () => {
      expect(DEFAULT_DECODE_SETTINGS).toEqual({
        applyExifOrientation: false,
        colorNormalization: 'none',
        frameMode: 'first-frame',
        maxPixels: 100_000_000,
        maxFrames: 100,
        timeoutMs: 30_000,
      });
    });
  });
});
