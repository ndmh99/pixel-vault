import Link from 'next/link';
import { Box, Typography, Card, CardContent, CardActionArea } from '@mui/material';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import RestoreIcon from '@mui/icons-material/Restore';
import ApiIcon from '@mui/icons-material/Api';
import StorageIcon from '@mui/icons-material/Storage';
import SettingsIcon from '@mui/icons-material/Settings';
import DescriptionIcon from '@mui/icons-material/Description';
import CloudIcon from '@mui/icons-material/Cloud';
import { PageContainer } from '@/components/layout/page-container';

const DOCS_CARDS = [
  { title: 'Quickstart', description: 'Get up and running in minutes — install, configure, upload your first image.', href: '/docs/quickstart', icon: <RocketLaunchIcon /> },
  { title: 'Upload Flow', description: 'Detailed walkthrough of the upload pipeline: init, direct upload, verification, and processing.', href: '/docs/upload', icon: <CloudUploadIcon /> },
  { title: 'Image Recovery', description: 'How to list your assets, fetch preservation manifests, and download or reconstruct your images.', href: '/docs/recovery', icon: <RestoreIcon /> },
  { title: 'API Reference', description: 'Complete endpoint reference with method badges, paths, request schemas, and examples.', href: '/docs/api', icon: <ApiIcon /> },
  { title: 'Supported Formats', description: 'Image formats supported for preservation — raster types, phases, and future roadmap.', href: '/docs/formats', icon: <StorageIcon /> },
  { title: 'Preservation Levels', description: 'Deep dive into Level 1 (exact byte preservation) and Level 2 (canonical raster decoding).', href: '/docs/preservation', icon: <DescriptionIcon /> },
  { title: 'Configuration', description: 'Environment variable reference — storage, rate limiting, worker settings, and retention.', href: '/docs/configuration', icon: <SettingsIcon /> },
  { title: 'Deployment', description: 'Production deployment — Vercel frontend, Docker worker, PostgreSQL, Redis, and S3 storage.', href: '/docs/deployment', icon: <CloudIcon /> },
];

export default function DocsLandingPage() {
  return (
    <PageContainer>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Documentation
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 600 }}>
        Everything you need to preserve, decode, and export image data for AI consumption.
      </Typography>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
        {DOCS_CARDS.map((card) => (
          <Card key={card.href} variant="outlined" sx={{ display: 'flex', flexDirection: 'column', transition: 'box-shadow 0.2s', '&:hover': { boxShadow: 2 } }}>
            <CardActionArea component={Link} href={card.href} sx={{ height: '100%' }}>
              <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                <Box sx={{ color: 'primary.main', mt: 0.5 }}>{card.icon}</Box>
                <Box>
                  <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                    {card.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {card.description}
                  </Typography>
                </Box>
              </CardContent>
            </CardActionArea>
          </Card>
        ))}
      </Box>
    </PageContainer>
  );
}
