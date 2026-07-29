'use client';

import React, { useCallback, useRef, useState } from 'react';
import {
  Paper,
  Typography,
  Button,
  LinearProgress,
  Stack,
  Box,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

interface UploadDropzoneProps {
  onUploadComplete?: (assetId: string) => void;
}

export function UploadDropzone({ onUploadComplete }: UploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(true);
  }, []);

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) handleFiles(files);
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length > 0) handleFiles(files);
  }, []);

  async function handleFiles(files: File[]) {
    for (const file of files) {
      await uploadFile(file);
    }
  }

  async function uploadFile(file: File) {
    setError(null);
    setUploading(true);
    setProgress(0);

    // Client-side validation
    const allowedMimes = [
      'image/png', 'image/jpeg', 'image/webp', 'image/gif',
      'image/tiff', 'image/avif', 'image/heic', 'image/heif',
    ];
    if (!allowedMimes.includes(file.type) && file.type !== '') {
      setError(`Unsupported file type: ${file.type || 'unknown'}`);
      setUploading(false);
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      setError('File too large. Maximum size is 50 MB.');
      setUploading(false);
      return;
    }

    try {
      // Step 1: Init upload
      const initRes = await fetch('/api/uploads/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          mimeType: file.type || 'application/octet-stream',
          fileSizeBytes: file.size,
        }),
      });
      if (!initRes.ok) {
        const err = await initRes.json();
        throw new Error(err.error || 'Upload initialization failed');
      }
      const { assetId, uploadUrl } = await initRes.json();
      setProgress(10);

      // Step 2: Upload file to storage
      // In dev mode with local storage, the uploadUrl is a file:// path
      // that the browser cannot PUT to. Fall back to the server-side proxy.
      const isFileUrl = uploadUrl.startsWith('file://');
      const targetUrl = isFileUrl ? `/api/uploads/direct?assetId=${assetId}` : uploadUrl;

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            const pct = 10 + Math.round((e.loaded / e.total) * 80);
            setProgress(pct);
          }
        });
        xhr.addEventListener('load', () => resolve());
        xhr.addEventListener('error', () => reject(new Error('Upload failed')));
        xhr.open('PUT', targetUrl);
        xhr.setRequestHeader('Content-Type', file.type);
        xhr.send(file);
      });
      setProgress(90);

      // Step 3: Complete upload
      const completeRes = await fetch('/api/uploads/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assetId }),
      });
      if (!completeRes.ok) {
        const err = await completeRes.json();
        throw new Error(err.error || 'Upload completion failed');
      }
      setProgress(100);

      // Notify parent of completed upload
      onUploadComplete?.(assetId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  return (
    <Paper
      variant="outlined"
      onDragEnter={handleDragIn}
      onDragLeave={handleDragOut}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      sx={{
        p: 6,
        textAlign: 'center',
        cursor: uploading ? 'default' : 'pointer',
        borderStyle: 'dashed',
        borderWidth: 2,
        borderColor: dragging ? 'primary.main' : 'divider',
        bgcolor: dragging ? 'action.hover' : 'background.paper',
        transition: 'all 0.2s',
        '&:hover': uploading
          ? {}
          : { borderColor: 'primary.light', bgcolor: 'action.hover' },
      }}
    >
      <input
        ref={inputRef}
        type="file"
        hidden
        multiple
        accept="image/*"
        onChange={handleFileSelect}
        aria-label="Select image files to upload"
      />

      {uploading ? (
        <Stack spacing={2} alignItems="center">
          <CloudUploadIcon sx={{ fontSize: 48, color: 'primary.main' }} />
          <Typography variant="body1">Uploading…</Typography>
          <Box sx={{ width: '100%', maxWidth: 400 }}>
            <LinearProgress variant="determinate" value={progress} />
          </Box>
          <Typography variant="caption" color="text.secondary">
            {progress}%
          </Typography>
        </Stack>
      ) : (
        <Stack spacing={2} alignItems="center">
          <CloudUploadIcon sx={{ fontSize: 48, color: 'text.secondary' }} />
          <Typography variant="h6">Drop files here or click to upload</Typography>
          <Typography variant="body2" color="text.secondary">
            PNG, JPEG, WebP, GIF, TIFF, AVIF, HEIC supported
          </Typography>
          <Button variant="contained" component="span" disableElevation>
            Select Files
          </Button>
        </Stack>
      )}

      {error && (
        <Typography color="error" variant="body2" sx={{ mt: 2 }}>
          {error}
        </Typography>
      )}
    </Paper>
  );
}
