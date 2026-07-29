'use client';

import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Button,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Box,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import HomeIcon from '@mui/icons-material/Home';
import SettingsIcon from '@mui/icons-material/Settings';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import Link from 'next/link';
import { useColorMode } from '@/lib/theme/ColorModeContext';
import { Logo } from '@/components/brand/Logo';

const NAV_ITEMS = [
  { label: 'Home', href: '/', icon: <HomeIcon /> },
  { label: 'Docs', href: '/docs', icon: <MenuBookIcon /> },
  { label: 'Settings', href: '/settings', icon: <SettingsIcon /> },
];

export function Header() {
  const { mode, toggleColorMode } = useColorMode();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <AppBar position="sticky" elevation={1} color="default" sx={{ bgcolor: 'background.paper' }}>
        <Toolbar>
          {isMobile && (
            <IconButton
              edge="start"
              aria-label="open navigation menu"
              onClick={() => setDrawerOpen(true)}
              sx={{ mr: 1 }}
            >
              <MenuIcon />
            </IconButton>
          )}

          <Box
            component={Link}
            href="/"
            sx={{ textDecoration: 'none', color: 'text.primary', display: 'flex', alignItems: 'center', gap: 1, flexGrow: isMobile ? 1 : 0, mr: 4 }}
          >
            <Logo size={28} />
            <Typography variant="h6" sx={{ fontFamily: 'var(--font-pixel)', fontWeight: 400, fontSize: '0.75rem', letterSpacing: '0.05em' }}>
              Pixel Vault
            </Typography>
          </Box>

          {!isMobile && (
            <Box sx={{ display: 'flex', gap: 1, flexGrow: 1 }}>
              {NAV_ITEMS.map((item) => (
                <Button
                  key={item.href}
                  component={Link}
                  href={item.href}
                  startIcon={item.icon}
                  color="inherit"
                  sx={{ textTransform: 'none' }}
                >
                  {item.label}
                </Button>
              ))}
            </Box>
          )}

          <IconButton onClick={toggleColorMode} aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
            {mode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
          </IconButton>
        </Toolbar>
      </AppBar>

      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 250 }} role="presentation" onClick={() => setDrawerOpen(false)}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 2 }}>
            <Logo size={24} />
            <Typography variant="h6" sx={{ fontFamily: 'var(--font-pixel)', fontWeight: 400, fontSize: '0.7rem', letterSpacing: '0.05em' }}>
              Pixel Vault
            </Typography>
          </Box>
          <List>
            {NAV_ITEMS.map((item) => (
              <ListItem key={item.href} disablePadding>
                <ListItemButton component={Link} href={item.href}>
                  <ListItemText primary={item.label} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>
    </>
  );
}
