'use client';

import { useEffect, useRef, useCallback } from 'react';

export interface JobEventSnapshot {
  status: string;
  progress: number;
  errorCode: string | null;
  errorMessage: string | null;
  completedAt: string | null;
}

interface UseJobEventsOptions {
  onProgress?: (snapshot: JobEventSnapshot) => void;
  onDone?: () => void;
  onError?: (message: string) => void;
}

/**
 * Subscribe to SSE events for a job.
 * Automatically connects, handles reconnection, and cleans up on unmount.
 */
export function useJobEvents(
  jobId: string | null,
  options: UseJobEventsOptions
) {
  const eventSourceRef = useRef<EventSource | null>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const disconnect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!jobId) return;

    const es = new EventSource(`/api/jobs/${jobId}/events`);
    eventSourceRef.current = es;

    es.addEventListener('connected', () => {
      // Initial connection established
    });

    es.addEventListener('progress', (event) => {
      try {
        const data: JobEventSnapshot = JSON.parse(event.data);
        optionsRef.current.onProgress?.(data);
      } catch {
        // Ignore malformed events
      }
    });

    es.addEventListener('done', () => {
      optionsRef.current.onDone?.();
      es.close();
    });

    es.addEventListener('error', (event) => {
      // EventSource auto-reconnects on connection errors
      // If we have event data, it's a custom error event
      if (event instanceof MessageEvent && event.data) {
        try {
          const data = JSON.parse(event.data);
          optionsRef.current.onError?.(data.message ?? 'Unknown error');
        } catch {
          optionsRef.current.onError?.('Connection error');
        }
      }
    });

    return () => {
      es.close();
    };
  }, [jobId]);

  return { disconnect };
}
