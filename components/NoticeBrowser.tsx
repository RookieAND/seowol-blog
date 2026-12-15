'use client';

import { useState, type ReactNode } from 'react';

export type Section = { title: string; lines: string[] };
export type Post = { id: string; category: 'notice' | 'event'; title: string; body: string; date: string };
type Tab = 'all' | 'required' | 'notice' | 'event';
const CYCLE: Exclude<Tab, 'all'>[] = ['required', 'notice', 'event'];

// 본문 서식: **강조**, 줄 맨 앞 "~ " 는 흐린 보조 문구, "---" 만 있는 줄은 구분선
function renderLine(text: string): ReactNode {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : part,
  );
}
function Lines({ lines }: { lines: string[] }) {
  return (
    <>
      {lines.map((line, j) =>
        line.trim() === '---' ? <hr key={j} />
        : line.startsWith('## ') ? <h3 key={j}>{line.slice(3)}</h3>
        : line.startsWith('~ ') ? <p key={j} className="dim-line">{renderLine(line.slice(2))}</p>
        : <p key={j}>{renderLine(line)}</p>,
      )}
    </>
  );
}
const shortDate = (d: string) => (/^\d{4}-\d{2}-\d{2}/.test(d) ? `${d.slice(2, 4)}.${d.slice(5, 7)}.${d.slice(8, 10)}` : d);

export default function NoticeBrowser({
  sections, posts, labels,
}: {
  sections: Section[];
  posts: Post[];
  labels: { tabs: Record<Tab, string>; search: string; empty: string; separate: string };
}) {
  const [tab, setTab] = useState<Tab>('required');
  const [q, setQ] = useState('');

  const query = q.trim().toLowerCase();
  const matches = (s: string) => s.toLowerCase().includes(query);
  const visiblePosts = posts.map((p, i) => ({ p, i })).sort((a, b) => (b.p.date.localeCompare(a.p.date)) || (b.i - a.i)).map((x) => x.p).filter((p) => (tab === 'all' || p.category === tab) && (!query || matches(p.title) || matches(p.body)));
  const visibleSections = sections.filter((s) => !query || matches(s.title) || s.lines.some(matches));
  const showSections = tab === 'required';
  const showPosts = tab !== 'required';

  const idx = CYCLE.indexOf(tab as Exclude<Tab, 'all'>);
  const prev = idx >= 0 ? CYCLE[(idx + CYCLE.length - 1) % CYCLE.length] : null;
  const next = idx >= 0 ? CYCLE[(idx + 1) % CYCLE.length] : null;

  return (
    <>
      <section className="notice-hero">
        <button type="button" className="notice-toggle" onClick={() => setTab(tab === 'all' ? 'required' : 'all')}>
          {tab === 'all' ? labels.separate : labels.tabs.all}
        </button>
        <div className="notice-title-row">
          {prev && <button type="button" className="notice-side left" onClick={() => setTab(prev)}>{labels.tabs[prev]} -</button>}
          <h1 className="notice-title">{labels.tabs[tab]}</h1>
          {next && <button type="button" className="notice-side right" onClick={() => setTab(next)}>- {labels.tabs[next]}</button>}
        </div>
        <input className="search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={labels.search} aria-label={labels.search} />
      </section>

      <div className={`notice-cards tab-${tab}`}>
        {showSections && visibleSections.map((s, i) => (
          <section className="notice-card" key={`s${i}`}>
            <h2><span>{s.title}</span></h2>
            <Lines lines={s.lines} />
          </section>
        ))}
        {showPosts && visiblePosts.map((p) => (
          <article className="notice-card post" key={p.id}>
            <h2><span>{p.title}</span><time>{shortDate(p.date)}</time></h2>
            <Lines lines={p.body.split('\n').filter(Boolean)} />
          </article>
        ))}
        {((showSections && !visibleSections.length && !showPosts) || (showPosts && !visiblePosts.length && (!showSections || !visibleSections.length))) && (
          <p className="empty">{labels.empty}</p>
        )}
      </div>
    </>
  );
}
