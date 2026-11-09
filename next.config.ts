import type { NextConfig } from 'next';

/* webpack config from https://react-svgr.com/docs/next/ */

const nextConfig: NextConfig = {
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
  turbopack: {
    rules: {
      '*.svg': {
        loaders: ['@svgr/webpack'],
        as: '*.js',
      },
    },
  },
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'flagcdn.com' }],
    // Next.js 16 only allows quality 75 by default; app/(auth)/layout.tsx uses quality={100}
    qualities: [75, 100],
  },
};

export default nextConfig;
