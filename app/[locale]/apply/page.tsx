import { notFound } from 'next/navigation';
import ApplyFlow from '@/components/apply/ApplyFlow';
import { isLocale } from '@/lib/i18n';
import { getSite } from '@/lib/site-data';
import { metadataFor } from '@/lib/seo';

export const generateMetadata = metadataFor('/apply');

export default async function ApplyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { kakaoUrl, discordUrl } = await getSite();
  return <ApplyFlow locale={locale} kakaoUrl={kakaoUrl} discordUrl={discordUrl} />;
}
