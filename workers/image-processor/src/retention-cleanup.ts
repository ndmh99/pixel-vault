import { prisma } from '@pixel-vault/db';
import { createStorageProvider } from '@pixel-vault/core';
import { createLogger } from './logger';

const logger = createLogger('retention-cleanup');

export async function processRetentionCleanup() {
  const settings = await prisma.settings.findFirst();
  const retentionDays = settings?.retentionDays ?? 30;
  const cutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000);

  logger.info({ retentionDays, cutoff: cutoff.toISOString() }, 'Running retention cleanup');

  const expiredAssets = await prisma.asset.findMany({
    where: {
      pinned: false,
      createdAt: { lte: cutoff },
    },
    include: { artifacts: true },
  });

  logger.info({ count: expiredAssets.length }, 'Found expired assets');

  const storage = createStorageProvider();
  let totalDeleted = 0;

  for (const asset of expiredAssets) {
    try {
      // Collect all storage keys
      const keys = [
        asset.objectKey,
        ...asset.artifacts.map((a) => a.objectKey),
      ];

      // Delete from storage
      await Promise.allSettled(keys.map((key) => storage.delete(key)));

      // Delete from database (cascade)
      await prisma.asset.delete({ where: { id: asset.id } });

      totalDeleted += keys.length;
      logger.info({ assetId: asset.id, keysDeleted: keys.length }, 'Asset cleaned up');
    } catch (err) {
      logger.error({ assetId: asset.id, error: (err as Error).message }, 'Failed to clean up asset');
    }
  }

  logger.info({ assetsDeleted: expiredAssets.length, keysDeleted: totalDeleted }, 'Retention cleanup complete');
}
