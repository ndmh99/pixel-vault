'use client';

import React from 'react';
import { Chip } from '@mui/material';

interface StatusChipProps {
  status: string;
}

const STATUS_CONFIG: Record<string, { label: string; color: 'default' | 'primary' | 'success' | 'error' }> = {
  PENDING: { label: 'Pending', color: 'default' },
  STORED: { label: 'Stored', color: 'success' },
  QUEUED: { label: 'Queued', color: 'default' },
  RUNNING: { label: 'Running', color: 'primary' },
  COMPLETED: { label: 'Completed', color: 'success' },
  FAILED: { label: 'Failed', color: 'error' },
};

export function StatusChip({ status }: StatusChipProps) {
  const config = STATUS_CONFIG[status] ?? { label: status, color: 'default' as const };
  return <Chip label={config.label} color={config.color} size="small" variant="outlined" />;
}
