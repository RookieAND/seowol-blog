'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { locales, type Locale } from '@/lib/i18n';
import { tx } from '@/lib/v2';
import { Icon } from './ui';

export function Nav({ locale }: { locale: Locale }) {
  const path = usePathname();
  const t = tx(locale);
  const items = [
    ['/request', t('의뢰 안내', '依頼案内')],
    ['/portfolio', t('포트폴리오', 'ポートフォリオ')],
    ['#process', t('진행 방식', '進め方')],
    ['/notice', t('공지', 'お知らせ')],
    ['/apply', t('문의', 'お問い合わせ')],
  ];
  return (
    <nav aria-label={t('주 메뉴', 'メインメニュー')} className="order-last -mx-5 flex w-screen gap-6 overflow-x-auto px-5 text-[15px] font-semibold whitespace-nowrap lg:order-none lg:mx-0 lg:w-auto lg:gap-8 lg:px-0">
      {items.map(([href, label]) => {
        const on = href.startsWith('/') && path.startsWith(`/${locale}/v2${href}`);
        return (
          <Link key={href} href={`/${locale}/v2${href}`} aria-current={on ? 'page' : undefined} className={`border-b-2 pt-1 pb-2.5 transition-colors lg:pt-1.5 lg:pb-1.5 ${on ? 'border-pri text-white' : 'border-transparent hover:text-lav'}`}>{label}</Link>
        );
      })}
    </nav>
  );
}

export function LangSwitch({ locale }: { locale: Locale }) {
  const rest = usePathname().replace(/^\/(ko|ja)/, '');
  return (
    <div role="group" aria-label="Language" className="flex h-9 items-center gap-0.5 rounded-full border border-white/12 p-0.75">
      <Icon name="globe" stroke={1.8} className="mr-1 ml-2 text-dim" />
      {locales.map((l) => (
        <Link key={l} href={`/${l}${rest}`} hrefLang={l} aria-current={l === locale || undefined} className={`flex h-7 items-center rounded-full px-3 text-xs tracking-wider uppercase ${l === locale ? 'bg-white/12 font-bold text-fg' : 'font-semibold text-dim hover:text-fg'}`}>{l}</Link>
      ))}
    </div>
  );
}
