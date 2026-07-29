import { NextRequest } from 'next/server';
import { prisma } from '@pixel-vault/db';
import { apiError, apiSuccess, ApiErrorCodes } from '@/lib/api-error';

export async function PATCH(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const asset = await prisma.asset.findUnique({ where: { id: params.id } });
    if (!asset) {
      return apiError(ApiErrorCodes.NOT_FOUND, 'Asset not found', 404);
    }

    const updated = await prisma.asset.update({
      where: { id: params.id },
      data: { pinned: !asset.pinned },
    });

    return apiSuccess({ pinned: updated.pinned });
  } catch (error) {
    console.error('Pin toggle failed:', error instanceof Error ? error.message : error);
    return apiError(ApiErrorCodes.UPLOAD_FAILED, 'Failed to toggle pin', 500);
  }
}
