import type { Locale } from '@/lib/i18n';
import type { NoticeItem } from '@/lib/sanity';
import { tx } from '@/lib/site';
import { Icon } from './ui';

/** 고정 글 먼저, 그다음 최신순 */
export const sortNotices = (list: NoticeItem[]) =>
  [...list].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.publishedAt.localeCompare(a.publishedAt));

const badge = 'shrink-0 rounded-lg px-2.5 py-1.25 text-[13px] leading-none font-extrabold';
export function NoticeLabel({ title, category, pinned, locale }: { title: string; category: string; pinned?: boolean; locale: Locale }) {
  const t = tx(locale);
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      {pinned && <span className={`${badge} inline-flex items-center gap-1.25 bg-fill text-white`}><Icon name="pin" size={13} stroke={2.4} />{t('고정', '固定')}</span>}
      <span className={`${badge} ${category === 'event' ? 'bg-etc/16 text-amber' : 'bg-white/8 text-soft'}`}>{category === 'event' ? t('이벤트', 'イベント') : t('공지', 'お知らせ')}</span>
      <span className={`truncate text-[17px] ${pinned ? 'font-extrabold' : 'font-bold'}`}>{title}</span>
    </span>
  );
}
