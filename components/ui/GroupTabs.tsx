import { won } from '@/lib/format';
import { groupLabel, type Locale, tx } from '@/lib/i18n';
import type { Group } from '@/lib/site-config';
import type { Work } from '@/lib/site-data';

export function GroupTabs({ locale, value, counts, onChange, className = 'h-13 text-[17px]' }: { locale: Locale; value: Group | null; counts: Record<'all' | Group, number>; onChange: (g: Group | null) => void; className?: string }) {
  const t = tx(locale);
  return (
    <div role="group" aria-label={t('분류', '分類')} className="flex gap-6 overflow-x-auto overflow-y-hidden lg:gap-9">
      {([null, 'mvpv', 'longform', 'etc'] as const).map((g) => {
        const on = value === g;
        const n = counts[g ?? 'all'];
        return (
          <button key={g ?? 'all'} type="button" aria-pressed={on} onClick={() => onChange(g)} className={`relative inline-flex shrink-0 items-center gap-2 whitespace-nowrap transition-colors ${className} ${on ? 'font-extrabold text-fg' : n ? 'font-semibold text-dim hover:text-fg' : 'font-semibold text-dim/50 hover:text-dim'}`}>
            <span>{g ? groupLabel(g, locale) : t('전체', 'すべて')}</span>
            <span className={`pt-0.5 text-[14px] font-bold tabular-nums ${on ? 'text-soft' : 'text-dim/70'}`}>{won(n)}</span>
            {on && <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 animate-grow rounded-full bg-fill" />}
          </button>
        );
      })}
    </div>
  );
}
export const countBy = (works: Work[]) => ({
  all: works.length,
  mvpv: works.filter((w) => w.group === 'mvpv').length,
  longform: works.filter((w) => w.group === 'longform').length,
  etc: works.filter((w) => w.group === 'etc').length,
});
