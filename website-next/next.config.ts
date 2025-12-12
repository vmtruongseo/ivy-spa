import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Explicitly load environment variables from this directory
  env: {
    // These will be embedded at build time
  },

  // Webpack config to ensure proper env loading
  webpack: (config, { isServer }) => {
    // Ensure .env file is loaded from correct directory
    if (isServer) {
      // Server-side only
      console.log('Webpack loading from:', __dirname)
    }
    return config
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'localhost',
      },
    ],
  },
}

export default nextConfig
