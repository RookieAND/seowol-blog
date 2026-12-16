'use client';

import { useEffect, useRef, useState } from 'react';
import { won } from '@/lib/format';

const DURATION = 1400;

/** 화면에 들어오면 0부터 올라가는 숫자. 서버 HTML과 낭독기에는 항상 최종 값이 나간다 */
export default function CountUp({ value }: { value: number }) {
  const [n, setN] = useState<number | null>(null); // null이면 최종 값
  const box = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setN(0);
    let raf = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(Math.max(now - start, 0) / DURATION, 1);
        setN(p < 1 ? Math.round(value * (1 - (1 - p) ** 4)) : null);
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { rootMargin: '0px 0px -12% 0px' });
    io.observe(box.current!);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);

  // 최종 값이 자리를 잡고 있어 자릿수가 늘어도 옆 글자가 밀리지 않는다
  // 중간 값이 최종 값보다 넓으면(1이 연달아 오면 자간이 넓다) 끝자리가 다음 줄로 떨어지므로 줄바꿈을 막는다
  return (
    <span ref={box} className="relative inline-block">
      <span className={n == null ? '' : 'opacity-0'}>{won(value)}</span>
      {n != null && <span aria-hidden="true" className="absolute top-0 right-0 whitespace-nowrap">{won(n)}</span>}
    </span>
  );
}
