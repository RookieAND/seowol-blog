import type { MetadataRoute } from 'next';
import { locales } from '@/lib/i18n';
import { languages, PAGES, SITE_URL } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.keys(PAGES).flatMap((path) => locales.map((l) => ({ url: `${SITE_URL}/${l}${path}`, alternates: { languages: languages(path) } })));
}
