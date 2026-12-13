import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import { dictionaries, isLocale } from '@/lib/i18n';
import { T, t } from '@/lib/page-text';
import { getSiteSettings } from '@/lib/sanity';

const defaultSites = [
  { name: '크몽', url: '#' },
  { name: '아트머그', url: '#' },
  { name: '크레페', url: '#' },
];

export default async function RequestPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = dictionaries[locale];
  const cms = await getSiteSettings();
  const sites = cms?.otherSites?.length ? cms.otherSites : defaultSites;
  const groups = ['mvpv', 'longform', 'etc'] as const;

  return (
    <>
      <Header locale={locale} dict={d} active="request" />
      <main className="page-glow">
        <section className="groups container">
          {groups.map((g) => {
            const [title, ...lines] = t(T.request.groups[g], locale);
            return (
              <div className="group" key={g}>
                <Link className="btn big" href={`/${locale}/request/${g}`}>{title}</Link>
                <p>{lines.map((l) => <span key={l}>{l}</span>)}</p>
              </div>
            );
          })}
        </section>

        <div className="section-title container"><h2>{t(T.request.otherSites, locale)}</h2></div>
        <div className="years container sites">
          {sites.map((s) => (
            <a key={s.name} className="year-btn" href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a>
          ))}
        </div>
      </main>
    </>
  );
}
