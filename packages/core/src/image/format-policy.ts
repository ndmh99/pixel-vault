/**
 * Describes what level of preservation a format supports.
 */
export type PreservationLevel = 'bytes-only' | 'single-frame' | 'multi-frame';

export interface FormatPolicy {
  mimeType: string;
  extensions: string[];
  preservationLevel: PreservationLevel;
  /** Phase in which this format is supported (1, 2, or 3) */
  phase: 1 | 2 | 3;
  /** Whether this format requires runtime detection (HEIC) */
  conditional: boolean;
}

/**
 * Format policy map — defines preservation capabilities per image format.
 */
export const FORMAT_POLICIES: FormatPolicy[] = [
  {
    mimeType: 'image/png',
    extensions: ['.png'],
    preservationLevel: 'single-frame',
    phase: 1,
    conditional: false,
  },
  {
    mimeType: 'image/jpeg',
    extensions: ['.jpg', '.jpeg'],
    preservationLevel: 'single-frame',
    phase: 1,
    conditional: false,
  },
  {
    mimeType: 'image/webp',
    extensions: ['.webp'],
    preservationLevel: 'multi-frame',
    phase: 1,
    conditional: false,
  },
  {
    mimeType: 'image/gif',
    extensions: ['.gif'],
    preservationLevel: 'multi-frame',
    phase: 1,
    conditional: false,
  },
  {
    mimeType: 'image/tiff',
    extensions: ['.tiff', '.tif'],
    preservationLevel: 'single-frame',
    phase: 2,
    conditional: false,
  },
  {
    mimeType: 'image/avif',
    extensions: ['.avif'],
    preservationLevel: 'single-frame',
    phase: 3,
    conditional: false,
  },
  {
    mimeType: 'image/heic',
    extensions: ['.heic'],
    preservationLevel: 'single-frame',
    phase: 3,
    conditional: true,
  },
  {
    mimeType: 'image/heif',
    extensions: ['.heif'],
    preservationLevel: 'single-frame',
    phase: 3,
    conditional: true,
  },
];

/**
 * Look up format policy by MIME type.
 */
export function getFormatPolicy(mimeType: string): FormatPolicy | undefined {
  return FORMAT_POLICIES.find((p) => p.mimeType === mimeType);
}

/**
 * Get the preservation level for a given MIME type.
 */
export function getPreservationLevel(mimeType: string): PreservationLevel {
  return getFormatPolicy(mimeType)?.preservationLevel ?? 'bytes-only';
}
