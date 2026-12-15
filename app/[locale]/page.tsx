import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import PortfolioTeaser from '@/components/PortfolioTeaser';
import VideoCard from '@/components/VideoCard';
import { dictionaries, isLocale } from '@/lib/i18n';
import { getSiteSettings } from '@/lib/sanity';
import { sanityConfigured } from '@/sanity/env';
import { careerDuration, siteConfig } from '@/lib/site-config';
import {
  getLatestVideos,
  getVideosByIds,
  thumbUrl,
  getLocalizedTitles,
  getPlaylistCount,
  mockCounts,
  fallbackVideos,
  type Video,
} from '@/lib/youtube';

const list = (v?: string) => (v ? v.split(',').map((s) => s.trim()).filter(Boolean) : []);

export default async function MainPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = dictionaries[locale];

  // CMS 설정 우선, 없으면 환경변수/기본값
  const cms = await getSiteSettings();
  const envThisYear = list(process.env.YOUTUBE_PLAYLIST_THIS_YEAR);
  const thisYearIds = cms?.thisYearPlaylistId ? [cms.thisYearPlaylistId] : envThisYear.length ? envThisYear : siteConfig.thisYearPlaylistId ? [siteConfig.thisYearPlaylistId] : [];
  const envAll = list(process.env.YOUTUBE_PLAYLIST_ALL);
  const allIds = cms?.allPlaylistIds?.length ? cms.allPlaylistIds : envAll.length ? envAll : [...siteConfig.allPlaylistIds];
  const latestId = cms?.latestPlaylistId ?? (process.env.YOUTUBE_PLAYLIST_LATEST || siteConfig.latestPlaylistId || undefined);
  const yearButtons = cms?.yearButtons?.length ? cms.yearButtons : siteConfig.yearButtons;

  // 영상 수: CMS에 직접 입력한 숫자 → (API 키가 있으면) 재생목록 집계 → CMS 미설정 개발 환경에서만 예시값
  const [plThisYear, plTotal, latest] = await Promise.all([
    cms?.thisYearCount == null ? getPlaylistCount(thisYearIds) : null,
    cms?.totalCount == null ? getPlaylistCount(allIds) : null,
    getLatestVideos(latestId, 20),
  ]);
  const thisYear = cms?.thisYearCount ?? plThisYear ?? (sanityConfigured ? 0 : mockCounts.thisYear);
  const total = cms?.totalCount ?? plTotal ?? (sanityConfigured ? 0 : mockCounts.total);
  const yearNow = Number(new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: 'Asia/Seoul' }).format(new Date()));

  let videos = latest ?? fallbackVideos;
  const ja = await getLocalizedTitles(videos.map((v) => v.id), locale);
  videos = videos.map((v) => ({ ...v, title: ja[v.id] ?? v.title }));

  const career = careerDuration(cms?.careerStart ?? siteConfig.careerStart);
  const nf = new Intl.NumberFormat(locale);
  const p = (path: string) => `/${locale}${path}`;
  // 대표작: CMS에서 고른 영상이 있으면 그것을, 없으면 최신 영상 앞 6개를 사용
  let featured: (Video & { client?: string; kind?: string })[] = videos.slice(0, 6);
  if (cms?.featured?.length) {
    const ids = cms.featured.map((f) => f.videoId);
    const info = await getVideosByIds(ids);
    featured = cms.featured.map((f) => {
      const y = info[f.videoId];
      const title = locale === 'ja' ? y?.titleJa ?? y?.title ?? f.titleKo : f.titleKo ?? y?.title;
      return { id: f.videoId, title: title ?? f.videoId, thumbnail: thumbUrl(f.videoId), publishedAt: '', client: f.clientName, kind: [f.subType, f.note].filter(Boolean).join(' / ') };
    });
  }

  return (
    <>
      <Header locale={locale} dict={d} active="main" />
      <main className="home">

      <section className="hero container">
        <h1>
          <span className="h1-a" data-t={d.hero.title1}><span className="g">{d.hero.title1}</span></span>
          <span className="h1-b" data-t={d.hero.title2}><span className="g">{d.hero.title2}</span></span>
        </h1>
        <p>-{d.hero.desc}-</p>
        <div className="hero-buttons">
          <Link className="btn" href={p('/request')}>{d.buttons.request}</Link>
          <Link className="btn" href={p('/contact')}>{d.buttons.inquiry}</Link>
          <Link className="btn" href={p('/portfolio')}>{d.buttons.portfolio}</Link>
        </div>
      </section>

      <div className="stats-band">
      <section className="container stats">
        <div className="stat">
          <div className="stat-num">
            {career.years}{d.stats.years} <small>{career.months}{d.stats.months}</small>
          </div>
          <div className="stat-label">{d.stats.career}</div>
        </div>
        <div className="stat">
          <div className="stat-num">
            {nf.format(thisYear)}<small>{d.stats.unitCount}</small>
          </div>
          <div className="stat-label">{yearNow}{d.stats.thisYear}</div>
        </div>
        <div className="stat">
          <div className="stat-num">
            {nf.format(total)}<small>{d.stats.unitCount}</small>
          </div>
          <div className="stat-label">{d.stats.total}</div>
        </div>
      </section>
      </div>

      <section className="container featured">
        <div className="featured-top">
          {featured.slice(0, 2).map((v) => (
            <VideoCard key={v.id} video={v} playLabel={d.watchOnYoutube} client={v.client} kind={v.kind} />
          ))}
        </div>
        <div className="featured-bottom">
          {featured.slice(2, 6).map((v) => (
            <VideoCard key={v.id} video={v} playLabel={d.watchOnYoutube} small />
          ))}
        </div>
      </section>

      <PortfolioTeaser locale={locale} dict={d} videos={videos} yearButtons={yearButtons} />
      </main>
    </>
  );
}
