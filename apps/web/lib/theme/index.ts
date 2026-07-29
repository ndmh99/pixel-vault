'use client';

import { createTheme, responsiveFontSizes } from '@mui/material/styles';
import { deepmerge } from '@mui/utils';
import { baseTheme } from './base';
import { darkTheme } from './dark';
import { overrides } from './overrides';

export type ThemeMode = 'light' | 'dark';

/**
 * Build the complete MUI theme for the given mode.
 * Merges: base (palette/typography) + dark overrides + component overrides.
 * Enables CSS theme variables and responsive font sizes.
 */
export function buildTheme(mode: ThemeMode = 'light') {
  const paletteOverrides = mode === 'dark' ? darkTheme : {};

  let theme = createTheme(
    deepmerge(baseTheme, paletteOverrides),
    { components: overrides },
    { cssVariables: true }
  );

  theme = responsiveFontSizes(theme);
  return theme;
}

/**
 * Default theme (light mode) for use in root layout.
 */
export const theme = buildTheme('light');
