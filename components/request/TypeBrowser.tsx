'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Icon, type IconName } from '@/components/ui/Icon';
import { PlayBadge, Thumb } from '@/components/ui/WorkCard';
import { btnPri } from '@/components/ui/ui';
import { type Money, money, withRo, won } from '@/lib/format';
import { type Locale, tx } from '@/lib/i18n';
import { youtubeWatchUrl } from '@/lib/site-config';

/** 왼쪽에서 타입을 고르면 오른쪽에 가격·일정·예시가 나온다 */
export type TypeView = {
  id: string;
  key: string;
  name: string;
  badge: string;
  description: string;
  /** 화면 언어에 맞는 통화로 고른 금액 (lib/format.ts money) */
  price: Money | null;
  priceText: string;
  fee: Money | null;
  days?: number;
  rush: { label: string; fee: Money }[];
  samples: { id: string; title: string; thumb: string }[];
};

export default function TypeBrowser({ types, applyType, locale }: { types: TypeView[]; applyType: string; locale: Locale }) {
  const [id, setId] = useState(types[0].id);
  const ty = types.find((x) => x.id === id) ?? types[0];
  const t = tx(locale);

  const boxes: { icon: IconName; label: string; value: string; unit: string; note: string }[] = [];
  if (ty.fee) boxes.push({ icon: 'people', label: t('인원 추가', '人数追加'), value: `+${won(ty.fee.n)}`, unit: ty.fee.unit, note: t('1인당', '1名あたり') });
  if (ty.days != null) boxes.push({ icon: 'clock', label: t('기본 작업 기간', '基本制作期間'), value: String(ty.days), unit: t('일', '日'), note: t('신청서 확정 후', '申込書の確定後') });
  const rush = [{ label: t('기본 일정', '基本日程'), fee: money(locale, 0, 0)! }, ...ty.rush];

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[260px_1fr]">
      <div role="group" aria-label={t('세부 타입', '詳細タイプ')} className="rounded-[20px] border border-white/8 bg-card p-2.5 lg:sticky lg:top-24">
        <div className="px-4 pt-2 pb-2.5 text-[13px] font-extrabold tracking-wider text-dim">{t(`타입 ${types.length}개`, `タイプ ${types.length}種`)}</div>
        <div className="flex gap-0.5 overflow-x-auto lg:flex-col">
          {types.map((x) => {
            const on = x.id === ty.id;
            return (
              <button key={x.id} type="button" aria-pressed={on} onClick={() => setId(x.id)} className={`flex shrink-0 items-center justify-between gap-3 rounded-xl px-4 py-3.5 text-left transition-colors ${on ? 'bg-tint/18 shadow-[inset_3px_0_0] shadow-pri' : 'hover:bg-white/4'}`}>
                <span className={on ? 'font-extrabold' : 'font-semibold text-mute'}>{x.name}</span>
                <span className={`text-[13px] font-bold whitespace-nowrap tabular-nums ${on ? 'text-soft' : 'text-dim'}`}>{x.price ? `${won(x.price.n)}${x.price.unit}~` : x.priceText}</span>
              </button>
            );
          })}
        </div>
      </div>

      <article aria-live="polite" className="min-w-0 rounded-[26px] border-[1.5px] border-tint/45 bg-card bg-linear-165 from-tint/16 to-tint/0 to-45% p-6 sm:p-9">
        {/* 낭독용 aria-live 상자는 그대로 두고 안쪽만 바꿔 끼운다 */}
        <div key={ty.id} className="animate-fade-up">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-[clamp(30px,4vw,40px)] leading-tight font-extrabold tracking-[-0.03em]">{ty.name}</h3>
            {ty.badge && <span className="rounded-full bg-lav px-3 py-1.5 text-[13px] leading-none font-extrabold text-night">{ty.badge}</span>}
          </div>
          {ty.description && <p className="mt-3 max-w-140 text-[17px] leading-relaxed text-mute">{ty.description}</p>}
          <div className="mt-6 text-sm font-bold text-sub">{t('시작 가격', '開始価格')}</div>
          <div className="mt-1 flex items-baseline gap-1.5">
            {ty.price
              ? <><span className="text-[clamp(38px,6vw,52px)] leading-none font-black tracking-[-0.04em] tabular-nums">{won(ty.price.n)}</span><span className="text-[22px] font-bold text-sub">{ty.price.unit}~</span></>
              : <span className="text-[32px] font-extrabold">{ty.priceText}</span>}
          </div>

          {boxes.length > 0 && (
            <div className="mt-9 grid gap-3.5 sm:grid-cols-2">
              {boxes.map((b) => (
                <div key={b.label} className="flex flex-col gap-2.5 rounded-[18px] border border-white/8 bg-white/3 p-6">
                  <span className="flex items-center gap-2 text-sm font-bold text-sub"><Icon name={b.icon} size={15} className="text-mvpv" />{b.label}</span>
                  <span className="flex items-baseline gap-1"><span className="text-[34px] leading-tight font-black tracking-[-0.03em] tabular-nums">{b.value}</span><span className="font-bold text-sub">{b.unit}</span></span>
                  <span className="text-[13px] text-dim">{b.note}</span>
                </div>
              ))}
            </div>
          )}

          {ty.rush.length > 0 && (
            <>
              <h4 className="mt-10 mb-3.5 text-lg font-extrabold">{t('일정이 급하다면', 'お急ぎの場合')}</h4>
              <div className="grid gap-3.5 sm:grid-cols-3">
                {rush.map((r, i) => (
                  <div key={i} className={`flex flex-col gap-3 rounded-2xl border px-6 py-5.5 ${i ? 'border-white/8 bg-white/3' : 'border-tint/40 bg-tint/12'}`}>
                    <span className="flex items-center gap-2 text-[15px] font-extrabold"><Icon name="clock" size={15} className="text-mvpv" />{r.label}</span>
                    <span className="mt-auto text-2xl font-black tabular-nums">+{won(r.fee.n)}{r.fee.unit}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {ty.samples.length > 0 && (
            <>
              <h4 className="mt-10 mb-3.5 text-lg font-extrabold">{ty.name} {t('예시 영상', 'のサンプル映像')}</h4>
              <div className="grid gap-4 sm:grid-cols-2">
                {ty.samples.map((s) => (
                  <a key={s.id} href={youtubeWatchUrl(s.id)} target="_blank" rel="noopener noreferrer" className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-white/8 bg-card lift hover:border-tint/60">
                    <span className="relative block"><Thumb id={s.id} src={s.thumb} /><PlayBadge size="size-14" /></span>
                    <span className="truncate px-5 py-4 font-bold">{s.title}</span>
                  </a>
                ))}
              </div>
            </>
          )}

          <div className="mt-9 flex flex-col justify-between gap-5 border-t border-white/8 pt-7 sm:flex-row sm:items-center">
            <span className="text-[15px] text-sub">{t('추가 옵션(썸네일 · 숏츠 · 자막)은 아래에서 확인하세요.', '追加オプション（サムネイル · ショート · 字幕）は下でご確認ください。')}</span>
            <Link href={`/${locale}/apply?type=${applyType}&sub=${encodeURIComponent(ty.key)}`} className={`${btnPri} shrink-0`}>{t(`${withRo(ty.name)} 신청하기`, `${ty.name}で申し込む`)}<Icon name="arrow" stroke={2.2} /></Link>
          </div>
        </div>
      </article>
    </div>
  );
}
