/**
 * Design token constants used across the theme.
 * These values feed into createTheme() in base.ts.
 */
export const tokens = {
  // Custom palette colors
  surface: {
    light: '#fafafa',
    main: '#f5f5f5',
    dark: '#e0e0e0',
  },
  highlight: {
    light: '#e3f2fd',
    main: '#bbdefb',
    dark: '#90caf9',
  },

  // Border radii
  borderRadius: {
    sm: 6,
    md: 8,
    lg: 12,
    xl: 16,
  },

  // Spacing (8px grid)
  spacing: 8,

  // Max widths
  maxWidth: {
    sm: 600,
    md: 900,
    lg: 1200,
  },
} as const;
