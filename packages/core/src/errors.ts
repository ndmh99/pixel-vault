export const ErrorCodes = {
  UNSUPPORTED_FORMAT: 'UNSUPPORTED_FORMAT',
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  DECODE_FAILED: 'DECODE_FAILED',
  TOO_MANY_FRAMES: 'TOO_MANY_FRAMES',
  PIXEL_LIMIT_EXCEEDED: 'PIXEL_LIMIT_EXCEEDED',
  STORAGE_WRITE_FAILED: 'STORAGE_WRITE_FAILED',
  MANIFEST_BUILD_FAILED: 'MANIFEST_BUILD_FAILED',
  UPLOAD_FAILED: 'UPLOAD_FAILED',
  MIME_MISMATCH: 'MIME_MISMATCH',
  NOT_FOUND: 'NOT_FOUND',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  RATE_LIMITED: 'RATE_LIMITED',
  OWNERSHIP_ERROR: 'OWNERSHIP_ERROR',
  PATH_TRAVERSAL: 'PATH_TRAVERSAL',
  TIMEOUT: 'TIMEOUT',
} as const;

export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes];

export class ProcessingError extends Error {
  public readonly code: ErrorCode;
  public readonly statusCode: number;

  constructor(code: ErrorCode, message: string, statusCode = 400) {
    super(message);
    this.name = 'ProcessingError';
    this.code = code;
    this.statusCode = statusCode;
  }

  toJSON() {
    return {
      error: this.code,
      message: this.message,
    };
  }
}
