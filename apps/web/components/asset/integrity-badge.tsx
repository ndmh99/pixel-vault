'use client';

import React from 'react';
import { Chip, Tooltip } from '@mui/material';
import VerifiedIcon from '@mui/icons-material/Verified';
import UnpublishedIcon from '@mui/icons-material/Unpublished';

interface IntegrityBadgeProps {
  verified: boolean;
  hash: string;
}

export function IntegrityBadge({ verified, hash }: IntegrityBadgeProps) {
  const label = verified ? 'Verified' : 'Unverified';
  const icon = verified ? <VerifiedIcon fontSize="small" /> : <UnpublishedIcon fontSize="small" />;

  return (
    <Tooltip title={hash ? `SHA-256: ${hash}` : 'No hash computed'} arrow>
      <Chip
        icon={icon}
        label={label}
        size="small"
        color={verified ? 'success' : 'default'}
        variant="outlined"
      />
    </Tooltip>
  );
}
