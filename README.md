<picture>
  <source media="(prefers-color-scheme: dark)" srcset="apps/web/public/icon.svg">
  <img alt="Pixel Vault" src="apps/web/public/icon.svg" width="96" height="96">
</picture>

# Pixel Vault

**Image preservation and archival platform for AI consumption.**

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-20%2B-339933?logo=node.js)](package.json)
[![TypeScript](https://img.shields.io/badge/typescript-5%2B-3178C6?logo=typescript)](tsconfig.json)
[![Next.js](https://img.shields.io/badge/next.js-14-000000?logo=nextdotjs)](apps/web/package.json)
[![Prisma](https://img.shields.io/badge/prisma-5-2D3748?logo=prisma)](packages/db/package.json)
[![Tests](https://img.shields.io/badge/tests-150%2B-success)](packages/core)

---

## Table of Contents

- [Why Pixel Vault](#why-pixel-vault)
- [Key Features](#key-features)
- [Architecture](#architecture)
- [Quick Start](#quick-start)
- [Project Structure](#project-structure)
- [API Overview](#api-overview)
- [Configuration](#configuration)
- [Testing](#testing)
- [Security](#security)
- [Deployment](#deployment)
- [License](#license)

---

## Why Pixel Vault

Most image platforms optimize for human viewing — compression, resizing, format conversion, lossy transcoding. This works for browsers and galleries, but fails when **machines** need to consume image data.

**Pixel Vault is built for the machine side of the pipeline.**

```
Human platform → JPEG at 80% quality  → ✓ looks fine
Pixel Vault    → exact bytes + SHA-256 → ✓ reconstructible
               → canonical RGBA8 raster → ✓ deterministic AI input
               → versioned manifest     → ✓ self-describing
```

The platform preserves image data at two levels:

| Level | What | Why |
|-------|------|-----|
| **1 — Exact original** | Raw file bytes, filename, MIME, SHA-256 | Source of truth. Reproduce or reprocess anytime. |
| **2 — Canonical raster** | Normalized RGBA8 pixel data | Deterministic input for downstream AI — no format parsing needed. |

Everything is packaged into a **versioned, self-describing manifest** that includes provenance, encoding, integrity hashes, and processing metadata. A downstream AI can reconstruct the image without ever guessing.

---

## Key Features

- **Byte-perfect preservation** — Original files stored as-is with SHA-256 integrity verification at every level (file, chunk, artifact).
- **Canonical raster decoding** — Optional deterministic RGBA8 pixel representation. Same input + same settings = same output, always.
- **Self-describing manifests** — Versioned JSON schema that documents structure, encoding, provenance, and processing history.
- **Multi-format export** — Base64 (default), Hex, and binary text encodings. Chunked payloads for large artifacts.
- **Background processing** — BullMQ-backed job queue with Redis. Decoding and manifest generation run in a dedicated worker.
- **Real-time progress** — Server-sent events stream job status to the browser during processing.
- **Format sniffing** — Content-type detection via magic bytes, not file extension. Prevents MIME mismatch attacks.
- **Retention lifecycle** — Automatic cleanup of unpinned assets with configurable retention window.
- **Dual storage** — Local filesystem for development, S3-compatible for production (AWS S3, Cloudflare R2, MinIO).
- **Dual database** — SQLite for zero-config dev, PostgreSQL for production scale.

---

## Architecture

```
┌──────────────┐     ┌──────────────────────────────────────┐
│   Browser    │     │          Next.js 14 (App Router)     │
│  (upload /   │────▶│  ┌──────────┐  ┌──────────────────┐  │
│   preview)   │     │  │ Routes   │  │  API Handlers    │  │
└──────────────┘     │  │ /assets  │  │ /api/uploads/*   │  │
                     │  │ /docs    │  │ /api/jobs/*      │  │
                     │  │ /settings│  │ /api/assets/*    │  │
                     │  └──────────┘  └──────────────────┘  │
                     └──────────┬───────────────────────────┘
                                │
         ┌──────────────────────┼──────────────────────┐
         ▼                      ▼                      ▼
┌─────────────────┐   ┌──────────────────┐   ┌──────────────────┐
│   Object Store  │   │   PostgreSQL     │   │      Redis       │
│ (S3 / MinIO /   │   │ (metadata, jobs, │   │ (queue, caching) │
│  local disk)    │   │  artifacts)      │   │                  │
│                 │   │                  │   │                  │
│ original files  │   │ assets           │   │ BullMQ job queue │
│ derived artif.  │   │ processing_jobs  │   │ SSE pub/sub      │
│ manifests       │   │ artifacts        │   │                  │
└─────────────────┘   └──────────────────┘   └──────────────────┘
                                │                      │
                                └──────────┬───────────┘
                                           ▼
                              ┌───────────────────────┐
                              │   Worker Service      │
                              │  (image-processor)    │
                              │                       │
                              │ decode → normalize →  │
                              │ chunk → manifest →    │
                              │ upload artifacts      │
                              └───────────────────────┘
```

### Processing pipeline

```
Upload → MIME verify → SHA-256 → Asset record → Queue job
                                                     │
                    ┌────────────────────────────────┘
                    ▼
          ┌──────────────────┐
          │  Worker picks up │
          │  job             │
          └─────────┬────────┘
                    ▼
          ┌──────────────────┐
          │ Load original    │
          │ bytes from store │
          └─────────┬────────┘
                    ▼
          ┌──────────────────┐
          │ Sniff format     │
          │ Extract metadata │
          └─────────┬────────┘
                    ▼
          ┌──────────────────┐
          │ Decode raster    │  ← optional (Level 2)
          │ Normalize pixels │
          └─────────┬────────┘
                    ▼
          ┌──────────────────┐
          │ Build manifest   │
          │ Upload artifacts │
          │ Mark job done    │
          └──────────────────┘
```

---

## Quick Start

### Prerequisites

- Node.js 20+
- npm 9+

### No Docker (SQLite + local storage)

```bash
# 1. Install dependencies
npm install

# 2. Switch to SQLite schema
npm run db:use-sqlite

# 3. Set up the database
DATABASE_URL="file:./dev.db" npx prisma db push -w packages/db

# 4. Start the dev server
npm run dev

# Or use the all-in-one shortcut:
npm run dev:lite
```

Visit **http://localhost:3000**. Upload an image, create a processing job — the inline processor runs automatically in dev mode, no worker needed.

### Full Stack (Docker)

```bash
# 1. Start infrastructure
docker compose up -d

# 2. Install dependencies
npm install

# 3. Switch to PostgreSQL schema
npm run db:use-postgres

# 4. Run database migrations
npm run db:migrate -w packages/db

# 5. Start the dev server
npm run dev

# 6. In a separate terminal, start the worker
npm run dev -w workers/image-processor
```

---

## Project Structure

```
pixel-vault/
├── apps/
│   └── web/                          # Next.js 14 App Router
│       ├── app/
│       │   ├── api/                  # 12 route handlers
│       │   ├── assets/[id]/          # Asset detail + job results
│       │   ├── docs/                 # Documentation pages
│       │   └── settings/             # User preferences
│       ├── components/
│       │   ├── brand/                # Logo, branding
│       │   ├── docs/                 # Doc UI components
│       │   ├── layout/               # App shell, header, page container
│       │   ├── upload/               # Drag-drop upload zone
│       │   ├── asset/                # Metadata, integrity, preview
│       │   ├── processing/           # Settings form, status chip
│       │   └── export/               # Manifest viewer
│       └── lib/
│           ├── theme/                # MUI design system
│           ├── fonts.ts              # Font configuration
│           └── inline-process.ts     # Dev-mode processor
│
├── packages/
│   ├── core/                         # Shared library
│   │   ├── src/
│   │   │   ├── encoding/             # Base64, Hex, Binary
│   │   │   ├── hashing/              # SHA-256 (single + streaming)
│   │   │   ├── image/                # MIME sniff, metadata, decode, chunking
│   │   │   └── manifest/             # Schema + builder
│   │   └── src/__tests__/            # 150+ unit tests
│   ├── db/                           # Prisma schema + client
│   │   ├── prisma/                   # SQLite + PostgreSQL schemas
│   │   └── src/
│   └── queue/                        # BullMQ job definitions
│       └── src/
│
├── workers/
│   └── image-processor/              # Standalone worker service
│       ├── src/
│       └── Dockerfile
│
├── docker-compose.yml                # PostgreSQL 16, Redis 7, MinIO
├── .env.example                      # Environment configuration
└── package.json                      # Workspace root
```

---

## API Overview

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/uploads/init` | Create upload session + signed URL |
| `POST` | `/api/uploads/complete` | Confirm upload, verify MIME + SHA-256 |
| `POST` | `/api/jobs` | Create a processing job |
| `GET` | `/api/jobs/[jobId]` | Get job status + artifacts |
| `GET` | `/api/jobs/[jobId]/events` | SSE stream for real-time progress |
| `GET` | `/api/assets` | List assets (paginated) |
| `GET` | `/api/assets/[id]` | Get asset details + jobs |
| `GET` | `/api/assets/[id]/manifest` | Get latest preservation manifest |
| `PATCH` | `/api/assets/[id]/pin` | Toggle pin (prevents retention cleanup) |
| `DELETE` | `/api/assets/[id]` | Delete asset + all artifacts |
| `GET` | `/api/artifacts/[artifactId]/download` | Signed download URL |
| `GET`/`PUT` | `/api/settings` | Read/write user preferences |
| `GET` | `/api/health` | Health check (DB connectivity) |

### Upload Flow

```
1. POST /api/uploads/init         → { fileName, mimeType, fileSizeBytes }
   Returns: { assetId, uploadUrl, objectKey }

2. PUT <uploadUrl>                → file bytes (direct to storage)

3. POST /api/uploads/complete     → { assetId }
   Server verifies: MIME type, SHA-256 hash, file size

4. POST /api/jobs                 → { assetId, settings }
   Job queued → worker processes → artifacts generated

5. GET /api/jobs/[jobId]/events   → SSE stream (real-time progress)
```

---

## Configuration

All configuration via environment variables. See [`.env.example`](.env.example) for defaults.

### Storage

| Variable | Default | Description |
|----------|---------|-------------|
| `STORAGE_PROVIDER` | `local` | `s3` or `local` |
| `S3_ENDPOINT` | `http://localhost:9000` | MinIO/S3 endpoint |
| `S3_REGION` | `us-east-1` | AWS region |
| `S3_BUCKET` | `pixel-vault` | S3 bucket name |
| `S3_ACCESS_KEY_ID` | — | S3 access key |
| `S3_SECRET_ACCESS_KEY` | — | S3 secret key |
| `LOCAL_STORAGE_DIR` | `./storage` | Local storage path |

### Database

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | `file:./dev.db` | PostgreSQL or SQLite connection string |
| `DIRECT_URL` | — | Direct connection for migrations (PostgreSQL) |

### Queue

| Variable | Default | Description |
|----------|---------|-------------|
| `REDIS_URL` | `redis://localhost:6379` | Redis connection |
| `WORKER_CONCURRENCY` | `2` | Parallel jobs per worker |
| `WORKER_JOB_TIMEOUT_MS` | `60000` | Per-job timeout (ms) |

### Rate Limiting

| Variable | Default | Description |
|----------|---------|-------------|
| `RATE_LIMIT_UPLOAD_RPM` | `100` | Upload requests/min/IP |

### Retention

| Variable | Default | Description |
|----------|---------|-------------|
| `RETENTION_DAYS` | `30` | Days before unpinned assets are cleaned up |
| `RETENTION_CRON` | `0 3 * * *` | Cleanup job schedule (cron) |

---

## Testing

```bash
# Run all unit tests
npm test

# Watch mode
npm run test:watch -w packages/core

# Specific test file
npx vitest run src/encoding/__tests__/base64.test.ts -w packages/core

# Coverage
npx vitest run --coverage -w packages/core
```

**150+ unit tests** across all core modules — encoding (base64, hex, binary), hashing (SHA-256), image processing (MIME sniff, metadata, decode, chunking), manifest building, format policies, and error handling.

---

## Security

- **MIME sniffing** — Content-type detection via magic bytes, never trusts file extensions.
- **Rate limiting** — Sliding window per IP with configurable thresholds.
- **Signed URLs** — Short TTL upload (15 min) and download (1 hour) URLs via S3 presigned.
- **Security headers** — X-Content-Type-Options, X-Frame-Options, CSP, and HSTS via Next.js middleware.
- **Input validation** — All API inputs validated with type checking and bounds enforcement.
- **Path traversal protection** — Local storage provider validates and normalizes all object keys.
- **Resource limits** — Max 100 MP pixels, 100 frames, 50 MB file size.
- **Worker isolation** — Image processing runs in a separate process with configurable timeout.
- **Decompression bomb protection** — Output size limits enforced before decode completes.

---

## Deployment

### Production Stack

| Component | Service |
|-----------|---------|
| Frontend / API | Vercel or Node.js host |
| Worker | Container runtime (ECS, Kubernetes, Nomad) |
| Database | PostgreSQL 16 |
| Queue | Redis 7 |
| Storage | S3-compatible (AWS S3, Cloudflare R2, MinIO) |

### Worker Docker

```bash
# Build
docker build -t pixel-vault-worker \
  -f workers/image-processor/Dockerfile .

# Run
docker run -d \
  -e DATABASE_URL="postgresql://..." \
  -e REDIS_URL="redis://..." \
  -e S3_ENDPOINT="https://s3.amazonaws.com" \
  -e S3_BUCKET="pixel-vault" \
  -e S3_ACCESS_KEY_ID="..." \
  -e S3_SECRET_ACCESS_KEY="..." \
  pixel-vault-worker
```

### Environment Variables (Production)

```bash
# Required
DATABASE_URL="postgresql://user:pass@host:5432/pixel-vault"
REDIS_URL="redis://user:pass@host:6379"
STORAGE_PROVIDER="s3"
S3_ENDPOINT="https://s3.amazonaws.com"
S3_BUCKET="pixel-vault"
S3_ACCESS_KEY_ID="..."
S3_SECRET_ACCESS_KEY="..."

# Optional
WORKER_CONCURRENCY=4
RETENTION_DAYS=90
RATE_LIMIT_UPLOAD_RPM=500
```

---

## License

[MIT](LICENSE) © 2026 Pixel Vault
