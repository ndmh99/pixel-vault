import { Typography } from '@mui/material';
import { CodeBlock } from '@/components/docs/code-block';

export default function QuickstartPage() {
  return (
    <>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Quickstart
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Get Pixel Vault running locally in minutes and upload your first image.
      </Typography>

      <Typography variant="h5" fontWeight={600} gutterBottom>
        Prerequisites
      </Typography>
      <Typography variant="body1" paragraph>
        Node.js 20+ is the only requirement for development mode. No Docker, PostgreSQL, or Redis needed.
      </Typography>

      <Typography variant="h5" fontWeight={600} gutterBottom>
        Quick Start (no Docker)
      </Typography>
      <Typography variant="body1" paragraph>
        The fastest way to get started uses SQLite and local file storage — everything runs inside Next.js:
      </Typography>
      <CodeBlock
        language="bash"
        code={`# Install dependencies
npm install

# Switch to SQLite schema
npm run db:use-sqlite

# Push schema to dev database
DATABASE_URL="file:./dev.db" npx prisma db push -w packages/db

# Start the dev server
npm run dev`}
      />
      <Typography variant="body1" paragraph>
        Or use the single shortcut:
      </Typography>
      <CodeBlock language="bash" code="npm run dev:lite" />
      <Typography variant="body1" paragraph>
        Visit <strong>http://localhost:3000</strong> and upload an image through the browser.
      </Typography>

      <Typography variant="h5" fontWeight={600} gutterBottom>
        Your First Upload
      </Typography>
      <Typography variant="body1" paragraph>
        Once the server is running:
      </Typography>
      <Typography variant="body1" component="ol" sx={{ pl: 2 }}>
        <li>Open <strong>http://localhost:3000</strong> in your browser</li>
        <li>Drag and drop an image onto the upload zone (PNG, JPEG, WebP, or GIF)</li>
        <li>The system will upload, verify MIME type, and compute SHA-256</li>
        <li>A processing job starts automatically — the raster decode and manifest build</li>
        <li>View the result: preview, metadata, integrity hashes, and export options</li>
      </Typography>

      <Typography variant="h5" fontWeight={600} gutterBottom>
        Full Stack (with Docker)
      </Typography>
      <Typography variant="body1" paragraph>
        For production-like environments with PostgreSQL, Redis, and MinIO:
      </Typography>
      <CodeBlock
        language="bash"
        code={`# Start infrastructure
docker compose up -d

# Switch to PostgreSQL schema
npm run db:use-postgres

# Run database migrations
npm run db:migrate -w packages/db

# Start dev server
npm run dev

# In another terminal, start the worker
npm run dev -w workers/image-processor`}
      />
    </>
  );
}
