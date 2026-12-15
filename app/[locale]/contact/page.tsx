import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import { dictionaries, isLocale } from '@/lib/i18n';
import { T, t } from '@/lib/page-text';
import { getSiteSettings } from '@/lib/sanity';
import { siteConfig } from '@/lib/site-config';

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = dictionaries[locale];
  const cms = await getSiteSettings();
  const [kt, kd] = t(T.contact.kakao, locale);
  const [st, ...sd] = t(T.contact.site, locale);
  const [dt, dd] = t(T.contact.discord, locale);

  return (
    <>
      <Header locale={locale} dict={d} active="contact" />
      <main className="page-glow"><div className="groups container contact-groups">
        <div className="group">
          <a className="btn big" href={cms?.kakaoUrl || siteConfig.kakaoUrl} target="_blank" rel="noopener noreferrer">{kt}</a>
          <p />
        </div>
        <div className="group">
          <Link className="btn big" href={`/${locale}/contact/apply`}>{st}</Link>
          <p>{sd.map((l) => <span key={l}>{l}</span>)}</p>
        </div>
        <div className="group">
          <a className="btn big" href={cms?.discordUrl || siteConfig.discordUrl} target="_blank" rel="noopener noreferrer">{dt}</a>
          <p><span>{dd}</span></p>
        </div>
      </div></main>
    </>
  );
}
