import { Typography } from '@mui/material';
import { ApiTable } from '@/components/docs/api-table';

const UPLOAD_ENDPOINTS = [
  { method: 'POST', path: '/api/uploads/init', description: 'Create upload session with signed URL' },
  { method: 'POST', path: '/api/uploads/complete', description: 'Confirm upload, verify MIME + SHA-256' },
  { method: 'POST', path: '/api/uploads/direct', description: 'Single-request upload for small files' },
];

const ASSET_ENDPOINTS = [
  { method: 'GET', path: '/api/assets', description: 'List assets (paginated)' },
  { method: 'GET', path: '/api/assets/[id]', description: 'Get asset details + processing jobs' },
  { method: 'GET', path: '/api/assets/[id]/manifest', description: 'Get latest preservation manifest' },
  { method: 'PATCH', path: '/api/assets/[id]/pin', description: 'Toggle pin (prevents retention cleanup)' },
  { method: 'DELETE', path: '/api/assets/[id]', description: 'Delete asset + all artifacts' },
];

const JOB_ENDPOINTS = [
  { method: 'POST', path: '/api/jobs', description: 'Create a processing job' },
  { method: 'GET', path: '/api/jobs/[jobId]', description: 'Get job status + generated artifacts' },
  { method: 'GET', path: '/api/jobs/[jobId]/events', description: 'SSE stream for real-time job progress' },
];

const ARTIFACT_ENDPOINTS = [
  { method: 'GET', path: '/api/artifacts/[artifactId]/download', description: 'Get signed download URL' },
  { method: 'GET', path: '/api/artifacts/[artifactId]/content', description: 'Get raw artifact content' },
];

const MISC_ENDPOINTS = [
  { method: 'GET', path: '/api/settings', description: 'Read user preferences' },
  { method: 'PUT', path: '/api/settings', description: 'Update user preferences' },
  { method: 'GET', path: '/api/health', description: 'Health check (DB connectivity)' },
];

export default function ApiPage() {
  return (
    <>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        API Reference
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Complete API reference for the Pixel Vault preservation platform. All endpoints return JSON.
      </Typography>

      <Typography variant="h5" fontWeight={600} gutterBottom id="uploads">
        Uploads
      </Typography>
      <ApiTable endpoints={UPLOAD_ENDPOINTS} />

      <Typography variant="h5" fontWeight={600} gutterBottom id="assets" sx={{ mt: 4 }}>
        Assets
      </Typography>
      <ApiTable endpoints={ASSET_ENDPOINTS} />

      <Typography variant="h5" fontWeight={600} gutterBottom id="jobs" sx={{ mt: 4 }}>
        Processing Jobs
      </Typography>
      <ApiTable endpoints={JOB_ENDPOINTS} />

      <Typography variant="h5" fontWeight={600} gutterBottom id="artifacts" sx={{ mt: 4 }}>
        Artifacts
      </Typography>
      <ApiTable endpoints={ARTIFACT_ENDPOINTS} />

      <Typography variant="h5" fontWeight={600} gutterBottom id="misc" sx={{ mt: 4 }}>
        Settings &amp; Health
      </Typography>
      <ApiTable endpoints={MISC_ENDPOINTS} />
    </>
  );
}
