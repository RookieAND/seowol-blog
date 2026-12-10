import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import { dictionaries, isLocale } from '@/lib/i18n';
import { T, t } from '@/lib/page-text';
import { getCommissionTypes, pick } from '@/lib/sanity';

const GROUPS = ['mvpv', 'longform', 'etc'] as const;
const nf = new Intl.NumberFormat('ko-KR');

export function generateStaticParams() {
  return GROUPS.map((group) => ({ group }));
}

export default async function RequestGroupPage({ params }: { params: Promise<{ locale: string; group: string }> }) {
  const { locale, group } = await params;
  if (!isLocale(locale) || !(GROUPS as readonly string[]).includes(group)) notFound();
  const d = dictionaries[locale];
  const types = await getCommissionTypes(group);
  const won = t(T.request.won, locale);

  return (
    <>
      <Header locale={locale} dict={d} active="request" />
      <main className="container">
        {types.length === 0 && <p className="empty">{t(T.request.empty, locale)}</p>}
        {types.map((ty) => (
          <section className="type" key={ty._id}>
            <div className="section-title"><h2 className="big">{pick(ty.name, locale)}</h2></div>
            <p className="type-meta">
              {ty.priceText && <span>{ty.priceText}</span>}
              {ty.perPersonFee != null && <span>{t(T.request.perPerson, locale)} {nf.format(ty.perPersonFee)}{won}</span>}
              {ty.baseDays != null && <span>{ty.baseDays}{t(T.request.days, locale)}</span>}
            </p>
            <div className="stats rush">
              <div className="stat">
                <div className="stat-num">{t(T.request.basic, locale)}</div>
                <div className="stat-label">+0{won}</div>
              </div>
              {ty.rushOptions?.map((o, i) => (
                <div className="stat" key={i}>
                  <div className="stat-num">{pick(o.label, locale)}</div>
                  <div className="stat-label">+{nf.format(o.extraFee ?? 0)}{won}</div>
                </div>
              ))}
            </div>
          </section>
        ))}
        <div className="years">
          <Link className="btn big" href={`/${locale}/contact/apply`}>{t(T.request.apply, locale)}</Link>
        </div>
      </main>
    </>
  );
}
