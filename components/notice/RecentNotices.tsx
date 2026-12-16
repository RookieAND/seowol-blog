'use client';

import Link from 'next/link';
import { useState } from 'react';
import { NoticeLabel } from './NoticeLabel';
import { Icon } from '@/components/ui/Icon';
import { Empty, pill } from '@/components/ui/ui';
import { ymd } from '@/lib/format';
import { type Locale, tx } from '@/lib/i18n';

type Item = { id: string; category: string; pinned?: boolean; title: string; date: string };

export default function RecentNotices({ items, locale }: { items: Item[]; locale: Locale }) {
  const [cat, setCat] = useState('all');
  const t = tx(locale);
  const tabs = [['all', t('전체보기', 'すべて')], ['notice', t('공지사항', 'お知らせ')], ['event', t('이벤트', 'イベント')]];
  const shown = items.filter((i) => cat === 'all' || i.category === cat).slice(0, 4);
  return (
    <div className="reveal rounded-[22px] border-[1.5px] border-white/8 bg-card bg-linear-165 from-tint/13 to-tint/0 to-55% p-5 sm:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h3 className="text-xl font-extrabold">{t('공지 · 이벤트', 'お知らせ · イベント')}</h3>
        <div role="group" aria-label={t('공지 분류', 'お知らせ分類')} className="flex gap-1.5">
          {tabs.map(([k, label]) => (
            <button key={k} type="button" aria-pressed={cat === k} onClick={() => setCat(k)} className={`h-8.5 px-3.5 text-[13px] ${pill(cat === k)}`}>{label}</button>
          ))}
        </div>
      </div>
      <div key={cat} className="flex animate-fade-up flex-col gap-2.5">
        {shown.map((n) => (
          <Link key={n.id} href={`/${locale}/notice/board#${n.id}`} className={`grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-2 rounded-[14px] border px-5 py-4.5 transition-colors hover:border-tint/60 sm:grid-cols-[1fr_auto_auto] ${n.pinned ? 'border-tint/45 bg-tint/12' : 'border-white/7 bg-white/3'}`}>
            <NoticeLabel {...n} locale={locale} />
            <time className="row-start-2 text-sm font-semibold text-dim tabular-nums sm:row-start-auto">{ymd(n.date)}</time>
            <Icon name="right" size={18} className="row-span-2 text-dim sm:row-span-1" />
          </Link>
        ))}
        {!shown.length && <Empty>{t('표시할 내용이 없습니다', '該当する項目がありません')}</Empty>}
      </div>
    </div>
  );
}
