import { createClient } from 'next-sanity';
import { apiVersion, dataset, projectId, sanityConfigured } from '@/sanity/env';

const client = createClient({ projectId, dataset, apiVersion, useCdn: false });

export type SiteSettings = {
  careerStart?: string;
  thisYearPlaylistId?: string;
  allPlaylistIds?: string[];
  latestPlaylistId?: string;
  yearButtons?: { key: string; label: string }[];
  featured?: { videoId: string; titleKo?: string }[];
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
        careerStart, thisYearPlaylistId, allPlaylistIds, latestPlaylistId, yearButtons, otherSites, kakaoUrl, discordUrl,
        "featured": featured[]->{videoId, titleKo}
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
const mockTypes: CommissionType[] = [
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
const mockSections: NoticeSection[] = [
  { title: { ko: '기본 안내사항' }, body: { ko: '영상전달시 포맷은 1920 X 1080 FHD 로 전달됩니다\n작업에 들어가는 모든 영상은 포트폴리오 및 샘플로 사용됩니다\n의뢰시 레퍼런스는 강서월이 작업한 영상으로 가져와주세요\n수정횟수는 최대 3회까지 진행합니다' } },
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
