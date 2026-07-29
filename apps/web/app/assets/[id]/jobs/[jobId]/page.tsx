import { AppShell } from '@/components/layout/app-shell';
import { PageContainer } from '@/components/layout/page-container';
import { ResultView } from './result-view';

export default function ResultPage({
  params,
}: {
  params: { id: string; jobId: string };
}) {
  return (
    <AppShell>
      <PageContainer maxWidth="md">
        <ResultView assetId={params.id} jobId={params.jobId} />
      </PageContainer>
    </AppShell>
  );
}
