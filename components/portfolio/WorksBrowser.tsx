'use client';

import { useMemo, useState } from 'react';
import { countBy, GroupTabs } from '@/components/ui/GroupTabs';
import { Icon } from '@/components/ui/Icon';
import { WorkCard } from '@/components/ui/WorkCard';
import { Empty, pill } from '@/components/ui/ui';
import { groupLabel, type Locale, tx } from '@/lib/i18n';
import { matches } from '@/lib/search';
import { type Group, SUBTYPES } from '@/lib/site-config';
import type { Work } from '@/lib/site-data';

const PAGE = 8;

export default function WorksBrowser({ works, years, locale }: { works: Work[]; years: { key: string; label: string }[]; locale: Locale }) {
  const [year, setYear] = useState<string | null>(null);
  const [group, setGroup] = useState<Group | null>(null);
  const [sub, setSub] = useState<string | null>(null);
  const [tag, setTag] = useState<string | null>(null);
  const [count, setCount] = useState(PAGE);
  const [q, setQ] = useState('');
  const t = tx(locale);

  const firstYear = Math.min(...years.map((y) => Number(y.key)).filter((n) => n > 0));
  const found = works.filter((w) => matches(q, [w.title, w.client, w.subType, w.group && groupLabel(w.group, locale), ...w.tags]));
  const inYear = found.filter((w) => !year || (year === 'before' ? w.year < firstYear : w.year === Number(year)));
  const inGroup = inYear.filter((w) => !group || w.group === group);
  const shown = inGroup.filter((w) => (!sub || w.subType === sub) && (!tag || w.tags.includes(tag)));

  // 전체 탭에서는 실제 작업이 있는 세부 타입만
  const used = new Set(works.map((w) => w.subType));
  const subs = group ? SUBTYPES[group] : [...new Set(Object.values(SUBTYPES).flat())].filter((s) => used.has(s));
  const tags = useMemo(() => {
    const n = new Map<string, number>();
    for (const g of works.flatMap((w) => w.tags)) n.set(g, (n.get(g) ?? 0) + 1);
    return [...n].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([g]) => g);
  }, [works]);

  const change = (fn: () => void) => () => { fn(); setCount(PAGE); };
  const reset = change(() => { setYear(null); setGroup(null); setSub(null); setTag(null); setQ(''); });
  const summary = [q.trim() && `“${q.trim()}”`, years.find((y) => y.key === year)?.label, group && groupLabel(group, locale), sub, tag].filter(Boolean).join(' · ');

  return (
    <>
      <section className="wrap pt-10">
        <div className="flex flex-col-reverse gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label={t('연도', '年')} className="flex flex-wrap gap-2">
            {years.map((y) => <button key={y.key} type="button" aria-pressed={year === y.key} onClick={change(() => setYear(year === y.key ? null : y.key))} className={`h-10 px-4 text-sm ${pill(year === y.key)}`}>{y.label}</button>)}
          </div>
          <label className="relative block w-full lg:w-[360px]">
            <span className="sr-only">{t('포트폴리오 검색', 'ポートフォリオ検索')}</span>
            <Icon name="search" size={18} stroke={2.2} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-dim" />
            <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setCount(PAGE); }} placeholder={t('제목·채널·태그 검색', 'タイトル・チャンネル・タグで検索')} className="h-12 w-full rounded-[12px] border border-white/12 bg-white/4 pr-4 pl-11 text-[15px] text-fg outline-none transition-colors placeholder:text-dim focus:border-pri focus:bg-white/6" />
          </label>
        </div>
        <div className="mt-7 border-b border-white/10">
          <GroupTabs locale={locale} value={group} counts={countBy(inYear)} onChange={(g) => change(() => { setGroup(g); setSub(null); })()} className="h-14 text-lg" />
        </div>
        <div className="mt-6 grid items-baseline gap-x-5 gap-y-3 sm:grid-cols-[80px_1fr] sm:gap-y-4">
          {subs.length > 0 && (
            <>
              <span className="text-sm font-extrabold text-acc">{t('세부 타입', '詳細タイプ')}</span>
              <div className="flex flex-wrap gap-2">
                {subs.map((s) => <button key={s} type="button" aria-pressed={sub === s} onClick={change(() => setSub(sub === s ? null : s))} className={`h-9 rounded-[10px] border px-3.5 text-sm font-bold transition-colors ${sub === s ? 'border-pri bg-tint/16 text-fg' : 'border-white/10 bg-white/3 text-mute hover:border-white/30'}`}>{s}</button>)}
              </div>
            </>
          )}
          {tags.length > 0 && (
            <>
              <span className="text-sm font-extrabold text-acc">{t('태그', 'タグ')}</span>
              <div className="flex flex-wrap gap-2">
                {tags.map((g) => <button key={g} type="button" aria-pressed={tag === g} onClick={change(() => setTag(tag === g ? null : g))} className={`h-8 rounded-full px-3 text-[13px] font-bold transition-colors ${tag === g ? 'bg-pri text-night' : 'bg-tint/14 text-soft hover:bg-tint/28'}`}>#{g.replace(/^#/, '')}</button>)}
              </div>
            </>
          )}
        </div>
      </section>

      <section className="wrap pt-10 pb-20 lg:pb-28">
        <div className="mb-5 flex min-h-9 items-center justify-between gap-4">
          <span aria-live="polite" className="text-sub"><b className="text-fg">{summary || t('전체', 'すべて')}</b> {t(`결과 ${shown.length}편`, `${shown.length}本`)}</span>
          {summary && <button type="button" onClick={reset} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[10px] border border-white/12 px-3.5 text-sm font-bold text-mute transition-colors hover:border-white/30"><Icon name="reset" size={14} stroke={2.2} />{t('필터 초기화', 'リセット')}</button>}
        </div>
        {shown.length
          ? <div key={[q, year, group, sub, tag].join()} className="grid animate-fade-up gap-5 sm:grid-cols-2 lg:grid-cols-4">{shown.slice(0, count).map((w) => <WorkCard key={w.id} work={w} locale={locale} size="sm" />)}</div>
          : <Empty>{q.trim() ? t('검색 결과가 없습니다', '検索結果がありません') : t('조건에 맞는 작업이 없습니다', '条件に合う作品がありません')}</Empty>}
        {shown.length > count && (
          <div className="mt-12 flex justify-center">
            <button type="button" onClick={() => setCount(count + PAGE)} className="inline-flex h-14 items-center gap-2.5 rounded-[14px] border border-white/20 bg-white/3 px-8 font-extrabold transition-colors hover:border-lav hover:text-lav">
              {t('더 보기', 'もっと見る')}<span className="text-sm font-bold text-dim tabular-nums">{count} / {shown.length}</span><Icon name="down" stroke={2.2} />
            </button>
          </div>
        )}
      </section>
    </>
  );
}
