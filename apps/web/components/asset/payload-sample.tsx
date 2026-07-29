'use client';

import React, { useState } from 'react';
import { Box, Button, Chip, Stack, Typography } from '@mui/material';

interface PayloadSampleProps {
  encoding: string;
  data?: string;
  truncated?: boolean;
}

export function PayloadSample({ encoding, data, truncated }: PayloadSampleProps) {
  const [showMore, setShowMore] = useState(false);
  const preview = data
    ? showMore
      ? data.length > 10000
        ? data.slice(0, 10000) + '\n  // … truncated'
        : data
      : data.slice(0, 1024) + (data.length > 1024 ? '\n  // … truncated' : '')
    : 'No payload data available';

  return (
    <Stack spacing={1}>
      <Stack direction="row" spacing={1} alignItems="center">
        <Typography variant="caption" color="text.secondary">
          Encoding:
        </Typography>
        <Chip label={encoding} size="small" variant="outlined" />
      </Stack>
      <Box
        component="pre"
        sx={{
          bgcolor: 'grey.100',
          p: 2,
          borderRadius: 1,
          fontSize: '0.7rem',
          lineHeight: 1.4,
          overflow: 'auto',
          maxHeight: 200,
          fontFamily: '"Roboto Mono", "Fira Code", monospace',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-all',
        }}
      >
        {preview}
      </Box>
      {data && data.length > 1024 && (
        <Button size="small" onClick={() => setShowMore(!showMore)}>
          {showMore ? 'Show Less' : `Show More (${(data.length / 1024).toFixed(1)} KB total)`}
        </Button>
      )}
    </Stack>
  );
}
