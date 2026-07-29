/**
 * Encode a buffer to Base64 string.
 */
export function encodeBase64(buffer: Buffer): string {
  return buffer.toString('base64');
}

/**
 * Decode a Base64 string back to a buffer.
 */
export function decodeBase64(encoded: string): Buffer {
  return Buffer.from(encoded, 'base64');
}

/**
 * Estimate the Base64-encoded length of a buffer.
 * Base64 encodes 3 bytes → 4 characters, rounded up.
 */
export function estimateBase64Length(byteLength: number): number {
  return Math.ceil(byteLength / 3) * 4;
}
