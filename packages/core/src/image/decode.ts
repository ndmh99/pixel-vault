import sharp from 'sharp';
import { ProcessingError, ErrorCodes } from '../errors';

export interface DecodeSettings {
  /** Apply EXIF orientation to produce upright pixels (default: false) */
  applyExifOrientation: boolean;
  /** Color normalization: 'none' or 'srgb' (default: 'none') */
  colorNormalization: 'none' | 'srgb';
  /** Frame mode: 'first-frame' or 'all-frames' (default: 'first-frame') */
  frameMode: 'first-frame' | 'all-frames';
  /** Maximum pixel count (width * height). Default: 100 million */
  maxPixels: number;
  /** Maximum frame count for animated formats. Default: 100 */
  maxFrames: number;
  /** Decode timeout in ms. Default: 30000 */
  timeoutMs: number;
}

export const DEFAULT_DECODE_SETTINGS: DecodeSettings = {
  applyExifOrientation: false,
  colorNormalization: 'none',
  frameMode: 'first-frame',
  maxPixels: 100_000_000,
  maxFrames: 100,
  timeoutMs: 30_000,
};

export interface DecodedFrame {
  /** Frame index (0-based) */
  index: number;
  /** Width in pixels */
  width: number;
  /** Height in pixels */
  height: number;
  /** Raw RGBA8 pixel buffer */
  buffer: Buffer;
  /** Delay in ms (for animated formats, 0 for static) */
  delay?: number;
}

export interface DecodeResult {
  frames: DecodedFrame[];
  width: number;
  height: number;
  pixelFormat: 'rgba8';
  bitsPerChannel: 8;
  channelOrder: ['R', 'G', 'B', 'A'];
  rowOrder: 'top-to-bottom';
  pixelOrder: 'row-major';
  origin: 'top-left';
  alphaMode: 'straight';
  exifOrientationApplied: boolean;
  colorNormalization: 'none' | 'srgb';
  frameMode: 'first-frame' | 'all-frames';
  totalFrames: number;
}

/**
 * Decode an image buffer into canonical RGBA8 raster(s).
 * Supports single-frame (static images) and multi-frame (animated GIF/WebP).
 */
export async function decodeImage(
  buffer: Buffer,
  settings: Partial<DecodeSettings> = {}
): Promise<DecodeResult> {
  const opts = { ...DEFAULT_DECODE_SETTINGS, ...settings };

  // Determine dimensions first for pixel limit check
  const meta = await sharp(buffer).metadata();
  const width = meta.width ?? 0;
  const height = meta.height ?? 0;

  if (width * height > opts.maxPixels) {
    throw new ProcessingError(
      ErrorCodes.PIXEL_LIMIT_EXCEEDED,
      `Image dimensions (${width}x${height} = ${width * height} pixels) exceed limit of ${opts.maxPixels}`
    );
  }

  const pageCount = meta.pages ?? 1;
  if (pageCount > opts.maxFrames) {
    throw new ProcessingError(
      ErrorCodes.TOO_MANY_FRAMES,
      `Image has ${pageCount} frames, exceeding limit of ${opts.maxFrames}`
    );
  }

  const totalFrames = opts.frameMode === 'all-frames' ? pageCount : 1;

  const decodedFrames: DecodedFrame[] = [];

  for (let page = 0; page < totalFrames; page++) {
    let pipeline = sharp(buffer, { page });

    // Apply orientation if requested
    if (opts.applyExifOrientation) {
      pipeline = pipeline.rotate(); // Auto-orient based on EXIF
    }

    // Apply color normalization
    if (opts.colorNormalization === 'srgb') {
      pipeline = pipeline.toColorspace('srgb');
    }

    // Ensure RGBA with alpha premultiplication off (straight alpha)
    pipeline = pipeline.ensureAlpha().raw();

    const rawBuffer = await withTimeout(pipeline.toBuffer(), opts.timeoutMs);

    decodedFrames.push({
      index: page,
      width,
      height,
      buffer: rawBuffer,
    });
  }

  return {
    frames: decodedFrames,
    width,
    height,
    pixelFormat: 'rgba8',
    bitsPerChannel: 8,
    channelOrder: ['R', 'G', 'B', 'A'] as const,
    rowOrder: 'top-to-bottom',
    pixelOrder: 'row-major',
    origin: 'top-left',
    alphaMode: 'straight',
    exifOrientationApplied: opts.applyExifOrientation,
    colorNormalization: opts.colorNormalization,
    frameMode: opts.frameMode,
    totalFrames,
  };
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new ProcessingError(ErrorCodes.TIMEOUT, `Operation timed out after ${ms}ms`)), ms)
    ),
  ]);
}
