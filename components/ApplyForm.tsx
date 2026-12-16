'use client';

import { useEffect, useState } from 'react';
import DateInput from '@/components/DateInput';
import type { Locale } from '@/lib/i18n';
import { invalidKey, tr, ui } from '@/lib/apply-i18n';
import { CREDIT_KEYS, FORMS, FORM_LABELS, FORM_TYPES, type Field, type FormType } from '@/lib/apply-forms';

type Values = Record<string, unknown>;

export default function ApplyForm({ locale }: { locale: Locale }) {
  const [type, setType] = useState<FormType>('mvpv');
  const [subtype, setSubtype] = useState(FORMS.mvpv.subtypes[0]);
  const [values, setValues] = useState<Values>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [invalid, setInvalid] = useState<string[]>([]);
  const [message, setMessage] = useState('');

  // 개발 환경에서만 ?done=1 로 완료 화면 미리보기
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' && new URLSearchParams(window.location.search).get('done') === '1') setStatus('done');
  }, []);

  const def = FORMS[type];
  const set = (k: string, v: unknown) => setValues((p) => ({ ...p, [k]: v }));

  function changeType(t: FormType) {
    setType(t);
    setSubtype(FORMS[t].subtypes[0]);
    setInvalid([]);
    // 같은 키(이름, 연락처 등)는 유지하고, 선택형 값은 새 폼 기준으로 다시 고르게 한다.
    setValues((p) => ({ name: p.name, contact: p.contact }));
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const website = (new FormData(e.currentTarget).get('website') as string) ?? '';
    // 선택형 기본값 채우기 (첫 번째 옵션)
    const filled: Values = { ...values };
    for (const f of def.fields) if (f.kind === 'choice' && !filled[f.key] && f.options && f.side === 'right') filled[f.key] = f.options[0];
    setStatus('sending');
    setMessage('');
    try {
      const res = await fetch('/api/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, subtype, values: filled, website }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) return setStatus('done');
      if (data.error === 'invalid') {
        setInvalid(data.fields ?? []);
        setMessage(ui(invalidKey(data.fields ?? []), locale));
      } else if (data.error === 'too_many') setMessage(ui('tooMany', locale));
      else setMessage(ui('failed', locale));
      setStatus('error');
    } catch {
      setMessage(ui('network', locale));
      setStatus('error');
    }
  }

  if (status === 'done')
    return (
      <div className="apply-done">
        <h2>{ui('doneTitle', locale)}</h2>
        <p>{ui('doneBody', locale)}</p>
        <p className="dim">{ui('doneNote', locale)}</p>
      </div>
    );

  const left = def.fields.filter((f) => f.side !== 'right');
  const right = def.fields.filter((f) => f.side === 'right');

  return (
    <form className="apply" onSubmit={submit} noValidate>
      <div className="pill-row" role="tablist">
        {FORM_TYPES.map((t) => (
          <button key={t} type="button" className={`pill${t === type ? ' on' : ''}`} onClick={() => changeType(t)}>{tr(FORM_LABELS[t], locale)}</button>
        ))}
      </div>
      <div className="pill-row">
        {def.subtypes.map((s) => (
          <button key={s} type="button" className={`pill${s === subtype ? ' on' : ''}`} onClick={() => setSubtype(s)}>{tr(s, locale)}</button>
        ))}
      </div>

      <div className="apply-grid">
        <div className="apply-left">{left.map((f) => <Row key={f.key} f={f} values={values} set={set} bad={invalid.includes(f.key)} locale={locale} />)}</div>
        <div className="apply-right">{right.map((f) => <Row key={f.key} f={f} values={values} set={set} bad={invalid.includes(f.key)} locale={locale} />)}</div>
      </div>

      {/* 허니팟: 화면에 보이지 않는 입력칸 */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }} />

      {message && <p className="apply-msg" role="alert">{message}</p>}
      <div className="years">
        <button className="btn big" type="submit" disabled={status === 'sending'}>{status === 'sending' ? ui('sending', locale) : ui('submit', locale)}</button>
      </div>
    </form>
  );
}

function Row({ f, values, set, bad, locale }: { f: Field; values: Values; set: (k: string, v: unknown) => void; bad: boolean; locale: Locale }) {
  const v = values[f.key];
  const cls = `row${bad ? ' bad' : ''}`;

  if (f.kind === 'choice' || f.kind === 'multi') {
    const sel = f.kind === 'multi' ? ((v as string[] | undefined) ?? []) : [(v as string | undefined) ?? (f.side === 'right' ? f.options?.[0] : undefined)];
    return (
      <div className={`${cls} choice`}>
        <div className="choice-line">
          <span className="row-label pillish">{tr(f.label, locale)}</span>
          <div className="choice-opts">
            {f.options?.map((o) => {
              const on = sel.includes(o);
              return (
                <button
                  key={o}
                  type="button"
                  className={`opt${on ? ' on' : ''}`}
                  onClick={() => f.kind === 'multi' ? set(f.key, on ? sel.filter((x) => x !== o) : [...sel, o]) : set(f.key, o)}
                >{tr(o, locale)}</button>
              );
            })}
          </div>
        </div>
        {f.note && <small>{tr(f.note, locale)}</small>}
      </div>
    );
  }

  if (f.kind === 'credits') {
    const c = (v as Record<string, string> | undefined) ?? {};
    return (
      <div className={`${cls} field tall`}>
        <span className="row-label">{tr(f.label, locale)}</span>
        <div className="credit-list">
          {CREDIT_KEYS.map((k) => (
            <label key={k}>{tr(k, locale)} :<input value={c[k] ?? ''} onChange={(e) => set(f.key, { ...c, [k]: e.target.value })} maxLength={200} /></label>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`${cls} field${f.kind === 'textarea' ? ' tall' : ''}`}>
      <span className="row-label">{tr(f.label, locale)}</span>
      {f.kind === 'textarea' ? (
        <textarea rows={5} value={(v as string) ?? ''} placeholder={f.placeholder ? tr(f.placeholder, locale) : undefined} maxLength={1500} onChange={(e) => set(f.key, e.target.value)} />
      ) : f.kind === 'date' ? (
        <div style={{ padding: '4px 0' }}>
          <DateInput value={(v as string) ?? ''} onValue={(d) => set(f.key, d)} aria-label={tr(f.label, locale)} aria-invalid={bad || undefined} placeholder={f.placeholder && tr(f.placeholder, locale)} pickLabel={ui('openCalendar', locale)} />
          {f.note && <small style={{ display: 'block', padding: '0 16px', fontSize: 12, color: '#b3b3c8' }}>{tr(f.note, locale)}</small>}
        </div>
      ) : (
        <input value={(v as string) ?? ''} placeholder={f.placeholder ? tr(f.placeholder, locale) : undefined} maxLength={500} onChange={(e) => set(f.key, e.target.value)} />
      )}
    </div>
  );
}
