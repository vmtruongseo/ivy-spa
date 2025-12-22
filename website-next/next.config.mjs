import { withPayload } from '@payloadcms/next/withPayload'
import path from 'path';
import { fileURLToPath } from 'url';
import bundleAnalyzer from '@next/bundle-analyzer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // CRITICAL: Skip error page prerendering to avoid Payload UI bugs
  skipTrailingSlashRedirect: true,
  trailingSlash: false,
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
  // Skip generating error pages at build time - render on-demand only
  generateBuildId: async () => {
    return 'ivy-spa-' + Date.now()
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "img.youtube.com",
      },
      {
        protocol: "http",
        hostname: "localhost",
      },
    ],
  },
  webpack: (config) => {
    config.externals.push({
      'utf-8-validate': 'commonjs utf-8-validate',
      'bufferutil': 'commonjs bufferutil',
      'pino-pretty': 'commonjs pino-pretty',
      'lokijs': 'commonjs lokijs',
    })
    return config
  },
  serverExternalPackages: ['pino', 'payload', '@payloadcms/db-mongodb', 'sharp'],
  transpilePackages: ['@payloadcms/plugin-seo'],
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
    // allowedDevOrigins: ["localhost:3000", "172.29.192.1:3000"],
  },
};

// Turbopack removed

export default withPayload(withBundleAnalyzer(nextConfig));
