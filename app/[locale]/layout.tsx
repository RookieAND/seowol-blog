import type { Viewport } from 'next';
import localFont from 'next/font/local';
import { notFound } from 'next/navigation';
import { Footer, Header } from '@/components/layout/Shell';
import { isLocale, locales } from '@/lib/i18n';
import '../fonts/fonts.css';
import '../site.css';

// 화면 고정 문구용 글자만 먼저 받고, 나머지 한글은 fonts.css의 조각에서 필요할 때 받는다
const core = localFont({ src: '../fonts/core.woff2', weight: '300 900', variable: '--font-core', adjustFontFallback: false });
// 한국어 화면에도 일본어 영상 제목이 나온다. 쓰인 글자의 조각만 내려받는데, 일본어 화면은 조각이 20개쯤이라 우리 Vercel 대신 Google 서버에서 받는다
const JP_FONT = 'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@100..900&display=swap';

export const viewport: Viewport = { themeColor: '#16151f', colorScheme: 'dark' };

export const dynamicParams = false; // 없는 주소는 함수를 실행하지 않고 바로 404
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale} className={core.variable}>
      <head>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={JP_FONT} precedence="default" />
      </head>
      <body className="min-h-screen font-sans leading-[1.4] antialiased lg:leading-tight">
        <Header locale={locale} />
        <main className="overflow-x-clip">{children}</main>
        <Footer locale={locale} />
      </body>
    </html>
  );
}
