import type { ReactNode } from 'react';

export function SectionTitle({ no, label, title, children }: { no: string; label: string; title: string; children?: ReactNode }) {
  return (
    <div className="reveal mb-10 flex flex-wrap items-end justify-between gap-6">
      <div>
        <p className="mb-4.5 flex w-fit items-center gap-2.5 rounded-full border border-tint/30 bg-tint/12 py-1.25 pr-4 pl-1.25">
          <span className="flex size-7.5 items-center justify-center rounded-full bg-fill text-sm font-black text-white tabular-nums">{no}</span>
          <span className="text-[15px] font-extrabold tracking-widest text-[#e3e9f4]">{label}</span>
        </p>
        <h2 className="text-[clamp(28px,5vw,44px)] leading-tight font-extrabold tracking-[-0.03em]">{title}</h2>
      </div>
      {children}
    </div>
  );
}
