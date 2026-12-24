import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    // Audio is sent to a server action for transcription; the default limit is 1 MB.
    serverActions: { bodySizeLimit: '4mb' },
  },
  images: {
    domains: ['images.unsplash.com'],
  },
};

export default nextConfig;
