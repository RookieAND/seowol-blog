import { toPlainText } from 'next-sanity';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import NoticeBrowser from '@/components/NoticeBrowser';
import RichText from '@/components/RichText';
import { dictionaries, isLocale } from '@/lib/i18n';
import { T, t } from '@/lib/page-text';
import { getNotices, getRequiredNotice, pick, pickBody, type LocalizedBody } from '@/lib/sanity';

export default async function NoticePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [sections, notices] = await Promise.all([getRequiredNotice(), getNotices()]);
  const content = (b: LocalizedBody) => {
    const value = pickBody(b, locale);
    return { body: <RichText value={value} />, text: toPlainText(value) };
  };
  const tabs = t(T.notice.tabs, locale); // [전체, 필독, 공지, 이벤트]

  return (
    <>
      <Header locale={locale} dict={dictionaries[locale]} active="notice" />
      <main className="notice-page">
        <NoticeBrowser
          sections={sections.map((s) => ({ title: pick(s.title, locale), ...content(s.body) }))}
          posts={notices
            .filter((n) => n.category !== 'required')
            .map((n) => ({ id: n._id, category: n.category as 'notice' | 'event', title: pick(n.title, locale), ...content(n.body), date: n.publishedAt }))}
          labels={{
            tabs: { all: tabs[0], required: tabs[1], notice: tabs[2], event: tabs[3] },
            search: t(T.notice.search, locale),
            separate: t(T.notice.separate, locale),
            empty: locale === 'ja' ? '該当する項目がありません' : '표시할 내용이 없습니다',
          }}
        />
      </main>
    </>
  );
}
