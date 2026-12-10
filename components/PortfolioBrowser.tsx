'use client';

import { useMemo, useState } from 'react';

export type PItem = {
  id: string;
  title: string;
  description?: string;
  client?: string;
  completedAt?: string;
  subType?: string;
  tags: string[];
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
  labels: { all: string; more: string; play: string; empty: string; tags: string };
}) {
  const [sub, setSub] = useState<string | null>(null);
  const [year, setYear] = useState<string | null>(null);
  const [tag, setTag] = useState<string | null>(null);
  const [count, setCount] = useState(PAGE);

  const numericYears = years.map((y) => Number(y.key)).filter((n) => !Number.isNaN(n));
  const minYear = numericYears.length ? Math.min(...numericYears) : 0;

  const tags = useMemo(() => Array.from(new Set(items.flatMap((i) => i.tags))), [items]);
  const filtered = items.filter((i) => {
    if (sub && i.subType !== sub) return false;
    if (tag && !i.tags.includes(tag)) return false;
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
    <div>
      <div className="pill-row">
        <button type="button" className={`pill${!sub ? ' on' : ''}`} onClick={() => { setSub(null); reset(); }}>{labels.all}</button>
        {subTypes.map((s) => (
          <button key={s} type="button" className={`pill${sub === s ? ' on' : ''}`} onClick={() => toggle(sub, s, setSub)}>{s}</button>
        ))}
      </div>
      <div className="years" style={{ padding: '10px 0 24px' }}>
        {years.map((y) => (
          <button key={y.key} type="button" className={`year-btn${year === y.key ? ' active' : ''}`} onClick={() => toggle(year, y.key, setYear)}>{y.label}</button>
        ))}
      </div>
      {tags.length > 0 && (
        <div className="tag-row" aria-label={labels.tags}>
          {tags.map((t) => (
            <button key={t} type="button" className={`tag${tag === t ? ' on' : ''}`} onClick={() => toggle(tag, t, setTag)}>#{t.replace(/^#\s*/, '')}</button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="empty">{labels.empty}</p>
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
                </div>
                <div className="card-sub">
                  {v.client && <span>{v.client}</span>}
                  {v.subType && <span className="right">{v.subType}</span>}
                </div>
              </a>
              {v.description && <p className="pdesc">{v.description}</p>}
              <div className="ptags">{v.tags.slice(0, 6).map((t) => <span key={t} className="tag">#{t.replace(/^#\s*/, '')}</span>)}</div>
            </div>
          ))}
        </div>
      )}
      {filtered.length > count && (
        <div className="years"><button type="button" className="btn big" onClick={() => setCount((c) => c + PAGE)}>{labels.more}</button></div>
      )}
    </div>
  );
}
