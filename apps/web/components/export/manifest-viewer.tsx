'use client';

import React, { useState } from 'react';
import { Box, Button, Typography } from '@mui/material';

interface ManifestViewerProps {
  manifest: Record<string, unknown>;
}

export function ManifestViewer({ manifest }: ManifestViewerProps) {
  const [expanded, setExpanded] = useState(false);
  const json = JSON.stringify(manifest, null, 2);
  const isLong = json.length > 5000;
  const display = isLong && !expanded ? json.slice(0, 2000) + '\n  // … truncated' : json;

  return (
    <Box>
      <Box
        component="pre"
        sx={{
          bgcolor: 'grey.900',
          color: 'grey.100',
          p: 2,
          borderRadius: 1,
          fontSize: '0.75rem',
          lineHeight: 1.5,
          overflow: 'auto',
          maxHeight: expanded ? 'none' : 400,
          fontFamily: '"Roboto Mono", "Fira Code", monospace',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
      >
        <Typography
          component="code"
          variant="caption"
          sx={{ color: 'grey.100', whiteSpace: 'pre-wrap' }}
        >
          {display}
        </Typography>
      </Box>
      {isLong && (
        <Button size="small" onClick={() => setExpanded(!expanded)} sx={{ mt: 1 }}>
          {expanded ? 'Collapse' : `Show All (${(json.length / 1024).toFixed(1)} KB)`}
        </Button>
      )}
    </Box>
  );
}
