import { Typography, Alert } from '@mui/material';
import { CodeBlock } from '@/components/docs/code-block';

export default function DeploymentPage() {
  return (
    <>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Deployment
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Deploy Pixel Vault to production with the full stack: Next.js frontend, PostgreSQL, Redis,
        and S3-compatible storage.
      </Typography>

      <Alert severity="info" sx={{ mb: 3 }}>
        The dev mode (<code>DEV_MODE=true</code>) bypasses PostgreSQL, Redis, and MinIO — using SQLite
        and local storage instead. For production, set <code>DEV_MODE=false</code>.
      </Alert>

      <Typography variant="h5" fontWeight={600} gutterBottom>
        Production Stack
      </Typography>
      <Typography variant="body1" component="ul" sx={{ pl: 2 }}>
        <li><strong>Frontend / API:</strong> Next.js 14 (Vercel or any Node.js host)</li>
        <li><strong>Database:</strong> PostgreSQL 16 (RDS, Cloud SQL, or self-hosted)</li>
        <li><strong>Queue:</strong> Redis 7 (Upstash, ElastiCache, or self-hosted)</li>
        <li><strong>Storage:</strong> S3-compatible (AWS S3, Cloudflare R2, or MinIO)</li>
        <li><strong>Worker:</strong> Dedicated process running the image-processor service</li>
      </Typography>

      <Typography variant="h5" fontWeight={600} gutterBottom>
        Vercel Deployment
      </Typography>
      <Typography variant="body1" paragraph>
        The Next.js app deploys to Vercel as usual. Set environment variables in the Vercel dashboard:
      </Typography>
      <CodeBlock
        language="bash"
        code={`# Required — set in Vercel dashboard
DATABASE_URL="postgresql://..."
STORAGE_PROVIDER="s3"
S3_ENDPOINT="https://s3.amazonaws.com"
S3_BUCKET="pixel-vault"
S3_ACCESS_KEY="..."
S3_SECRET_KEY="..."
REDIS_URL="redis://..."
RETENTION_DAYS=30

# Important — disable dev mode
DEV_MODE=false`}
      />
      <Typography variant="body1" paragraph>
        The Vercel deployment handles the frontend and API routes. Processing jobs will be queued
        in Redis and wait for a worker to pick them up.
      </Typography>

      <Typography variant="h5" fontWeight={600} gutterBottom>
        Docker Worker
      </Typography>
      <Typography variant="body1" paragraph>
        The image processor worker runs as a standalone service. It processes jobs from the BullMQ
        queue and writes artifacts to storage:
      </Typography>
      <CodeBlock
        language="bash"
        code={`# Build the worker image
docker build -t pixel-vault-worker \\
  -f workers/image-processor/Dockerfile .

# Run with required env vars
docker run -d \\
  -e DATABASE_URL="postgresql://..." \\
  -e REDIS_URL="redis://..." \\
  -e S3_ENDPOINT="https://s3.amazonaws.com" \\
  -e S3_BUCKET="pixel-vault" \\
  -e S3_ACCESS_KEY="..." \\
  -e S3_SECRET_KEY="..." \\
  pixel-vault-worker`}
      />
      <Typography variant="body1" paragraph>
        For production, run the worker on ECS, Kubernetes, or any container runtime. Multiple workers
        can run in parallel (<code>WORKER_CONCURRENCY</code> per instance).
      </Typography>

      <Typography variant="h5" fontWeight={600} gutterBottom>
        Full Stack with Docker Compose
      </Typography>
      <Typography variant="body1" paragraph>
        For single-server production or staging, use Docker Compose to run everything:
      </Typography>
      <CodeBlock
        language="bash"
        code={`# Start all services
docker compose up -d

# PostgreSQL 16  → port 5432
# Redis 7       → port 6379  
# MinIO         → port 9000 (API), 9001 (Console)`}
      />
      <Typography variant="body1" paragraph>
        The worker is not included in the default Docker Compose setup. Run it separately or add it
        as an additional service in your <code>docker-compose.yml</code>.
      </Typography>

      <Typography variant="h5" fontWeight={600} gutterBottom>
        Security Checklist
      </Typography>
      <Typography variant="body1" component="ul" sx={{ pl: 2 }}>
        <li>Use strong, unique S3 credentials with least-privilege bucket policies</li>
        <li>Restrict database access to the application IP range</li>
        <li>Enable Redis authentication (AUTH) and TLS in transit</li>
        <li>Set a reasonable <code>RATE_LIMIT_UPLOAD_RPM</code> to prevent abuse</li>
        <li>Configure <code>RETENTION_DAYS</code> to match your data governance requirements</li>
        <li>Set <code>SENTRY_DSN</code> for error monitoring</li>
        <li>Use signed URLs with short TTLs (15 min upload, 1 hour download — handled automatically)</li>
      </Typography>
    </>
  );
}
