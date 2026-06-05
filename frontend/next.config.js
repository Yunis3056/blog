/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['localhost'],
  },
  async rewrites() {
    const apiRewriteUrl = process.env.API_REWRITE_URL || 'http://localhost:3001';

    return [
      {
        source: '/api/:path*',
        destination: `${apiRewriteUrl.replace(/\/$/, '')}/api/:path*`,
      },
      {
        source: '/uploads/:path*',
        destination: `${apiRewriteUrl.replace(/\/$/, '')}/uploads/:path*`,
      },
    ];
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
  },
}

module.exports = nextConfig
