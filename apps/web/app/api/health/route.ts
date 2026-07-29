import { NextResponse } from 'next/server';
import { prisma } from '@pixel-vault/db';

export async function GET() {
  const status: Record<string, 'ok' | 'error'> = {};
  const details: Record<string, string> = {};

  // Database check
  try {
    await prisma.$queryRaw`SELECT 1`;
    status.database = 'ok';
  } catch (e) {
    status.database = 'error';
    details.database = e instanceof Error ? e.message : 'Unknown error';
  }

  const allOk = Object.values(status).every((s) => s === 'ok');

  return NextResponse.json(
    {
      status: allOk ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      checks: status,
      details,
    },
    { status: allOk ? 200 : 503 }
  );
}
