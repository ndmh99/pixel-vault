import { describe, it, expect } from 'vitest';
import { encodeBinary, decodeBinary, estimateBinaryLength } from '../../encoding/binary';

describe('Binary', () => {
  describe('encodeBinary', () => {
    it('should encode an empty buffer', () => {
      expect(encodeBinary(Buffer.alloc(0))).toBe('');
    });

    it('should encode a simple buffer', () => {
      const buf = Buffer.from([0x00]);
      expect(encodeBinary(buf)).toBe('00000000');
    });

    it('should encode 0xFF', () => {
      const buf = Buffer.from([0xff]);
      expect(encodeBinary(buf)).toBe('11111111');
    });

    it('should encode multiple bytes', () => {
      const buf = Buffer.from([0x00, 0xff, 0x55]);
      expect(encodeBinary(buf)).toBe('000000001111111101010101');
    });

    it('should produce strings with length = buffer.length * 8', () => {
      const buf = Buffer.from('test data');
      expect(encodeBinary(buf)).toHaveLength(buf.length * 8);
    });
  });

  describe('decodeBinary', () => {
    it('should decode an empty string', () => {
      expect(decodeBinary('')).toEqual(Buffer.alloc(0));
    });

    it('should decode a binary string', () => {
      const result = decodeBinary('0110100001100101011011000110110001101111');
      expect(result.toString()).toBe('hello');
    });

    it('should roundtrip encode->decode', () => {
      const original = Buffer.from([0x00, 0xff, 0x55, 0xaa, 0x7f, 0x80]);
      const encoded = encodeBinary(original);
      const decoded = decodeBinary(encoded);
      expect(decoded.equals(original)).toBe(true);
    });

    it('should ignore whitespace in binary string', () => {
      const result = decodeBinary('01101000 01100101 01101100 01101100 01101111');
      expect(result.toString()).toBe('hello');
    });

    it('should ignore newlines in binary string', () => {
      const result = decodeBinary('01101000\n01100101\n01101100');
      expect(result.slice(0, 3).toString()).toBe('hel');
    });

    it('should handle partial trailing bits gracefully', () => {
      // 9 bits = 1 byte + 1 bit (partial is dropped)
      const result = decodeBinary('000000001');
      expect(result).toHaveLength(1);
      expect(result[0]).toBe(0x00);
    });
  });

  describe('estimateBinaryLength', () => {
    it('should estimate 0 bytes', () => {
      expect(estimateBinaryLength(0)).toBe(0);
    });

    it('should estimate 1 byte', () => {
      expect(estimateBinaryLength(1)).toBe(8);
    });

    it('should estimate 100 bytes', () => {
      expect(estimateBinaryLength(100)).toBe(800);
    });

    it('should be exact match for actual length', () => {
      for (let len of [1, 10, 100]) {
        const buf = Buffer.alloc(len, 0x41);
        const actual = encodeBinary(buf).length;
        expect(estimateBinaryLength(len)).toBe(actual);
      }
    });
  });
});
