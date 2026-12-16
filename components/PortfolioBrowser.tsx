'use client';

import { useEffect, useMemo, useState } from 'react';
import { matches } from '@/lib/search';

export type PItem = {
  id: string;
  title: string;
  description?: string;
  client?: string;
  completedAt?: string;
  subType?: string;
  tags: string[];
  filterTags: string[];
  thumb: string;
};

type YearBtn = { key: string; label: string };
const PAGE = 8;

export default function PortfolioBrowser({
  items, subTypes, years, labels,
}: {
  items: PItem[];
  subTypes: string[];
  years: YearBtn[];
  labels: { all: string; more: string; play: string; empty: string; tags: string; search: string; noResult: string };
}) {
  const nowYear = String(new Date().getFullYear());
  const [sub, setSub] = useState<string | null>(subTypes[0] ?? null);
  // 올해 작업이 하나라도 있으면 올해 버튼을 기본 선택
  const [year, setYear] = useState<string | null>(
    years.some((y) => y.key === nowYear) && items.some((i) => i.completedAt?.startsWith(nowYear)) ? nowYear : null,
  );
  const [tag, setTag] = useState<string | null>(null);
  const [count, setCount] = useState(PAGE);
  const [q, setQ] = useState('');

  // ?year=2026 처럼 연도 버튼으로 들어오면 해당 연도 선택
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('year');
    if (q && years.some((y) => y.key === q)) setYear(q);
  }, [years]);

  const numericYears = years.map((y) => Number(y.key)).filter((n) => !Number.isNaN(n));
  const minYear = numericYears.length ? Math.min(...numericYears) : 0;

  const tags = useMemo(() => Array.from(new Set(items.flatMap((i) => i.filterTags))), [items]);
  const filtered = items.filter((i) => {
    if (!matches(q, [i.title, i.client, i.subType, i.description, ...i.tags])) return false;
    if (sub && i.subType !== sub) return false;
    if (tag && !i.filterTags.includes(tag)) return false;
    if (year) {
      const y = i.completedAt ? Number(i.completedAt.slice(0, 4)) : NaN;
      if (Number.isNaN(y)) return false;
      if (year === 'before' ? y >= minYear : y !== Number(year)) return false;
    }
    return true;
  });
  const reset = () => setCount(PAGE);
  const toggle = <T,>(cur: T | null, v: T, set: (x: T | null) => void) => { set(cur === v ? null : v); reset(); };

  return (
    <div className="pf-browser">
      <div className="years pf-years">
        {years.map((y) => (
          <button key={y.key} type="button" className={`year-btn${year === y.key ? ' active' : ''}`} onClick={() => toggle(year, y.key, setYear)}>{y.label}</button>
        ))}
      </div>
      <div className="pf-all">
        <button type="button" className={`sub-btn all-btn${!sub && !tag ? ' on' : ''}`} onClick={() => { setSub(null); setTag(null); reset(); }}>{labels.all}</button>
        <input className="search pf-search" type="search" value={q} onChange={(e) => { setQ(e.target.value); reset(); }} placeholder={labels.search} aria-label={labels.search} />
      </div>
      <div className="pf-subs">
        {subTypes.map((s) => (
          <button key={s} type="button" className={`sub-btn${sub === s ? ' on' : ''}`} onClick={() => toggle(sub, s, setSub)}>{s}</button>
        ))}
      </div>
      {tags.length > 0 && (
        <div className="tag-row" aria-label={labels.tags}>
          {tags.map((t) => (
            <button key={t} type="button" className={`tag${tag === t ? ' on' : ''}`} onClick={() => toggle(tag, t, setTag)}>{t}</button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="empty">{q.trim() ? labels.noResult : labels.empty}</p>
      ) : (
        <div className="pgrid">
          {filtered.slice(0, count).map((v) => (
            <div className="pitem" key={v.id}>
              <a className="card" href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer">
                <div className="card-thumb">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={v.thumb} alt={v.title} loading="lazy" />
                </div>
                <div className="card-body">
                  <span className="card-title">{v.title}</span>
                  <span className="card-play">{labels.play}</span>
                  {v.client && <span className="card-client">{v.client}</span>}
                  {v.subType && <span className="card-kind">{v.subType}</span>}
                </div>
              </a>
              {v.description && <p className="pdesc">{v.description}</p>}
              <div className="tag-chips ptags">{v.tags.slice(0, 6).map((t) => <span key={t}>{t}</span>)}</div>
            </div>
          ))}
        </div>
      )}
      {filtered.length > count && (
        <div className="years pf-more"><button type="button" className="btn" onClick={() => setCount((c) => c + PAGE)}>{labels.more}</button></div>
      )}
    </div>
  );
}
