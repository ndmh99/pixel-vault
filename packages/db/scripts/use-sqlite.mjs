import { copyFileSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const prismaDir = resolve(__dirname, '..', 'prisma');

const sqliteSchema = resolve(prismaDir, 'schema.sqlite.prisma');
const postgresSchema = resolve(prismaDir, 'schema.postgres.prisma');
const activeSchema = resolve(prismaDir, 'schema.prisma');

// Back up current schema if it's PostgreSQL
if (existsSync(activeSchema) && !existsSync(postgresSchema)) {
  copyFileSync(activeSchema, postgresSchema);
}

// Copy SQLite schema as active
copyFileSync(sqliteSchema, activeSchema);

console.log('✓ Switched to SQLite schema');

// Generate Prisma client
execSync('npx prisma generate', {
  cwd: resolve(__dirname, '..'),
  stdio: 'inherit',
});

console.log('✓ Prisma client generated for SQLite');
