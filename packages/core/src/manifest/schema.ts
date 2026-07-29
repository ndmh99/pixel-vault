export interface ImagePreservationManifestV1 {
  format: 'image-preservation-v1';
  manifestVersion: 1;

  source: {
    assetId: string;
    originalFileName: string;
    mimeType: string;
    fileSizeBytes: number;
    sha256: string;
    uploadedAt: string;
  };

  originalFile: {
    included: boolean;
    encoding?: 'base64' | 'hex';
    byteLength?: number;
    sha256?: string;
    data?: string;
    objectUrl?: string;
  };

  containerMetadata: {
    exif?: Record<string, unknown> | null;
    iccProfile?: string | null;
    orientation?: number | null;
    animated?: boolean | null;
    frameCount?: number | null;
  };

  decodedRaster?: {
    included: boolean;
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
    frameMode: 'single-frame' | 'all-frames';
    encoding: 'base64' | 'hex' | 'binary';
    totalBytes: number;
    sha256: string;
    data?: string;
    objectUrl?: string;
    chunks?: Array<{
      index: number;
      byteOffset: number;
      byteLength: number;
      sha256: string;
      objectUrl?: string;
    }>;
  };

  frames?: Array<{
    index: number;
    width: number;
    height: number;
    encoding: 'base64' | 'hex' | 'binary';
    totalBytes: number;
    sha256: string;
    data?: string;
    objectUrl?: string;
  }>;

  preview: {
    thumbnailUrl?: string;
    sampleEncoding: 'base64' | 'hex' | 'binary';
    sampleData: string;
    sampleTruncated: boolean;
  };

  processing: {
    processorVersion: string;
    createdAt: string;
    deterministic: true;
    notes?: string[];
  };
}
