'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Locale } from '@/lib/i18n';

const LABELS: Record<Locale, string> = { ko: '한국어', ja: '日本語' };

export default function LanguageMenu({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname() ?? `/${locale}`;
  const rest = pathname.replace(/^\/(ko|ja)/, '') || '';
  return (
    <div className="lang">
      <button className="lang-btn" type="button" aria-haspopup="true">{label}</button>
      <div className="lang-menu">
        {(Object.keys(LABELS) as Locale[]).map((l) => (
          <Link key={l} href={`/${l}${rest}`} aria-current={l === locale}>
            {LABELS[l]}
          </Link>
        ))}
      </div>
    </div>
  );
}
