'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

const YT = 'https://www.youtube-nocookie.com';

/** 마우스를 올리고 있으면 소리 없이 미리보기 재생. 퍼가기가 막힌 영상은 썸네일이 그대로 남는다 */
export default function HoverVideo({ id, className, children }: { id: string; className: string; children: ReactNode }) {
  const [on, setOn] = useState(false);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const frame = useRef<HTMLIFrameElement>(null);

  const stop = () => { clearTimeout(timer.current); setOn(false); setPlaying(false); };
  useEffect(() => () => clearTimeout(timer.current), []);

  // 실제로 재생이 시작됐을 때만 썸네일 위에 보여 준다 (검은 화면·오류 문구가 비치지 않게)
  useEffect(() => {
    if (!on) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== YT || e.source !== frame.current?.contentWindow) return;
      try {
        if (JSON.parse(e.data).info?.playerState === 1) setPlaying(true);
      } catch { /* 다른 형식의 메시지는 무시 */ }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [on]);

  return (
    <span
      className={`relative ${className}`}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        timer.current = setTimeout(() => setOn(true), 350); // 스쳐 지나갈 때는 불러오지 않는다
      }}
      onPointerLeave={stop}
    >
      {children}
      {on && (
        <iframe
          ref={frame}
          src={`${YT}/embed/${id}?autoplay=1&mute=1&controls=0&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`}
          onLoad={(e) => e.currentTarget.contentWindow?.postMessage('{"event":"listening"}', YT)}
          title=""
          aria-hidden="true"
          tabIndex={-1}
          allow="autoplay; encrypted-media"
          className={`pointer-events-none absolute inset-0 size-full transition-opacity duration-300 ${playing ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </span>
  );
}
