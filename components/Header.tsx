import Link from 'next/link';
import type { Dict, Locale } from '@/lib/i18n';
import LanguageMenu from './LanguageMenu';

type Active = 'main' | 'request' | 'notice' | 'portfolio' | 'contact';

export default function Header({ locale, dict, active = 'main' }: { locale: Locale; dict: Dict; active?: Active }) {
  const p = (path: string) => `/${locale}${path}`;
  const cls = (k: Active) => `nav-item${active === k ? ' active' : ''}`;
  return (
    <header className="header">
      <div className="header-inner">
        <Link href={p('')} className="logo">
          <strong>{dict.siteName}</strong>
          <span>{dict.siteSub}</span>
        </Link>

        <nav className="nav" aria-label="main">
          <Link href={p('')} className={cls('main')}>{dict.nav.main}</Link>
          <span className="nav-sep">/</span>
          <div className={cls('request')}>
            <Link href={p('/request')}>{dict.nav.request}</Link>
            <div className="submenu">
              <Link href={p('/request?type=mvpv')}>{dict.requestMenu.mvpv}</Link>
              <Link href={p('/request?type=longform')}>{dict.requestMenu.longform}</Link>
              <Link href={p('/request?type=etc')}>{dict.requestMenu.etc}</Link>
            </div>
          </div>
          <span className="nav-sep">/</span>
          <Link href={p('/notice')} className={cls('notice')}>{dict.nav.notice}</Link>
          <span className="nav-sep">/</span>
          <Link href={p('/portfolio')} className={cls('portfolio')}>{dict.nav.portfolio}</Link>
          <span className="nav-sep">/</span>
          <div className={cls('contact')}>
            <Link href={p('/contact')}>{dict.nav.contact}</Link>
            <div className="submenu">
              <Link href={p('/contact?via=email')}>{dict.contactMenu.email}</Link>
              <Link href={p('/contact?via=kakao')}>{dict.contactMenu.kakao}</Link>
              <Link href={p('/contact?via=discord')}>{dict.contactMenu.discord}</Link>
            </div>
          </div>
        </nav>

        <LanguageMenu locale={locale} label={dict.language} />
      </div>
    </header>
  );
}
