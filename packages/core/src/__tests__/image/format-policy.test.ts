import { describe, it, expect } from 'vitest';
import {
  FORMAT_POLICIES,
  getFormatPolicy,
  getPreservationLevel,
  FormatPolicy,
} from '../../image/format-policy';

describe('Format Policy', () => {
  describe('FORMAT_POLICIES', () => {
    it('should have 8 format policies', () => {
      expect(FORMAT_POLICIES).toHaveLength(8);
    });

    it('should include all supported formats', () => {
      const mimes = FORMAT_POLICIES.map((p) => p.mimeType).sort();
      expect(mimes).toEqual([
        'image/avif',
        'image/gif',
        'image/heic',
        'image/heif',
        'image/jpeg',
        'image/png',
        'image/tiff',
        'image/webp',
      ]);
    });

    it('should have valid preservation levels for each policy', () => {
      for (const policy of FORMAT_POLICIES) {
        expect(['bytes-only', 'single-frame', 'multi-frame']).toContain(
          policy.preservationLevel
        );
      }
    });

    it('should mark HEIC/HEIF as conditional', () => {
      const heic = getFormatPolicy('image/heic');
      expect(heic?.conditional).toBe(true);

      const heif = getFormatPolicy('image/heif');
      expect(heif?.conditional).toBe(true);
    });

    it('should mark common formats as unconditional', () => {
      for (const mime of ['image/png', 'image/jpeg', 'image/webp', 'image/gif']) {
        expect(getFormatPolicy(mime)?.conditional).toBe(false);
      }
    });

    it('should have phase 1 for common formats', () => {
      for (const mime of ['image/png', 'image/jpeg', 'image/webp', 'image/gif']) {
        expect(getFormatPolicy(mime)?.phase).toBe(1);
      }
    });

    it('should have phase 2 for TIFF', () => {
      expect(getFormatPolicy('image/tiff')?.phase).toBe(2);
    });

    it('should have phase 3 for AVIF/HEIC/HEIF', () => {
      for (const mime of ['image/avif', 'image/heic', 'image/heif']) {
        expect(getFormatPolicy(mime)?.phase).toBe(3);
      }
    });

    it('should mark WebP/GIF as multi-frame', () => {
      expect(getFormatPolicy('image/webp')?.preservationLevel).toBe('multi-frame');
      expect(getFormatPolicy('image/gif')?.preservationLevel).toBe('multi-frame');
    });
  });

  describe('getFormatPolicy', () => {
    it('should return policy for known formats', () => {
      const policy = getFormatPolicy('image/png');
      expect(policy).toBeDefined();
      expect(policy?.mimeType).toBe('image/png');
      expect(policy?.extensions).toContain('.png');
    });

    it('should return undefined for unknown formats', () => {
      expect(getFormatPolicy('image/bmp')).toBeUndefined();
      expect(getFormatPolicy('application/pdf')).toBeUndefined();
      expect(getFormatPolicy('')).toBeUndefined();
    });

    it('should return policy with expected structure', () => {
      const policy = getFormatPolicy('image/jpeg')!;
      expect(policy).toHaveProperty('mimeType');
      expect(policy).toHaveProperty('extensions');
      expect(policy).toHaveProperty('preservationLevel');
      expect(policy).toHaveProperty('phase');
      expect(policy).toHaveProperty('conditional');
      expect(Array.isArray(policy.extensions)).toBe(true);
    });
  });

  describe('getPreservationLevel', () => {
    it('should return correct level for known formats', () => {
      expect(getPreservationLevel('image/png')).toBe('single-frame');
      expect(getPreservationLevel('image/jpeg')).toBe('single-frame');
      expect(getPreservationLevel('image/webp')).toBe('multi-frame');
      expect(getPreservationLevel('image/gif')).toBe('multi-frame');
      expect(getPreservationLevel('image/tiff')).toBe('single-frame');
      expect(getPreservationLevel('image/avif')).toBe('single-frame');
      expect(getPreservationLevel('image/heic')).toBe('single-frame');
      expect(getPreservationLevel('image/heif')).toBe('single-frame');
    });

    it('should return bytes-only for unknown formats', () => {
      expect(getPreservationLevel('image/bmp')).toBe('bytes-only');
      expect(getPreservationLevel('unknown/format')).toBe('bytes-only');
    });

    it('should handle edge cases', () => {
      expect(getPreservationLevel('')).toBe('bytes-only');
    });
  });
});
