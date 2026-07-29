import { NextResponse } from 'next/server';

/**
 * Standard error codes used across all API routes.
 */
export const ApiErrorCodes = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  UPLOAD_FAILED: 'UPLOAD_FAILED',
  MIME_MISMATCH: 'MIME_MISMATCH',
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  RATE_LIMITED: 'RATE_LIMITED',
  MANIFEST_BUILD_FAILED: 'MANIFEST_BUILD_FAILED',
} as const;

type ApiErrorCode = (typeof ApiErrorCodes)[keyof typeof ApiErrorCodes];

/**
 * Create a standardized error response.
 * Never leaks internal error details (stack traces, internal paths).
 */
export function apiError(
  code: ApiErrorCode,
  message: string,
  status: number,
  meta?: Record<string, unknown>
) {
  return NextResponse.json(
    {
      error: code,
      message,
      ...(meta ? { meta } : {}),
    },
    { status }
  );
}

/**
 * Create a standardized success response.
 */
export function apiSuccess<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

/**
 * Wrap an API route handler with consistent error handling.
 * Logs the error server-side but returns a sanitized message to the client.
 */
export function withErrorHandler(handler: () => Promise<NextResponse>): Promise<NextResponse> {
  return handler().catch((error) => {
    console.error('API Error:', error instanceof Error ? error.message : error);
    return apiError(
      ApiErrorCodes.UPLOAD_FAILED,
      'An unexpected error occurred',
      500
    );
  });
}
