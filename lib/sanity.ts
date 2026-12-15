import { createClient } from 'next-sanity';
import { apiVersion, dataset, projectId, sanityConfigured } from '@/sanity/env';

const client = createClient({ projectId, dataset, apiVersion, useCdn: false });

export type SiteSettings = {
  careerStart?: string;
  thisYearCount?: number;
  totalCount?: number;
  thisYearPlaylistId?: string;
  allPlaylistIds?: string[];
  latestPlaylistId?: string;
  yearButtons?: { key: string; label: string }[];
  featured?: { videoId: string; titleKo?: string; clientName?: string; subType?: string }[];
  otherSites?: { name: string; url: string }[];
  kakaoUrl?: string;
  discordUrl?: string;
} | null;

/** Sanity 미설정/오류 시 null → 호출부에서 env·목 데이터로 대체 */
export async function getSiteSettings(): Promise<SiteSettings> {
  if (!sanityConfigured) return null;
  try {
    return await client.fetch<SiteSettings>(
      `*[_type == "siteSettings"][0]{
        careerStart, thisYearCount, totalCount, thisYearPlaylistId, allPlaylistIds, latestPlaylistId, yearButtons, otherSites, kakaoUrl, discordUrl,
        "featured": featured[]->{videoId, titleKo, clientName, subType}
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

export type CommissionType = {
  _id: string;
  group: 'mvpv' | 'longform' | 'etc';
  name: Localized;
  priceText?: string;
  perPersonFee?: number;
  baseDays?: number;
  rushOptions?: { label: Localized; extraFee?: number }[];
  embedUrls?: string[];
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
      `*[_type == "commissionType" && group == $group] | order(order asc){_id, group, name, priceText, perPersonFee, baseDays, rushOptions, embedUrls}`,
      { group },
      { next: { revalidate: 3600, tags: ['sanity'] } },
    );
  } catch {
    return [];
  }
}

export type NoticeSection = { title: Localized; body: Localized };
export const mockSections: NoticeSection[] = [
  { title: { ko: '기본 안내사항' }, body: { ko: '영상전달시 포맷은 **1920 X 1080 FHD** 로 전달됩니다\n작업에 들어가는 모든 영상은 **포트폴리오 및 샘플**로 사용됩니다\n의뢰시 레퍼런스는 **강서월**이 작업한 영상으로 가져와주세요\n~ 타 작업자의 영상은 반영이 일부분만 될 수 있습니다.\n수정횟수는 **최대 3회**까지 진행합니다' } },
  { title: { ko: '빠른마감 안내사항' }, body: { ko: '빠른마감 신청의 경우 **신청일 미포함**\n당일마감의 경우 **24시간 이내**\n7일 빠른마감에 경우 7일 후까지 전달\n~ 1일 신청시 8일까지 전달\n**2주 빠른마감까지 해당됩니다.**' } },
  { title: { ko: '환불규정' }, body: { ko: '## 작업이 들어가기 전 환불\n작업예정일이 되기 전 (입금 후 14일 이내) 100%환불\n작업예정일을 한차례 미룬이후 70%환불\n작업예정일을 두차례 미룬이후 30%환불\n## 작업이 들어간 이후 환불\n1차본 작업이 들어간 이후 70%환불\n1차본 작업후 피드백 과정중 30%환불\n1차 피드백 후 환불 불가' } },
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
  tags?: string[];
};

const mockMeta = (n: number): VideoMeta[] =>
  Array.from({ length: n }, (_, i) => ({
    videoId: `mock${String(i).padStart(7, '0')}`.slice(0, 11),
    titleKo: `영상제목 ${i + 1}`,
    clientName: '클라이언트 이름',
    completedAt: `${i % 3 === 0 ? 2025 : i % 3 === 1 ? 2026 : 2027}-0${(i % 9) + 1}-15`,
    category: (['mvpv', 'longform', 'etc'] as const)[i % 3],
    subType: (({ mvpv: ['SSR타입', 'S타입'], longform: ['방송화면사용', '라디오'], etc: ['데뷔PV', '스팅어'] }) as Record<string, string[]>)[['mvpv', 'longform', 'etc'][i % 3]][Math.floor(i / 3) % 2],
    tags: ['태그 #1', '태그 #2', ...(i % 2 ? ['태그 #3'] : [])],
  }));

export async function getVideoMetas(group: string): Promise<VideoMeta[]> {
  if (!sanityConfigured) return mockMeta(24).filter((m) => m.category === group);
  try {
    return await client.fetch<VideoMeta[]>(
      `*[_type == "videoMeta" && category == $group] | order(completedAt desc){videoId, titleKo, descriptionKo, clientName, completedAt, category, subType, tags}`,
      { group },
      { next: { revalidate: 3600, tags: ['sanity'] } },
    );
  } catch {
    return [];
  }
}

export type NoticeItem = { _id: string; category: 'required' | 'notice' | 'event'; title: Localized; body: Localized; publishedAt: string };
export const mockNotices: NoticeItem[] = [
  { _id: 'n1', category: 'notice', title: { ko: '사이트 오픈', ja: 'サイトオープン' }, body: { ko: '이번 00년 00월 00일 개인 사이트를 오픈하게 되었습니다\n이번에 오픈하게 되면서 오픈 이벤트를 하니 많은 참고 부탁드립니다', ja: '個人サイトをオープンしました。' }, publishedAt: '2026-01-01' },
  { _id: 'n2', category: 'event', title: { ko: '사이트 오픈 이벤트', ja: 'サイトオープンイベント' }, body: { ko: '사이트 오픈일에 맞춰 오픈 이벤트를 시작합니다.\n사이트내에서 의뢰 신청이 가능하며\n사이트내에서 신청시 10% 할일이 들어갑니다\n많은 관심 부탁드립니다.' }, publishedAt: '2026-01-01' },
];

export async function getNotices(): Promise<NoticeItem[]> {
  if (!sanityConfigured) return mockNotices;
  try {
    return await client.fetch<NoticeItem[]>(
      `*[_type == "notice" && category != "required"] | order(publishedAt desc){_id, category, title, body, publishedAt}`,
      {},
      { next: { revalidate: 3600, tags: ['sanity'] } },
    );
  } catch {
    return [];
  }
}
