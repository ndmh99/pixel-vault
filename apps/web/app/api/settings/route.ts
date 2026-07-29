import { NextRequest } from 'next/server';
import { prisma } from '@pixel-vault/db';
import { apiError, apiSuccess, ApiErrorCodes } from '@/lib/api-error';

export async function GET() {
  try {
    let settings = await prisma.settings.findFirst();
    if (!settings) {
      settings = await prisma.settings.create({ data: {} });
    }
    return apiSuccess({
      defaultEncoding: settings.defaultEncoding,
      defaultDecodeSettings: settings.defaultDecodeSettings,
      retentionDays: settings.retentionDays,
    });
  } catch (error) {
    console.error('Settings fetch failed:', error instanceof Error ? error.message : error);
    return apiError(ApiErrorCodes.UPLOAD_FAILED, 'Failed to fetch settings', 500);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return apiError(ApiErrorCodes.VALIDATION_ERROR, 'Invalid JSON body', 400);
    }

    let settings = await prisma.settings.findFirst();

    if (body.retentionDays !== undefined) {
      const retentionDays = Number(body.retentionDays);
      if (!Number.isInteger(retentionDays) || retentionDays < 1 || retentionDays > 365) {
        return apiError(
          ApiErrorCodes.VALIDATION_ERROR,
          'retentionDays must be an integer between 1 and 365',
          400
        );
      }
    }

    if (settings) {
      settings = await prisma.settings.update({
        where: { id: settings.id },
        data: {
          defaultEncoding: body.defaultEncoding ?? settings.defaultEncoding,
          defaultDecodeSettings: body.defaultDecodeSettings
            ? (typeof body.defaultDecodeSettings === 'string' ? body.defaultDecodeSettings : JSON.stringify(body.defaultDecodeSettings))
            : settings.defaultDecodeSettings,
          retentionDays: body.retentionDays ?? settings.retentionDays,
        },
      });
    } else {
      settings = await prisma.settings.create({
        data: {
          defaultEncoding: body.defaultEncoding ?? 'base64',
          defaultDecodeSettings: body.defaultDecodeSettings
            ? (typeof body.defaultDecodeSettings === 'string' ? body.defaultDecodeSettings : JSON.stringify(body.defaultDecodeSettings))
            : '{}',
          retentionDays: body.retentionDays ?? 30,
        },
      });
    }

    return apiSuccess({ success: true });
  } catch (error) {
    console.error('Settings update failed:', error instanceof Error ? error.message : error);
    return apiError(ApiErrorCodes.UPLOAD_FAILED, 'Failed to update settings', 500);
  }
}
