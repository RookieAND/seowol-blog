import { createClient, type PortableTextBlock } from 'next-sanity';
import { apiVersion, dataset, projectId, sanityConfigured } from '@/sanity/env';
import { toBlocks } from './rich-text';

const client = createClient({ projectId, dataset, apiVersion, useCdn: false });

export type SiteSettings = {
  careerStart?: string;
  thisYearCount?: number;
  totalCount?: number;
  thisYearPlaylistId?: string;
  allPlaylistIds?: string[];
  latestPlaylistId?: string;
  yearButtons?: { key: string; label: string }[];
  featured?: { videoId: string; titleKo?: string; clientName?: string; subType?: string; note?: string }[];
  otherSites?: { name: string; url: string }[];
  kakaoUrl?: string;
  discordUrl?: string;
  email?: string;
} | null;

/** Sanity 미설정/오류 시 null → 호출부에서 env·목 데이터로 대체 */
export async function getSiteSettings(): Promise<SiteSettings> {
  if (!sanityConfigured) return null;
  try {
    return await client.fetch<SiteSettings>(
      `*[_type == "siteSettings"][0]{
        careerStart, thisYearCount, totalCount, thisYearPlaylistId, allPlaylistIds, latestPlaylistId, yearButtons, otherSites, kakaoUrl, discordUrl, email,
        "featured": featured[]->{videoId, titleKo, clientName, subType, note}
      }`,
      {},
      { next: { revalidate: 3600, tags: ['sanity'] } },
    );
  } catch {
    return null;
  }
}

export type Localized = { ko?: string; ja?: string } | null | undefined;
export const pick = (v: Localized, locale: 'ko' | 'ja') => (locale === 'ja' && v?.ja ? v.ja : v?.ko ?? '');
/** 문자열은 서식 편집기 도입 전에 저장된 본문 */
type RichBody = PortableTextBlock[] | string;
export type LocalizedBody = { ko?: RichBody; ja?: RichBody } | null | undefined;
export const pickBody = (v: LocalizedBody, locale: 'ko' | 'ja'): PortableTextBlock[] => {
  const body = (locale === 'ja' && v?.ja?.length ? v.ja : v?.ko) ?? [];
  return typeof body === 'string' ? toBlocks(body) : body;
};

export type CommissionType = {
  _id: string;
  group: 'mvpv' | 'longform' | 'etc';
  name: Localized;
  priceText?: string;
  perPersonFee?: number;
  baseDays?: number;
  rushOptions?: { label: Localized; extraFee?: number }[];
  priceTextJa?: string;
  embedUrls?: string[];
  badge?: Localized;
  description?: Localized;
};

// CMS가 없을 때 쓰는 시안 기본값
export const mockTypes: CommissionType[] = [
  {
    _id: 'm-ssr', group: 'mvpv', name: { ko: 'SSR타입', ja: 'SSRタイプ' }, priceText: '350,000 ~ 원', perPersonFee: 20000, baseDays: 42,
    rushOptions: [{ label: { ko: '30일안으로', ja: '30日以内' }, extraFee: 100000 }, { label: { ko: '14일안으로', ja: '14日以内' }, extraFee: 140000 }],
  },
  {
    _id: 'm-s', group: 'mvpv', name: { ko: 'S타입', ja: 'Sタイプ' }, priceText: '250,000 원', perPersonFee: 20000, baseDays: 28,
    rushOptions: [{ label: { ko: '14일안으로', ja: '14日以内' }, extraFee: 100000 }, { label: { ko: '24시간안으로', ja: '24時間以内' }, extraFee: 200000 }],
  },
];

export async function getCommissionTypes(group: string): Promise<CommissionType[]> {
  if (!sanityConfigured) return mockTypes.filter((t) => t.group === group);
  try {
    return await client.fetch<CommissionType[]>(
      `*[_type == "commissionType" && group == $group] | order(order asc){_id, group, name, priceText, perPersonFee, baseDays, rushOptions, priceTextJa, embedUrls, badge, description}`,
      { group },
      { next: { revalidate: 3600, tags: ['sanity'] } },
    );
  } catch {
    return [];
  }
}

export type NoticeSection = { title: Localized; body: LocalizedBody };
export const mockSections: NoticeSection[] = [
  { title: { ko: '기본 안내사항' }, body: { ko: toBlocks('영상전달시 포맷은 **1920 X 1080 FHD** 로 전달됩니다\n작업에 들어가는 모든 영상은 **포트폴리오 및 샘플**로 사용됩니다\n의뢰시 레퍼런스는 **강서월**이 작업한 영상으로 가져와주세요\n~ 타 작업자의 영상은 반영이 일부분만 될 수 있습니다.\n수정횟수는 **최대 3회**까지 진행합니다') } },
  { title: { ko: '빠른마감 안내사항' }, body: { ko: toBlocks('빠른마감 신청의 경우 **신청일 미포함**\n당일마감의 경우 **24시간 이내**\n7일 빠른마감에 경우 7일 후까지 전달\n~ 1일 신청시 8일까지 전달\n**2주 빠른마감까지 해당됩니다.**') } },
  { title: { ko: '비공개 추가금에 경우' }, body: { ko: toBlocks("1. 포트폴리오 사용 및 샘플사용을 **금지**할 경우\n2. 유튜브 설명란에 **'강서월'**이라는 크래딧이 없을경우") } },
  { title: { ko: '환불규정' }, body: { ko: toBlocks('## 작업이 들어가기 전 환불\n작업예정일이 되기 전 (입금 후 14일 이내) **100%환불**\n작업예정일을 한차례 미룬이후 **70%환불**\n작업예정일을 두차례 미룬이후 **30%환불**\n## 작업이 들어간 이후 환불\n1차본 작업이 들어간 이후 **70%환불**\n1차본 작업후 피드백 과정중 **30%환불**\n1차 피드백 후 **환불 불가**') } },
  { title: { ko: '비상업 / 방송용 / 상업용' }, body: { ko: toBlocks("## 비상업용\nSuper Thanks를 포함하여 수익창출이 나지않는 유튜브 업로드\n음원을 내지 않는 오리지널곡\n틱톡, 트위터, 비리비리에 업로드\n---\n## 방송용\n치지직, 숲 등.. 방송 플랫폼에 업로드\n개인 인터넷방송에서 지속적인 노출을 하는 경우\n음원을 내지만 공식뮤비로 사용하지 않는 오리지널곡\n수익창출을 하는 유튜브 업로드\n---\n## 상업용\n유튜브 설명란에 '강서월'이라는 크래딧이 없앨경우\n음원에 공식뮤비로 사용하는 오리지널곡\n기업과의 법적 계약서를 작성후 들어가는 작업\n~ (계약서를 작성하지 않을경우 비상업용,방송용이 가능합니다.)") } },
  { title: { ko: '자주오는 질문' }, body: { ko: toBlocks('## Q. 믹스가 끝나지 않아서 가믹본이나 원곡으로 작업 가능한가요?\nA. 넵 문제 없이 가능합니다 영상제작이 끝난 후\n음원교체 작업도 무료로 가능합니다\n## Q. 일러스트가 완성되지 않아서 러프본으로 먼저 가능할까요?\nA. 아니요 러프본으로 먼저 작업에 들어가지않습니다.\n최소한 선화 및 밑색작업이 끝난 일러스트로만 작업이 가능합니다.\n## Q. 영상을 올린후 자체적으로 2차편집을 해서 쇼츠로 올려도 될까요?\nA. 조건만 지키면 가능합니다\n영상위에 자막이나 추가작업을 거치지않고\n비율만 쇼츠 비율로 바꿔서 그 위에 자막은 가능합니다.\n## Q. 개인이 아닌 타 사이트를 통해서 (예. 아트머그,크레페,크몽) 의뢰를 맡겨도 될까요?\nA.넵 가능합니다 사이트 별로 수수료에 따른\n추가금으로 가격이 다르니 참고 부탁드립니다.') } },
];

export async function getRequiredNotice(): Promise<NoticeSection[]> {
  if (!sanityConfigured) return mockSections;
  try {
    const r = await client.fetch<{ sections?: NoticeSection[] } | null>(
      `*[_type == "requiredNotice"][0]{sections}`, {}, { next: { revalidate: 3600, tags: ['sanity'] } },
    );
    return r?.sections ?? [];
  } catch {
    return [];
  }
}

export type VideoMeta = {
  videoId: string;
  titleKo?: string;
  descriptionKo?: string;
  clientName?: string;
  completedAt?: string;
  category?: 'mvpv' | 'longform' | 'etc';
  subType?: string;
  editPoint?: string;
  tags?: string[];
};

const mockMeta = (n: number): VideoMeta[] =>
  Array.from({ length: n }, (_, i) => ({
    videoId: `mock${String(i).padStart(7, '0')}`.slice(0, 11),
    titleKo: `영상제목 ${i + 1}`,
    clientName: '클라이언트 이름',
    completedAt: `${i % 3 === 0 ? 2025 : i % 3 === 1 ? 2026 : 2027}-0${(i % 9) + 1}-15`,
    category: (['mvpv', 'longform', 'etc'] as const)[i % 3],
    subType: (({ mvpv: ['SSR타입', 'S타입'], longform: ['방송화면', '라디오'], etc: ['데뷔PV', '스팅어'] }) as Record<string, string[]>)[['mvpv', 'longform', 'etc'][i % 3]][Math.floor(i / 3) % 2],
    editPoint: i % 3 === 1 ? (i % 2 ? '편집점 O' : '편집점 X') : undefined,
    tags: ['태그 #1', '태그 #2', ...(i % 2 ? ['태그 #3'] : [])],
  }));

export async function getVideoMetas(group: string): Promise<VideoMeta[]> {
  if (!sanityConfigured) return mockMeta(24).filter((m) => m.category === group);
  try {
    return await client.fetch<VideoMeta[]>(
      `*[_type == "videoMeta" && category == $group] | order(completedAt desc){videoId, titleKo, descriptionKo, clientName, completedAt, category, subType, editPoint, tags}`,
      { group },
      { next: { revalidate: 3600, tags: ['sanity'] } },
    );
  } catch {
    return [];
  }
}

export type NoticeItem = { _id: string; category: 'required' | 'notice' | 'event'; title: Localized; body: LocalizedBody; publishedAt: string; pinned?: boolean };
export const mockNotices: NoticeItem[] = [
  { _id: 'n1', category: 'notice', title: { ko: '사이트 오픈', ja: 'サイトオープン' }, body: { ko: toBlocks('이번 00년 00월 00일 개인 사이트를 오픈하게 되었습니다\n이번에 오픈하게 되면서 오픈 이벤트를 하니 많은 참고 부탁드립니다'), ja: toBlocks('個人サイトをオープンしました。') }, publishedAt: '2026-01-01' },
  { _id: 'n2', category: 'event', title: { ko: '사이트 오픈 이벤트', ja: 'サイトオープンイベント' }, body: { ko: toBlocks('사이트 오픈일에 맞춰 오픈 이벤트를 시작합니다.\n사이트내에서 의뢰 신청이 가능하며\n사이트내에서 신청시 10% 할인이 들어갑니다\n많은 관심 부탁드립니다.') }, publishedAt: '2026-01-01' },
];

export async function getNotices(): Promise<NoticeItem[]> {
  if (!sanityConfigured) return mockNotices;
  try {
    return await client.fetch<NoticeItem[]>(
      `*[_type == "notice" && category != "required"] | order(publishedAt desc){_id, category, title, body, publishedAt, pinned}`,
      {},
      { next: { revalidate: 3600, tags: ['sanity'] } },
    );
  } catch {
    return [];
  }
}
