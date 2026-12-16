import { createClient, type PortableTextBlock } from 'next-sanity';
import { apiVersion, dataset, projectId, sanityConfigured } from '@/sanity/env';
import { mockMeta, mockNotices, mockSections, mockTypes } from './mock';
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
