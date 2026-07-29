'use client';

import { Chip } from '@mui/material';

const METHOD_COLORS: Record<string, 'success' | 'primary' | 'warning' | 'error'> = {
  GET: 'success',
  POST: 'primary',
  PATCH: 'warning',
  DELETE: 'error',
  PUT: 'primary',
};

interface MethodBadgeProps {
  method: string;
}

export function MethodBadge({ method }: MethodBadgeProps) {
  const color = METHOD_COLORS[method.toUpperCase()] ?? 'default';
  return (
    <Chip
      label={method.toUpperCase()}
      color={color}
      size="small"
      variant="filled"
      sx={{
        fontFamily: 'monospace',
        fontWeight: 700,
        fontSize: '0.7rem',
        minWidth: 56,
        height: 22,
      }}
    />
  );
}
