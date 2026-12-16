'use client';

import { useState } from 'react';
import { GroupTabs } from '@/components/ui/GroupTabs';
import { WorkCard } from '@/components/ui/WorkCard';
import { Empty } from '@/components/ui/ui';
import { type Locale, tx } from '@/lib/i18n';
import type { Group } from '@/lib/site-config';
import type { Work } from '@/lib/site-data';

/** works: 분류마다 최근 6개씩만 받는다 (개수는 counts) */
export default function HomeWorks({ works, counts, locale }: { works: Work[]; counts: Record<'all' | Group, number>; locale: Locale }) {
  const [group, setGroup] = useState<Group | null>(null);
  const t = tx(locale);
  const shown = works.filter((w) => !group || w.group === group).slice(0, 6);
  return (
    <>
      <div className="mb-8 flex flex-col justify-between gap-x-6 border-b border-white/10 sm:flex-row sm:items-center">
        <h3 className="text-[22px] font-extrabold whitespace-nowrap">{t('최근 작업', '最近の作品')}</h3>
        <GroupTabs locale={locale} value={group} counts={counts} onChange={setGroup} />
      </div>
      {shown.length ? (
        <div key={group} className="grid animate-fade-up gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((w) => <WorkCard key={w.id} work={w} locale={locale} />)}
        </div>
      ) : <Empty>{t('아직 이 분류로 등록된 작업이 없습니다', 'この分類の作品はまだ登録されていません')}</Empty>}
    </>
  );
}
