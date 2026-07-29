import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@pixel-vault/db';
import { createStorageProvider } from '@pixel-vault/core';

/**
 * Stream artifact content directly to the client.
 * Works with any storage provider (local, S3, MinIO) because the
 * server reads from storage and pipes bytes through the response.
 * Avoids browser security restrictions on file:// URLs in window.open().
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: { artifactId: string } }
) {
  try {
    if (!params.artifactId || typeof params.artifactId !== 'string') {
      return NextResponse.json(
        { error: 'VALIDATION_ERROR', message: 'artifactId is required' },
        { status: 400 }
      );
    }

    const artifact = await prisma.artifact.findUnique({
      where: { id: params.artifactId },
    });

    if (!artifact) {
      return NextResponse.json(
        { error: 'NOT_FOUND', message: 'Artifact not found' },
        { status: 404 }
      );
    }

    const storage = createStorageProvider();
    const stream = await storage.get(artifact.objectKey);

    // Collect stream into a buffer for the Response
    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
      chunks.push(Buffer.from(chunk));
    }
    const buffer = Buffer.concat(chunks);

    // Derive a friendly filename from the artifact type
    const extension = artifact.contentType?.split('/').pop() ?? 'bin';
    const filename = `${artifact.type.toLowerCase()}.${extension}`;

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': artifact.contentType || 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': buffer.length.toString(),
        'Cache-Control': 'private, max-age=3600',
      },
    });
  } catch (error) {
    console.error(
      'Artifact content fetch failed:',
      error instanceof Error ? error.message : error
    );
    return NextResponse.json(
      { error: 'UPLOAD_FAILED', message: 'Failed to fetch artifact content' },
      { status: 500 }
    );
  }
}
