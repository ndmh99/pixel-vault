/**
 * Encode a buffer to a binary text string (e.g. "01010101").
 * Each byte becomes 8 characters of '0' or '1'.
 */
export function encodeBinary(buffer: Buffer): string {
  let result = '';
  for (let i = 0; i < buffer.length; i++) {
    result += buffer[i].toString(2).padStart(8, '0');
  }
  return result;
}

/**
 * Decode a binary text string back to a buffer.
 */
export function decodeBinary(encoded: string): Buffer {
  const clean = encoded.replace(/\s/g, '');
  const bytes: number[] = [];
  for (let i = 0; i < clean.length; i += 8) {
    const byteStr = clean.slice(i, i + 8);
    if (byteStr.length === 8) {
      bytes.push(parseInt(byteStr, 2));
    }
  }
  return Buffer.from(bytes);
}

/**
 * Estimate the binary text length of a buffer.
 * Each byte → 8 characters.
 */
export function estimateBinaryLength(byteLength: number): number {
  return byteLength * 8;
}
