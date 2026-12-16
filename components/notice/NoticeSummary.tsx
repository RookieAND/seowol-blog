import Link from 'next/link';
import { toPlainText } from 'next-sanity';
import { sortNotices } from './NoticeLabel';
import RecentNotices from './RecentNotices';
import { Icon } from '@/components/ui/Icon';
import { band } from '@/components/ui/ui';
import { type Locale, tx } from '@/lib/i18n';
import { getNotices, getRequiredNotice, pick, pickBody } from '@/lib/sanity';

const linkRow = `reveal ${band} rounded-[18px] transition-colors hover:border-tint/70`;

/** 영상 타입 화면 아래쪽: 필독사항 요약 + 최근 공지·이벤트 */
export default async function NoticeSummary({ locale }: { locale: Locale }) {
  const t = tx(locale);
  const p = (path: string) => `/${locale}${path}`;
  const [required, notices] = await Promise.all([getRequiredNotice(), getNotices()]);
  const board = sortNotices(notices);
  return (
    <section id="notice" className="wrap pt-18">
      <h2 className="mb-8 text-[clamp(24px,4vw,32px)] font-extrabold tracking-[-0.02em] lg:mb-10">{t('신청 전에 확인해 주세요', 'お申し込み前にご確認ください')}</h2>
      <div className="flex flex-col gap-5">
        {required.length > 0 && (
          <div className="reveal">
            <h3 className="mb-4 flex items-center gap-2.5 text-xl font-extrabold"><Icon name="info" size={20} stroke={1.9} className="text-lav" />{t('의뢰 전 필독사항', '依頼前の必読事項')}</h3>
            <ol className="divide-y divide-white/7 rounded-[18px] border border-white/8 bg-card">
              {required.slice(0, 3).map((s, i) => (
                <li key={i} className="grid grid-cols-[48px_1fr] items-center gap-5 px-5 py-5.5 sm:gap-7 sm:px-7">
                  <span className="flex size-12 items-center justify-center rounded-[14px] bg-fill text-lg font-black text-white tabular-nums">0{i + 1}</span>
                  <span className="min-w-0 leading-[1.65] text-[#d6d3e6]">
                    <b className="block text-fg">{pick(s.title, locale)}</b>
                    <span className="line-clamp-1">{pickBody(s.body, locale).map((b) => toPlainText(b)).find((x) => x.trim())}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}
        <Link href={p('/notice')} className={linkRow}>
          <span className="flex items-center gap-4"><span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-fill text-white"><Icon name="book" size={22} /></span><span><b className="block text-lg font-extrabold">{t('필독사항 전체 읽기', '必読事項をすべて読む')}</b><span className="text-sm text-sub">{t('의뢰 전에 꼭 확인할 내용을 한곳에 모아 두었어요.', '依頼前に必ず確認していただきたい内容をまとめました。')}</span></span></span>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-[15px] font-extrabold text-lav">{t('읽어보기', '読む')}<Icon name="arrow" stroke={2.2} /></span>
        </Link>
        <RecentNotices locale={locale} items={board.map((n) => ({ id: n._id, category: n.category, pinned: n.pinned, title: pick(n.title, locale), date: n.publishedAt }))} />
        <Link href={p('/notice/board')} className={linkRow}>
          <span className="flex items-center gap-4"><span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-fill text-white"><Icon name="horn" size={22} /></span><span><b className="block text-lg font-extrabold">{t('공지 · 이벤트 전체 보기', 'お知らせ · イベントをすべて見る')}</b><span className="text-sm text-sub">{t('지난 공지와 진행 중인 이벤트를 한곳에서 확인하세요.', '過去のお知らせと開催中のイベントをまとめてご確認ください。')}</span></span></span>
          <span className="inline-flex shrink-0 items-center gap-3"><span className="rounded-full bg-tint/22 px-2.5 py-1 text-[13px] font-extrabold text-soft">{board.length}{t('건', '件')}</span><span className="inline-flex items-center gap-1.5 text-[15px] font-extrabold text-lav">{t('전체 보기', 'すべて見る')}<Icon name="arrow" stroke={2.2} /></span></span>
        </Link>
      </div>
    </section>
  );
}
