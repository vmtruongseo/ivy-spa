import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
