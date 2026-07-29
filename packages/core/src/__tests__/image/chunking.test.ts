import { describe, it, expect } from 'vitest';
import { chunkBuffer } from '../../image/chunking';

describe('Chunking', () => {
  describe('chunkBuffer', () => {
    it('should return empty chunks for empty buffer', () => {
      const result = chunkBuffer(Buffer.alloc(0), 1024);
      expect(result.chunks).toHaveLength(0);
      expect(result.totalBytes).toBe(0);
      expect(result.chunkSize).toBe(1024);
    });

    it('should create a single chunk for small buffers', () => {
      const buf = Buffer.from('hello');
      const result = chunkBuffer(buf, 1024);
      expect(result.chunks).toHaveLength(1);
      expect(result.chunks[0].index).toBe(0);
      expect(result.chunks[0].byteOffset).toBe(0);
      expect(result.chunks[0].byteLength).toBe(5);
      expect(result.chunks[0].sha256).toHaveLength(64);
      expect(result.totalBytes).toBe(5);
    });

    it('should split buffer into multiple chunks', () => {
      const buf = Buffer.alloc(100, 0x42);
      const result = chunkBuffer(buf, 30);
      expect(result.chunks.length).toBe(4); // 30+30+30+10 = 100
    });

    it('should create chunks with correct byte offsets', () => {
      const buf = Buffer.alloc(100, 0x42);
      const result = chunkBuffer(buf, 30);
      expect(result.chunks[0].byteOffset).toBe(0);
      expect(result.chunks[0].byteLength).toBe(30);
      expect(result.chunks[1].byteOffset).toBe(30);
      expect(result.chunks[1].byteLength).toBe(30);
      expect(result.chunks[2].byteOffset).toBe(60);
      expect(result.chunks[2].byteLength).toBe(30);
      expect(result.chunks[3].byteOffset).toBe(90);
      expect(result.chunks[3].byteLength).toBe(10);
    });

    it('should handle exact chunk size', () => {
      const buf = Buffer.alloc(32, 0x42);
      const result = chunkBuffer(buf, 8);
      expect(result.chunks).toHaveLength(4);
      result.chunks.forEach((chunk) => {
        expect(chunk.byteLength).toBe(8);
      });
    });

    it('should hash each chunk independently', () => {
      const buf = Buffer.alloc(64, 0x42);
      const result = chunkBuffer(buf, 32);
      expect(result.chunks).toHaveLength(2);
      // Same content = same hash
      expect(result.chunks[0].sha256).toBe(result.chunks[1].sha256);
    });

    it('should produce different hashes for different chunk content', () => {
      const bufA = Buffer.alloc(32, 0x41); // all 'A'
      const bufB = Buffer.alloc(32, 0x42); // all 'B'
      const resultA = chunkBuffer(bufA, 16);
      const resultB = chunkBuffer(bufB, 16);
      expect(resultA.chunks[0].sha256).not.toBe(resultB.chunks[0].sha256);
    });

    it('should report correct totalBytes', () => {
      const buf = Buffer.alloc(73, 0x42);
      const result = chunkBuffer(buf, 20);
      expect(result.totalBytes).toBe(73);
    });

    it('should not mutate the input buffer', () => {
      const buf = Buffer.from('do not mutate me');
      const copy = Buffer.from(buf);
      chunkBuffer(buf, 4);
      expect(buf.equals(copy)).toBe(true);
    });

    it('should handle chunk size larger than buffer', () => {
      const buf = Buffer.alloc(5, 0x42);
      const result = chunkBuffer(buf, 100);
      expect(result.chunks).toHaveLength(1);
      expect(result.chunks[0].byteLength).toBe(5);
    });

    it('should handle 1-byte chunk size', () => {
      const buf = Buffer.from('abc');
      const result = chunkBuffer(buf, 1);
      expect(result.chunks).toHaveLength(3);
      expect(result.chunks[0].byteLength).toBe(1);
      expect(result.chunks[1].byteLength).toBe(1);
      expect(result.chunks[2].byteLength).toBe(1);
    });
  });
});
