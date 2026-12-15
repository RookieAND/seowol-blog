import { notFound } from 'next/navigation';
import { PageHero } from '@/components/v2/ui';
import { isLocale } from '@/lib/i18n';
import { tx } from '@/lib/v2';

/** 상단을 layout에 두어 탭을 옮겨도 등장 애니메이션이 다시 돌지 않게 한다 */
export default async function V2NoticeLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = tx(locale);
  return (
    <>
      <PageHero locale={locale} image="moonrise" title={t('공지', 'お知らせ')} desc={t('의뢰 전에 꼭 읽어야 할 규칙과, 새 소식 · 이벤트를 따로 정리해 두었어요.', '依頼前の必読事項と、お知らせ · イベントを分けてまとめました。')} />
      {children}
    </>
  );
}
