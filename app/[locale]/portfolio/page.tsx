import { notFound } from 'next/navigation';
import WorksBrowser from '@/components/portfolio/WorksBrowser';
import { PageHero } from '@/components/ui/PageHero';
import { won } from '@/lib/format';
import { isLocale, tx } from '@/lib/i18n';
import { getCounts, getSite, getWorks } from '@/lib/site-data';
import { metadataFor } from '@/lib/seo';

export const generateMetadata = metadataFor('/portfolio');

export default async function PortfolioPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = tx(locale);
  const [site, counts, works] = await Promise.all([getSite(), getCounts(), getWorks(locale)]);
  return (
    <>
      <PageHero
        locale={locale}
        image="nebula"
        title={t('포트폴리오', 'ポートフォリオ')}
        desc={t('작업한 영상을 연도와 분류별로 모아 두었어요.', '制作した映像を年や分類ごとにまとめました。')}
        aside={counts.total > 0 && (
          <div className="flex flex-col gap-1.5 rounded-[20px] border border-white/10 bg-night/55 px-8 py-6 backdrop-blur-sm sm:items-end">
            <span className="text-sm font-bold text-sub">{t('지금까지 작업한 영상', 'これまでに制作した映像')}</span>
            <span className="flex items-baseline gap-1.5"><span className="text-[clamp(44px,6vw,64px)] leading-none font-black tracking-[-0.04em] tabular-nums">{won(counts.total)}</span><span className="text-[22px] font-bold text-sub">{t('편', '本')}</span></span>
          </div>
        )}
      />
      <WorksBrowser works={works} years={site.years} locale={locale} />
    </>
  );
}
