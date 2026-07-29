# Changelog

## [v0.0.1] — 2026-07-29

### Initial Release

Pixel Vault is a distributed image preservation and archival platform purpose-built for AI consumption. Unlike conventional image platforms that optimize for human viewing, Pixel Vault preserves exact original byte content, generates canonical decoded raster representations, and packages everything into verifiable, self-describing manifests.

---

### Highlights

- **Byte-perfect preservation** — Original files stored as-is with SHA-256 integrity verification at file, chunk, and artifact levels.
- **Canonical raster decoding** — Deterministic RGBA8 pixel representation for consistent downstream AI consumption.
- **Self-describing manifests** — Versioned JSON schema documenting provenance, encoding, and processing history.
- **Background processing** — BullMQ-backed job queue with dedicated worker for decode, manifest generation, and artifact upload.
- **150+ unit tests** across all core modules with full coverage for encoding, hashing, image processing, and manifest building.

### Features

#### Core Platform

| Area | Details |
|------|---------|
| **Upload** | Direct-to-storage upload via signed URLs. MIME verification via magic bytes, not extension. SHA-256 computed server-side. |
| **Processing** | Background job queue (BullMQ + Redis). Configurable decode settings: EXIF orientation, animation handling, pixel format. |
| **Storage** | Dual provider — local filesystem for development, S3-compatible for production (AWS S3, Cloudflare R2, MinIO). |
| **Database** | Prisma ORM with dual dialect — SQLite for zero-config dev, PostgreSQL for production. Migration scripts included. |
| **Worker isolation** | Processing runs in a separate containerized service with configurable concurrency and timeout. |

#### Web Application

- **Next.js 14 App Router** with server components and API route handlers
- **Material UI design system** with dark mode support and CSS theme variables
- **Asset management** — upload, preview, metadata inspection, integrity verification
- **Real-time progress** — SSE streaming for job status updates during processing
- **Document upload flow** — init → signed URL → PUT → complete verification
- **Processing dashboard** — job creation with configurable settings
- **Export functionality** — manifest viewer, artifact download
- **Settings page** — user preferences for encoding, storage, retention

#### Core Library (`packages/core`)

- **Encoding** — Base64, Hex, and Binary encode/decode with roundtrip verification
- **Hashing** — Single-pass and streaming SHA-256 computation
- **Image processing** — MIME sniffing, metadata extraction, pixel decode, format policy enforcement
- **Manifest generation** — Versioned schema builder with full provenance tracking
- **Chunking** — Automatic payload segmentation for large artifacts

#### Infrastructure

- **Docker Compose** — PostgreSQL 16, Redis 7, MinIO one-command setup
- **CI/CD** — GitHub Actions workflow for test + build + release
- **Dependabot** — Automated dependency updates configured
- **Docker worker** — `workers/image-processor/Dockerfile` for containerized deployment

### Supported Formats

| Format | Preservation Level | Phase |
|--------|-------------------|-------|
| PNG    | Single-frame raster | 1     |
| JPEG   | Single-frame raster | 1     |
| WebP   | Multi-frame raster | 1     |
| GIF    | Multi-frame raster | 1     |
| TIFF   | Single-frame raster | 2     |
| AVIF   | Single-frame raster | 3     |
| HEIC/HEIF | Single-frame raster | 3     |

### Configuration

Key environment variables available at launch:

| Variable | Default | Purpose |
|----------|---------|---------|
| `STORAGE_PROVIDER` | `local` | Storage backend (`s3` or `local`) |
| `DATABASE_URL` | `file:./dev.db` | Database connection string |
| `REDIS_URL` | `redis://localhost:6379` | Redis for job queue |
| `RETENTION_DAYS` | `30` | Asset retention window |
| `WORKER_CONCURRENCY` | `2` | Parallel job processing |
| `RATE_LIMIT_UPLOAD_RPM` | `100` | Upload rate limit per IP |

### Architecture

```
Browser → Next.js 14 App Router → S3/MinIO storage
                                → PostgreSQL (metadata)
                                → Redis (job queue)
                                → Worker service (decode + manifest)
```

- **Frontend/API**: Next.js 14 App Router with server components
- **Worker**: Isolated containerized service with configurable resources
- **Database**: PostgreSQL 16 with Prisma ORM (SQLite for dev)
- **Queue**: BullMQ on Redis 7
- **Storage**: S3-compatible object storage

### Getting Started

```bash
# Quick start (SQLite, no Docker)
npm install && npm run db:use-sqlite
DATABASE_URL="file:./dev.db" npx prisma db push -w packages/db
npm run dev

# Full stack (Docker)
docker compose up -d
npm install && npm run db:use-postgres
npm run db:migrate -w packages/db
npm run dev
# In separate terminal:
npm run dev -w workers/image-processor
```

### Deployment

- **Frontend/API**: Vercel or any Node.js host
- **Worker**: Container runtime (ECS, Kubernetes, Nomad)
- **Database**: PostgreSQL 16
- **Queue**: Redis 7
- **Storage**: S3-compatible (AWS S3, Cloudflare R2, MinIO)

### Documentation

- [`README.md`](README.md) — Full project documentation
- [`DESIGN.md`](DESIGN.md) — MUI design system reference
- [`PLAN.md`](PLAN.md) — Product architecture and roadmap
- [`CONTRIBUTING.md`](CONTRIBUTING.md) — Contribution guidelines
- [`SECURITY.md`](SECURITY.md) — Security policies

### License

MIT — see [`LICENSE`](LICENSE)

---

*Full commit history available at [`e1e3101`](https://github.com/ndmh99/pixel-vault/commit/e1e31010597ef905a06c2eac72625aec9ca2fdef)*
