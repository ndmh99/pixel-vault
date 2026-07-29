import { Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material';

const ENV_VARS = [
  { variable: 'DEV_MODE', default: 'false', description: 'Use SQLite + inline processing + local storage (no Docker needed)' },
  { variable: 'DATABASE_URL', default: 'file:./dev.db', description: 'PostgreSQL or SQLite connection string', required: true },
  { variable: 'STORAGE_PROVIDER', default: 'local', description: 'Storage backend: local or s3' },
  { variable: 'S3_ENDPOINT', default: 'http://localhost:9000', description: 'S3-compatible endpoint URL' },
  { variable: 'S3_REGION', default: 'us-east-1', description: 'S3 region' },
  { variable: 'S3_BUCKET', default: 'pixel-vault', description: 'S3 bucket name' },
  { variable: 'S3_ACCESS_KEY', default: '—', description: 'S3 access key ID' },
  { variable: 'S3_SECRET_KEY', default: '—', description: 'S3 secret access key' },
  { variable: 'S3_FORCE_PATH_STYLE', default: 'false', description: 'Use path-style addressing (required for MinIO)' },
  { variable: 'LOCAL_STORAGE_DIR', default: './storage', description: 'Local file storage directory' },
  { variable: 'REDIS_URL', default: 'redis://localhost:6379', description: 'Redis connection string (for BullMQ)' },
  { variable: 'RATE_LIMIT_UPLOAD_RPM', default: '100', description: 'Upload requests per minute per IP' },
  { variable: 'WORKER_CONCURRENCY', default: '2', description: 'Parallel processing jobs per worker' },
  { variable: 'WORKER_JOB_TIMEOUT_MS', default: '60000', description: 'Per-job timeout in milliseconds' },
  { variable: 'RETENTION_DAYS', default: '30', description: 'Days before unpinned assets are cleaned up' },
  { variable: 'NEXT_PUBLIC_APP_URL', default: 'http://localhost:3000', description: 'Public app URL for signed URLs and CORS' },
  { variable: 'SENTRY_DSN', default: '—', description: 'Sentry error tracking DSN (optional)' },
];

export default function ConfigurationPage() {
  return (
    <>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Configuration
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        All configuration is via environment variables. Copy <code>.env.example</code> to <code>.env</code>
        and customize for your environment.
      </Typography>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Variable</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Default</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Required</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Description</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {ENV_VARS.map((v) => (
              <TableRow key={v.variable} hover>
                <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                  {v.variable}
                </TableCell>
                <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{v.default}</TableCell>
                <TableCell>{v.required ? '✓' : '—'}</TableCell>
                <TableCell>
                  <Typography variant="body2" color="text.secondary">
                    {v.description}
                  </Typography>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
}
