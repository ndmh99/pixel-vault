import { describe, it, expect, beforeAll } from 'vitest';
import { extractMetadata, extractExif, extractIccProfile } from '../../image/metadata';
import { createTestPng, createTestJpeg, createCheckeredPng, createTransparentPng } from '../fixtures';

describe('Image Metadata', () => {
  let pngBuf: Buffer;
  let jpegBuf: Buffer;
  let checkeredBuf: Buffer;
  let transparentBuf: Buffer;

  beforeAll(async () => {
    pngBuf = await createTestPng();
    jpegBuf = await createTestJpeg();
    checkeredBuf = await createCheckeredPng();
    transparentBuf = await createTransparentPng();
  });

  describe('extractMetadata', () => {
    it('should extract PNG metadata', async () => {
      const meta = await extractMetadata(pngBuf);
      expect(meta.width).toBe(1);
      expect(meta.height).toBe(1);
      expect(meta.format).toBe('png');
      expect(meta.channels).toBeGreaterThan(0);
      expect(typeof meta.hasAlpha).toBe('boolean');
      expect(meta.space).toBeDefined();
    });

    it('should extract JPEG metadata', async () => {
      const meta = await extractMetadata(jpegBuf);
      expect(meta.width).toBe(1);
      expect(meta.height).toBe(1);
      expect(meta.format).toBe('jpeg');
      expect(meta.channels).toBeGreaterThan(0);
    });

    it('should detect alpha channel (PNG with transparency)', async () => {
      const meta = await extractMetadata(transparentBuf);
      expect(meta.channels).toBe(4);
      expect(meta.hasAlpha).toBe(true);
    });

    it('should detect lack of alpha (JPEG)', async () => {
      const meta = await extractMetadata(jpegBuf);
      expect(meta.hasAlpha).toBe(false);
    });

    it('should report correct dimensions for 2x2 image', async () => {
      const meta = await extractMetadata(checkeredBuf);
      expect(meta.width).toBe(2);
      expect(meta.height).toBe(2);
    });

    it('should return numeric dimensions (not undefined)', async () => {
      const meta = await extractMetadata(pngBuf);
      expect(meta.width).toBeGreaterThan(0);
      expect(meta.height).toBeGreaterThan(0);
    });

    it('should not crash on invalid buffer', async () => {
      await expect(extractMetadata(Buffer.from('not-an-image'))).rejects.toThrow();
    });

    it('should handle animated detection for static images', async () => {
      const meta = await extractMetadata(pngBuf);
      // Static PNG should not be detected as animated
      expect(meta.isAnimated).toBeUndefined();
    });
  });

  describe('extractExif', () => {
    it('should return null for simple PNG without EXIF', async () => {
      const exif = await extractExif(pngBuf);
      // Simple programmatic PNGs typically don't have EXIF
      expect(exif).toBeNull();
    });

    it('should not crash on invalid buffer', async () => {
      const result = await extractExif(Buffer.from('garbage'));
      expect(result).toBeNull();
    });
  });

  describe('extractIccProfile', () => {
    it('should return null for simple PNG without ICC', async () => {
      const icc = await extractIccProfile(pngBuf);
      // Simple programmatic PNGs typically don't embed ICC profiles
      expect(icc).toBeNull();
    });

    it('should not crash on invalid buffer', async () => {
      const result = await extractIccProfile(Buffer.from('garbage'));
      expect(result).toBeNull();
    });
  });
});
