import { createHash } from 'node:crypto';

/**
 * Compute SHA-256 hash of a buffer.
 * Uses Node.js built-in crypto for streaming-capable hashing.
 */
export function sha256(buffer: Buffer): string {
  return createHash('sha256').update(buffer).digest('hex');
}

/**
 * Create a streaming SHA-256 hasher.
 * Each write updates the internal state; finalize with `.digest()`.
 */
export function createSha256Hasher() {
  const hash = createHash('sha256');
  return {
    update(chunk: Buffer): void {
      hash.update(chunk);
    },
    digest(): string {
      return hash.digest('hex');
    },
  };
}
