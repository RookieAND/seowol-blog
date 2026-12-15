import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Footer, Header } from '@/components/v2/Shell';
import { dictionaries, isLocale, locales } from '@/lib/i18n';
import '../v2.css';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = dictionaries[locale];
  // 검토용 화면이라 검색에는 노출하지 않는다. 정식 전환 때 robots를 지운다.
  return { title: `${d.siteName} ${d.siteSub}`, description: d.hero.desc, robots: { index: false } };
}

export default async function V2Layout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale}>
      <head>
        <link rel="preload" href="/fonts/SUITE-Variable.woff2" as="font" type="font/woff2" crossOrigin="" />
        {/* 한국어 화면에도 일본어 영상 제목이 나온다 */}
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@300..900&display=swap" />
      </head>
      <body className="min-h-screen font-sans leading-[1.4] antialiased lg:leading-tight">
        <Header locale={locale} />
        <main className="overflow-x-clip">{children}</main>
        <Footer locale={locale} />
      </body>
    </html>
  );
}
