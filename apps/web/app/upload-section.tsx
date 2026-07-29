'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Typography, Stack, Chip, Box, Collapse, Fade, CircularProgress, Card, CardContent, Alert,
} from '@mui/material';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Button } from '@mui/material';
import { UploadDropzone } from '@/components/upload/upload-dropzone';
import { ProcessingForm } from '@/components/processing/processing-form';
import { StatusChip } from '@/components/processing/status-chip';

const SUPPORTED_FORMATS = [
  { label: 'PNG', level: 'single-frame' },
  { label: 'JPEG', level: 'single-frame' },
  { label: 'WebP', level: 'multi-frame' },
  { label: 'GIF', level: 'multi-frame' },
  { label: 'TIFF', level: 'single-frame' },
  { label: 'AVIF', level: 'single-frame' },
];

interface AssetData {
  id: string;
  originalFileName: string;
  mimeType: string;
  fileSizeBytes: number;
  sha256: string | null;
  uploadStatus: string;
  pinned: boolean;
  createdAt: string;
  processingJobs: Array<{
    id: string;
    status: string;
    progress: number;
    createdAt: string;
  }>;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function UploadSection() {
  const [uploadedAssetId, setUploadedAssetId] = useState<string | null>(null);
  const [asset, setAsset] = useState<AssetData | null>(null);
  const [loadingAsset, setLoadingAsset] = useState(false);
  const [assetError, setAssetError] = useState<string | null>(null);

  const handleUploadComplete = useCallback((assetId: string) => {
    setUploadedAssetId(assetId);
    setLoadingAsset(true);
    setAssetError(null);
  }, []);

  useEffect(() => {
    if (!uploadedAssetId) return;
    let cancelled = false;

    async function fetchAsset() {
      try {
        const res = await fetch(`/api/assets/${uploadedAssetId}`);
        if (!res.ok) throw new Error('Asset not found');
        const data = await res.json();
        if (!cancelled) setAsset(data);
      } catch (err) {
        if (!cancelled) setAssetError(err instanceof Error ? err.message : 'Failed to load asset');
      } finally {
        if (!cancelled) setLoadingAsset(false);
      }
    }

    fetchAsset();
    return () => { cancelled = true; };
  }, [uploadedAssetId]);

  const handleBack = useCallback(() => {
    setUploadedAssetId(null);
    setAsset(null);
    setAssetError(null);
  }, []);

  return (
    <Stack spacing={3}>
      {/* Upload area — collapses after upload */}
      <Collapse in={!uploadedAssetId} timeout={400}>
        <Stack spacing={3}>
          <Box>
            <Typography variant="h4" gutterBottom fontWeight={700}>
              Upload an Image
            </Typography>
            <Typography variant="body1" color="text.secondary" gutterBottom>
              Preserve image data for AI interpretation. Your file is stored with exact byte fidelity,
              then optionally decoded into a canonical raster representation.
            </Typography>
          </Box>

          <UploadDropzone onUploadComplete={handleUploadComplete} />

          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>
              Supported formats:
            </Typography>
            {SUPPORTED_FORMATS.map((fmt) => (
              <Chip
                key={fmt.label}
                label={`${fmt.label} (${fmt.level})`}
                size="small"
                variant="outlined"
                color="primary"
              />
            ))}
          </Stack>

          <Stack direction="row" spacing={0.5} alignItems="center">
            <InfoOutlinedIcon fontSize="small" color="info" />
            <Typography variant="caption" color="text.secondary">
              Max file size: 50 MB. Files are stored securely and never used beyond your explicit processing requests.
            </Typography>
          </Stack>
        </Stack>
      </Collapse>

      {/* Loading spinner while fetching asset */}
      <Fade in={loadingAsset} timeout={300}>
        <Box sx={{ display: loadingAsset ? 'flex' : 'none', justifyContent: 'center', py: 8 }}>
          <Stack spacing={2} alignItems="center">
            <CircularProgress size={48} />
            <Typography variant="body1" color="text.secondary">
              Loading asset...
            </Typography>
          </Stack>
        </Box>
      </Fade>

      {/* Asset detail — fades in after upload */}
      <Fade in={!!asset && !loadingAsset} timeout={500}>
        <Box>
          {asset && (
            <Stack spacing={3}>
              {/* Back button + header */}
              <Stack direction="row" alignItems="center" spacing={1}>
                <Button
                  startIcon={<ArrowBackIcon />}
                  onClick={handleBack}
                  variant="text"
                  size="small"
                  aria-label="Back to upload"
                >
                  Upload another
                </Button>
              </Stack>

              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Stack spacing={1}>
                  <Typography variant="h4" fontWeight={700}>
                    {asset.originalFileName}
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Chip label={asset.mimeType} size="small" variant="outlined" />
                    <Chip label={formatBytes(asset.fileSizeBytes)} size="small" variant="outlined" />
                    <StatusChip status={asset.uploadStatus} />
                  </Stack>
                </Stack>
              </Stack>

              {/* Processing form inline */}
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Process Image
                  </Typography>
                  <ProcessingForm assetId={asset.id} />
                </CardContent>
              </Card>

              {/* Recent jobs */}
              {asset.processingJobs.length > 0 && (
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Processing Jobs
                    </Typography>
                    <Stack spacing={1}>
                      {asset.processingJobs.map((job) => (
                        <Stack key={job.id} direction="row" justifyContent="space-between" alignItems="center">
                          <Typography variant="body2">
                            {new Date(job.createdAt).toLocaleString()}
                          </Typography>
                          <StatusChip status={job.status} />
                        </Stack>
                      ))}
                    </Stack>
                  </CardContent>
                </Card>
              )}
            </Stack>
          )}
        </Box>
      </Fade>

      {/* Error state */}
      {assetError && (
        <Alert severity="error" action={
          <Button size="small" onClick={handleBack}>
            Try again
          </Button>
        }>
          {assetError}
        </Alert>
      )}
    </Stack>
  );
}
