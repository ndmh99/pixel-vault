'use client';

import React, { useState } from 'react';
import { Box, IconButton, Tooltip } from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckIcon from '@mui/icons-material/Check';

interface CodeBlockProps {
  code: string;
  language?: string;
}

export function CodeBlock({ code, language }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Box
      sx={{
        position: 'relative',
        backgroundColor: 'rgb(30, 30, 30)',
        borderRadius: 1,
        my: 2,
        '&:hover .copy-button': { opacity: 1 },
      }}
    >
      {language && (
        <Box
          sx={{
            position: 'absolute',
            top: 8,
            left: 12,
            color: 'grey.500',
            fontSize: '0.7rem',
            fontFamily: 'monospace',
            textTransform: 'uppercase',
          }}
        >
          {language}
        </Box>
      )}
      <Tooltip title={copied ? 'Copied!' : 'Copy to clipboard'}>
        <IconButton
          className="copy-button"
          onClick={handleCopy}
          size="small"
          sx={{
            position: 'absolute',
            top: 4,
            right: 4,
            opacity: 0,
            transition: 'opacity 0.2s',
            color: 'grey.400',
            '&:hover': { color: '#fff', backgroundColor: 'rgba(255,255,255,0.1)' },
          }}
          aria-label="Copy code to clipboard"
        >
          {copied ? <CheckIcon fontSize="small" /> : <ContentCopyIcon fontSize="small" />}
        </IconButton>
      </Tooltip>
      <Box
        component="pre"
        sx={{
          m: 0,
          p: 2,
          pt: language ? 4 : 2,
          overflowX: 'auto',
          fontFamily: "'JetBrains Mono', 'Fira Code', 'Consolas', monospace",
          fontSize: '0.8rem',
          lineHeight: 1.6,
          color: 'rgb(212, 212, 212)',
          whiteSpace: 'pre',
          '& code': {
            fontFamily: 'inherit',
          },
        }}
      >
        <code>{code}</code>
      </Box>
    </Box>
  );
}
