import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Locale } from '@/lib/i18n';
import { groupLabel, tx, won, ymd, type Work } from '@/lib/site';
import type { Group } from '@/lib/site-config';
import HoverVideo from './HoverVideo';

/* ---------- 아이콘 ---------- */
const ICONS = {
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  back: <path d="M19 12H5M11 6l-6 6 6 6" />,
  right: <path d="M9 6l6 6-6 6" />,
  down: <path d="M6 9l6 6 6-6" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4-4" /></>,
  reset: <><path d="M4 4v6h6M20 20v-6h-6" /><path d="M5.5 15a7 7 0 0 0 12.2 2M18.5 9A7 7 0 0 0 6.3 7" /></>,
  pin: <path d="M12 17v5M8 3h8l-1 6 3 3H6l3-3z" />,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" /></>,
  calendar: <><rect x="3.5" y="5" width="17" height="15" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>,
  video: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M10 9.5v5l4.5-2.5z" /></>,
  stack: <><path d="M12 3l9 5-9 5-9-5z" /><path d="M3 13l9 5 9-5" /></>,
  layers: <><path d="M12 3l8 4.5-8 4.5-8-4.5z" /><path d="M4 12l8 4.5 8-4.5" /><path d="M4 16.5l8 4.5 8-4.5" /></>,
  music: <><path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" /></>,
  screen: <><rect x="3" y="4" width="18" height="13" rx="2.5" /><path d="M8 21h8M12 17v4" /></>,
  star: <path d="M12 3l2.2 5.3L20 9l-4.4 3.8L17 18.5 12 15.6 7 18.5l1.4-5.7L4 9l5.8-.7z" />,
  phone: <><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 10v4l3-2z" /></>,
  dots: <><circle cx="6" cy="12" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="18" cy="12" r="1.5" /></>,
  doc: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></>,
  chat: <><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /><path d="M9 12h6" /></>,
  clap: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M3 9h18M8 5l-2 4M14 5l-2 4M20 5l-2 4" /></>,
  download: <><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7" /><path d="M12 3v12M7.5 10.5L12 15l4.5-4.5" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  people: <><circle cx="9" cy="8" r="3.2" /><path d="M3.5 19c.9-3 3-4.6 5.5-4.6s4.6 1.6 5.5 4.6" /><path d="M16 5.5a3 3 0 0 1 0 5.6M18.5 14.6c1.2.8 1.8 2.3 2 4.4" /></>,
  person: <><circle cx="12" cy="8.5" r="3.5" /><path d="M5 20c1.2-3.6 4-5.5 7-5.5s5.8 1.9 7 5.5" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16.5v.01" /></>,
  book: <><path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z" /><path d="M4 19V5M8 7h6" /></>,
  horn: <><path d="M4 10v4a1 1 0 0 0 1 1h2l5 4V5L7 9H5a1 1 0 0 0-1 1z" /><path d="M16 9a3.5 3.5 0 0 1 0 6" /></>,
  image: <><rect x="3" y="5" width="18" height="14" rx="2.5" /><circle cx="9" cy="10" r="1.8" /><path d="M21 16l-5-5-8 8" /></>,
  caption: <><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M7 13h4M13 13h4M7 16h7" /></>,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  eye: <><path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></>,
  play: <path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none" />,
};
export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 16, stroke = 2, className = '' }: { name: IconName; size?: number; stroke?: number; className?: string }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${name === 'arrow' ? 'nudge' : ''} ${className}`}>
      {ICONS[name]}
    </svg>
  );
}

/* ---------- 버튼·칩 ---------- */
const btnBase = 'inline-flex h-13 items-center justify-center gap-2 rounded-xl px-6 text-[15px] font-extrabold transition-colors';
export const btnPri = `${btnBase} bg-pri text-night hover:bg-lav`;
export const btnFill = `${btnBase} bg-fill text-white hover:bg-lav hover:text-night`;
export const btnLine = `${btnBase} border border-white/20 text-fg hover:border-lav hover:text-lav`;

export const pill = (on: boolean) =>
  `rounded-full border transition-colors ${on ? 'border-transparent bg-fg font-extrabold text-night' : 'border-white/12 font-semibold text-mute hover:border-white/30 hover:text-fg'}`;

const DOT: Record<Group, string> = { mvpv: 'bg-mvpv shadow-mvpv', longform: 'bg-longform shadow-longform', etc: 'bg-etc shadow-etc' };
export const Dot = ({ group, glow }: { group: Group; glow?: boolean }) => (
  <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${DOT[group]} ${glow ? 'shadow-[0_0_8px]' : 'shadow-none'}`} />
);

/* ---------- 제목 ---------- */
export function SectionTitle({ no, label, title, children }: { no: string; label: string; title: string; children?: ReactNode }) {
  return (
    <div className="reveal mb-10 flex flex-wrap items-end justify-between gap-6">
      <div>
        <p className="mb-4.5 flex w-fit items-center gap-2.5 rounded-full border border-tint/30 bg-tint/12 py-1.25 pr-4 pl-1.25">
          <span className="flex size-7.5 items-center justify-center rounded-full bg-fill text-sm font-black text-white tabular-nums">{no}</span>
          <span className="text-[15px] font-extrabold tracking-widest text-[#e3e9f4]">{label}</span>
        </p>
        <h2 className="text-[clamp(28px,5vw,44px)] leading-tight font-extrabold tracking-[-0.03em]">{title}</h2>
      </div>
      {children}
    </div>
  );
}

const HERO_POS = { crescent: 'object-[70%_28%]', nebula: 'object-[60%_40%]', moonrise: 'object-[85%_30%]', 'moon-sea': 'object-[70%_40%]' };

/** 하위 페이지 상단 (배경 그림 + 현재 위치 + 제목) */
export function PageHero({ locale, image, title, desc, children, aside }: { locale: Locale; image: keyof typeof HERO_POS; title: string; desc: string; children?: ReactNode; aside?: ReactNode }) {
  const t = tx(locale);
  return (
    <section className="relative overflow-hidden border-b border-white/6">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/images/${image}.jpg`} alt="" className={`absolute inset-0 size-full object-cover ${HERO_POS[image]}`} />
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgba(22,21,31,.94)_0%,rgba(22,21,31,.7)_45%,rgba(22,21,31,.15)_80%),linear-gradient(0deg,#16151f_0%,rgba(22,21,31,0)_45%)]" />
      <div className="wrap relative flex flex-wrap items-end justify-between gap-8 pt-16 pb-12 lg:pt-26 lg:pb-18">
        <div className="intro">
          <nav aria-label={t('현재 위치', '現在位置')} className="mb-4 flex items-center gap-2 text-sm font-semibold text-dim">
            <Link href={`/${locale}`} className="hover:text-lav">{t('홈', 'ホーム')}</Link>
            <Icon name="right" size={14} />
            <span className="text-soft">{title}</span>
          </nav>
          <h1 className="text-[clamp(36px,6vw,56px)] leading-tight font-extrabold tracking-[-0.03em]">{title}</h1>
          <p className="mt-3.5 max-w-155 text-base leading-relaxed text-sub lg:text-lg">{desc}</p>
          {children && <div className="mt-7 flex flex-wrap gap-2.5">{children}</div>}
        </div>
        {aside}
      </div>
    </section>
  );
}

/* ---------- 영상 카드 ---------- */
const CARD = {
  lg: { box: 'rounded-[22px]', body: 'gap-3.5 px-5 py-6 sm:px-7', title: 'text-[22px] leading-[1.35] min-h-[2.7em]' },
  md: { box: 'rounded-[18px]', body: 'gap-2.5 px-5 pt-4.5 pb-5', title: 'text-[19px] leading-[1.4] min-h-[2.8em]' },
  sm: { box: 'rounded-[18px]', body: 'gap-2.5 px-5 pt-4.5 pb-5', title: 'text-[17px] leading-[1.4] min-h-[2.8em]' },
};

export function Thumb({ id, src, className = '' }: { id: string; src: string | null; className?: string }) {
  return (
    <HoverVideo id={id} className={`block aspect-video overflow-hidden bg-linear-135 from-[#2f3c63] to-[#6a86c2] ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src && <img src={src} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />}
    </HoverVideo>
  );
}

export const PlayBadge = ({ size = 'size-16' }: { size?: string }) => (
  <span aria-hidden="true" className={`pointer-events-none absolute top-1/2 left-1/2 flex -translate-1/2 items-center justify-center rounded-full border border-white/30 bg-night/50 text-white backdrop-blur-sm transition-opacity group-hover:opacity-0 ${size}`}>
    <Icon name="play" size={22} />
  </span>
);

export function WorkCard({ work: w, locale, size = 'md' }: { work: Work; locale: Locale; size?: keyof typeof CARD }) {
  const c = CARD[size];
  return (
    <a href={`https://www.youtube.com/watch?v=${w.id}`} target="_blank" rel="noopener noreferrer" className={`reveal group flex min-w-0 flex-col overflow-hidden border border-white/8 bg-card lift hover:border-tint/60 ${c.box}`}>
      <span className="relative block">
        <Thumb id={w.id} src={w.thumb} />
        {w.group && (
          <span className="pointer-events-none absolute top-2.5 left-2.5 inline-flex items-center gap-1.75 rounded-full border border-white/14 bg-night/72 px-2.5 py-1.25 text-xs font-extrabold backdrop-blur-sm">
            <Dot group={w.group} glow />{groupLabel(w.group, locale)}
          </span>
        )}
        {size === 'lg' && <PlayBadge />}
      </span>
      <span className={`flex flex-1 flex-col ${c.body}`}>
        {/* 날짜를 모르는 영상은 연도만이라도 보여 줘 카드 높이를 맞춘다 */}
        <span className="text-sm font-semibold text-dim tabular-nums">{w.date ? ymd(w.date) : w.year || tx(locale)('이전 작업', '過去の作品')}</span>
        <span className={`line-clamp-2 font-extrabold tracking-[-0.01em] ${c.title}`}>{w.title}</span>
        {(w.tags.length > 0 || w.client) && (
          <span className="mt-auto flex items-end justify-between gap-3 pt-1.5 text-[13px] font-bold">
            <span className="flex min-w-0 flex-wrap gap-1.5 text-soft">
              {w.tags.slice(0, size === 'sm' ? 2 : 3).map((g) => (
                <span key={g} className="max-w-full truncate rounded-full border border-tint/25 bg-tint/18 px-3 py-1.25">#{g.replace(/^#/, '')}</span>
              ))}
            </span>
            {w.client && (
              <span className="inline-flex max-w-1/2 shrink-0 items-center gap-2 text-mute">
                <span aria-hidden="true" className="relative flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/14 bg-[#2b2a39] text-sub">
                  <Icon name="person" stroke={1.8} />
                  {/* 사진을 못 불러오면 뒤의 아이콘이 그대로 보인다 */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {w.avatar && <img src={w.avatar} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />}
                </span>
                <span className="truncate">{w.client}</span>
              </span>
            )}
          </span>
        )}
      </span>
    </a>
  );
}

/* ---------- 분류 탭 (전체 / MV & PV / 롱폼 / 기타) ---------- */
export function GroupTabs({ locale, value, counts, onChange, className = 'h-13 text-[17px]' }: { locale: Locale; value: Group | null; counts: Record<'all' | Group, number>; onChange: (g: Group | null) => void; className?: string }) {
  const t = tx(locale);
  return (
    <div role="group" aria-label={t('분류', '分類')} className="flex gap-6 overflow-x-auto overflow-y-hidden lg:gap-9">
      {([null, 'mvpv', 'longform', 'etc'] as const).map((g) => {
        const on = value === g;
        const n = counts[g ?? 'all'];
        return (
          <button key={g ?? 'all'} type="button" aria-pressed={on} onClick={() => onChange(g)} className={`relative inline-flex shrink-0 items-center gap-2 whitespace-nowrap transition-colors ${className} ${on ? 'font-extrabold text-fg' : n ? 'font-semibold text-dim hover:text-fg' : 'font-semibold text-dim/50 hover:text-dim'}`}>
            <span>{g ? groupLabel(g, locale) : t('전체', 'すべて')}</span>
            <span className={`pt-0.5 text-[14px] font-bold tabular-nums ${on ? 'text-soft' : 'text-dim/70'}`}>{won(n)}</span>
            {on && <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 animate-grow rounded-full bg-fill" />}
          </button>
        );
      })}
    </div>
  );
}
export const countBy = (works: Work[]) => ({
  all: works.length,
  mvpv: works.filter((w) => w.group === 'mvpv').length,
  longform: works.filter((w) => w.group === 'longform').length,
  etc: works.filter((w) => w.group === 'etc').length,
});

/* ---------- 안내 띠 ---------- */
export const band = 'flex flex-col items-start justify-between gap-5 rounded-[20px] border border-tint/35 bg-tint/12 p-6 sm:flex-row sm:items-center sm:px-8';
export const Empty = ({ children }: { children: ReactNode }) => (
  <p className="rounded-[18px] border border-dashed border-white/12 px-6 py-14 text-center text-dim">{children}</p>
);
