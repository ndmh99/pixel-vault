'use client';

import React, { useEffect, useState } from 'react';
import {
  Typography,
  Card,
  CardMedia,
  CardContent,
  Stack,
  Chip,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Skeleton,
  Alert,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import PushPinIcon from '@mui/icons-material/PushPin';
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined';
import { ProcessingForm } from '@/components/processing/processing-form';
import { IntegrityBadge } from '@/components/asset/integrity-badge';
import { MetadataTable } from '@/components/asset/metadata-table';
import { StatusChip } from '@/components/processing/status-chip';
import dynamic from 'next/dynamic';

const ResultView = dynamic(
  () => import('@/app/assets/[id]/jobs/[jobId]/result-view').then((m) => ({ default: m.ResultView })),
  { loading: () => <Skeleton variant="rectangular" height={300} /> }
);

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

export function AssetDetail({ assetId }: { assetId: string }) {
  const [asset, setAsset] = useState<AssetData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [viewResultJobId, setViewResultJobId] = useState<string | null>(null);

  useEffect(() => {
    fetchAsset();
  }, [assetId]);

  async function fetchAsset() {
    try {
      const res = await fetch(`/api/assets/${assetId}`);
      if (!res.ok) throw new Error('Asset not found');
      const data = await res.json();
      setAsset(data);
      if (data.uploadStatus === 'STORED') {
        const previewRes = await fetch(`/api/assets/${assetId}/manifest`);
        if (previewRes.ok) {
          const manifest = await previewRes.json();
          setPreviewUrl(manifest.preview?.thumbnailUrl ?? null);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load asset');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    try {
      const res = await fetch(`/api/assets/${assetId}`, { method: 'DELETE' });
      if (res.ok) {
        window.location.href = '/';
      }
    } catch {
      // handle error
    }
    setDeleteDialogOpen(false);
  }

  async function handleTogglePin() {
    try {
      const res = await fetch(`/api/assets/${assetId}/pin`, { method: 'PATCH' });
      if (res.ok) {
        setAsset((prev) => (prev ? { ...prev, pinned: !prev.pinned } : prev));
      }
    } catch {
      // handle error
    }
  }

  if (loading) {
    return <Skeleton variant="rectangular" height={400} />;
  }

  if (error || !asset) {
    return <Alert severity="error">{error ?? 'Asset not found'}</Alert>;
  }

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <Stack spacing={3}>
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
        <Stack spacing={1}>
          <Typography variant="h4" fontWeight={700}>
            {asset.originalFileName}
          </Typography>
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip label={asset.mimeType} size="small" variant="outlined" />
            <Chip label={formatBytes(asset.fileSizeBytes)} size="small" variant="outlined" />
            <StatusChip status={asset.uploadStatus} />
            <IntegrityBadge verified={!!asset.sha256} hash={asset.sha256 ?? ''} />
          </Stack>
        </Stack>
        <Stack direction="row" spacing={1}>
          <IconButton onClick={handleTogglePin} aria-label={asset.pinned ? 'Unpin asset' : 'Pin asset'}>
            {asset.pinned ? <PushPinIcon color="primary" /> : <PushPinOutlinedIcon />}
          </IconButton>
          <IconButton onClick={() => setDeleteDialogOpen(true)} aria-label="Delete asset" color="error">
            <DeleteIcon />
          </IconButton>
        </Stack>
      </Stack>

      {/* Preview */}
      {previewUrl && (
        <Card variant="outlined">
          <CardMedia
            component="img"
            image={previewUrl}
            alt={asset.originalFileName}
            sx={{ maxHeight: 400, objectFit: 'contain', bgcolor: 'action.hover' }}
          />
        </Card>
      )}

      {/* Processing */}
      <Card variant="outlined">
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Process Image
          </Typography>
          <ProcessingForm assetId={asset.id} />
        </CardContent>
      </Card>

      {/* Recent Jobs */}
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
                  <Stack direction="row" spacing={1} alignItems="center">
                    <StatusChip status={job.status} />
                    {job.status === 'COMPLETED' && (
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => setViewResultJobId(job.id)}
                      >
                        View Result
                      </Button>
                    )}
                  </Stack>
                </Stack>
              ))}
            </Stack>
          </CardContent>
        </Card>
      )}

      {/* Result View Dialog */}
      <Dialog
        open={!!viewResultJobId}
        onClose={() => setViewResultJobId(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Processing Result</DialogTitle>
        <DialogContent dividers>
          {viewResultJobId && (
            <ResultView assetId={assetId} jobId={viewResultJobId} />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewResultJobId(null)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Asset?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This will permanently delete the asset, all processing jobs, and stored artifacts.
            This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
