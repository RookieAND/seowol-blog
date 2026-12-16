import HoverVideo from './HoverVideo';
import { Icon } from './Icon';
import { Dot } from './ui';
import { ymd } from '@/lib/format';
import { groupLabel, type Locale, tx } from '@/lib/i18n';
import { youtubeWatchUrl } from '@/lib/site-config';
import type { Work } from '@/lib/site-data';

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
    <a href={youtubeWatchUrl(w.id)} target="_blank" rel="noopener noreferrer" className={`reveal group flex min-w-0 flex-col overflow-hidden border border-white/8 bg-card lift hover:border-tint/60 ${c.box}`}>
      <span className="relative block">
        <Thumb id={w.id} src={w.thumb} />
        {w.group && (
          <span className="pointer-events-none absolute top-2.5 left-2.5 inline-flex items-center gap-1.75 rounded-full border border-white/14 bg-night/72 px-2.5 py-1.25 text-xs font-extrabold backdrop-blur-sm">
            <Dot group={w.group} glow />{groupLabel(w.group, locale)}
            {w.subType && <><span aria-hidden="true" className="h-2.5 w-px bg-white/25" /><span className="font-bold text-soft">{w.subType}</span></>}
          </span>
        )}
        {size === 'lg' && <PlayBadge />}
      </span>
      <span className={`flex flex-1 flex-col ${c.body}`}>
        {/* 날짜를 모르는 영상은 연도만이라도 보여 줘 카드 높이를 맞춘다 */}
        <span className="text-sm font-semibold text-dim tabular-nums">{w.date ? ymd(w.date) : w.years[0] || tx(locale)('이전 작업', '過去の作品')}</span>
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
