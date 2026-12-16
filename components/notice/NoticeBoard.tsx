'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { NoticeLabel } from './NoticeLabel';
import { Icon } from '@/components/ui/Icon';
import { Empty, pill } from '@/components/ui/ui';
import { ymd } from '@/lib/format';
import { type Locale, tx } from '@/lib/i18n';

export type Post = { id: string; category: string; pinned?: boolean; title: string; date: string; text: string; body: ReactNode };
const PAGE = 10;

export default function NoticeBoard({ posts, locale }: { posts: Post[]; locale: Locale }) {
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState<string | null>(posts[0]?.id ?? null);
  const t = tx(locale);

  // 영상 타입 화면에서 특정 글(#글ID)을 누르고 들어온 경우: 그 글이 있는 쪽을 열고 이동
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    const i = posts.findIndex((p) => p.id === id);
    if (i < 0) return;
    setPage(Math.floor(i / PAGE));
    setOpen(id);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'center' }));
  }, [posts]);

  const query = q.trim().toLowerCase();
  const found = posts.filter((p) => !query || `${p.title}\n${p.text}`.toLowerCase().includes(query));
  const tabs = [['all', t('전체', 'すべて')], ['notice', t('공지', 'お知らせ')], ['event', t('이벤트', 'イベント')]].map(([key, label]) => ({ key, label, list: found.filter((p) => key === 'all' || p.category === key) }));
  const list = tabs.find((x) => x.key === cat)!.list;
  const pages = Math.ceil(list.length / PAGE);

  return (
    <section className="wrap pt-10 pb-20 lg:pb-28">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-5">
        <div role="group" aria-label={t('공지 분류', 'お知らせ分類')} className="flex flex-wrap gap-2">
          {tabs.map((x) => (
            <button key={x.key} type="button" aria-pressed={cat === x.key} onClick={() => { setCat(x.key); setPage(0); }} className={`inline-flex h-11 items-center gap-2 px-4.5 text-[15px] ${pill(cat === x.key)}`}>
              {x.label}<span className={`rounded-full px-1.75 py-0.5 text-xs font-extrabold ${cat === x.key ? 'bg-night/12' : 'bg-white/6 text-sub'}`}>{x.list.length}</span>
            </button>
          ))}
        </div>
        <label className="relative block w-full sm:w-80">
          <span className="sr-only">{t('공지 검색', 'お知らせ検索')}</span>
          <Icon name="search" size={18} className="absolute top-3.25 left-4 text-dim" />
          <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder={t('공지 · 이벤트 검색', 'お知らせ · イベント検索')} className="h-11 w-full rounded-xl border border-white/12 bg-card pr-4 pl-11 text-[15px] outline-none placeholder:text-dim focus:border-pri" />
        </label>
      </div>
      <div key={`${cat}-${page}`} className="flex animate-fade-up flex-col gap-2.5">
        {list.slice(page * PAGE, (page + 1) * PAGE).map((p) => {
          const on = open === p.id;
          return (
            <article key={p.id} id={p.id} className={`rounded-2xl border ${p.pinned ? 'border-tint/45 bg-tint/12' : 'border-white/8 bg-card'}`}>
              <button type="button" aria-expanded={on} aria-controls={`${p.id}-body`} onClick={() => setOpen(on ? null : p.id)} className="grid w-full grid-cols-[1fr_auto] items-center gap-x-5 gap-y-2 px-5 py-5 text-left sm:grid-cols-[1fr_auto_auto] sm:px-6">
                <NoticeLabel {...p} locale={locale} />
                <time className="row-start-2 text-sm font-semibold text-dim tabular-nums sm:row-start-auto">{ymd(p.date)}</time>
                <Icon name="down" size={20} className={`row-span-2 text-dim transition-transform sm:row-span-1 ${on ? 'rotate-180' : ''}`} />
              </button>
              <div id={`${p.id}-body`} hidden={!on} className="mx-5 animate-fade-up border-t border-white/8 py-5 sm:mx-6">{p.body}</div>
            </article>
          );
        })}
        {!list.length && <Empty>{t('표시할 내용이 없습니다', '該当する項目がありません')}</Empty>}
      </div>
      {pages > 1 && (
        <nav aria-label={t('쪽 이동', 'ページ移動')} className="mt-10 flex flex-wrap justify-center gap-1.5">
          {Array.from({ length: pages }, (_, i) => (
            <button key={i} type="button" aria-current={i === page ? 'page' : undefined} onClick={() => setPage(i)} className={`size-10 rounded-[10px] border text-sm font-bold transition-colors ${i === page ? 'border-pri bg-tint/16' : 'border-white/10 text-sub hover:border-white/30'}`}>{i + 1}</button>
          ))}
        </nav>
      )}
    </section>
  );
}
