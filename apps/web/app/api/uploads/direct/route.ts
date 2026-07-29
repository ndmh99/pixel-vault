import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@pixel-vault/db';
import { createStorageProvider } from '@pixel-vault/core';

/**
 * Direct upload endpoint for dev mode (local storage).
 * Browser cannot PUT to file:// URLs, so this endpoint accepts
 * the file bytes in the request body and writes them to local storage.
 */
export async function PUT(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const assetId = url.searchParams.get('assetId');
    if (!assetId) {
      return NextResponse.json(
        { error: 'VALIDATION_ERROR', message: 'assetId query param is required' },
        { status: 400 }
      );
    }

    const asset = await prisma.asset.findUnique({ where: { id: assetId } });
    if (!asset) {
      return NextResponse.json(
        { error: 'NOT_FOUND', message: 'Asset not found' },
        { status: 404 }
      );
    }

    const buffer = await request.arrayBuffer();
    const fileBuffer = Buffer.from(buffer);

    const storage = createStorageProvider();
    await storage.put(asset.objectKey, fileBuffer, asset.mimeType);

    return NextResponse.json({ success: true, assetId });
  } catch (error) {
    console.error('Direct upload failed:', error);
    return NextResponse.json(
      { error: 'UPLOAD_FAILED', message: 'Failed to upload file' },
      { status: 500 }
    );
  }
}
