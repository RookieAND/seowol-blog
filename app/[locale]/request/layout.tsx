import { notFound } from 'next/navigation';
import Link from '@/components/ui/Link';
import RequestApplyLink from '@/components/request/RequestApplyLink';
import { PageHero } from '@/components/ui/PageHero';
import { btnLine } from '@/components/ui/ui';
import { isLocale, tx } from '@/lib/i18n';

/** 상단을 layout에 두어 탭을 옮겨도 등장 애니메이션이 다시 돌지 않게 한다 */
export default async function RequestLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = tx(locale);
  return (
    <>
      <PageHero locale={locale} image="crescent" title={t('영상 타입', '映像タイプ')} desc={t('영상 종류와 타입을 고르면 가격과 일정을 한눈에 볼 수 있어요.', '映像の種類とタイプを選ぶと、料金と日程がひと目でわかります。')}>
        <RequestApplyLink href={`/${locale}/apply`}>{t('신청서 작성하기', '申込書を作成する')}</RequestApplyLink>
        <Link href={`/${locale}/notice`} className={btnLine}>{t('필독사항 보기', '必読事項を見る')}</Link>
      </PageHero>
      {children}
    </>
  );
}
