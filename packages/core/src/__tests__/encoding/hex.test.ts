import { describe, it, expect } from 'vitest';
import { encodeHex, decodeHex, estimateHexLength } from '../../encoding/hex';

describe('Hex', () => {
  describe('encodeHex', () => {
    it('should encode an empty buffer', () => {
      expect(encodeHex(Buffer.alloc(0))).toBe('');
    });

    it('should encode a simple buffer', () => {
      expect(encodeHex(Buffer.from('hello'))).toBe('68656c6c6f');
    });

    it('should encode binary data', () => {
      const buf = Buffer.from([0x00, 0xff, 0xab, 0xcd]);
      expect(encodeHex(buf)).toBe('00ffabcd');
    });
  });

  describe('decodeHex', () => {
    it('should decode an empty string', () => {
      expect(decodeHex('')).toEqual(Buffer.alloc(0));
    });

    it('should decode a hex string', () => {
      const result = decodeHex('68656c6c6f');
      expect(result.toString()).toBe('hello');
    });

    it('should roundtrip encode->decode', () => {
      const original = Buffer.from('round trip hex data!');
      const encoded = encodeHex(original);
      const decoded = decodeHex(encoded);
      expect(decoded.equals(original)).toBe(true);
    });

    it('should roundtrip binary data', () => {
      const original = Buffer.from([0x00, 0x01, 0xff, 0xfe, 0x80, 0x7f]);
      const encoded = encodeHex(original);
      const decoded = decodeHex(encoded);
      expect(decoded.equals(original)).toBe(true);
    });
  });

  describe('estimateHexLength', () => {
    it('should estimate 0 bytes', () => {
      expect(estimateHexLength(0)).toBe(0);
    });

    it('should estimate 1 byte', () => {
      expect(estimateHexLength(1)).toBe(2);
    });

    it('should estimate 100 bytes', () => {
      expect(estimateHexLength(100)).toBe(200);
    });

    it('should be exact match for actual hex length', () => {
      for (let len of [1, 10, 100, 1000]) {
        const buf = Buffer.alloc(len, 0x41);
        const actual = encodeHex(buf).length;
        expect(estimateHexLength(len)).toBe(actual);
      }
    });
  });
});
