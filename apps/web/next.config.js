/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@pixel-vault/core', '@pixel-vault/db', '@pixel-vault/queue'],
  experimental: {
    optimizePackageImports: ['@mui/material', '@mui/icons-material'],
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals.push('bullmq');
    }
    return config;
  },
};

module.exports = nextConfig;
