import sharp from 'sharp';

export interface ImageMetadata {
  width: number;
  height: number;
  format: string;
  channels: number;
  hasAlpha: boolean;
  space?: string;
  /** EXIF orientation tag (1-8). 1 = normal, undefined if missing. */
  orientation?: number;
  /** Whether the image is animated (GIF/WebP) */
  isAnimated?: boolean;
  /** Number of frames (only meaningful for animated formats) */
  frameCount?: number;
  /** Whether an ICC profile was detected */
  hasIccProfile?: boolean;
  /** Raw EXIF data (if ExifTool was used) */
  exif?: Record<string, unknown>;
}

/**
 * Extract basic metadata from an image buffer using Sharp.
 * Handles dimensions, format, channels, alpha, orientation, and animation detection.
 */
export async function extractMetadata(buffer: Buffer): Promise<ImageMetadata> {
  const meta = await sharp(buffer).metadata();

  return {
    width: meta.width ?? 0,
    height: meta.height ?? 0,
    format: meta.format ?? 'unknown',
    channels: meta.channels ?? 0,
    hasAlpha: meta.hasAlpha ?? false,
    space: meta.space,
    orientation: meta.orientation ?? undefined,
    isAnimated: meta.pages ? meta.pages > 1 : undefined,
    frameCount: meta.pages ?? undefined,
    hasIccProfile: meta.icc !== undefined,
  };
}

/**
 * Try to extract rich EXIF metadata.
 * Returns null if EXIF is not available.
 */
export async function extractExif(buffer: Buffer): Promise<Record<string, unknown> | null> {
  try {
    const meta = await sharp(buffer).metadata();
    if (meta.exif) {
      // Sharp returns raw EXIF buffer; we return presence info
      // Full EXIF parsing would require exiftool-vendored
      return { exifPresent: true, exifSize: meta.exif.length };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Extract ICC profile info from an image buffer.
 */
export async function extractIccProfile(buffer: Buffer): Promise<string | null> {
  try {
    const meta = await sharp(buffer).metadata();
    if (meta.icc) {
      return `sRGB-like (${meta.icc.length} bytes)`;
    }
    return null;
  } catch {
    return null;
  }
}
