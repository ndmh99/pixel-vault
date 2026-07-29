/**
 * Encode a buffer to a hexadecimal string.
 */
export function encodeHex(buffer: Buffer): string {
  return buffer.toString('hex');
}

/**
 * Decode a hex string back to a buffer.
 */
export function decodeHex(encoded: string): Buffer {
  return Buffer.from(encoded, 'hex');
}

/**
 * Estimate the hex-encoded length of a buffer.
 * Each byte → 2 hex characters.
 */
export function estimateHexLength(byteLength: number): number {
  return byteLength * 2;
}
