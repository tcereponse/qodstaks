import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  transpilePackages: ['@v9canvas/ui', '@v9canvas/shared'],
  experimental: {
    serverActions: true,
  },
}

export default nextConfig