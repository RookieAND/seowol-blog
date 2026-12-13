import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import { dictionaries, isLocale } from '@/lib/i18n';
import { T, t } from '@/lib/page-text';

export default async function PortfolioLanding({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = dictionaries[locale];
  const groups = ['mvpv', 'longform', 'etc'] as const;
  return (
    <>
      <Header locale={locale} dict={d} active="portfolio" />
      <main className="page-glow">
        <div className="groups container">
          {groups.map((g) => {
            const [title, ...lines] = t(T.request.groups[g], locale);
            return (
              <div className="group" key={g}>
                <Link className="btn big" href={`/${locale}/portfolio/${g}`}>{title}</Link>
                <p>{lines.map((l) => <span key={l}>{l}</span>)}</p>
              </div>
            );
          })}
        </div>
        <div className="section-title container"><h2>{t(T.request.apply, locale)}</h2></div>
        <div className="years container sites">
          <Link className="year-btn" href={`/${locale}/contact`}>{d.buttons.inquiry}</Link>
          <Link className="year-btn" href={`/${locale}/request`}>{t(T.portfolio.viewTypes, locale)}</Link>
        </div>
      </main>
    </>
  );
}
