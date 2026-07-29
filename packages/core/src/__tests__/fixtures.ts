/**
 * Test fixtures for image processing tests.
 * These are minimal valid images generated programmatically.
 */

import sharp from 'sharp';

/** A 1x1 red pixel PNG buffer */
export function createTestPng(): Promise<Buffer> {
  return sharp({
    create: {
      width: 1,
      height: 1,
      channels: 3,
      background: { r: 255, g: 0, b: 0 },
    },
  })
    .png()
    .toBuffer();
}

/** A 2x2 checkered PNG (top-left red, top-right green, bottom-left blue, bottom-right white) */
export function createCheckeredPng(): Promise<Buffer> {
  const channels = 4;
  const pixelData = Buffer.from([
    255, 0, 0, 255,   // red
    0, 255, 0, 255,   // green
    0, 0, 255, 255,   // blue
    255, 255, 255, 255, // white
  ]);
  return sharp(pixelData, {
    raw: { width: 2, height: 2, channels },
  })
    .png()
    .toBuffer();
}

/** A 1x1 red pixel JPEG buffer */
export function createTestJpeg(): Promise<Buffer> {
  return sharp({
    create: {
      width: 1,
      height: 1,
      channels: 3,
      background: { r: 255, g: 0, b: 0 },
    },
  })
    .jpeg()
    .toBuffer();
}

/** A 1x1 transparent pixel PNG (RGBA) */
export function createTransparentPng(): Promise<Buffer> {
  return sharp({
    create: {
      width: 1,
      height: 1,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .png()
    .toBuffer();
}

/** A small WebP image */
export function createTestWebp(): Promise<Buffer> {
  return sharp({
    create: {
      width: 2,
      height: 2,
      channels: 3,
      background: { r: 128, g: 128, b: 128 },
    },
  })
    .webp()
    .toBuffer();
}

/** A small GIF (2 frames) - WebP animated is tricky, so we use a static workaround */
export function createTestTiff(): Promise<Buffer> {
  return sharp({
    create: {
      width: 2,
      height: 2,
      channels: 3,
      background: { r: 64, g: 128, b: 192 },
    },
  })
    .tiff()
    .toBuffer();
}
