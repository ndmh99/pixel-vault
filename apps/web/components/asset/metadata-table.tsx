'use client';

import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Paper,
  Typography,
} from '@mui/material';

interface MetadataItem {
  key: string;
  value: string | number | boolean | null | undefined;
}

interface MetadataTableProps {
  items: MetadataItem[];
}

export function MetadataTable({ items }: MetadataTableProps) {
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.key}>
              <TableCell sx={{ fontWeight: 500, width: 180 }}>
                <Typography variant="body2">{item.key}</Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body2" color="text.secondary">
                  {item.value?.toString() ?? '-'}
                </Typography>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
