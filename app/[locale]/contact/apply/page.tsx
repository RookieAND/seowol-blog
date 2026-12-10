import { notFound } from 'next/navigation';
import ApplyForm from '@/components/ApplyForm';
import Header from '@/components/Header';
import { dictionaries, isLocale } from '@/lib/i18n';

export default async function ApplyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <>
      <Header locale={locale} dict={dictionaries[locale]} active="contact" />
      <main className="container apply-wrap">
        <ApplyForm locale={locale} />
      </main>
    </>
  );
}
