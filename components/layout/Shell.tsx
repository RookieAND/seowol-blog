import Link from 'next/link';
import { LangSwitch, Nav } from './Nav';
import { type Locale, tx } from '@/lib/i18n';
import { getSite } from '@/lib/site-data';

export function Header({ locale }: { locale: Locale }) {
  const t = tx(locale);
  return (
    <header className="sticky top-0 z-10 border-b border-white/6 bg-night/72 backdrop-blur-[14px]">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 lg:h-18 lg:flex-nowrap">
        <Link href={`/${locale}`} className="flex h-16 items-center gap-2.5 hover:text-lav">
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
          <Link href={`/${locale}/apply`} className="hidden h-11 items-center rounded-[10px] bg-fill px-5 text-[15px] font-bold whitespace-nowrap text-white transition-colors hover:bg-lav hover:text-night sm:inline-flex">{t('의뢰하기', '依頼する')}</Link>
        </div>
      </div>
    </header>
  );
}

// 주소로 알아보는 연락처. 아이콘은 로고 모양만 딴 단색 그림이라 글자색을 따라간다
const CONTACTS = [
  { host: 'open.kakao.com', mark: 'openkakao.svg', name: ['오픈카톡', 'オープンカカオ'] },
  { host: 'discord.gg', mark: 'discord.svg', name: ['디스코드', 'ディスコード'] },
  { host: 'kmong.com', mark: 'kmong.webp', name: ['크몽', 'クモン'] },
  { host: 'artmug.kr', mark: 'artmug.webp', name: ['아트머그', 'アートマグ'] },
  { host: 'crepe.cm', mark: 'crepe.svg', name: ['크레페', 'クレペ'] },
] as const;

export async function Footer({ locale }: { locale: Locale }) {
  const t = tx(locale);
  const site = await getSite();
  const links = [{ name: t('오픈카톡', 'オープンカカオ'), url: site.kakaoUrl }, { name: t('디스코드', 'ディスコード'), url: site.discordUrl }, ...site.otherSites];
  return (
    <footer className="border-t border-white/6">
      <div className="wrap flex flex-col gap-7 pt-10 pb-12 text-sm text-dim lg:flex-row lg:items-center lg:justify-between">
        <div className="leading-relaxed">
          <p><span className="font-extrabold text-fg">{t('강서월', 'カンソウォル')}</span> · {t('작업 의뢰 통합 사이트', '制作依頼 統合サイト')}</p>
          <p>© {t('강서월', 'カンソウォル')}</p>
        </div>
        <nav aria-label={t('연락처', 'お問い合わせ先')}>
          <ul className="flex flex-wrap gap-2">
            {links.map((l) => {
              const known = CONTACTS.find((c) => l.url.includes(c.host));
              const name = known ? t(known.name[0], known.name[1]) : l.name;
              const mask = known && `url(/images/mark-${known.mark}) center / contain no-repeat`;
              return (
                <li key={l.url}>
                  <a href={l.url} target="_blank" rel="noopener noreferrer" aria-label={name} title={name} className="flex h-11 min-w-11 items-center justify-center rounded-xl border border-white/8 bg-white/3 px-2.5 font-semibold text-sub transition-colors hover:border-lav hover:text-lav">
                    {/* 아이콘이 없는 사이트를 추가하면 이름으로 */}
                    {mask ? <span aria-hidden="true" className="size-5.5 bg-current" style={{ mask, WebkitMask: mask }} /> : name}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
