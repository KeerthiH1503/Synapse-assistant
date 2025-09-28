import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
      // Allow more time for long-running actions like video generation.
      maxDuration: 120,
    }
  },
  env: {
    NEXT_PUBLIC_SHOW_BANNER_API_KEY_MISSING: process.env.GEMINI_API_KEY ? "" : "true",
  }
};

export default nextConfig;

    