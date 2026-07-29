# Contributing to Pixel Vault

## Development Setup

### Prerequisites

- Node.js 20+
- npm 9+

### Quick Start (No Docker)

```bash
# 1. Install dependencies
npm install

# 2. Switch to SQLite schema + generate Prisma client
npm run db:use-sqlite

# 3. Start the dev server (inline processor, no worker needed)
npm run dev:lite
```

Visit **http://localhost:3000**.

### Full Stack (With Docker)

```bash
# 1. Start infrastructure: PostgreSQL 16, Redis 7, MinIO
docker compose up -d

# 2. Switch to PostgreSQL schema
npm run db:use-postgres

# 3. Run database migrations
npm run db:migrate -w packages/db

# 4. Start the dev server
npm run dev

# 5. In a separate terminal, start the worker
npm run dev -w workers/image-processor
```

### Database Configuration

The project uses Prisma with two schema variants:

- **SQLite** — for lightweight dev (no Docker needed)
- **PostgreSQL** — for full-stack dev and production

Switch between them with `npm run db:use-sqlite` or `npm run db:use-postgres`.

## Build and Test

```bash
# Build the web app
npm run build

# Run all unit tests
npm test

# Run tests in watch mode
npm run test:watch -w packages/core

# Run a specific test file
npx vitest run src/encoding/__tests__/base64.test.ts

# Lint
npm run lint

# Format code
npm run format
```

We have **150+ unit tests** across all core modules — encoding, hashing, image
processing, manifest building, chunking, format policies, and storage.

## Pull Request Process

### Branch Naming

Use kebab-case with a type prefix:

- `feat/` — new features (e.g., `feat/exif-orientation`)
- `fix/` — bug fixes (e.g., `fix/mime-detection-png`)
- `docs/` — documentation (e.g., `docs/api-reference`)
- `chore/` — maintenance (e.g., `chore/upgrade-deps`)

### Commit Style

We use conventional commit messages:

```
<type>(<scope>): <description>

[optional body]
```

Examples:
- `feat(core): add EXIF orientation support for JPEG`
- `fix(upload): handle empty file gracefully`
- `docs(api): document rate limiting headers`

### Before Submitting

- [ ] All tests pass (`npm test`)
- [ ] Lint passes (`npm run lint`)
- [ ] TypeScript compiles (`npx tsc --noEmit`)
- [ ] Code is formatted (`npm run format`)
- [ ] Changes are documented (if applicable)
- [ ] No breaking changes introduced (or clearly documented if so)

### PR Description

Your PR description should include:

- **Summary** — What does this change do and why?
- **Related issues** — Link to any related issues or discussions
- **Testing done** — What testing have you performed?
- **Screenshots** — For UI changes, include before/after screenshots

### Review Process

1. At least one maintainer review is required
2. Address all review comments
3. Keep the commit history clean — squash if needed
4. The reviewer will merge once approved

## Code of Conduct

Please note that this project adheres to the [Contributor Covenant](CODE_OF_CONDUCT.md).
By participating, you are expected to uphold this code.
