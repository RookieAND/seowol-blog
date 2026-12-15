import { notFound } from 'next/navigation';
import { toPlainText } from 'next-sanity';
import RichText from '@/components/RichText';
import { sortNotices } from '@/components/v2/notice';
import NoticeBoard from '@/components/v2/NoticeBoard';
import NoticeTabs, { prose } from '@/components/v2/NoticeTabs';
import { isLocale } from '@/lib/i18n';
import { getNotices, pick, pickBody } from '@/lib/sanity';

export default async function V2NoticeBoard({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const posts = sortNotices(await getNotices()).map((n) => {
    const value = pickBody(n.body, locale);
    return { id: n._id, category: n.category, pinned: n.pinned, title: pick(n.title, locale), date: n.publishedAt, text: toPlainText(value), body: <div className={prose}><RichText value={value} /></div> };
  });
  return (
    <>
      <NoticeTabs locale={locale} active="board" />
      <NoticeBoard posts={posts} locale={locale} />
    </>
  );
}
