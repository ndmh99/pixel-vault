export interface DocNavItem {
  label: string;
  href: string;
}

export interface DocNavSection {
  title: string;
  items: DocNavItem[];
}

export const DOCS_NAVIGATION: DocNavSection[] = [
  {
    title: 'Getting Started',
    items: [
      { label: 'Quickstart', href: '/docs/quickstart' },
      { label: 'Upload Flow', href: '/docs/upload' },
      { label: 'Image Recovery', href: '/docs/recovery' },
    ],
  },
  {
    title: 'Guides',
    items: [
      { label: 'API Reference', href: '/docs/api' },
      { label: 'Deployment', href: '/docs/deployment' },
    ],
  },
  {
    title: 'Reference',
    items: [
      { label: 'Supported Formats', href: '/docs/formats' },
      { label: 'Preservation Levels', href: '/docs/preservation' },
      { label: 'Manifest Schema', href: '/docs/manifest' },
      { label: 'Configuration', href: '/docs/configuration' },
    ],
  },
];
