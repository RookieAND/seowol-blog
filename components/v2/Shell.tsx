import Link from 'next/link';
import type { Locale } from '@/lib/i18n';
import { tx } from '@/lib/v2';
import { LangSwitch, Nav } from './Nav';

export function Header({ locale }: { locale: Locale }) {
  const t = tx(locale);
  return (
    <header className="sticky top-0 z-10 border-b border-white/6 bg-night/72 backdrop-blur-[14px]">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 lg:h-18 lg:flex-nowrap">
        <Link href={`/${locale}/v2`} className="flex h-16 items-center gap-2.5 hover:text-lav">
          <svg aria-hidden="true" width="26" height="26" viewBox="0 0 32 32">
            <defs><linearGradient id="moon" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#AFC0E6" /><stop offset="1" stopColor="#7B6BFF" /></linearGradient></defs>
            <path d="M21 3a13 13 0 1 0 8 23A11 11 0 0 1 21 3z" fill="url(#moon)" />
          </svg>
          <span className="text-xl font-extrabold whitespace-nowrap">{t('강서월', 'カンソウォル')}</span>
          <span className="hidden text-xs font-semibold tracking-[0.12em] whitespace-nowrap text-dim xl:inline">VIDEO WORKS</span>
        </Link>
        <Nav locale={locale} />
        <div className="flex items-center gap-3">
          <LangSwitch locale={locale} />
          <Link href={`/${locale}/v2/apply`} className="hidden h-11 items-center rounded-[10px] bg-fill px-5 text-[15px] font-bold whitespace-nowrap text-white transition-colors hover:bg-lav hover:text-night sm:inline-flex">{t('의뢰하기', '依頼する')}</Link>
        </div>
      </div>
    </header>
  );
}

export function Footer({ locale }: { locale: Locale }) {
  const t = tx(locale);
  return (
    <footer className="border-t border-white/6">
      <div className="wrap flex flex-wrap justify-between gap-6 pt-10 pb-12 text-sm text-dim">
        <div><span className="font-extrabold text-fg">{t('강서월', 'カンソウォル')}</span> · {t('작업 의뢰 통합 사이트', '制作依頼 統合サイト')}</div>
        <div>© {t('강서월', 'カンソウォル')}</div>
      </div>
    </footer>
  );
}
