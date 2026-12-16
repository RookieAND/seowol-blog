import { notFound } from 'next/navigation';
import { toPlainText } from 'next-sanity';
import NoticeBoard from '@/components/notice/NoticeBoard';
import { sortNotices } from '@/components/notice/NoticeLabel';
import NoticeTabs, { prose } from '@/components/notice/NoticeTabs';
import RichText from '@/components/ui/RichText';
import { isLocale } from '@/lib/i18n';
import { getNotices, pick, pickBody } from '@/lib/sanity';
import { metadataFor } from '@/lib/seo';

export const generateMetadata = metadataFor('/notice/board');

export default async function NoticeBoardPage({ params }: { params: Promise<{ locale: string }> }) {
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
