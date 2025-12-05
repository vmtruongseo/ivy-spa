import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Fix workspace root detection issue
  experimental: {
    turbo: {
      root: __dirname,
    },
  },
  
  // Explicitly load environment variables from this directory
  env: {
    // These will be embedded at build time
  },
  
  // Server-side runtime config
  serverRuntimeConfig: {
    // Will only be available on the server side
  },
  
  // Public runtime config
  publicRuntimeConfig: {
    // Will be available on both server and client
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
}

export default nextConfig
