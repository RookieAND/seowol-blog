import Link from '@/components/ui/Link';
import { notFound } from 'next/navigation';
import CountUp from '@/components/home/CountUp';
import HomeWorks from '@/components/home/HomeWorks';
import Stars, { STARS, TITLE_STARS } from '@/components/home/Stars';
import { SectionTitle } from '@/components/home/SectionTitle';
import { countBy } from '@/components/ui/GroupTabs';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Thumb, WorkCard } from '@/components/ui/WorkCard';
import { money, parsePrice, won } from '@/lib/format';
import { groupLabel, isLocale, tx } from '@/lib/i18n';
import { getCommissionTypes } from '@/lib/sanity';
import { metadataFor, siteJsonLd } from '@/lib/seo';
import { careerDuration, GROUPS, youtubeWatchUrl } from '@/lib/site-config';
import { getCounts, getLatest, getSite, getWorks, type Work } from '@/lib/site-data';

const SITE_ICONS: Record<string, string> = { 'kmong.com': '/images/kmong.webp', 'artmug.kr': '/images/artmug.webp', 'crepe.cm': '/images/crepe.svg' };
const siteIcon = (url: string) => Object.entries(SITE_ICONS).find(([host]) => url.includes(host))?.[1];

export const generateMetadata = metadataFor('');

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = tx(locale);
  const p = (path: string) => `/${locale}${path}`;

  const [site, counts, latest, works, types] = await Promise.all([
    getSite(), getCounts(), getLatest(locale), getWorks(locale),
    Promise.all(GROUPS.map(getCommissionTypes)),
  ]);

  const career = careerDuration(site.careerStart);
  const since = site.careerStart.slice(0, 4);
  const latestWorks = latest.map((v): Work => ({ id: v.id, title: v.title, thumb: v.thumbnail, tags: v.tags ?? [], date: v.publishedAt || undefined, years: [] }));
  // 관리 화면에서 고른 대표작 6개(빈 칸은 최신 영상)는 위에 크게 2개·아래 4개, 나머지는 아래 "최근 작업"에
  const pool = works.length ? works : latestWorks;
  const picked = site.featured.flatMap((id) => pool.find((w) => w.id === id) ?? []);
  const featured = [...new Set([...picked, ...pool])].slice(0, 6);
  const rest = pool.filter((w) => !featured.includes(w));
  const recent = new Set([rest.slice(0, 6), ...GROUPS.map((g) => rest.filter((w) => w.group === g).slice(0, 6))].flat());

  const stats: { icon: IconName; label: string; value: [number, string][] }[] = [
    { icon: 'calendar', label: t('영상 제작 경력', '映像制作歴'), value: [[career.years, t('년', '年')], [career.months, t('개월', 'ヶ月')]] },
    { icon: 'video', label: t(`${counts.year}년 작업한 영상`, `${counts.year}年に制作した映像`), value: [[counts.thisYear, t('편', '本')]] },
    { icon: 'stack', label: t('지금까지 작업한 영상', 'これまでに制作した映像'), value: [[counts.total, t('편', '本')]] },
  ];
  const services: { icon: IconName; desc: [string, string]; chips: string[] }[] = [
    { icon: 'music', desc: [t('커버곡 · 오리지널 곡의', 'カバー曲 · オリジナル曲の'), t('노래 MV와 PV', '歌MVとPV')], chips: t('SSR타입,S타입,A · B · C타입', 'SSRタイプ,Sタイプ,A · B · Cタイプ').split(',') },
    { icon: 'screen', desc: [t('게임 · 라디오 방송 편집,', 'ゲーム · ラジオ配信の編集、'), t('롱폼과 숏폼', 'ロングとショート')], chips: t('방송화면,라디오,숏츠', '配信画面,ラジオ,ショート').split(',') },
    { icon: 'star', desc: [t('데뷔와 방송에 필요한', 'デビューや配信に必要な'), t('그 밖의 다양한 영상', 'その他のさまざまな映像')], chips: t('데뷔PV,대기화면,스팅어,월페이퍼,숏츠 패러디,게임 티저', 'デビューPV,待機画面,スティンガー,壁紙,ショートパロディ,ゲームティザー').split(',') },
  ];
  const contactBtn = 'inline-flex h-14 items-center rounded-[14px] text-base';

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: siteJsonLd(locale, [site.kakaoUrl, site.discordUrl, ...site.otherSites.map((s) => s.url)]) }} />
      {/* 첫 화면 */}
      <section className="relative overflow-hidden border-b border-white/6 lg:min-h-205">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/crescent.webp" alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover object-[70%_40%]" />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgba(22,21,31,.96)_0%,rgba(22,21,31,.75)_38%,rgba(22,21,31,.1)_70%),linear-gradient(0deg,#16151f_0%,rgba(22,21,31,0)_35%)]" />
        <div aria-hidden="true" className="absolute inset-0 hidden lg:block">
          <Stars list={STARS} />
        </div>
        <div className="intro wrap relative pt-24 pb-20 lg:pt-42.5 lg:pb-35">
          <p className="text-sm font-bold tracking-[0.16em] text-acc lg:text-base">VIDEO WORKS · SINCE {since}</p>
          <div className="relative inline-block">
            <div className="relative mt-4 -ml-1 text-[min(18.4vw,clamp(72px,16vw,240px))] leading-[0.9] font-extrabold tracking-[-0.05em] lg:-ml-2">
              <p className="bg-linear-100 from-white from-15% via-[#dce3f1] to-[#9fb2da] to-85% bg-clip-text pr-2 text-transparent">SEOWOL</p>
              {/* 글자를 가로질러 흐르는 푸른 빛: 창은 오른쪽으로, 안쪽 글자는 같은 만큼 왼쪽으로 움직여 글자는 제자리에 있다 */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 animate-sheen mask-[linear-gradient(100deg,transparent_10%,#000_50%,transparent_90%)] select-none motion-reduce:hidden">
                <div className="animate-sheen-back text-[#6f8bea]">SEOWOL</div>
              </div>
            </div>
            <div aria-hidden="true">
              <Stars list={TITLE_STARS} />
            </div>
          </div>
          <h1 className="mt-8 text-[22px] font-extrabold tracking-[-0.02em] lg:text-[28px]">{t('강서월 작업 의뢰 통합 사이트', 'カンソウォル 制作依頼 統合サイト')}</h1>
          <p className="mt-2.5 max-w-130 text-lg leading-relaxed text-sub">{t('신속하고 정확하게 제작해드립니다.', '迅速かつ正確に制作いたします。')}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="#services" className="inline-flex h-14 items-center rounded-[14px] bg-fill px-7 font-extrabold text-white transition-colors hover:bg-lav hover:text-night">{t('의뢰 살펴보기', '依頼を見る')}</a>
            <a href="#works" className="inline-flex h-14 items-center rounded-[14px] border border-white/20 bg-night/40 px-7 font-bold transition-colors hover:border-lav hover:text-lav">{t('포트폴리오 보기', 'ポートフォリオを見る')}</a>
          </div>
        </div>
      </section>

      {/* 흐르는 최근 작업 */}
      {latest.length > 0 && (
        <section aria-label={t('최근 작업 영상', '最近の作品')} className="reveal overflow-hidden border-b border-white/6 pt-10 pb-12">
          <div className="wrap mb-5 flex items-baseline justify-between">
            <span className="font-extrabold tracking-[0.12em] text-acc">RECENT WORKS</span>
            <Link href={p('/portfolio')} className="text-sm font-semibold text-sub hover:text-lav">{t('전체 보기', 'すべて見る')} →</Link>
          </div>
          {[latest.slice(0, 10), latest.slice(10)].filter((l) => l.length).map((row, r) => {
            const set = row.length < 8 ? [...row, ...row] : row; // 짧은 목록도 화면을 채우게
            return (
              // 항목마다 오른쪽 여백을 두어(pr) 절반 이동 지점이 정확히 이어진다
              <div key={r} className={`flex w-max animate-marquee hover:paused ${r ? 'mt-5 [animation-direction:reverse] [animation-duration:70s]' : ''}`}>
                {[...set, ...set].map((v, i) => (
                  <a key={i} href={youtubeWatchUrl(v.id)} target="_blank" rel="noopener noreferrer" aria-label={v.title} aria-hidden={i >= row.length || undefined} tabIndex={i >= row.length ? -1 : undefined} className="group block w-60 shrink-0 pr-5 sm:w-85">
                    <Thumb id={v.id} src={v.thumbnail} className="rounded-xl border border-white/8" />
                  </a>
                ))}
              </div>
            );
          })}
        </section>
      )}

      {/* 작업 현황 */}
      <section aria-label={t('작업 현황', '制作状況')} className="wrap pt-16 pb-6 lg:pt-22">
        <dl className="grid divide-white/10 max-sm:gap-8 sm:grid-cols-3 sm:divide-x">
          {stats.map((s) => (
            <div key={s.label} className="reveal stagger px-2 py-2 text-center lg:px-6">
              <dt className="flex items-center justify-center gap-2 text-sm font-semibold text-dim lg:text-base"><Icon name={s.icon} size={18} stroke={1.8} />{s.label}</dt>
              <dd className="mt-4 text-[clamp(44px,5.2vw,72px)] leading-none font-extrabold tracking-[-0.04em] whitespace-nowrap tabular-nums">
                {s.value.map(([n, unit], i) => <span key={unit}>{i > 0 && ' '}<CountUp value={n} /><small className="ml-1 text-[clamp(18px,2vw,26px)] font-semibold tracking-normal text-dim">{unit}</small></span>)}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 01 영상 종류 */}
      <section id="services" className="wrap pt-20 pb-20 lg:pt-24 lg:pb-28">
        <SectionTitle no="01" label="SERVICES" title={t('어떤 영상이 필요하신가요?', 'どんな映像をお探しですか？')}>
          <Link href={p('/notice')} className="text-[15px] font-semibold text-sub hover:text-lav">{t('의뢰 전 필독사항 보기', '依頼前の必読事項')} →</Link>
        </SectionTitle>
        <div className="grid gap-5 lg:grid-cols-3">
          {services.map((s, i) => {
            const g = GROUPS[i];
            const main = g === 'longform'; // 시안에서 강조된 카드
            const prices = types[i].map((ty) => money(locale, parsePrice(ty.priceText), parsePrice(ty.priceTextJa))).filter((m) => m != null);
            // 원화와 엔화는 크기를 비교할 수 없으니 엔화가 있으면 엔화끼리만
            const start = (prices.some((m) => m.unit === '円') ? prices.filter((m) => m.unit === '円') : prices).sort((a, b) => a.n - b.n)[0];
            return (
              <article key={g} className={`reveal stagger lift group flex flex-col rounded-[22px] border-[1.5px] bg-card bg-linear-165 p-6 sm:p-8 ${main ? 'border-pri from-tint/24 to-tint/2 to-60%' : 'border-white/8 from-tint/13 to-tint/0 to-55% hover:border-tint/60'}`}>
                <span className="flex size-11 items-center justify-center rounded-xl bg-tint/14 text-lav transition-colors duration-300 group-hover:bg-fill group-hover:text-white"><Icon name={s.icon} size={22} stroke={1.8} /></span>
                <h3 className="mt-5 text-[26px] font-extrabold tracking-[-0.02em]">{groupLabel(g, locale)}</h3>
                <p className="mt-2.5 text-[15px] leading-[1.65] text-sub">{s.desc[0]}<br />{s.desc[1]}</p>
                <div className="mt-4.5 mb-7 flex flex-wrap gap-1.5">
                  {s.chips.map((c) => <span key={c} className="rounded-lg border border-white/8 bg-white/6 px-2.5 py-1.25 text-xs font-bold text-[#d6d3e6]">{c}</span>)}
                </div>
                <div className="mt-auto border-t border-white/8 pt-6">
                  <div className="text-[13px] font-semibold text-dim">{t('시작 가격', '開始価格')}</div>
                  <div className="mt-1.5 flex h-13.5 items-baseline gap-1">
                    {start
                      ? <><span className="text-4xl font-black tracking-[-0.03em] tabular-nums">{won(start.n)}</span><span className="text-[17px] font-bold text-sub">{start.unit}~</span></>
                      : <span className="text-[26px] leading-[54px] font-extrabold text-sub">{t('별도 문의', '要問い合わせ')}</span>}
                  </div>
                </div>
                <Link href={p(`/request/${g}`)} className={`mt-6 flex h-12.5 items-center justify-center gap-2 rounded-xl border text-[15px] font-extrabold transition-colors ${main ? 'border-fill bg-fill text-white hover:border-lav hover:bg-lav hover:text-night' : 'border-white/20 hover:border-lav hover:text-lav'}`}>{t('가격표 보기', '料金表を見る')}</Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* 02 포트폴리오 */}
      <section id="works" className="border-y border-white/6 bg-[#1a1924] py-20 lg:py-28">
        <div className="wrap">
          <SectionTitle no="02" label="PORTFOLIO" title={t('포트폴리오', 'ポートフォリオ')} />
          {featured.length > 0 && (
            <div className="mb-14 grid gap-5 sm:grid-cols-2 lg:mb-18 lg:grid-cols-4">
              {featured.map((w, i) => <div key={w.id} className={`grid min-w-0 ${i < 2 ? 'sm:max-md:col-span-2 lg:col-span-2' : ''}`}><WorkCard work={w} locale={locale} size={i < 2 ? 'lg' : 'sm'} /></div>)}
            </div>
          )}
          <HomeWorks works={[...recent]} counts={countBy(works)} locale={locale} />
          <Link href={p('/portfolio')} className="reveal group mt-12 flex items-center justify-between gap-6 rounded-[22px] border border-white/8 bg-card p-6 transition-colors hover:border-tint/60 sm:px-10 sm:py-8 lg:mt-16">
            <span className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
              {counts.total > 0 && (
                <>
                  <span className="flex items-baseline gap-1.5"><span className="text-[clamp(44px,6vw,64px)] leading-none font-black tracking-[-0.04em] tabular-nums"><CountUp value={counts.total} /></span><span className="text-[22px] font-bold text-sub">{t('편', '本')}</span></span>
                  <span aria-hidden="true" className="hidden h-12 w-px bg-white/12 sm:block" />
                </>
              )}
              <span className="flex flex-col gap-1.5"><span className="text-xl font-extrabold">{t('포트폴리오 전체 보기', 'ポートフォリオをすべて見る')}</span><span className="text-sm text-dim">{t(`${since}년부터 작업한 모든 영상을 분류별로 볼 수 있어요.`, `${since}年から制作したすべての映像を分類ごとにご覧いただけます。`)}</span></span>
            </span>
          </Link>
        </div>
      </section>

      {/* 문의 */}
      <section id="contact" className="wrap pt-16 pb-16 lg:pt-24 lg:pb-24">
        <div className="reveal relative flex flex-col items-start gap-9 overflow-hidden rounded-[32px] border border-pri/22 bg-[#15141e] px-[clamp(24px,5vw,72px)] pt-16 pb-20 lg:pt-20 lg:pb-24">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/hills.webp" alt="" loading="lazy" className="absolute inset-0 size-full object-cover object-[center_60%]" />
          <div aria-hidden="true" className="absolute inset-0 bg-linear-90 from-night/75 via-night/35 via-45% to-night/0 to-70% max-sm:bg-night/50" />
          <div className="relative max-w-155">
            <h2 className="text-[clamp(28px,5vw,44px)] leading-[1.2] font-extrabold tracking-[-0.03em] text-white">{t('작업을 의뢰하고 싶으신가요?', '制作を依頼しませんか？')}</h2>
            <p className="mt-3.5 text-[17px] leading-relaxed text-[#e4e1ff]">{t('사이트 신청서가 가장 빠릅니다. 오픈카톡과 디스코드로도 문의할 수 있어요.', 'サイトの申込書が一番早いです。オープンカカオやディスコードでもお問い合わせいただけます。')}</p>
          </div>
          <div className="relative flex flex-wrap gap-3">
            <Link href={p('/apply')} className={`${contactBtn} bg-white px-7 font-extrabold text-night transition-colors hover:bg-lav`}>{t('신청서 작성하기', '申込書を作成する')}</Link>
            {[[site.kakaoUrl, t('오픈카톡', 'オープンカカオ')], [site.discordUrl, t('디스코드', 'ディスコード')]].map(([url, label]) => (
              <a key={label} href={url} target="_blank" rel="noopener noreferrer" className={`${contactBtn} border-[1.5px] border-white/60 bg-night/35 px-6 font-bold text-white backdrop-blur-[6px] transition-colors hover:border-white hover:bg-night/60`}>{label}</a>
            ))}
          </div>
        </div>
      </section>

      {/* 다른 사이트 */}
      <section className="wrap pb-20 lg:pb-24">
        <div className="reveal flex flex-wrap items-center justify-between gap-6 rounded-[20px] border border-pri/25 bg-[#1a1925] bg-[url(/images/dusk.webp)] bg-cover bg-bottom p-6 sm:p-9">
          <div>
            <h2 className="text-xl font-extrabold">{t('다른 사이트에서도 신청할 수 있어요', '他のサイトからもお申し込みいただけます')}</h2>
            <p className="mt-1.5 text-[15px] text-sub">{t('이용하시는 플랫폼에서 편하게 의뢰하세요.', 'ご利用のプラットフォームからお気軽にどうぞ。')}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {site.otherSites.map((s) => {
              const icon = siteIcon(s.url);
              return (
                <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="flex h-14 items-center gap-3 rounded-[14px] border border-white/14 bg-[#0e0e16]/50 px-5 text-[15px] font-bold transition-colors hover:border-lav hover:text-lav">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {icon && <img src={icon} alt="" className="-ml-2 size-8 rounded-lg" />}{s.name}
                </a>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
