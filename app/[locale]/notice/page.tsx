import Link from '@/components/ui/Link';
import { notFound } from 'next/navigation';
import NoticeTabs, { prose } from '@/components/notice/NoticeTabs';
import RichText from '@/components/ui/RichText';
import { btnFill, Empty, starBand } from '@/components/ui/ui';
import { isLocale, tx } from '@/lib/i18n';
import { getRequiredNotice, pick, pickBody } from '@/lib/sanity';
import { metadataFor } from '@/lib/seo';

export const generateMetadata = metadataFor('/notice');

export default async function NoticePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = tx(locale);
  const sections = await getRequiredNotice();
  return (
    <>
      <NoticeTabs locale={locale} active="required" />
      <section className="wrap pt-10 pb-20 lg:pb-28">
        <h2 className="text-[clamp(24px,4vw,32px)] font-extrabold tracking-[-0.02em]">{t('의뢰 전 필독사항', '依頼前の必読事項')}</h2>
        <p className="mt-2 mb-5 text-[15px] text-sub">{t('의뢰 전에 아래 내용을 꼭 확인해 주세요.', '依頼前に以下の内容を必ずご確認ください。')}</p>
        <div className="flex flex-col gap-3.5">
          {sections.map((s, i) => (
            <section key={i} className="reveal grid gap-x-6 gap-y-4 rounded-[20px] border border-white/8 bg-card p-6 sm:grid-cols-[64px_1fr] sm:p-8">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-fill text-[22px] font-black text-white tabular-nums">{String(i + 1).padStart(2, '0')}</span>
              <div className="min-w-0">
                <h3 className="mb-3 text-2xl font-extrabold tracking-[-0.02em]">{pick(s.title, locale)}</h3>
                <div className={`text-[17px] ${prose}`}><RichText value={pickBody(s.body, locale)} /></div>
              </div>
            </section>
          ))}
          {!sections.length && <Empty>{t('필독사항을 준비하고 있습니다', '必読事項を準備中です')}</Empty>}
        </div>
        <div className={`reveal ${starBand} mt-8`}>
          <span><b className="block text-[22px] font-extrabold">{t('필독사항을 모두 읽으셨나요?', '必読事項はすべてお読みいただけましたか？')}</b><span className="mt-1.5 block text-[15px] text-mute">{t('다 읽으셨다면 신청서를 작성해 주세요.', 'お読みいただけましたら、申込書をご記入ください。')}</span></span>
          <Link href={`/${locale}/apply`} className={`${btnFill} shrink-0`}>{t('신청서 작성하기', '申込書を作成する')}</Link>
        </div>
      </section>
    </>
  );
}
