import { AppShell } from '@/components/layout/app-shell';
import { PageContainer } from '@/components/layout/page-container';
import { AssetDetail } from './asset-detail';

export default function AssetDetailPage({ params }: { params: { id: string } }) {
  return (
    <AppShell>
      <PageContainer maxWidth="md">
        <AssetDetail assetId={params.id} />
      </PageContainer>
    </AppShell>
  );
}
