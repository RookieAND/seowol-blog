import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import PortfolioTeaser from '@/components/PortfolioTeaser';
import VideoCard from '@/components/VideoCard';
import { dictionaries, isLocale } from '@/lib/i18n';
import { T, t } from '@/lib/page-text';
import { getCommissionTypes, getSiteSettings, getVideoMetas, pick, type CommissionType, type VideoMeta } from '@/lib/sanity';
import { siteConfig, youtubeId } from '@/lib/site-config';
import { getLatestVideos, getVideosByIds, fallbackVideos, thumbUrl } from '@/lib/youtube';

const GROUPS = ['mvpv', 'longform', 'etc'] as const;
const nf = new Intl.NumberFormat('ko-KR');

export function generateStaticParams() {
  return GROUPS.map((group) => ({ group }));
}

export default async function RequestGroupPage({ params }: { params: Promise<{ locale: string; group: string }> }) {
  const { locale, group } = await params;
  if (!isLocale(locale) || !(GROUPS as readonly string[]).includes(group)) notFound();
  const d = dictionaries[locale];
  const [types, metas, cms] = await Promise.all([getCommissionTypes(group), getVideoMetas(group), getSiteSettings()]);
  const won = t(T.request.won, locale);
  const latestId = cms?.latestPlaylistId ?? (process.env.YOUTUBE_PLAYLIST_LATEST || siteConfig.latestPlaylistId || undefined);
  const videos = (await getLatestVideos(latestId, 20)) ?? fallbackVideos;
  const yearButtons = cms?.yearButtons?.length ? cms.yearButtons : siteConfig.yearButtons;
  // 예시 영상 제목·해시태그는 유튜브에서 (CMS 제목·태그가 있으면 그쪽 우선)
  // 관리 화면에 넣은 예시 영상 주소 우선, 없으면 세부 분류가 같은 최근 영상
  const samplesOf = (ty: CommissionType): VideoMeta[] => {
    const ids = (ty.embedUrls ?? []).map(youtubeId).filter((id) => id != null);
    const list = ids.length ? ids.map((id) => metas.find((m) => m.videoId === id) ?? { videoId: id }) : metas.filter((m) => m.subType === ty.name?.ko);
    return list.slice(0, 2);
  };
  const sampleIds = [...new Set(types.flatMap(samplesOf).map((m) => m.videoId))];
  const yt = await getVideosByIds(sampleIds);

  return (
    <>
      <Header locale={locale} dict={d} active="request" />
      <main className="request-detail">
        <PortfolioTeaser locale={locale} dict={d} videos={videos} yearButtons={yearButtons} />
        {types.length === 0 && <p className="empty">{t(T.request.empty, locale)}</p>}
        {types.map((ty) => {
          const samples = samplesOf(ty);
          const price = (locale === 'ja' && ty.priceTextJa) || ty.priceText;
          return (
            <section className="type" key={ty._id}>
              <div className="section-title container"><h2 className="big">{pick(ty.name, locale)}</h2></div>
              <p className="type-meta container">
                {price && <span>{price}</span>}
                {ty.perPersonFee != null && <span>{t(T.request.perPerson, locale)} {nf.format(ty.perPersonFee)}{won}</span>}
                {ty.baseDays != null && <span>{ty.baseDays}{t(T.request.days, locale)}</span>}
              </p>
              <div className="container stats rush">
                <div className="stat">
                  <div className="stat-num">{t(T.request.basic, locale)}</div>
                  <div className="stat-label">+0{won}</div>
                </div>
                {ty.rushOptions?.map((o, i) => (
                  <div className="stat" key={i}>
                    <div className="stat-num">{pick(o.label, locale)}</div>
                    <div className="stat-label">+{nf.format(o.extraFee ?? 0)}{won}</div>
                  </div>
                ))}
              </div>
              {samples.length > 0 && (
                <div className="container samples">
                  {samples.map((m) => (
                    <div className="sample" key={m.videoId}>
                      <VideoCard
                        video={{ id: m.videoId, title: m.titleKo ?? yt[m.videoId]?.title ?? m.videoId, thumbnail: thumbUrl(m.videoId), publishedAt: m.completedAt ?? '' }}
                        playLabel={d.watchOnYoutube}
                        client={m.clientName}
                        kind={m.subType ?? pick(ty.name, locale)}
                      />
                      {(() => {
                        const tags = m.tags?.length ? m.tags : yt[m.videoId]?.tags ?? [];
                        return tags.length > 0 && <div className="tag-chips">{tags.slice(0, 6).map((tg) => <span key={tg}>{tg}</span>)}</div>;
                      })()}
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </main>
    </>
  );
}
