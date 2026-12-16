import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

// /studio는 막지 않고 noindex로 뺀다 (robots로 막으면 noindex를 읽지 못한다)
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: '/api/' }, sitemap: `${SITE_URL}/sitemap.xml` };
}
