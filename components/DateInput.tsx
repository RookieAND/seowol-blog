'use client';

import { useRef, type InputHTMLAttributes } from 'react';
import { formatDate, isDeadline, seoulToday } from '@/lib/deadline';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'> & { value: string; onValue: (v: string) => void; pickLabel: string };

/** YYYY-MM-DD 입력칸 + 달력 버튼. type="date"는 표시 형식이 브라우저 언어를 따라가서, 글자 입력칸에 브라우저 달력만 빌려 쓴다 */
export default function DateInput({ value, onValue, pickLabel, style, ...rest }: Props) {
  const picker = useRef<HTMLInputElement>(null);
  return (
    <span style={{ position: 'relative', display: 'block', width: '100%' }}>
      <input {...rest} type="text" inputMode="numeric" autoComplete="off" maxLength={10} value={value} onChange={(e) => onValue(formatDate(e.target.value))} style={{ ...style, paddingRight: 52 }} />
      <input ref={picker} type="date" tabIndex={-1} aria-hidden="true" min={seoulToday()} suppressHydrationWarning value={isDeadline(value) ? value : ''} onChange={(e) => onValue(e.target.value)} style={{ position: 'absolute', right: 0, bottom: 0, width: 44, height: '100%', padding: 0, border: 0, opacity: 0, pointerEvents: 'none' }} />
      <button type="button" aria-label={pickLabel} title={pickLabel} onClick={() => { try { picker.current?.showPicker(); } catch { picker.current?.focus(); } }} style={{ position: 'absolute', right: 4, top: '50%', transform: 'translateY(-50%)', width: 44, height: 44, display: 'grid', placeItems: 'center', padding: 0, border: 0, background: 'none', color: 'var(--color-lav, #beb9ea)', cursor: 'pointer' }}>
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
      </button>
    </span>
  );
}
