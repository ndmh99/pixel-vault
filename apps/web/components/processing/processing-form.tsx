'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Stack,
  FormControlLabel,
  Switch,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  TextField,
  Button,
  Typography,
  Alert,
  LinearProgress,
  Collapse,
  Fade,
  Card,
  CardContent,
  Grid,
  Chip,
  Box,
  Snackbar,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { StatusChip } from './status-chip';

interface ProcessingFormProps {
  assetId: string;
}

interface ArtifactData {
  id: string;
  type: string;
  contentType: string;
  byteSize: number;
  sha256?: string;
}

interface FullJobData {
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

export function ProcessingForm({ assetId }: ProcessingFormProps) {
  const [includeOriginalFile, setIncludeOriginalFile] = useState(true);
  const [includeDecodedRaster, setIncludeDecodedRaster] = useState(false);
  const [payloadEncoding, setPayloadEncoding] = useState('base64');
  const [applyExifOrientation, setApplyExifOrientation] = useState(false);
  const [decodeAnimation, setDecodeAnimation] = useState('first-frame');
  const [colorNormalization, setColorNormalization] = useState('none');
  const [chunkSize, setChunkSize] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeJob, setActiveJob] = useState<FullJobData | null>(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Poll for job status
  const fetchFullJob = useCallback(async (jobId: string) => {
    try {
      const res = await fetch(`/api/jobs/${jobId}`);
      if (!res.ok) return null;
      const data = await res.json();

      let manifest;
      try {
        const manifestRes = await fetch(`/api/assets/${assetId}/manifest`);
        if (manifestRes.ok) {
          manifest = await manifestRes.json();
        }
      } catch {
        // manifest may not be available yet
      }

      return { ...data, manifest };
    } catch {
      return null;
    }
  }, [assetId]);

  const startPolling = useCallback((jobId: string) => {
    const poll = async () => {
      const fullData = await fetchFullJob(jobId);
      if (!fullData) return;
      setActiveJob(fullData);

      if (fullData.status === 'COMPLETED' || fullData.status === 'FAILED') {
        if (pollingRef.current) {
          clearInterval(pollingRef.current);
          pollingRef.current = null;
        }
        setSubmitting(false);
      }
    };

    poll();
    pollingRef.current = setInterval(poll, 2000);
  }, [fetchFullJob]);

  useEffect(() => {
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, []);

  async function handleSubmit() {
    setSubmitting(true);
    setError(null);
    setActiveJob(null);

    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assetId,
          settings: {
            includeOriginalFile,
            includeDecodedRaster,
            payloadEncoding,
            applyExifOrientation,
            decodeAnimation,
            colorNormalization,
            ...(chunkSize ? { chunkSize: parseInt(chunkSize) } : {}),
          },
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to create job');
      }

      const { jobId } = await res.json();
      startPolling(jobId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create job');
      setSubmitting(false);
    }
  }

  async function handleDownloadArtifact(artifactId: string) {
    try {
      const res = await fetch(`/api/artifacts/${artifactId}/content`);
      if (!res.ok) throw new Error('Download failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const disposition = res.headers.get('content-disposition');
      const match = disposition?.match(/filename="(.+)"/);
      const filename = match?.[1] ?? `artifact.bin`;
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError('Failed to download artifact');
    }
  }

  const isProcessing = activeJob?.status === 'QUEUED' || activeJob?.status === 'RUNNING';
  const isDone = activeJob?.status === 'COMPLETED' || activeJob?.status === 'FAILED';

  const rasterMeta = activeJob?.manifest?.decodedRaster as
    | { width: number; height: number; pixelFormat: string; alphaMode: string; encoding: string; exifOrientationApplied: boolean; colorNormalization: string; totalBytes: number }
    | undefined;

  return (
    <Stack spacing={2}>
      {/* Form fields */}
      <Collapse in={!isProcessing && !isDone} timeout={300}>
        <Stack spacing={2}>
          <FormControlLabel
            control={<Switch checked={includeOriginalFile} onChange={(e) => setIncludeOriginalFile(e.target.checked)} />}
            label="Include original file"
          />
          <FormControlLabel
            control={<Switch checked={includeDecodedRaster} onChange={(e) => setIncludeDecodedRaster(e.target.checked)} />}
            label="Include decoded raster"
          />

          <FormControl fullWidth size="small">
            <InputLabel>Payload Encoding</InputLabel>
            <Select value={payloadEncoding} label="Payload Encoding" onChange={(e) => setPayloadEncoding(e.target.value)}>
              <MenuItem value="base64">Base64</MenuItem>
              <MenuItem value="hex">Hex</MenuItem>
              <MenuItem value="binary">Binary</MenuItem>
            </Select>
          </FormControl>

          <FormControlLabel
            control={<Switch checked={applyExifOrientation} onChange={(e) => setApplyExifOrientation(e.target.checked)} />}
            label="Apply EXIF Orientation"
          />

          <FormControl fullWidth size="small">
            <InputLabel>Decode Animation</InputLabel>
            <Select value={decodeAnimation} label="Decode Animation" onChange={(e) => setDecodeAnimation(e.target.value)}>
              <MenuItem value="first-frame">First frame only</MenuItem>
              <MenuItem value="all-frames">All frames</MenuItem>
              <MenuItem value="reject">Reject animated</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth size="small">
            <InputLabel>Color Normalization</InputLabel>
            <Select value={colorNormalization} label="Color Normalization" onChange={(e) => setColorNormalization(e.target.value)}>
              <MenuItem value="none">None</MenuItem>
              <MenuItem value="srgb">sRGB</MenuItem>
            </Select>
          </FormControl>

          <TextField
            label="Chunk Size (bytes, optional)"
            type="number"
            size="small"
            value={chunkSize}
            onChange={(e) => setChunkSize(e.target.value)}
            helperText="Leave empty for auto-chunking at 8MB"
          />

          <Button variant="contained" onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Starting...' : 'Start Processing'}
          </Button>
        </Stack>
      </Collapse>

      {/* Progress indicator */}
      <Fade in={isProcessing} timeout={300}>
        <Stack spacing={2} sx={{ display: isProcessing ? 'flex' : 'none' }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <StatusChip status={activeJob?.status ?? 'QUEUED'} />
            <Typography variant="body2" color="text.secondary">
              Processing... {activeJob?.progress ?? 0}%
            </Typography>
          </Stack>
          <LinearProgress variant="determinate" value={activeJob?.progress ?? 0} />
        </Stack>
      </Fade>

      {/* Completed result with data */}
      <Fade in={isDone} timeout={400}>
        <Stack spacing={2} sx={{ display: isDone ? 'flex' : 'none' }}>
          {activeJob?.status === 'COMPLETED' && (
            <>
              <Alert
                icon={<CheckCircleIcon fontSize="inherit" />}
                severity="success"
                sx={{ '& .MuiAlert-message': { width: '100%' } }}
              >
                <Typography variant="body2" fontWeight={600}>Processing completed</Typography>
              </Alert>

              {/* Raster metadata */}
              {rasterMeta && (
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Decoded Raster
                  </Typography>
                  <Grid container spacing={1.5}>
                    <Grid item xs={6} sm={3}>
                      <Typography variant="caption" color="text.secondary">Dimensions</Typography>
                      <Typography variant="body2">{rasterMeta.width} x {rasterMeta.height}</Typography>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Typography variant="caption" color="text.secondary">Format</Typography>
                      <Typography variant="body2">{rasterMeta.pixelFormat}</Typography>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Typography variant="caption" color="text.secondary">Encoding</Typography>
                      <Typography variant="body2">{rasterMeta.encoding}</Typography>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Typography variant="caption" color="text.secondary">Size</Typography>
                      <Typography variant="body2">{formatBytes(rasterMeta.totalBytes)}</Typography>
                    </Grid>
                  </Grid>
                </Box>
              )}

              {/* Artifacts */}
              {activeJob.artifacts && activeJob.artifacts.length > 0 && (
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Artifacts ({activeJob.artifacts.length})
                  </Typography>
                  <Stack spacing={1}>
                    {activeJob.artifacts.map((artifact) => (
                      <Stack
                        key={artifact.id}
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        sx={{
                          p: 1.5,
                          borderRadius: 1,
                          bgcolor: 'action.hover',
                        }}
                      >
                        <Stack>
                          <Typography variant="body2" fontWeight={500}>
                            {artifact.type}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {artifact.contentType} — {formatBytes(artifact.byteSize)}
                          </Typography>
                        </Stack>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => handleDownloadArtifact(artifact.id)}
                        >
                          Download
                        </Button>
                      </Stack>
                    ))}
                  </Stack>
                </Box>
              )}

              {/* Manifest copy */}
              {activeJob.manifest && (
                <Button
                  size="small"
                  startIcon={<ContentCopyIcon />}
                  variant="text"
                  onClick={async () => {
                    await navigator.clipboard.writeText(JSON.stringify(activeJob.manifest, null, 2));
                    setSnackbarOpen(true);
                  }}
                >
                  Copy Manifest
                </Button>
              )}
            </>
          )}

          {activeJob?.status === 'FAILED' && (
            <Alert icon={<ErrorIcon fontSize="inherit" />} severity="error">
              {activeJob.errorMessage || activeJob.errorCode || 'Processing failed'}
            </Alert>
          )}

          <Button
            variant="outlined"
            size="small"
            onClick={() => {
              setActiveJob(null);
              setSubmitting(false);
              setError(null);
            }}
          >
            Process again
          </Button>
        </Stack>
      </Fade>

      {error && <Alert severity="error">{error}</Alert>}

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        message="Manifest copied to clipboard"
      />
    </Stack>
  );
}
