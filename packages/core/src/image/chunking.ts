import { createSha256Hasher } from '../hashing/sha256';

export interface ChunkDescriptor {
  index: number;
  byteOffset: number;
  byteLength: number;
  sha256: string;
}

export interface ChunkingResult {
  chunks: ChunkDescriptor[];
  totalBytes: number;
  chunkSize: number;
}

/**
 * Split a buffer into chunks of at most `chunkSize` bytes.
 * Each chunk is hashed independently for integrity verification.
 */
export function chunkBuffer(buffer: Buffer, chunkSize: number): ChunkingResult {
  const chunks: ChunkDescriptor[] = [];
  let offset = 0;

  while (offset < buffer.length) {
    const end = Math.min(offset + chunkSize, buffer.length);
    const slice = buffer.subarray(offset, end);
    const hasher = createSha256Hasher();
    hasher.update(slice);

    chunks.push({
      index: chunks.length,
      byteOffset: offset,
      byteLength: slice.length,
      sha256: hasher.digest(),
    });

    offset = end;
  }

  return {
    chunks,
    totalBytes: buffer.length,
    chunkSize,
  };
}
