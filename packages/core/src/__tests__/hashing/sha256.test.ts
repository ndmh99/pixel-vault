import { describe, it, expect } from 'vitest';
import { sha256, createSha256Hasher } from '../../hashing/sha256';

describe('sha256', () => {
  it('should hash an empty buffer', () => {
    const result = sha256(Buffer.alloc(0));
    // SHA-256 of empty string
    expect(result).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
  });

  it('should hash a non-empty buffer', () => {
    const result = sha256(Buffer.from('hello world'));
    expect(result).toBe('b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9');
  });

  it('should produce consistent results for the same input', () => {
    const input = Buffer.from('consistent test');
    expect(sha256(input)).toBe(sha256(input));
  });

  it('should produce different hashes for different inputs', () => {
    const hash1 = sha256(Buffer.from('input one'));
    const hash2 = sha256(Buffer.from('input two'));
    expect(hash1).not.toBe(hash2);
  });

  it('should handle large buffers', () => {
    const largeBuf = Buffer.alloc(1024 * 1024, 0x42); // 1MB of 'B'
    const result = sha256(largeBuf);
    expect(result).toHaveLength(64); // 32 bytes = 64 hex chars
    expect(/^[a-f0-9]{64}$/.test(result)).toBe(true);
  });

  it('should return a 64-character hex string', () => {
    const result = sha256(Buffer.from('test'));
    expect(result).toHaveLength(64);
    expect(/^[a-f0-9]+$/.test(result)).toBe(true);
  });
});

describe('createSha256Hasher', () => {
  it('should hash incrementally', () => {
    const hasher = createSha256Hasher();
    hasher.update(Buffer.from('hello '));
    hasher.update(Buffer.from('world'));
    const result = hasher.digest();
    expect(result).toBe('b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9');
  });

  it('should match one-shot sha256 when streaming complete data', () => {
    const input = Buffer.from('streaming test data for comparison');
    const oneShot = sha256(input);

    const hasher = createSha256Hasher();
    hasher.update(input);
    const streaming = hasher.digest();

    expect(streaming).toBe(oneShot);
  });

  it('should handle empty updates', () => {
    const hasher = createSha256Hasher();
    hasher.update(Buffer.alloc(0));
    hasher.update(Buffer.alloc(0));
    expect(hasher.digest()).toBe(sha256(Buffer.alloc(0)));
  });

  it('should handle many small chunks', () => {
    const hasher = createSha256Hasher();
    for (let i = 0; i < 100; i++) {
      hasher.update(Buffer.from([i]));
    }
    const result = hasher.digest();
    expect(result).toHaveLength(64);
  });

  it('should throw if digest is called on an already-spent hasher (Node.js behavior)', () => {
    const hasher = createSha256Hasher();
    hasher.update(Buffer.from('test'));
    hasher.digest(); // first call succeeds
    // Node.js Hash does not allow digest() to be called twice
    expect(() => hasher.digest()).toThrow();
  });
});
