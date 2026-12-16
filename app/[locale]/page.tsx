import Link from 'next/link';
import { notFound } from 'next/navigation';
import CountUp from '@/components/CountUp';
import HomeWorks from '@/components/HomeWorks';
import { countBy, Icon, SectionTitle, Thumb, WorkCard, type IconName } from '@/components/ui';
import { isLocale } from '@/lib/i18n';
import { getCommissionTypes } from '@/lib/sanity';
import { careerDuration } from '@/lib/site-config';
import { groupLabel, GROUPS, parsePrice, tx, won, type Work } from '@/lib/site';
import { getCounts, getLatest, getSite, getWorks, seoulYear } from '@/lib/site-data';

// [가로 %, 세로(px 또는 %), 크기, 주기 초, 지연 초]
type Star = readonly [number, number | string, number, number, number];
const STARS: Star[] = [[63.98,449,4,3.66,5.41],[70.91,510,10,4.23,4.39],[64.89,114,6,5.46,5.69],[68.1,495,8,2.68,3.72],[90.34,369,10,2.72,4.41],[58.76,353,4,5.24,0.74],[85.97,297,6,2.58,1.35],[58.57,414,4,2.94,1.81],[60.57,444,6,3.19,5.16],[89.11,437,6,4.73,2.55],[85.25,164,6,4.92,1.06],[70.8,94,10,2.83,4.51],[85.62,496,8,2.76,4.26],[63.63,211,4,3.59,1.32],[70.86,85,4,3.33,5.81],[68.44,139,8,5.27,1.95],[85.98,164,8,4.16,0.48],[76,528,4,3.21,0.39],[81.55,485,4,4.66,2.31],[58.41,395,4,3.99,3.32],[86.86,170,4,4.63,1.07],[82.31,496,4,5.42,2.47],[89.01,378,8,4.55,2.11],[85.19,209,4,3.64,1.55],[85.23,480,8,3.41,3.52],[68.95,139,8,3.82,2.82],[84.99,207,4,5.32,2.97],[89.5,400,8,4.11,4.9],[63.95,168,6,3.6,1.93],[82.69,178,10,3.7,3.69],[61.81,210,4,3.31,4.94],[75.41,88,6,2.63,4.35],[60.71,307,4,4.66,3.41],[79.99,512,10,5.31,3.95],[87.45,340,6,2.7,2.33],[89.58,319,10,4.04,4.31],[86.56,408,4,3.02,5.18],[87.98,448,6,5.27,1.85],[86,336,6,5.14,5.84],[87.45,169,8,5.05,1.65],[66.4,473,10,4.09,2.83],[60.37,339,8,4.6,3.7],[82.93,531,10,4.76,4.88],[79.26,532,6,5.28,1.7],[70.98,493,6,3.42,5.97],[83.97,198,6,3.04,3.18],[80.31,564,6,2.96,5.41],[93.16,284,4,3.82,4.41],[98.81,452,8,5.9,3.73],[56.74,601,8,5.91,1.69],[82.19,563,10,5.32,0.98],[89.42,444,6,4.61,1.68],[97.22,589,12,4.47,4.67],[73.05,508,4,3.41,4.97],[90,726,4,3.15,2.36],[75.69,497,6,4.43,5.69],[55.18,702,8,3.5,0.22],[58.59,375,4,3.18,3.17],[73.4,575,4,5.63,2.06],[66.98,80,6,3.62,2.55],[87.92,72,4,4.75,0.65],[63.38,577,8,2.87,5.71],[54.77,204,6,5.32,5.75],[89.01,299,8,3.08,4.71],[83.39,164,4,4.04,2.7],[95.06,487,10,5.05,5.95],[82.67,579,6,5.58,0.52],[86.53,104,4,3.59,3.63],[66.72,532,6,3.15,5.58],[88.96,120,4,5.96,5.36],[84.05,508,10,5.22,1.67],[86.55,326,4,4.76,5.9],[71.05,555,6,3.21,4.68],[56.48,68,6,5.14,0.72],[87.26,299,6,5.65,1.77],[66.17,692,4,4.61,3.62],[67.46,490,4,5.89,1.29],[77.46,621,8,3.35,3.19],[95.73,224,8,5.43,4.64],[90.64,378,6,3.32,3.21],[62.97,418,8,3.14,2.84],[89.08,213,8,5.38,1.78],[60.15,459,10,4.72,3.22],[53.88,454,10,4.06,3.97],[60.41,473,4,3.79,2.53],[95.97,196,6,5.95,0.86],[89.91,203,6,3,4.79],[93.66,348,6,3.78,1.18],[88.85,286,6,5.79,5.47],[57.93,256,4,5.28,4.01],[61.76,245,6,5.73,0.67],[86.83,281,4,2.71,5.77],[88.56,361,12,4.8,5.95],[83.87,172,4,5.44,0.79],[85.85,186,4,2.75,2.32],[74.69,59,4,5.31,0.84],[60.68,559,12,2.63,5.85],[55.1,322,6,5.43,3.67],[80.91,698,4,4.58,0.84],[95.74,266,8,3.18,1.18],[77.27,497,4,5.84,4.31],[85.36,214,12,4.9,0.39],[61.97,480,4,4.75,0.89],[60.81,408,12,2.73,1.48],[85.8,564,4,2.78,2.68],[87.41,220,6,3.75,4.68],[88.85,457,10,4.41,0.63],[57.25,547,4,5.81,5.28],[93.71,541,8,5.75,3.8],[83.48,491,12,4.63,3.26],[60.37,105,6,3.75,2.41],[80.99,466,8,5.59,3.29],[90.49,403,4,4.67,0.7],[74.1,503,12,5.75,1.54],[97.55,255,12,5.08,0.89],[62.78,565,8,3.88,0.31],[63.03,674,4,3.23,0.76],[84.2,151,6,4.88,0.61],[63.22,579,10,3.3,5.99],[57.74,216,6,4.83,0.22],[85.68,599,4,4.78,3.25],[92.12,390,8,4.09,5.09],[77.56,742,6,5.32,1.68]];
const TITLE_STARS: Star[] = [[54.7,'2.6%',6,3.74,5.57],[44.7,'88.8%',8,3.02,2.22],[6.3,'78.6%',4,4.69,5.89],[45.5,'81.7%',4,5.38,4.88],[78.6,'106.9%',6,5.19,2.33],[80.9,'75.2%',6,3.91,2.31],[98.3,'51.6%',4,3.37,4.12],[101.4,'-8.1%',4,2.98,3.14],[5.7,'3.6%',10,5.45,1.05],[34.2,'16.6%',8,4.85,5.6],[6.6,'7.7%',6,2.98,0.5],[73,'92.3%',4,5.04,2.09],[44.2,'103.7%',4,2.57,5.64],[43,'91.1%',4,2.75,0.53],[27.5,'4.8%',8,4.36,3.82],[88.6,'15.5%',8,4.72,2.79],[13.4,'99%',8,3.72,1.48],[99.2,'102.2%',6,3.8,2.38],[29.1,'64.5%',4,3.48,0.2],[39.6,'97.4%',10,5.31,2.53],[44.1,'103.4%',8,2.77,4.56],[2.4,'62.9%',8,3.59,0.19],[32.7,'-8.5%',8,2.53,1.23],[-1.4,'20.2%',8,5.25,3.65],[13.8,'0.5%',8,3.9,5.79],[19.1,'90.1%',10,2.64,0.81],[101.4,'98.7%',4,3.3,3.31],[2.8,'93.5%',6,3.38,2.08],[4.2,'78%',8,3.09,2.5],[64.4,'10.7%',8,4.78,3.56],[12.7,'27.5%',8,3,4.63],[17.8,'22.2%',4,2.81,2.69],[69.1,'-9.1%',10,4.43,5.03],[44.1,'72.9%',10,2.83,2.49],[68.9,'53.8%',8,2.53,1.63],[-1.6,'30.7%',6,3.47,4.41]];
const star = ([x, y, size, dur, delay]: Star) => (
  <span key={`${x}-${y}`} className="absolute -translate-1/2 animate-twinkle rounded-full bg-[#f3f6fc] opacity-60" style={{ left: `${x}%`, top: y, width: size / 4, height: size / 4, boxShadow: `0 0 0 ${size * 0.175}px rgb(220 227 241 / .3)`, animationDuration: `${dur}s`, animationDelay: `${delay}s` }} />
);
const SITE_ICONS: Record<string, string> = { 'kmong.com': '/images/kmong.png', 'artmug.kr': '/images/artmug.png', 'crepe.cm': '/images/crepe.svg' };
const siteIcon = (url: string) => Object.entries(SITE_ICONS).find(([host]) => url.includes(host))?.[1];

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
  const latestWorks = latest.map((v): Work => ({ id: v.id, title: v.title, thumb: v.thumbnail, tags: v.tags ?? [], date: v.publishedAt || undefined, year: seoulYear() }));
  const pool = [...works, ...latestWorks];
  // 대표작: CMS에서 고른 영상, 없으면 목록 앞쪽 2개
  const picked = (site.cms?.featured ?? []).map((f) => pool.find((w) => w.id === f.videoId)).filter((w) => w != null);
  const featured = (picked.length ? picked : pool).slice(0, 2);
  const rest = (works.length ? works : latestWorks).filter((w) => !featured.includes(w));
  const recent = new Set([rest.slice(0, 6), ...GROUPS.map((g) => rest.filter((w) => w.group === g).slice(0, 6))].flat());

  const stats: { icon: IconName; label: string; value: [number, string][] }[] = [
    { icon: 'calendar', label: t('영상 제작 경력', '映像制作歴'), value: [[career.years, t('년', '年')], [career.months, t('개월', 'ヶ月')]] },
    { icon: 'video', label: t(`${seoulYear()}년 작업한 영상`, `${seoulYear()}年に制作した映像`), value: [[counts.thisYear, t('편', '本')]] },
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
      {/* 첫 화면 */}
      <section className="relative overflow-hidden border-b border-white/6 lg:min-h-205">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/crescent.jpg" alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover object-[70%_40%]" />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgba(22,21,31,.96)_0%,rgba(22,21,31,.75)_38%,rgba(22,21,31,.1)_70%),linear-gradient(0deg,#16151f_0%,rgba(22,21,31,0)_35%)]" />
        <div aria-hidden="true" className="absolute inset-0 hidden lg:block">
          {STARS.map(star)}
        </div>
        <div className="intro wrap relative pt-24 pb-20 lg:pt-42.5 lg:pb-35">
          <p className="text-sm font-bold tracking-[0.16em] text-acc lg:text-base">VIDEO WORKS · SINCE {since}</p>
          <div className="relative inline-block">
            <h1 className="mt-4 -ml-1 animate-breathe bg-linear-100 from-white from-15% via-[#dce3f1] to-[#9fb2da] to-85% bg-clip-text pr-2 text-[clamp(72px,16vw,240px)] leading-[0.9] font-light tracking-[-0.05em] text-transparent lg:-ml-2">SEOWOL</h1>
            <div aria-hidden="true">
              {TITLE_STARS.map(star)}
            </div>
          </div>
          <p className="mt-8 text-[22px] font-extrabold tracking-[-0.02em] lg:text-[28px]">{t('강서월 작업 의뢰 통합 사이트', 'カンソウォル 制作依頼 統合サイト')}</p>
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
                  <a key={i} href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer" aria-label={v.title} aria-hidden={i >= row.length || undefined} tabIndex={i >= row.length ? -1 : undefined} className="group block w-60 shrink-0 pr-5 sm:w-85">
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
            const prices = types[i].map((ty) => parsePrice(ty.priceText)).filter((n) => n != null);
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
                    {prices.length
                      ? <><span className="text-4xl font-black tracking-[-0.03em] tabular-nums">{won(Math.min(...prices))}</span><span className="text-[17px] font-bold text-sub">{t('원', 'ウォン')}~</span></>
                      : <span className="text-[26px] leading-[54px] font-extrabold text-sub">{t('별도 문의', '要問い合わせ')}</span>}
                  </div>
                </div>
                <Link href={p(`/request/${g}`)} className={`mt-6 flex h-12.5 items-center justify-center gap-2 rounded-xl border text-[15px] font-extrabold transition-colors ${main ? 'border-fill bg-fill text-white hover:border-lav hover:bg-lav hover:text-night' : 'border-white/20 hover:border-lav hover:text-lav'}`}>{t('가격표 보기', '料金表を見る')}<Icon name="arrow" stroke={2.2} /></Link>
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
            <div className="mb-14 grid gap-5 md:grid-cols-2 lg:mb-18">{featured.map((w) => <WorkCard key={w.id} work={w} locale={locale} size="lg" />)}</div>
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
            <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-full bg-fill text-white transition-colors group-hover:bg-lav group-hover:text-night"><Icon name="arrow" size={22} stroke={2.2} /></span>
          </Link>
        </div>
      </section>

      {/* 문의 */}
      <section id="contact" className="wrap pt-16 pb-16 lg:pt-24 lg:pb-24">
        <div className="reveal relative flex flex-col items-start gap-9 overflow-hidden rounded-[32px] border border-pri/22 bg-[#15141e] px-[clamp(24px,5vw,72px)] pt-16 pb-20 lg:pt-20 lg:pb-24">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/hills.jpg" alt="" loading="lazy" className="absolute inset-0 size-full object-cover object-[center_60%]" />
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
        <div className="reveal flex flex-wrap items-center justify-between gap-6 rounded-[20px] border border-pri/25 bg-[#1a1925] bg-[url(/images/dusk.jpg)] bg-cover bg-bottom p-6 sm:p-9">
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
