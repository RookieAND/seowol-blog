import { notFound } from 'next/navigation';
import ApplyFlow from '@/components/v2/ApplyFlow';
import { isLocale } from '@/lib/i18n';
import { getSite } from '@/lib/v2-data';

export default async function V2Apply({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { kakaoUrl, discordUrl } = await getSite();
  return <ApplyFlow locale={locale} kakaoUrl={kakaoUrl} discordUrl={discordUrl} />;
}
