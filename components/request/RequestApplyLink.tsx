'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import type { ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import { btnPri } from '@/components/ui/ui';

/** 지금 보고 있는 영상 종류를 신청서로 넘긴다 (layout은 [[...group]] 값을 받지 못한다) */
export default function RequestApplyLink({ href, children }: { href: string; children: ReactNode }) {
  const { group } = useParams<{ group?: string[] }>();
  return <Link href={`${href}?type=${group?.[0] ?? 'mvpv'}`} className={btnPri}>{children}<Icon name="arrow" stroke={2.2} /></Link>;
}
