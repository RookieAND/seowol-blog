'use client';

import NextLink from 'next/link';
import { type ComponentProps, useState } from 'react';

/**
 * 사이트 안 링크. next/link는 화면에 보이기만 해도 다음 화면을 미리 받아 첫 방문마다 요청이 15건쯤 늘어난다.
 * Vercel 무료 한도(월 100만 건)를 아끼려고 누를 것 같을 때(마우스·터치·키보드)만 미리 받는다.
 */
export default function Link(props: ComponentProps<typeof NextLink>) {
  const [near, setNear] = useState(false);
  const on = () => setNear(true);
  return <NextLink {...props} prefetch={near ? null : false} onMouseEnter={on} onTouchStart={on} onFocus={on} />;
}
