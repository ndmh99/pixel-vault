'use client';

import React, { useEffect, useState } from 'react';
import {
  Typography,
  Card,
  CardContent,
  Stack,
  Button,
  Grid,
  Skeleton,
  Alert,
  Chip,
  Snackbar,
  LinearProgress,
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { ManifestViewer } from '@/components/export/manifest-viewer';
import { PayloadSample } from '@/components/asset/payload-sample';
import { StatusChip } from '@/components/processing/status-chip';
import { useJobEvents, JobEventSnapshot } from '@/lib/use-job-events';

interface ArtifactData {
  id: string;
  type: string;
  contentType: string;
  byteSize: number;
  sha256?: string;
}

interface JobData {
  id: string;
  status: string;
  progress: number;
  mode: string;
  settings: Record<string, unknown>;
  errorCode?: string;
  errorMessage?: string;
  createdAt: string;
  artifacts: ArtifactData[];
  manifest?: Record<string, unknown>;
}

export function ResultView({ assetId, jobId }: { assetId: string; jobId: string }) {
  const [job, setJob] = useState<JobData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  // Fetch job data
  useEffect(() => {
    fetchJob();
  }, [jobId]);

  // Real-time progress updates via SSE
  useJobEvents(job && (job.status === 'QUEUED' || job.status === 'RUNNING') ? jobId : null, {
    onProgress(snapshot: JobEventSnapshot) {
      setJob((prev) =>
        prev
          ? { ...prev, status: snapshot.status, progress: snapshot.progress }
          : prev
      );
    },
    onDone() {
      // Job completed — re-fetch to get full data including manifest and artifacts
      fetchJob();
    },
    onError(message) {
      console.error('SSE error:', message);
    },
  });

  async function fetchJob() {
    try {
      const res = await fetch(`/api/jobs/${jobId}`);
      if (!res.ok) throw new Error('Job not found');
      const data = await res.json();

      // Fetch manifest separately
      let manifest;
      try {
        const manifestRes = await fetch(`/api/assets/${assetId}/manifest`);
        if (manifestRes.ok) {
          manifest = await manifestRes.json();
        }
      } catch {
        // manifest may not be available yet
      }

      setJob({ ...data, manifest });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load job');
    } finally {
      setLoading(false);
    }
  }

  async function handleCopyManifest() {
    if (job?.manifest) {
      await navigator.clipboard.writeText(JSON.stringify(job.manifest, null, 2));
      setSnackbarOpen(true);
    }
  }

  async function handleDownloadManifest() {
    if (job?.manifest) {
      const blob = new Blob([JSON.stringify(job.manifest, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${assetId}-manifest.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
  }

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (loading) return <Skeleton variant="rectangular" height={400} />;
  if (error || !job) return <Alert severity="error">{error ?? 'Job not found'}</Alert>;

  const isProcessing = job.status === 'QUEUED' || job.status === 'RUNNING';

  const rasterMeta = job.manifest?.decodedRaster as
    | {
        width: number;
        height: number;
        pixelFormat: string;
        alphaMode: string;
        encoding: string;
        exifOrientationApplied: boolean;
        colorNormalization: string;
        totalBytes: number;
        data?: string;
      }
    | undefined;
  const frameData = job.manifest?.frames as
    | Array<{ index: number; width: number; height: number; totalBytes: number }>
    | undefined;

  return (
    <Stack spacing={3}>
      <Typography variant="h4" fontWeight={700}>
        Processing Result
      </Typography>

      <Stack direction="row" spacing={1} alignItems="center">
        <StatusChip status={job.status} />
        <Chip label={`Mode: ${job.mode}`} size="small" variant="outlined" />
        {job.status === 'FAILED' && job.errorCode && (
          <Chip label={job.errorCode} size="small" color="error" />
        )}
      </Stack>

      {/* Progress bar for active jobs */}
      {isProcessing && (
        <Stack spacing={1}>
          <Typography variant="body2" color="text.secondary">
            Processing... {job.progress}%
          </Typography>
          <LinearProgress variant="determinate" value={job.progress} />
        </Stack>
      )}

      {job.status === 'FAILED' && job.errorMessage && (
        <Alert severity="error">{job.errorMessage}</Alert>
      )}

      {job.status === 'COMPLETED' && (
        <>
          {/* Raster Metadata */}
          {rasterMeta && (
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Decoded Raster
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6} sm={3}>
                    <Typography variant="caption" color="text.secondary">Dimensions</Typography>
                    <Typography variant="body2">{rasterMeta.width} × {rasterMeta.height}</Typography>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Typography variant="caption" color="text.secondary">Pixel Format</Typography>
                    <Typography variant="body2">{rasterMeta.pixelFormat as string}</Typography>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Typography variant="caption" color="text.secondary">Alpha Mode</Typography>
                    <Typography variant="body2">{rasterMeta.alphaMode as string}</Typography>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Typography variant="caption" color="text.secondary">Encoding</Typography>
                    <Typography variant="body2">{rasterMeta.encoding as string}</Typography>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Typography variant="caption" color="text.secondary">Orientation Applied</Typography>
                    <Typography variant="body2">{rasterMeta.exifOrientationApplied ? 'Yes' : 'No'}</Typography>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Typography variant="caption" color="text.secondary">Color Normalization</Typography>
                    <Typography variant="body2">{rasterMeta.colorNormalization as string}</Typography>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Typography variant="caption" color="text.secondary">Total Bytes</Typography>
                    <Typography variant="body2">{formatBytes(rasterMeta.totalBytes as number)}</Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          )}

          {/* Frame info for multi-frame */}
          {frameData && frameData.length > 1 && (
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Frames ({frameData.length})
                </Typography>
                <Stack spacing={1}>
                  {frameData.map((frame, i) => (
                    <Stack key={i} direction="row" justifyContent="space-between" alignItems="center">
                      <Typography variant="body2">Frame {frame.index as number}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {frame.width as number} × {frame.height as number} — {formatBytes(frame.totalBytes as number)}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          )}

          {/* Artifacts */}
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Artifacts
              </Typography>
              <Stack spacing={1}>
                {job.artifacts.map((artifact) => (
                  <Stack key={artifact.id} direction="row" justifyContent="space-between" alignItems="center">
                    <Stack>
                      <Typography variant="body2">{artifact.type}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {artifact.contentType} — {formatBytes(Number(artifact.byteSize))}
                      </Typography>
                    </Stack>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={async () => {
                        try {
                          const res = await fetch(`/api/artifacts/${artifact.id}/content`);
                          if (!res.ok) {
                            const err = await res.json().catch(() => ({ message: 'Download failed' }));
                            throw new Error(err.message ?? `Server error ${res.status}`);
                          }
                          const blob = await res.blob();
                          const url = URL.createObjectURL(blob);
                          const disposition = res.headers.get('content-disposition');
                          const match = disposition?.match(/filename="(.+)"/);
                          const filename = match?.[1] ?? `${artifact.type.toLowerCase()}.bin`;
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = filename;
                          a.click();
                          URL.revokeObjectURL(url);
                        } catch (err) {
                          setDownloadError(err instanceof Error ? err.message : 'Download failed');
                        }
                      }}
                    >
                      Download
                    </Button>
                  </Stack>
                ))}
              </Stack>
            </CardContent>
          </Card>

          {/* Payload Sample */}
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Payload Sample
              </Typography>
              <PayloadSample
                encoding={rasterMeta?.encoding as string ?? 'base64'}
                data={rasterMeta?.data as string}
                truncated
              />
            </CardContent>
          </Card>

          {/* Manifest Viewer */}
          <Card variant="outlined">
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">Manifest</Typography>
                <Stack direction="row" spacing={1}>
                  <Button
                    size="small"
                    startIcon={<ContentCopyIcon />}
                    onClick={handleCopyManifest}
                  >
                    Copy
                  </Button>
                  <Button size="small" variant="outlined" onClick={handleDownloadManifest}>
                    Download
                  </Button>
                </Stack>
              </Stack>
              <ManifestViewer manifest={job.manifest ?? {}} />
            </CardContent>
          </Card>
        </>
      )}

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        message="Manifest copied to clipboard"
      />
      <Snackbar
        open={!!downloadError}
        autoHideDuration={5000}
        onClose={() => setDownloadError(null)}
        message={downloadError ?? ''}
      />
    </Stack>
  );
}
