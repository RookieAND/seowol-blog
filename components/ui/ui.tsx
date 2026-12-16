import type { ReactNode } from 'react';
import type { Group } from '@/lib/site-config';

/* ---------- 버튼·칩 ---------- */
const btnBase = 'inline-flex h-13 items-center justify-center gap-2 rounded-xl px-6 text-[15px] font-extrabold transition-colors';
export const btnPri = `${btnBase} bg-pri text-night hover:bg-lav`;
export const btnFill = `${btnBase} bg-fill text-white hover:bg-lav hover:text-night`;
export const btnLine = `${btnBase} border border-white/20 text-fg hover:border-lav hover:text-lav`;

export const pill = (on: boolean) =>
  `rounded-full border transition-colors ${on ? 'border-transparent bg-fg font-extrabold text-night' : 'border-white/12 font-semibold text-mute hover:border-white/30 hover:text-fg'}`;

const DOT: Record<Group, string> = { mvpv: 'bg-mvpv shadow-mvpv', longform: 'bg-longform shadow-longform', etc: 'bg-etc shadow-etc' };
export const Dot = ({ group, glow }: { group: Group; glow?: boolean }) => (
  <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${DOT[group]} ${glow ? 'shadow-[0_0_8px]' : 'shadow-none'}`} />
);

/* ---------- 안내 띠 ---------- */
export const band = 'flex flex-col items-start justify-between gap-5 rounded-[20px] border border-tint/35 bg-tint/12 p-6 sm:flex-row sm:items-center sm:px-8';
export const Empty = ({ children }: { children: ReactNode }) => (
  <p className="rounded-[18px] border border-dashed border-white/12 px-6 py-14 text-center text-dim">{children}</p>
);
