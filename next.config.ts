import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Tailwind는 사이트 CSS에만 적용 (관리 화면 /studio 제외)
  turbopack: { rules: { 'site.css': { loaders: ['@tailwindcss/turbopack'] } } },
  // public 파일은 기본값이 '매번 다시 확인'이라 재방문마다 요청이 나간다. 이미지를 바꿀 때는 파일 이름도 바꾼다
  headers: async () => [{ source: '/images/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000' }] }],
  // 폐기한 예전 화면과 검토용 /v2 주소를 지금 주소로 보낸다
  redirects: async () => [
    // 예전 vercel.app 주소의 화면은 대표 도메인으로 (검색 중복 방지). /studio와 /api는 로그인·웹훅이 끊기지 않게 그대로 둔다
    { source: '/:locale(ko|ja)/:path*', has: [{ type: 'host', value: 'seowol-(?:blog|site)\\.vercel\\.app' }], destination: 'https://www.seowol.mov/:locale/:path*', permanent: true },
    // 언어가 없는 주소는 한국어로. proxy.ts로 하면 모든 요청마다 함수가 실행되어 여기서 처리한다
    { source: '/', destination: '/ko', permanent: false },
    { source: '/:path((?!(?:ko|ja|api|studio)(?:/|$)|_|.*\\..*).+)', destination: '/ko/:path', permanent: false },
    // 배포 전에 열어 둔 화면이 부르는 예전 이미지 주소
    { source: '/images/:name(discord|openkakao).png', destination: '/images/:name.svg', permanent: true },
    { source: '/images/:name(discord|openkakao).webp', destination: '/images/:name.svg', permanent: true },
    { source: '/images/:name(kmong|artmug).png', destination: '/images/:name.webp', permanent: true },
    { source: '/images/:name(crescent|dusk|hills|moon-sea|moonrise|nebula).jpg', destination: '/images/:name.webp', permanent: true },
    { source: '/:locale(ko|ja)/v2/:path*', destination: '/:locale/:path*', permanent: true },
    { source: '/:locale(ko|ja)/contact/:path*', destination: '/:locale/apply', permanent: true },
    { source: '/:locale(ko|ja)/portfolio/:group(mvpv|longform|etc)', destination: '/:locale/portfolio', permanent: true },
  ],
};

export default nextConfig;
