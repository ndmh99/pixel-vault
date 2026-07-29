import { prisma } from '@pixel-vault/db';

interface JobSnapshot {
  status: string;
  progress: number;
  errorCode: string | null;
  errorMessage: string | null;
  completedAt: string | null;
}

/**
 * SSE endpoint that streams job progress updates.
 * Polls the database every 2s and sends events when the job changes.
 */
export async function GET(
  _request: Request,
  { params }: { params: { jobId: string } }
) {
  // Create a readable stream for SSE
  const stream = new ReadableStream({
    async start(controller) {
      let lastSnapshot: string | null = null;
      let aborted = false;

      // Send initial connection event
      controller.enqueue(new TextEncoder().encode('event: connected\ndata: {}\n\n'));

      const pollInterval = setInterval(async () => {
        if (aborted) return;

        try {
          const job = await prisma.processingJob.findUnique({
            where: { id: params.jobId },
          });

          if (!job) {
            controller.enqueue(
              new TextEncoder().encode(`event: error\ndata: ${JSON.stringify({ message: 'Job not found' })}\n\n`)
            );
            cleanup();
            return;
          }

          const snapshot: JobSnapshot = {
            status: job.status,
            progress: job.progress,
            errorCode: job.errorCode,
            errorMessage: job.errorMessage,
            completedAt: job.completedAt?.toISOString() ?? null,
          };

          const serialized = JSON.stringify(snapshot);

          // Only send if the state changed
          if (serialized !== lastSnapshot) {
            lastSnapshot = serialized;
            controller.enqueue(
              new TextEncoder().encode(`event: progress\ndata: ${serialized}\n\n`)
            );

            // If job is in a terminal state, close the connection
            if (job.status === 'COMPLETED' || job.status === 'FAILED') {
              controller.enqueue(
                new TextEncoder().encode(`event: done\ndata: {}\n\n`)
              );
              cleanup();
            }
          }
        } catch (err) {
          console.error('SSE poll error:', err);
          controller.enqueue(
            new TextEncoder().encode(
              `event: error\ndata: ${JSON.stringify({ message: 'Polling error' })}\n\n`
            )
          );
        }
      }, 2000);

      function cleanup() {
        aborted = true;
        clearInterval(pollInterval);
        try {
          controller.close();
        } catch {
          // Already closed
        }
      }

      // Handle client disconnect
      const reader = _request.signal?.addEventListener?.('abort', cleanup);
      // Fallback: check signal directly
      if ((_request as any).signal) {
        (_request as Request).signal.addEventListener('abort', cleanup);
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}
