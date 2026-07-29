import { describe, it, expect } from 'vitest';
import { isSupportedImageMime, SUPPORTED_IMAGE_MIMES } from '../../image/sniff';

describe('Sniff', () => {
  describe('SUPPORTED_IMAGE_MIMES', () => {
    it('should contain common web image formats', () => {
      expect(SUPPORTED_IMAGE_MIMES.has('image/png')).toBe(true);
      expect(SUPPORTED_IMAGE_MIMES.has('image/jpeg')).toBe(true);
      expect(SUPPORTED_IMAGE_MIMES.has('image/webp')).toBe(true);
      expect(SUPPORTED_IMAGE_MIMES.has('image/gif')).toBe(true);
      expect(SUPPORTED_IMAGE_MIMES.has('image/tiff')).toBe(true);
      expect(SUPPORTED_IMAGE_MIMES.has('image/avif')).toBe(true);
      expect(SUPPORTED_IMAGE_MIMES.has('image/heic')).toBe(true);
      expect(SUPPORTED_IMAGE_MIMES.has('image/heif')).toBe(true);
    });

    it('should not contain non-image mime types', () => {
      expect(SUPPORTED_IMAGE_MIMES.has('application/pdf')).toBe(false);
      expect(SUPPORTED_IMAGE_MIMES.has('text/plain')).toBe(false);
      expect(SUPPORTED_IMAGE_MIMES.has('image/svg+xml')).toBe(false);
      expect(SUPPORTED_IMAGE_MIMES.has('video/mp4')).toBe(false);
    });

    it('should have exactly 8 supported formats', () => {
      expect(SUPPORTED_IMAGE_MIMES.size).toBe(8);
    });
  });

  describe('isSupportedImageMime', () => {
    it('should return true for supported formats', () => {
      expect(isSupportedImageMime('image/png')).toBe(true);
      expect(isSupportedImageMime('image/jpeg')).toBe(true);
      expect(isSupportedImageMime('image/webp')).toBe(true);
      expect(isSupportedImageMime('image/gif')).toBe(true);
      expect(isSupportedImageMime('image/tiff')).toBe(true);
      expect(isSupportedImageMime('image/avif')).toBe(true);
      expect(isSupportedImageMime('image/heic')).toBe(true);
      expect(isSupportedImageMime('image/heif')).toBe(true);
    });

    it('should return false for unsupported formats', () => {
      expect(isSupportedImageMime('image/bmp')).toBe(false);
      expect(isSupportedImageMime('image/svg+xml')).toBe(false);
      expect(isSupportedImageMime('application/pdf')).toBe(false);
    });

    it('should return false for null input', () => {
      expect(isSupportedImageMime(null)).toBe(false);
    });
  });

  // sniffMimeFromBuffer and sniffMimeFromStream tests need actual files
  // with correct magic bytes. They're tested via integration tests.
  describe('sniffMimeFromBuffer (integration)', () => {
    it('should be importable', async () => {
      // This is an import check - actual testing needs real image files
      const mod = await import('../../image/sniff');
      expect(typeof mod.sniffMimeFromBuffer).toBe('function');
      expect(typeof mod.sniffMimeFromStream).toBe('function');
    });
  });
});
