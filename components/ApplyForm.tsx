'use client';

import { useState } from 'react';
import { CREDIT_KEYS, FORMS, FORM_LABELS, FORM_TYPES, type Field, type FormType } from '@/lib/apply-forms';

type Values = Record<string, unknown>;

export default function ApplyForm() {
  const [type, setType] = useState<FormType>('mvpv');
  const [subtype, setSubtype] = useState(FORMS.mvpv.subtypes[0]);
  const [values, setValues] = useState<Values>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [invalid, setInvalid] = useState<string[]>([]);
  const [message, setMessage] = useState('');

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
        setMessage('필수 항목을 확인해 주세요.');
      } else if (data.error === 'too_many') setMessage('잠시 후 다시 시도해 주세요.');
      else setMessage('전송에 실패했습니다. 잠시 후 다시 시도하거나 오픈카톡/디스코드로 문의해 주세요.');
      setStatus('error');
    } catch {
      setMessage('네트워크 오류가 발생했습니다.');
      setStatus('error');
    }
  }

  if (status === 'done')
    return (
      <div className="apply-done">
        <h2>신청이 완료되었습니다</h2>
        <p>확인 후 2 ~ 3일내로 다시 연락드리겠습니다</p>
        <p className="dim">(신청 내용 변경을 원하시면 다시 보내주세요)</p>
      </div>
    );

  const left = def.fields.filter((f) => f.side !== 'right');
  const right = def.fields.filter((f) => f.side === 'right');

  return (
    <form className="apply" onSubmit={submit} noValidate>
      <div className="pill-row" role="tablist">
        {FORM_TYPES.map((t) => (
          <button key={t} type="button" className={`pill${t === type ? ' on' : ''}`} onClick={() => changeType(t)}>{FORM_LABELS[t]}</button>
        ))}
      </div>
      <div className="pill-row">
        {def.subtypes.map((s) => (
          <button key={s} type="button" className={`pill${s === subtype ? ' on' : ''}`} onClick={() => setSubtype(s)}>{s}</button>
        ))}
      </div>

      <div className="apply-grid">
        <div className="apply-left">{left.map((f) => <Row key={f.key} f={f} values={values} set={set} bad={invalid.includes(f.key)} />)}</div>
        <div className="apply-right">{right.map((f) => <Row key={f.key} f={f} values={values} set={set} bad={invalid.includes(f.key)} />)}</div>
      </div>

      {/* 허니팟: 화면에 보이지 않는 입력칸 */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }} />

      {message && <p className="apply-msg" role="alert">{message}</p>}
      <div className="years">
        <button className="btn big" type="submit" disabled={status === 'sending'}>{status === 'sending' ? '전송 중...' : '신청하기'}</button>
      </div>
    </form>
  );
}

function Row({ f, values, set, bad }: { f: Field; values: Values; set: (k: string, v: unknown) => void; bad: boolean }) {
  const v = values[f.key];
  const cls = `row${bad ? ' bad' : ''}`;

  if (f.kind === 'choice' || f.kind === 'multi') {
    const sel = f.kind === 'multi' ? ((v as string[] | undefined) ?? []) : [(v as string | undefined) ?? (f.side === 'right' ? f.options?.[0] : undefined)];
    return (
      <div className={`${cls} choice`}>
        <div className="choice-line">
          <span className="row-label pillish">{f.label}</span>
          <div className="choice-opts">
            {f.options?.map((o) => {
              const on = sel.includes(o);
              return (
                <button
                  key={o}
                  type="button"
                  className={`opt${on ? ' on' : ''}`}
                  onClick={() => f.kind === 'multi' ? set(f.key, on ? sel.filter((x) => x !== o) : [...sel, o]) : set(f.key, o)}
                >{o}</button>
              );
            })}
          </div>
        </div>
        {f.note && <small>{f.note}</small>}
      </div>
    );
  }

  if (f.kind === 'credits') {
    const c = (v as Record<string, string> | undefined) ?? {};
    return (
      <div className={`${cls} field tall`}>
        <span className="row-label">{f.label}</span>
        <div className="credit-list">
          {CREDIT_KEYS.map((k) => (
            <label key={k}>{k} :<input value={c[k] ?? ''} onChange={(e) => set(f.key, { ...c, [k]: e.target.value })} maxLength={200} /></label>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`${cls} field${f.kind === 'textarea' ? ' tall' : ''}`}>
      <span className="row-label">{f.label}{f.required && <b aria-hidden="true"> *</b>}</span>
      {f.kind === 'textarea' ? (
        <textarea rows={5} value={(v as string) ?? ''} placeholder={f.placeholder} maxLength={1500} onChange={(e) => set(f.key, e.target.value)} />
      ) : (
        <input value={(v as string) ?? ''} placeholder={f.placeholder} maxLength={500} onChange={(e) => set(f.key, e.target.value)} />
      )}
    </div>
  );
}
