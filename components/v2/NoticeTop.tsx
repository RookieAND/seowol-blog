import Link from 'next/link';
import type { Locale } from '@/lib/i18n';
import { tx } from '@/lib/v2';
import { Icon, PageHero } from './ui';

/** 공지 두 화면(필독사항 / 공지·이벤트) 공통 상단 */
export default function NoticeTop({ locale, active }: { locale: Locale; active: 'required' | 'board' }) {
  const t = tx(locale);
  const tabs = [
    { key: 'required', href: '', icon: 'info', title: t('필독사항', '必読事項'), desc: t('의뢰 전 꼭 읽어야 할 규칙', '依頼前に必ず読んでいただきたい規約') },
    { key: 'board', href: '/board', icon: 'horn', title: t('공지 · 이벤트', 'お知らせ · イベント'), desc: t('새 소식과 진행 중인 이벤트', '最新情報と開催中のイベント') },
  ] as const;
  return (
    <>
      <PageHero locale={locale} image="moonrise" title={t('공지', 'お知らせ')} desc={t('의뢰 전에 꼭 읽어야 할 규칙과, 새 소식 · 이벤트를 따로 정리해 두었어요.', '依頼前の必読事項と、お知らせ · イベントを分けてまとめました。')} />
      <nav aria-label={t('공지 구분', 'お知らせ区分')} className="wrap grid gap-3.5 pt-10 sm:grid-cols-2">
        {tabs.map((x) => {
          const on = x.key === active;
          return (
            <Link key={x.key} href={`/${locale}/v2/notice${x.href}`} scroll={false} aria-current={on ? 'page' : undefined} className={`flex items-center gap-4 rounded-[18px] border-[1.5px] px-6.5 py-5.5 transition-colors ${on ? 'border-pri bg-pri/16' : 'border-white/8 bg-card hover:border-white/25'}`}>
              <span className={`flex size-12 shrink-0 items-center justify-center rounded-[14px] ${on ? 'bg-pri text-night' : 'bg-white/6 text-sub'}`}><Icon name={x.icon} size={22} /></span>
              <span><span className={`block text-xl font-extrabold ${on ? '' : 'text-mute'}`}>{x.title}</span><span className={`mt-1 block text-sm ${on ? 'text-soft' : 'text-dim'}`}>{x.desc}</span></span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}

/** RichText(소제목·본문·흐린 글씨·구분선) 모양 */
export const prose = 'leading-[1.75] text-soft [&_.dim-line]:text-[15px] [&_.dim-line]:text-dim [&_h3]:mt-5 [&_h3]:mb-1.5 [&_h3]:text-lg [&_h3]:font-extrabold [&_h3]:text-fg [&_h3:first-child]:mt-0 [&_hr]:my-5 [&_hr]:border-white/10 [&_p+p]:mt-1 [&_strong]:font-bold [&_strong]:text-fg';
