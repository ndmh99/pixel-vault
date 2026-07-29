'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
} from '@mui/material';
import { MethodBadge } from './method-badge';

interface ApiEndpoint {
  method: string;
  path: string;
  description: string;
}

interface ApiTableProps {
  endpoints: ApiEndpoint[];
  title?: string;
}

export function ApiTable({ endpoints, title }: ApiTableProps) {
  return (
    <TableContainer component={Paper} variant="outlined" sx={{ my: 2 }}>
      {title && (
        <Typography variant="subtitle2" sx={{ px: 2, pt: 1.5, pb: 0.5, fontWeight: 600 }}>
          {title}
        </Typography>
      )}
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell sx={{ fontWeight: 600, width: 80 }}>Method</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Path</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Description</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {endpoints.map((ep) => (
            <TableRow key={`${ep.method}-${ep.path}`} hover>
              <TableCell>
                <MethodBadge method={ep.method} />
              </TableCell>
              <TableCell>
                <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
                  {ep.path}
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body2" color="text.secondary">
                  {ep.description}
                </Typography>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
