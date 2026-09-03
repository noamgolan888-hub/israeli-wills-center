import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  // Images are pre-processed at build time by scripts/build-images.mjs into
  // static AVIF/WebP/JPEG derivatives, so the runtime optimizer is not needed.
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
