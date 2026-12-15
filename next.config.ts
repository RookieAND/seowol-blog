import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Tailwind는 /v2 전용 CSS에만 적용 (기존 페이지 CSS는 그대로)
  turbopack: { rules: { 'v2.css': { loaders: ['@tailwindcss/turbopack'] } } },
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'i.ytimg.com' }],
  },
};

export default nextConfig;
