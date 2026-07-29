import { Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material';
import { Alert } from '@mui/material';

const FORMATS = [
  { format: 'PNG', raster: 'Single-frame', phase: '1', notes: 'Fully supported' },
  { format: 'JPEG', raster: 'Single-frame', phase: '1', notes: 'Fully supported' },
  { format: 'WebP', raster: 'Single-frame / Multi-frame', phase: '1', notes: 'Fully supported' },
  { format: 'GIF', raster: 'Multi-frame', phase: '1', notes: 'Fully supported' },
  { format: 'TIFF', raster: 'Single-frame', phase: '2', notes: 'In development' },
  { format: 'AVIF', raster: 'Single-frame', phase: '3', notes: 'Planned' },
  { format: 'HEIC/HEIF', raster: 'Single-frame', phase: '3', notes: 'Planned (platform-dependent)' },
];

export default function FormatsPage() {
  return (
    <>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Supported Formats
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Image formats that Pixel Vault can preserve, decode, and export.
      </Typography>

      <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Format</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Raster Type</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Phase</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Notes</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {FORMATS.map((f) => (
              <TableRow key={f.format} hover>
                <TableCell sx={{ fontWeight: 600 }}>{f.format}</TableCell>
                <TableCell>{f.raster}</TableCell>
                <TableCell>{f.phase}</TableCell>
                <TableCell>
                  <Typography variant="body2" color="text.secondary">
                    {f.notes}
                  </Typography>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Typography variant="h5" fontWeight={600} gutterBottom>
        Phase Roadmap
      </Typography>
      <Typography variant="body1" paragraph>
        <strong>Phase 1 (Current):</strong> PNG, JPEG, WebP, and GIF — fully supported for both
        Level 1 (exact bytes) and Level 2 (canonical raster) preservation. These are the most
        common image formats on the web and cover the vast majority of use cases.
      </Typography>
      <Typography variant="body1" paragraph>
        <strong>Phase 2 (Next):</strong> TIFF — commonly used in archival and scientific imaging.
        Single-frame raster decode will be added.
      </Typography>
      <Typography variant="body1" paragraph>
        <strong>Phase 3 (Planned):</strong> AVIF and HEIC/HEIF — next-generation formats with
        better compression. HEIC support depends on platform-level codec availability.
      </Typography>

      <Alert severity="info" sx={{ mt: 3 }}>
        The original uploaded file is always preserved bit-for-bit regardless of format (Level 1).
        Raster decode (Level 2) is format-dependent and may not be available for all formats in
        earlier phases.
      </Alert>
    </>
  );
}
