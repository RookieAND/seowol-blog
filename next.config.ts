import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Tailwind는 사이트 CSS에만 적용 (관리 화면 /studio 제외)
  turbopack: { rules: { 'site.css': { loaders: ['@tailwindcss/turbopack'] } } },
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'i.ytimg.com' }],
  },
  // 폐기한 예전 화면과 검토용 /v2 주소를 지금 주소로 보낸다
  redirects: async () => [
    { source: '/:locale(ko|ja)/v2/:path*', destination: '/:locale/:path*', permanent: true },
    { source: '/:locale(ko|ja)/contact/:path*', destination: '/:locale/apply', permanent: true },
    { source: '/:locale(ko|ja)/portfolio/:group(mvpv|longform|etc)', destination: '/:locale/portfolio', permanent: true },
  ],
};

export default nextConfig;
