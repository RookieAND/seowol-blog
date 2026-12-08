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
} | null;

/** Sanity 미설정/오류 시 null → 호출부에서 env·목 데이터로 대체 */
export async function getSiteSettings(): Promise<SiteSettings> {
  if (!sanityConfigured) return null;
  try {
    return await client.fetch<SiteSettings>(
      `*[_type == "siteSettings"][0]{
        careerStart, thisYearPlaylistId, allPlaylistIds, latestPlaylistId, yearButtons,
        "featured": featured[]->{videoId, titleKo}
      }`,
      {},
      { next: { revalidate: 3600, tags: ['sanity'] } },
    );
  } catch {
    return null;
  }
}
