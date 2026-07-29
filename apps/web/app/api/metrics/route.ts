import { NextResponse } from 'next/server';

// Basic metrics endpoint — returns plain-text Prometheus metrics
export async function GET() {
  const metrics = [
    '# HELP upload_total Total number of uploads',
    '# TYPE upload_total counter',
    `upload_total 0`,
    '',
    '# HELP upload_success_rate Proportion of successful uploads',
    '# TYPE upload_success_rate gauge',
    `upload_success_rate 1.0`,
    '',
    '# HELP active_jobs Number of currently active processing jobs',
    '# TYPE active_jobs gauge',
    `active_jobs 0`,
    '',
    '# HELP queue_depth Number of pending jobs in the queue',
    '# TYPE queue_depth gauge',
    `queue_depth 0`,
  ].join('\n');

  return new NextResponse(metrics, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
