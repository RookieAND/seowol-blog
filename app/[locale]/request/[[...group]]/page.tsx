import type { Metadata } from 'next';
import Link from '@/components/ui/Link';
import { notFound } from 'next/navigation';
import NoticeSummary from '@/components/notice/NoticeSummary';
import TypeBrowser, { type TypeView } from '@/components/request/TypeBrowser';
import { Icon, type IconName } from '@/components/ui/Icon';
import { band, btnFill, btnLine, Dot, Empty } from '@/components/ui/ui';
import { money, parsePrice } from '@/lib/format';
import { groupLabel, isLocale, tx } from '@/lib/i18n';
import { type CommissionType, getCommissionTypes, getVideoMetas, pick } from '@/lib/sanity';
import { type Group, GROUPS, isGroup, youtubeId } from '@/lib/site-config';
import { getSite } from '@/lib/site-data';
import { getVideosByIds, thumbUrl } from '@/lib/youtube';
import { pageMetadata } from '@/lib/seo';

export const dynamicParams = false;
type Params = Promise<{ locale: string; group?: string[] }>;

export function generateStaticParams() {
  return [{ group: [] as string[] }, ...GROUPS.map((g) => ({ group: [g as string] }))];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, group: [group = 'mvpv'] = [] } = await params; // /request는 /request/mvpv와 같은 내용이라 대표 주소를 하나로 모은다
  return isLocale(locale) && isGroup(group) ? pageMetadata(locale, `/request/${group}`) : {};
}

export default async function RequestPage({ params }: { params: Params }) {
  const { locale, group: [group = 'mvpv', ...more] = [] } = await params;
  if (!isLocale(locale) || more.length || !isGroup(group)) notFound();
  const g = group;
  const t = tx(locale);
  const [site, types, metas] = await Promise.all([getSite(), getCommissionTypes(g), getVideoMetas(g)]);

  // 관리 화면에 넣은 예시 영상 주소 우선, 없으면 세부 분류가 같은 최근 영상
  const sampleIds = (ty: CommissionType) => {
    const ids = (ty.embedUrls ?? []).map(youtubeId).filter((id) => id != null);
    return (ids.length ? ids : metas.filter((m) => m.subType === ty.name?.ko).map((m) => m.videoId)).slice(0, 2);
  };
  const yt = await getVideosByIds([...new Set(types.flatMap(sampleIds))]);
  const title = (id: string) => {
    const ko = metas.find((m) => m.videoId === id)?.titleKo;
    return (locale === 'ja' ? yt[id]?.titleJa ?? yt[id]?.title ?? ko : ko ?? yt[id]?.title) ?? id;
  };
  const views = types.map((ty): TypeView => {
    return {
      id: ty._id, key: ty.name?.ko ?? '', name: pick(ty.name, locale), badge: pick(ty.badge, locale), description: pick(ty.description, locale),
      price: money(locale, parsePrice(ty.priceText), parsePrice(ty.priceTextJa)), priceText: ty.priceText || t('별도 문의', '要問い合わせ'),
      fee: money(locale, ty.perPersonFee, ty.perPersonFeeJa), days: ty.baseDays ?? undefined,
      rush: [...(ty.rushOptions ?? [])].sort((a, b) => (a.extraFee ?? 0) - (b.extraFee ?? 0)).map((r) => ({ label: pick(r.label, locale), fee: money(locale, r.extraFee ?? 0, r.extraFeeJa)! })),
      samples: sampleIds(ty).map((id) => ({ id, title: title(id), thumb: thumbUrl(id) })),
    };
  });

  const tabs: Record<Group, string> = {
    mvpv: t('커버곡 · 오리지널 곡의 노래 MV와 PV', 'カバー曲 · オリジナル曲のMVとPV'),
    longform: t('게임 · 라디오 방송 편집', 'ゲーム · ラジオ配信の編集'),
    etc: t('데뷔PV · 대기화면 · 월페이퍼 외', 'デビューPV · 待機画面 · 壁紙など'),
  };
  const options: [IconName, string, string][] = [
    ['image', t('썸네일', 'サムネイル'), t('10,000원', '10,000ウォン')],
    ['phone', t('숏츠 추가', 'ショート追加'), t('10,000~\u200b30,000원', '10,000~\u200b30,000ウォン')],
    ['caption', t('유튜브 자막', 'YouTube字幕'), t('10,000원', '10,000ウォン')],
    ['lock', t('포폴 비공개', 'ポートフォリオ非公開'), t('추가금 있음', '追加料金あり')],
    ['layers', t('리깅 추가', 'リギング追加'), t('파츠분리 여부에 따라', 'パーツ分けの有無による')],
  ];
  const apply = `/${locale}/apply`;

  return (
    <>
      <nav aria-label={t('영상 종류', '映像の種類')} className="wrap grid gap-3.5 pt-12 sm:grid-cols-3">
        {GROUPS.map((x) => (
          <Link key={x} href={`/${locale}/request/${x}`} scroll={false} aria-current={x === g ? 'page' : undefined} className={`flex flex-col gap-1.5 rounded-2xl border-[1.5px] px-6 py-5 transition-colors ${x === g ? 'border-pri bg-tint/14' : 'border-white/8 bg-card hover:border-white/25'}`}>
            <span className="flex items-center gap-2 text-xl font-extrabold"><Dot group={x} />{groupLabel(x, locale)}</span>
            <span className={`text-sm ${x === g ? 'text-soft' : 'text-dim'}`}>{tabs[x]}</span>
          </Link>
        ))}
      </nav>

      <section className="wrap pt-12">
        <h2 className="mb-4.5 text-[clamp(24px,4vw,32px)] font-extrabold tracking-[-0.02em]">{groupLabel(g, locale)} {t('타입 선택', 'タイプ選択')}</h2>
        {views.length
          ? <TypeBrowser key={g} types={views} applyType={g} locale={locale} />
          : <Empty>{t('가격표를 준비하고 있어요. 아래에서 편하게 문의해 주세요.', '料金表を準備中です。下からお気軽にお問い合わせください。')}</Empty>}
      </section>

      <section className="wrap pt-18">
        <h2 className="text-2xl font-extrabold">{t('추가 옵션', '追加オプション')}</h2>
        <p className="mt-2 mb-4.5 text-[15px] text-dim">{t('신청서에서 함께 고를 수 있어요. 영상 종류에 따라 고를 수 있는 옵션이 달라요.', '申込書で一緒に選べます。映像の種類によって選べるオプションが異なります。')}</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {options.map(([icon, label, price]) => (
            <div key={label} className="reveal stagger flex gap-3.5 rounded-2xl border border-white/8 bg-card bg-linear-165 from-tint/12 to-tint/0 to-60% p-5.5 lg:flex-col">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-[14px] border border-tint/30 bg-tint/16 text-lav"><Icon name={icon} size={24} stroke={1.9} /></span>
              <span><span className="block text-[15px] font-bold text-mute">{label}</span><span className="mt-1 block text-lg leading-snug font-extrabold">{price}</span></span>
            </div>
          ))}
        </div>
      </section>

      <NoticeSummary locale={locale} />

      <section className="wrap pt-18 pb-20 lg:pb-28">
        <div className={`reveal ${band} border-pri/35 bg-[#15141e] bg-[linear-gradient(90deg,rgb(14_14_22/.72),rgb(14_14_22/.25)_55%,transparent),url(/images/stars.webp)] bg-cover bg-center sm:p-9`}>
          <span><b className="block text-[22px] font-extrabold">{t('어떤 타입이 맞을지 모르겠다면', 'どのタイプが合うか迷ったら')}</b><span className="mt-1.5 block text-[15px] text-mute">{t('원하는 분위기나 참고 영상을 보내주시면 맞는 타입과 견적을 안내드려요.', 'ご希望の雰囲気や参考映像をお送りいただければ、合うタイプとお見積りをご案内します。')}</span></span>
          <span className="flex shrink-0 flex-wrap gap-2.5">
            <Link href={`${apply}?type=${g}`} className={btnFill}>{t('신청서 작성하기', '申込書を作成する')}</Link>
            <a href={site.kakaoUrl} target="_blank" rel="noopener noreferrer" className={`${btnLine} bg-[#0e0e16]/45`}>{t('오픈카톡 문의', 'オープンカカオで相談')}</a>
          </span>
        </div>
      </section>
    </>
  );
}
