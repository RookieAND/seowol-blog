import Link from '@/components/ui/Link';
import type { ReactNode } from 'react';
import { Icon } from './Icon';
import { type Locale, tx } from '@/lib/i18n';

const HERO_POS = { crescent: 'object-[70%_28%]', nebula: 'object-[60%_40%]', moonrise: 'object-[85%_30%]', 'moon-sea': 'object-[70%_40%]' };

/** 하위 페이지 상단 (배경 그림 + 현재 위치 + 제목) */
export function PageHero({ locale, image, title, desc, children, aside }: { locale: Locale; image: keyof typeof HERO_POS; title: string; desc: string; children?: ReactNode; aside?: ReactNode }) {
  const t = tx(locale);
  return (
    <section className="relative overflow-hidden border-b border-white/6">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/images/${image}.webp`} alt="" className={`absolute inset-0 size-full object-cover ${HERO_POS[image]}`} />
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
