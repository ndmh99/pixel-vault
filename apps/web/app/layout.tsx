import type { Metadata } from 'next';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v14-appRouter';
import { GlobalStyles } from '@mui/material';
import { ColorModeProvider } from '@/lib/theme/ColorModeContext';
import { pixelFont } from '@/lib/fonts';
import { AppShell } from '@/components/layout/app-shell';

export const metadata: Metadata = {
  title: 'Pixel Vault — Image Preservation Platform',
  description: 'Preserve image data for downstream AI interpretation with exact byte storage and canonical raster decoding.',
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={pixelFont.variable}>
      <body>
        <GlobalStyles styles={{ html: { overscrollBehavior: 'none' }, body: { overscrollBehavior: 'none' } }} />
        <AppRouterCacheProvider>
          <ColorModeProvider>
            <AppShell>{children}</AppShell>
          </ColorModeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
