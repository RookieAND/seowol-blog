import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import PortfolioTeaser from '@/components/PortfolioTeaser';
import PortfolioBrowser, { type PItem } from '@/components/PortfolioBrowser';
import Link from 'next/link';
import { dictionaries, isLocale } from '@/lib/i18n';
import { T, t } from '@/lib/page-text';
import { getSiteSettings, getVideoMetas } from '@/lib/sanity';
import { siteConfig, SUBTYPES } from '@/lib/site-config';
import { getLatestVideos, getVideosByIds, fallbackVideos, thumbUrl } from '@/lib/youtube';

const GROUPS = ['mvpv', 'longform', 'etc'] as const;
const LABELS = {
  all: { ko: '전체보기', ja: 'すべて見る' },
  more: { ko: '더보기', ja: 'もっと見る' },
  play: { ko: '유튜브에서 재생', ja: 'YouTubeで再生' },
  empty: { ko: '등록된 작업이 없습니다', ja: '登録された作品がありません' },
  tags: { ko: '태그', ja: 'タグ' },
  search: { ko: '제목·채널·태그 검색', ja: 'タイトル・チャンネル・タグで検索' },
  noResult: { ko: '검색 결과가 없습니다', ja: '検索結果がありません' },
};

export function generateStaticParams() {
  return GROUPS.map((group) => ({ group }));
}

export default async function PortfolioGroup({ params }: { params: Promise<{ locale: string; group: string }> }) {
  const { locale, group } = await params;
  if (!isLocale(locale) || !(GROUPS as readonly string[]).includes(group)) notFound();
  const g = group as (typeof GROUPS)[number];
  const d = dictionaries[locale];

  const [metas, cms] = await Promise.all([getVideoMetas(g), getSiteSettings()]);
  const yt = await getVideosByIds(metas.map((m) => m.videoId));
  const latestId = cms?.latestPlaylistId ?? (process.env.YOUTUBE_PLAYLIST_LATEST || siteConfig.latestPlaylistId || undefined);
  const latest = (await getLatestVideos(latestId, 20)) ?? fallbackVideos;
  const years = (cms?.yearButtons?.length ? cms.yearButtons : siteConfig.yearButtons).map((y) => ({ key: y.key, label: y.label }));

  // 한국어: CMS 덮어쓰기 > 유튜브 제목 / 일본어: 유튜브 일본어 제목 > 유튜브 원제목 (CMS 한국어는 쓰지 않음)
  const items: PItem[] = metas.map((m) => {
    const y = yt[m.videoId];
    const title = locale === 'ja' ? y?.titleJa ?? y?.title ?? m.titleKo ?? m.videoId : m.titleKo ?? y?.title ?? m.videoId;
    const tags = m.tags?.length ? m.tags : y?.tags ?? [];
    return {
      id: m.videoId,
      title,
      description: locale === 'ko' ? m.descriptionKo : undefined,
      client: m.clientName,
      completedAt: m.completedAt,
      subType: m.subType,
      tags,
      filterTags: g === 'longform' ? (m.editPoint ? [m.editPoint] : []) : tags, // 시안: 롱폼은 편집점 O/X로만 거른다
      thumb: thumbUrl(m.videoId),
    };
  });

  return (
    <>
      <Header locale={locale} dict={d} active="portfolio" />
      <main className={`pf pf-${g}`}>
        <PortfolioTeaser locale={locale} dict={d} videos={latest} yearButtons={years} noYears />
        <PortfolioBrowser
          items={items}
          subTypes={SUBTYPES[g]}
          years={years}
          labels={{ all: t(LABELS.all, locale), more: t(LABELS.more, locale), play: t(LABELS.play, locale), empty: t(LABELS.empty, locale), tags: t(LABELS.tags, locale), search: t(LABELS.search, locale), noResult: t(LABELS.noResult, locale) }}
        />
        <div className="section-title container"><h2>{t(T.request.apply, locale)}</h2></div>
        <div className="years container sites">
          <Link className="year-btn" href={`/${locale}/contact`}>{d.buttons.inquiry}</Link>
          <Link className="year-btn" href={`/${locale}/request/${g}`}>{t(T.portfolio.viewTypes, locale)}</Link>
        </div>
      </main>
    </>
  );
}
