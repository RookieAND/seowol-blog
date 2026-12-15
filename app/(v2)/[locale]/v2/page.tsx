import Link from 'next/link';
import { notFound } from 'next/navigation';
import { toPlainText } from 'next-sanity';
import CountUp from '@/components/v2/CountUp';
import HomeNotices from '@/components/v2/HomeNotices';
import HomeWorks from '@/components/v2/HomeWorks';
import { sortNotices } from '@/components/v2/notice';
import { band, countBy, Icon, SectionTitle, Thumb, WorkCard, type IconName } from '@/components/v2/ui';
import { isLocale } from '@/lib/i18n';
import { getCommissionTypes, getNotices, getRequiredNotice, pick, pickBody } from '@/lib/sanity';
import { careerDuration } from '@/lib/site-config';
import { groupLabel, GROUPS, parsePrice, tx, won, type Work } from '@/lib/v2';
import { getCounts, getLatest, getSite, getWorks, seoulYear } from '@/lib/v2-data';

// [가로 %, 세로 px, 크기, 주기 초, 지연 초]
const STARS = [[91.95,217,2,5.81,0.95],[81.8,554,1,5.43,4.05],[96.32,269,2,5.91,3.12],[86.98,396,1,4.14,3.89],[60.3,222,1,5.32,2.5],[57.15,387,2,5.48,4.2],[67.32,519,1.5,3.38,2.82],[87.81,466,1,3,4.24],[80.66,644,1.5,4.47,3.54],[59.06,249,2.5,4.16,0.44],[97.74,263,1,3.04,3.54],[67.31,149,2,3.46,3.66],[64.61,184,1.5,6.03,0],[92.73,352,2,4.69,4.8],[82.94,643,1.5,3.36,2.11],[75.74,618,1.5,4.72,4.52],[89.21,303,1.5,5.15,4.26],[74.11,504,1.5,3.46,2.86],[57.04,575,1.5,5.05,3.46],[95.6,386,1,4.12,3.65],[88.64,329,2,6.28,0.22],[72.79,142,1.5,6.15,3.43],[57.89,510,2,3.4,0.45],[73.15,568,1.5,5.03,3.68],[94.97,479,1,3.08,0.44],[63.51,471,2,6.17,0.85]];
// SEOWOL 글자 주변 반짝임 [가로 %, 세로 %, 크기, 지연 초]
const SPARKS = [[3, 6, 22, 0.4], [44, -2, 16, 1.9], [78, 12, 20, 3.1], [96, 72, 15, 2.4]];
const SITE_ICONS: Record<string, string> = { 'kmong.com': '/v2/kmong.png', 'artmug.kr': '/v2/artmug.png', 'crepe.cm': '/v2/crepe.svg' };
const siteIcon = (url: string) => Object.entries(SITE_ICONS).find(([host]) => url.includes(host))?.[1];

export default async function V2Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = tx(locale);
  const p = (path: string) => `/${locale}/v2${path}`;

  const [site, counts, latest, works, required, notices, types] = await Promise.all([
    getSite(), getCounts(), getLatest(locale), getWorks(locale), getRequiredNotice(), getNotices(),
    Promise.all(GROUPS.map(getCommissionTypes)),
  ]);

  const career = careerDuration(site.careerStart);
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
  const steps: { icon: IconName; title: string; desc: string; time: string }[] = [
    { icon: 'doc', title: t('신청서 작성', '申込書の作成'), desc: t('영상 종류를 고르고 곡명, 마감일, 자막 언어 등을 적어 보내주세요.', '映像の種類を選び、曲名・納期・字幕言語などをご記入ください。'), time: t('약 5분', '約5分') },
    { icon: 'chat', title: t('확인 및 견적', '確認とお見積り'), desc: t('신청 내용을 확인한 뒤 일정과 금액을 안내드립니다.', '内容を確認し、日程と金額をご案内します。'), time: t('2~3일 이내', '2~3日以内') },
    { icon: 'clap', title: t('제작', '制作'), desc: t('중간 결과물을 공유하며 수정 사항을 반영합니다.', '途中経過を共有しながら修正を反映します。'), time: t('일정에 따라', '日程による') },
    { icon: 'download', title: t('납품', '納品'), desc: t('최종 영상과 썸네일, 숏츠 등 신청하신 결과물을 전달합니다.', '完成映像やサムネイル、ショートなどをお渡しします。'), time: t('마감일 전', '納期前') },
  ];
  const board = sortNotices(notices);
  const linkRow = `reveal ${band} rounded-[18px] transition-colors hover:border-pri/70`;
  const contactBtn = 'inline-flex h-14 items-center rounded-[14px] text-base';

  return (
    <>
      {/* 첫 화면 */}
      <section className="relative overflow-hidden border-b border-white/6 lg:min-h-205">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/v2/crescent.jpg" alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover object-[70%_40%]" />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgba(22,21,31,.96)_0%,rgba(22,21,31,.75)_38%,rgba(22,21,31,.1)_70%),linear-gradient(0deg,#16151f_0%,rgba(22,21,31,0)_35%)]" />
        <div aria-hidden="true" className="absolute inset-0 hidden lg:block">
          {STARS.map(([x, y, size, dur, delay]) => (
            <span key={`${x}-${y}`} className="absolute animate-twinkle rounded-full bg-white opacity-80 shadow-[0_0_6px_1px_rgba(218,215,255,.85)]" style={{ left: `${x}%`, top: y, width: size * 1.6, height: size * 1.6, animationDuration: `${dur}s`, animationDelay: `${delay}s` }} />
          ))}
        </div>
        <div className="intro wrap relative pt-24 pb-20 lg:pt-42.5 lg:pb-35">
          <p className="text-sm font-bold tracking-[0.16em] text-acc lg:text-base">VIDEO WORKS · SINCE {site.careerStart.slice(0, 4)}</p>
          <div className="relative inline-block">
            <h1 className="mt-4 -ml-1 animate-breathe bg-linear-100 from-white from-15% via-[#dddaec] to-[#a9a3d2] to-85% bg-clip-text pr-2 text-[clamp(72px,16vw,240px)] leading-[0.9] font-light tracking-[-0.05em] text-transparent lg:-ml-2">SEOWOL</h1>
            <div aria-hidden="true">
              {SPARKS.map(([x, y, size, delay]) => (
                <svg key={x} width={size} height={size} viewBox="0 0 24 24" className="absolute animate-twinkle opacity-70 drop-shadow-[0_0_6px_rgba(200,192,255,.95)]" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${delay}s` }}>
                  <path d="M12 2c.4 4.6 5.4 9.6 10 10-4.6.4-9.6 5.4-10 10-.4-4.6-5.4-9.6-10-10 4.6-.4 9.6-5.4 10-10z" fill="#fff" />
                </svg>
              ))}
            </div>
          </div>
          <p className="mt-8 text-[22px] font-extrabold tracking-[-0.02em] lg:text-[28px]">{t('강서월 작업 의뢰 통합 사이트', 'カンソウォル 制作依頼 統合サイト')}</p>
          <p className="mt-2.5 max-w-130 text-lg leading-relaxed text-sub">{t('신속하고 정확하게 제작해드립니다.', '迅速かつ正確に制作いたします。')}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="#services" className="inline-flex h-14 items-center gap-2.5 rounded-[14px] bg-pri px-7 font-extrabold text-night transition-colors hover:bg-lav">{t('의뢰 살펴보기', '依頼を見る')}<Icon name="arrow" size={18} stroke={2.2} /></a>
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
                  <a key={i} href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer" aria-hidden={i >= row.length || undefined} tabIndex={i >= row.length ? -1 : undefined} className="group block w-60 shrink-0 pr-5 sm:w-85">
                    <Thumb id={v.id} src={v.thumbnail} className="rounded-xl border border-white/8" />
                    <span className="mt-2.5 block truncate text-sm font-semibold text-sub group-hover:text-lav">{v.title}</span>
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

      {/* 01 의뢰 안내 */}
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
              <article key={g} className={`reveal stagger lift group flex flex-col rounded-[22px] border-[1.5px] bg-card bg-linear-165 p-6 sm:p-8 ${main ? 'border-pri from-pri/24 to-pri/2 to-60%' : 'border-white/8 from-pri/13 to-pri/0 to-55% hover:border-pri/60'}`}>
                <span className="flex size-11 items-center justify-center rounded-xl bg-pri/14 text-lav transition-colors duration-300 group-hover:bg-pri group-hover:text-night"><Icon name={s.icon} size={22} stroke={1.8} /></span>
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
                <Link href={p(`/request/${g}`)} className={`mt-6 flex h-12.5 items-center justify-center gap-2 rounded-xl border text-[15px] font-extrabold transition-colors ${main ? 'border-pri bg-pri text-night hover:bg-lav' : 'border-white/20 hover:border-lav hover:text-lav'}`}>{t('가격표 보기', '料金表を見る')}<Icon name="arrow" stroke={2.2} /></Link>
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
          <Link href={p('/portfolio')} className="reveal group mt-12 flex items-center justify-between gap-6 rounded-[22px] border border-white/8 bg-card p-6 transition-colors hover:border-pri/60 sm:px-10 sm:py-8 lg:mt-16">
            <span className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
              {counts.total > 0 && (
                <>
                  <span className="flex items-baseline gap-1.5"><span className="text-[clamp(44px,6vw,64px)] leading-none font-black tracking-[-0.04em] tabular-nums"><CountUp value={counts.total} /></span><span className="text-[22px] font-bold text-sub">{t('편', '本')}</span></span>
                  <span aria-hidden="true" className="hidden h-12 w-px bg-white/12 sm:block" />
                </>
              )}
              <span className="flex flex-col gap-1.5"><span className="text-xl font-extrabold">{t('포트폴리오 전체 보기', 'ポートフォリオをすべて見る')}</span><span className="text-sm text-dim">{t('작업한 영상을 연도와 분류별로 볼 수 있어요.', '制作した映像を年や分類ごとにご覧いただけます。')}</span></span>
            </span>
            <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-full bg-pri text-night transition-colors group-hover:bg-lav"><Icon name="arrow" size={22} stroke={2.2} /></span>
          </Link>
        </div>
      </section>

      {/* 03 진행 방식 */}
      <section id="process" className="wrap py-20 lg:py-28">
        <SectionTitle no="03" label="PROCESS" title={t('의뢰는 이렇게 진행됩니다', 'ご依頼の流れ')}>
          <Link href={p('/apply')} className="inline-flex h-12 items-center rounded-xl bg-pri px-5.5 text-[15px] font-extrabold text-night transition-colors hover:bg-lav">{t('신청서 작성하기', '申込書を作成する')}</Link>
        </SectionTitle>
        <div className="relative mt-14">
          <div aria-hidden="true" className="reveal absolute top-7.75 right-[calc((100%-72px)/4-32px)] left-8 hidden border-t-2 border-dashed border-pri/60 lg:block" />
          <ol className="relative grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="reveal stagger flex flex-col items-start">
                <span className="flex size-16 items-center justify-center rounded-full border-[1.5px] border-pri bg-card bg-radial-[circle_at_50%_30%] from-pri/32 to-pri/12 text-lav shadow-[0_0_0_8px_#16151f]"><Icon name={s.icon} size={24} stroke={1.8} /></span>
                <span className="mt-6 text-xs font-extrabold tracking-[0.14em] text-mvpv">STEP 0{i + 1}</span>
                <h3 className="mt-2 text-xl font-extrabold">{s.title}</h3>
                <p className="mt-2.5 pr-4 text-[15px] leading-[1.65] text-sub">{s.desc}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-pri/14 px-2.5 py-1.25 text-[13px] font-semibold text-soft"><Icon name="clock" size={13} className="text-mvpv" />{s.time}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 04 공지 */}
      <section id="notice" className="wrap pb-20 lg:pb-28">
        <SectionTitle no="04" label="NOTICE" title={t('신청 전에 확인해 주세요', 'お申し込み前にご確認ください')} />
        <div className="flex flex-col gap-5">
          {required.length > 0 && (
            <div className="reveal">
              <h3 className="mb-4 flex items-center gap-2.5 text-xl font-extrabold"><Icon name="info" size={20} stroke={1.9} className="text-lav" />{t('의뢰 전 필독사항', '依頼前の必読事項')}</h3>
              <ol className="divide-y divide-white/7 rounded-[18px] border border-white/8 bg-card">
                {required.slice(0, 3).map((s, i) => (
                  <li key={i} className="grid grid-cols-[48px_1fr] items-center gap-5 px-5 py-5.5 sm:gap-7 sm:px-7">
                    <span className="flex size-12 items-center justify-center rounded-[14px] bg-pri text-lg font-black text-night tabular-nums">0{i + 1}</span>
                    <span className="min-w-0 leading-[1.65] text-[#d6d3e6]">
                      <b className="block text-fg">{pick(s.title, locale)}</b>
                      <span className="line-clamp-1">{pickBody(s.body, locale).map((b) => toPlainText(b)).find((x) => x.trim())}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}
          <Link href={p('/notice')} className={linkRow}>
            <span className="flex items-center gap-4"><span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-pri text-night"><Icon name="book" size={22} /></span><span><b className="block text-lg font-extrabold">{t('필독사항 전체 읽기', '必読事項をすべて読む')}</b><span className="text-sm text-sub">{t('의뢰 전에 꼭 확인할 내용을 한곳에 모아 두었어요.', '依頼前に必ず確認していただきたい内容をまとめました。')}</span></span></span>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-[15px] font-extrabold text-lav">{t('읽어보기', '読む')}<Icon name="arrow" stroke={2.2} /></span>
          </Link>
          <HomeNotices locale={locale} items={board.map((n) => ({ id: n._id, category: n.category, pinned: n.pinned, title: pick(n.title, locale), date: n.publishedAt }))} />
          <Link href={p('/notice/board')} className={linkRow}>
            <span className="flex items-center gap-4"><span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-pri text-night"><Icon name="horn" size={22} /></span><span><b className="block text-lg font-extrabold">{t('공지 · 이벤트 전체 보기', 'お知らせ · イベントをすべて見る')}</b><span className="text-sm text-sub">{t('지난 공지와 진행 중인 이벤트를 한곳에서 확인하세요.', '過去のお知らせと開催中のイベントをまとめてご確認ください。')}</span></span></span>
            <span className="inline-flex shrink-0 items-center gap-3"><span className="rounded-full bg-pri/22 px-2.5 py-1 text-[13px] font-extrabold text-soft">{board.length}{t('건', '件')}</span><span className="inline-flex items-center gap-1.5 text-[15px] font-extrabold text-lav">{t('전체 보기', 'すべて見る')}<Icon name="arrow" stroke={2.2} /></span></span>
          </Link>
        </div>
      </section>

      {/* 문의 */}
      <section id="contact" className="wrap pb-16 lg:pb-24">
        <div className="reveal relative flex flex-col items-start gap-9 overflow-hidden rounded-[32px] bg-[#241d40] px-[clamp(24px,5vw,72px)] pt-16 pb-20 lg:pt-20 lg:pb-24">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/v2/moonrise.jpg" alt="" loading="lazy" className="absolute inset-0 size-full object-cover object-[center_30%]" />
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
        <div className="reveal flex flex-wrap items-center justify-between gap-6 rounded-[20px] border border-white/8 bg-card p-6 sm:px-8 sm:py-7">
          <div>
            <h2 className="text-lg font-extrabold">{t('다른 사이트에서도 신청할 수 있어요', '他のサイトからもお申し込みいただけます')}</h2>
            <p className="mt-1.5 text-sm text-dim">{t('이용하시는 플랫폼에서 편하게 의뢰하세요.', 'ご利用のプラットフォームからお気軽にどうぞ。')}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {site.otherSites.map((s) => {
              const icon = siteIcon(s.url);
              return (
                <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="flex h-14 items-center gap-3 rounded-[14px] border border-white/12 bg-white/3 px-5 text-[15px] font-bold transition-colors hover:border-lav hover:text-lav">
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
