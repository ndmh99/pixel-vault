import { describe, it, expect } from 'vitest';
import { encodeBase64, decodeBase64, estimateBase64Length } from '../../encoding/base64';

describe('Base64', () => {
  describe('encodeBase64', () => {
    it('should encode an empty buffer', () => {
      expect(encodeBase64(Buffer.alloc(0))).toBe('');
    });

    it('should encode a simple buffer', () => {
      expect(encodeBase64(Buffer.from('hello'))).toBe('aGVsbG8=');
    });

    it('should encode binary data', () => {
      const buf = Buffer.from([0x00, 0xff, 0x7f, 0x80]);
      expect(encodeBase64(buf)).toBe('AP9/gA==');
    });

    it('should handle large buffers', () => {
      const buf = Buffer.alloc(10000, 0x41);
      const encoded = encodeBase64(buf);
      expect(encoded.length).toBeGreaterThan(0);
      expect(typeof encoded).toBe('string');
    });
  });

  describe('decodeBase64', () => {
    it('should decode an empty string', () => {
      const result = decodeBase64('');
      expect(result).toHaveLength(0);
    });

    it('should decode a simple string', () => {
      const result = decodeBase64('aGVsbG8=');
      expect(result.toString()).toBe('hello');
    });

    it('should roundtrip encode->decode', () => {
      const original = Buffer.from('round trip test data');
      const encoded = encodeBase64(original);
      const decoded = decodeBase64(encoded);
      expect(decoded.equals(original)).toBe(true);
    });

    it('should roundtrip binary data', () => {
      const original = Buffer.from([0x00, 0x01, 0xff, 0xfe, 0x7f, 0x80]);
      const encoded = encodeBase64(original);
      const decoded = decodeBase64(encoded);
      expect(decoded.equals(original)).toBe(true);
    });
  });

  describe('estimateBase64Length', () => {
    it('should estimate 0 bytes', () => {
      expect(estimateBase64Length(0)).toBe(0);
    });

    it('should estimate 1 byte', () => {
      expect(estimateBase64Length(1)).toBe(4);
    });

    it('should estimate 3 bytes', () => {
      expect(estimateBase64Length(3)).toBe(4);
    });

    it('should estimate 4 bytes', () => {
      expect(estimateBase64Length(4)).toBe(8);
    });

    it('should be >= actual base64 length', () => {
      for (let len of [1, 10, 100, 1000]) {
        const buf = Buffer.alloc(len, 0x41);
        const actual = encodeBase64(buf).length;
        expect(estimateBase64Length(len)).toBeGreaterThanOrEqual(actual);
      }
    });
  });
});
