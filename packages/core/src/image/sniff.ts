import { fileTypeFromBuffer, fileTypeFromStream } from 'file-type';

/**
 * Detect MIME type from file buffer using magic bytes.
 * Returns null if the type cannot be determined.
 */
export async function sniffMimeFromBuffer(buffer: Buffer): Promise<string | null> {
  const result = await fileTypeFromBuffer(buffer);
  return result?.mime ?? null;
}

/**
 * Detect MIME type from a readable stream using magic bytes.
 * Accepts a Web API ReadableStream<Uint8Array> (e.g. from fetch Response.body).
 * Returns null if the type cannot be determined.
 */
export async function sniffMimeFromStream(stream: ReadableStream<Uint8Array>): Promise<string | null> {
  const result = await fileTypeFromStream(stream);
  return result?.mime ?? null;
}

/**
 * Supported image MIME types for the platform.
 */
export const SUPPORTED_IMAGE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/tiff',
  'image/avif',
  'image/heic',
  'image/heif',
]);

/**
 * Check if a MIME type is in the supported list.
 */
export function isSupportedImageMime(mime: string | null): boolean {
  return mime !== null && SUPPORTED_IMAGE_MIMES.has(mime);
}
