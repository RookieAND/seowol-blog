import Link from 'next/link';
import LatestStrip from '@/components/LatestStrip';
import type { Dict, Locale } from '@/lib/i18n';
import { siteConfig } from '@/lib/site-config';
import type { Video } from '@/lib/youtube';

export default function PortfolioTeaser({
  locale, dict, videos, yearButtons, noYears = false,
}: {
  locale: Locale;
  dict: Dict;
  videos: Video[];
  yearButtons: readonly { key: string; label: string }[];
  noYears?: boolean;
}) {
  return (
    <>
      <div className="section-title container">
        <h2>{dict.morePortfolio}</h2>
      </div>
      <LatestStrip videos={videos} />
      {!noYears && (
      <nav className="years container" aria-label="years">
        {yearButtons.map((y) => (
          <Link
            key={y.key}
            href={`/${locale}/portfolio/mvpv?year=${y.key}`}
            className={`year-btn${y.key === String(siteConfig.currentYear) ? ' active' : ''}`}
          >
            {y.label}
          </Link>
        ))}
      </nav>
      )}
    </>
  );
}
