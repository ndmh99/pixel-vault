import { copyFileSync, existsSync, unlinkSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const prismaDir = resolve(__dirname, '..', 'prisma');

const postgresSchema = resolve(prismaDir, 'schema.postgres.prisma');
const activeSchema = resolve(prismaDir, 'schema.prisma');

if (!existsSync(postgresSchema)) {
  console.log('No PostgreSQL schema backup found — nothing to restore.');
  process.exit(0);
}

// Restore PostgreSQL schema as active
copyFileSync(postgresSchema, activeSchema);

// Remove the backup
unlinkSync(postgresSchema);

console.log('✓ Switched to PostgreSQL schema');

// Generate Prisma client
execSync('npx prisma generate', {
  cwd: resolve(__dirname, '..'),
  stdio: 'inherit',
});

console.log('✓ Prisma client generated for PostgreSQL');
