'use client';

import { useState } from 'react';

export type Section = { title: string; lines: string[] };
export type Post = { id: string; category: 'notice' | 'event'; title: string; body: string; date: string };
type Tab = 'all' | 'required' | 'notice' | 'event';

export default function NoticeBrowser({
  sections, posts, labels,
}: {
  sections: Section[];
  posts: Post[];
  labels: { tabs: Record<Tab, string>; search: string; empty: string };
}) {
  const [tab, setTab] = useState<Tab>('required');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);

  const query = q.trim().toLowerCase();
  const matches = (s: string) => s.toLowerCase().includes(query);
  const visiblePosts = posts.filter((p) => (tab === 'all' || p.category === tab) && (!query || matches(p.title) || matches(p.body)));
  const visibleSections = sections.filter((s) => !query || matches(s.title) || s.lines.some(matches));
  const showSections = tab === 'required' || tab === 'all';
  const showPosts = tab !== 'required';
  const heading = tab === 'all' ? labels.tabs.all : labels.tabs[tab];

  return (
    <>
      <section className="notice-head container">
        <div className="pill-row" style={{ margin: 0 }}>
          {(['required', 'notice', 'event', 'all'] as Tab[]).map((k) => (
            <button key={k} type="button" className={`pill${tab === k ? ' on' : ''}`} onClick={() => setTab(k)}>{labels.tabs[k]}</button>
          ))}
        </div>
        <input className="search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={labels.search} aria-label={labels.search} />
      </section>
      <h1 className="notice-title container">{heading}</h1>

      <div className="container notice-cards">
        {showSections && visibleSections.map((s, i) => (
          <section className="notice-card" key={`s${i}`}>
            <h2>{s.title}</h2>
            {s.lines.map((line, j) => (line.startsWith('## ') ? <h3 key={j}>{line.slice(3)}</h3> : <p key={j}>{line}</p>))}
          </section>
        ))}
        {showPosts && visiblePosts.map((p) => (
          <article className="notice-card post" key={p.id}>
            <button type="button" className="post-head" onClick={() => setOpen(open === p.id ? null : p.id)} aria-expanded={open === p.id}>
              <span>{p.title}</span><time>{p.date}</time>
            </button>
            {open === p.id && p.body.split('\n').filter(Boolean).map((l, j) => <p key={j}>{l}</p>)}
          </article>
        ))}
        {((showSections && !visibleSections.length && !showPosts) || (showPosts && !visiblePosts.length && (!showSections || !visibleSections.length))) && (
          <p className="empty">{labels.empty}</p>
        )}
      </div>
    </>
  );
}
