import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import LatestStrip from '@/components/LatestStrip';
import VideoCard from '@/components/VideoCard';
import { dictionaries, isLocale } from '@/lib/i18n';
import { getSiteSettings } from '@/lib/sanity';
import { careerDuration, siteConfig } from '@/lib/site-config';
import {
  getLatestVideos,
  getVideosByIds,
  thumbUrl,
  getLocalizedTitles,
  getPlaylistCount,
  mockCounts,
  mockVideos,
} from '@/lib/youtube';

const list = (v?: string) => (v ? v.split(',').map((s) => s.trim()).filter(Boolean) : []);

export default async function MainPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = dictionaries[locale];

  // CMS 설정 우선, 없으면 환경변수/기본값
  const cms = await getSiteSettings();
  const thisYearIds = cms?.thisYearPlaylistId ? [cms.thisYearPlaylistId] : list(process.env.YOUTUBE_PLAYLIST_THIS_YEAR);
  const allIds = cms?.allPlaylistIds?.length ? cms.allPlaylistIds : list(process.env.YOUTUBE_PLAYLIST_ALL);
  const latestId = cms?.latestPlaylistId ?? process.env.YOUTUBE_PLAYLIST_LATEST;
  const yearButtons = cms?.yearButtons?.length ? cms.yearButtons : siteConfig.yearButtons;

  const [thisYear, total, latest] = await Promise.all([
    getPlaylistCount(thisYearIds),
    getPlaylistCount(allIds),
    getLatestVideos(latestId, 20),
  ]);

  let videos = latest ?? mockVideos;
  const ja = await getLocalizedTitles(videos.map((v) => v.id), locale);
  videos = videos.map((v) => ({ ...v, title: ja[v.id] ?? v.title }));

  const career = careerDuration(cms?.careerStart ?? siteConfig.careerStart);
  const nf = new Intl.NumberFormat(locale);
  const p = (path: string) => `/${locale}${path}`;
  // 대표작: CMS에서 고른 영상이 있으면 그것을, 없으면 최신 영상 앞 6개를 사용
  let featured = videos.slice(0, 6);
  if (cms?.featured?.length) {
    const ids = cms.featured.map((f) => f.videoId);
    const info = await getVideosByIds(ids);
    featured = cms.featured.map((f) => {
      const y = info[f.videoId];
      const title = locale === 'ja' ? y?.titleJa ?? y?.title ?? f.titleKo : f.titleKo ?? y?.title;
      return { id: f.videoId, title: title ?? f.videoId, thumbnail: thumbUrl(f.videoId), publishedAt: '' };
    });
  }

  return (
    <>
      <Header locale={locale} dict={d} active="main" />

      <section className="hero container">
        <h1>
          <span className="h1-a" data-t={d.hero.title1}>{d.hero.title1}</span>
          <span className="h1-b" data-t={d.hero.title2}>{d.hero.title2}</span>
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
            {nf.format(thisYear ?? mockCounts.thisYear)}<small>{d.stats.unitCount}</small>
          </div>
          <div className="stat-label">{siteConfig.currentYear}{d.stats.thisYear}</div>
        </div>
        <div className="stat">
          <div className="stat-num">
            {nf.format(total ?? mockCounts.total)}<small>{d.stats.unitCount}</small>
          </div>
          <div className="stat-label">{d.stats.total}</div>
        </div>
      </section>
      </div>

      <section className="container featured">
        <div className="featured-top">
          {featured.slice(0, 2).map((v) => (
            <VideoCard key={v.id} video={v} playLabel={d.watchOnYoutube} />
          ))}
        </div>
        <div className="featured-bottom">
          {featured.slice(2, 6).map((v) => (
            <VideoCard key={v.id} video={v} playLabel={d.watchOnYoutube} small />
          ))}
        </div>
      </section>

      <div className="section-title container">
        <h2>{d.morePortfolio}</h2>
      </div>
      <LatestStrip videos={videos} />

      <nav className="years container" aria-label="years">
        {yearButtons.map((y) => (
          <Link
            key={y.key}
            href={p(`/portfolio?year=${y.key}`)}
            className={`year-btn${y.key === String(siteConfig.currentYear) ? ' active' : ''}`}
          >
            {y.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
