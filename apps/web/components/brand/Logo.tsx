'use client';

import { useTheme, SvgIcon } from '@mui/material';

interface LogoProps {
  size?: number;
}

export function Logo({ size = 32 }: LogoProps) {
  const theme = useTheme();
  const primary = theme.palette.primary.main;
  const dark = theme.palette.primary.dark;
  const light = theme.palette.primary.light;

  return (
    <SvgIcon viewBox="0 0 64 64" sx={{ fontSize: size, display: 'flex', alignItems: 'center' }}>
      <defs>
        <linearGradient id="logo-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={light} />
          <stop offset="100%" stopColor={dark} />
        </linearGradient>
      </defs>

      <rect x="4" y="6" width="56" height="52" rx="12" fill="url(#logo-grad)" />

      <rect x="10" y="12" width="44" height="40" rx="8" fill={dark} opacity="0.8" />

      <rect x="16" y="18" width="8" height="8" rx="1.5" fill={primary} />
      <rect x="28" y="18" width="8" height="8" rx="1.5" fill={primary} />
      <rect x="40" y="18" width="8" height="8" rx="1.5" fill={primary} />
      <rect x="16" y="30" width="8" height="8" rx="1.5" fill={primary} />
      <rect x="40" y="30" width="8" height="8" rx="1.5" fill={primary} />
      <rect x="16" y="42" width="8" height="8" rx="1.5" fill={primary} />
      <rect x="28" y="42" width="8" height="8" rx="1.5" fill={primary} />
      <rect x="40" y="42" width="8" height="8" rx="1.5" fill={primary} />

      <circle cx="32" cy="34" r="5" fill="#fff" />
      <path d="M29 38 L35 38 L32 46 Z" fill="#fff" />
    </SvgIcon>
  );
}
