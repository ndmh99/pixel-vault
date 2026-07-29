import { describe, it, expect } from 'vitest';
import { ProcessingError, ErrorCodes } from '../errors';

describe('ErrorCodes', () => {
  it('should have all expected error codes', () => {
    expect(ErrorCodes.UNSUPPORTED_FORMAT).toBe('UNSUPPORTED_FORMAT');
    expect(ErrorCodes.FILE_TOO_LARGE).toBe('FILE_TOO_LARGE');
    expect(ErrorCodes.DECODE_FAILED).toBe('DECODE_FAILED');
    expect(ErrorCodes.TOO_MANY_FRAMES).toBe('TOO_MANY_FRAMES');
    expect(ErrorCodes.PIXEL_LIMIT_EXCEEDED).toBe('PIXEL_LIMIT_EXCEEDED');
    expect(ErrorCodes.STORAGE_WRITE_FAILED).toBe('STORAGE_WRITE_FAILED');
    expect(ErrorCodes.MANIFEST_BUILD_FAILED).toBe('MANIFEST_BUILD_FAILED');
    expect(ErrorCodes.UPLOAD_FAILED).toBe('UPLOAD_FAILED');
    expect(ErrorCodes.MIME_MISMATCH).toBe('MIME_MISMATCH');
    expect(ErrorCodes.NOT_FOUND).toBe('NOT_FOUND');
    expect(ErrorCodes.VALIDATION_ERROR).toBe('VALIDATION_ERROR');
    expect(ErrorCodes.RATE_LIMITED).toBe('RATE_LIMITED');
    expect(ErrorCodes.OWNERSHIP_ERROR).toBe('OWNERSHIP_ERROR');
    expect(ErrorCodes.PATH_TRAVERSAL).toBe('PATH_TRAVERSAL');
    expect(ErrorCodes.TIMEOUT).toBe('TIMEOUT');
  });

  it('should be a const object with readonly values', () => {
    // Type-level check: ErrorCodes is `as const`
    const codes = Object.values(ErrorCodes);
    expect(codes).toHaveLength(15);
    expect(codes.every((c) => typeof c === 'string')).toBe(true);
  });
});

describe('ProcessingError', () => {
  it('should create an error with code and message', () => {
    const error = new ProcessingError(ErrorCodes.FILE_TOO_LARGE, 'File exceeds 50MB');
    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(ProcessingError);
    expect(error.name).toBe('ProcessingError');
    expect(error.code).toBe('FILE_TOO_LARGE');
    expect(error.message).toBe('File exceeds 50MB');
    expect(error.statusCode).toBe(400);
  });

  it('should accept a custom status code', () => {
    const error = new ProcessingError(ErrorCodes.NOT_FOUND, 'Asset not found', 404);
    expect(error.statusCode).toBe(404);
  });

  it('should default statusCode to 400', () => {
    const error = new ProcessingError(ErrorCodes.DECODE_FAILED, 'Decode failed');
    expect(error.statusCode).toBe(400);
  });

  it('should serialize to JSON with toJSON', () => {
    const error = new ProcessingError(ErrorCodes.VALIDATION_ERROR, 'Invalid input');
    const json = error.toJSON();
    expect(json).toEqual({
      error: 'VALIDATION_ERROR',
      message: 'Invalid input',
    });
  });

  it('should be throwable and catchable by code', () => {
    try {
      throw new ProcessingError(ErrorCodes.TIMEOUT, 'Timed out', 408);
    } catch (err) {
      expect(err).toBeInstanceOf(ProcessingError);
      if (err instanceof ProcessingError) {
        expect(err.code).toBe('TIMEOUT');
        expect(err.statusCode).toBe(408);
      }
    }
  });

  it('should preserve stack trace', () => {
    const error = new ProcessingError(ErrorCodes.DECODE_FAILED, 'test');
    expect(error.stack).toBeDefined();
    expect(error.stack).toContain('ProcessingError');
  });
});
