'use client';

import React, { useState } from 'react';
import { Box, Drawer, IconButton } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { useMediaQuery, useTheme } from '@mui/material';
import { DocsSidebar } from './docs-sidebar';

interface DocsLayoutProps {
  children: React.ReactNode;
}

export function DocsLayout({ children }: DocsLayoutProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <Box sx={{ display: 'flex', flexGrow: 1 }}>
      {isMobile && (
        <IconButton
          onClick={() => setDrawerOpen(true)}
          sx={{ position: 'fixed', top: 80, left: 8, zIndex: 1100 }}
          aria-label="Open docs navigation"
        >
          <MenuIcon />
        </IconButton>
      )}

      {isMobile ? (
        <Drawer
          anchor="left"
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          PaperProps={{ sx: { width: 260 } }}
        >
          <DocsSidebar />
        </Drawer>
      ) : (
        <Box sx={{ position: 'sticky', top: '64px', alignSelf: 'flex-start', height: 'calc(100vh - 64px)' }}>
          <DocsSidebar />
        </Box>
      )}

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          maxWidth: 800,
          mx: 'auto',
          px: { xs: 2, md: 4 },
          py: 4,
          width: '100%',
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
