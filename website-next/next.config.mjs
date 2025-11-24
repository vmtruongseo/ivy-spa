import { withPayload } from '@payloadcms/next/withPayload'
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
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
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
    // allowedDevOrigins: ["localhost:3000", "172.29.192.1:3000"],
  },
};

export default withPayload(nextConfig);
