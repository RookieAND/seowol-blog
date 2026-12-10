import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import { dictionaries, isLocale } from '@/lib/i18n';
import { T, t } from '@/lib/page-text';
import { getRequiredNotice, pick } from '@/lib/sanity';

export default async function NoticePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = dictionaries[locale];
  const sections = await getRequiredNotice();

  return (
    <>
      <Header locale={locale} dict={d} active="notice" />
      <main>
        <section className="notice-head container">
          <h1>{t(T.notice.required, locale)}</h1>
          <input className="search" type="search" placeholder={t(T.notice.search, locale)} aria-label="search" disabled />
        </section>
        <div className="container notice-cards">
          {sections.map((s, i) => (
            <section className="notice-card" key={i}>
              <h2>{pick(s.title, locale)}</h2>
              {pick(s.body, locale).split('\n').filter(Boolean).map((line, j) =>
                line.startsWith('## ') ? <h3 key={j}>{line.slice(3)}</h3> : <p key={j}>{line}</p>,
              )}
            </section>
          ))}
        </div>
      </main>
    </>
  );
}
