'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { tr, ui } from '@/lib/apply-i18n';
import { CREDIT_KEYS, FORM_LABELS, FORM_TYPES, FORMS, type Field, type FormType } from '@/lib/apply-forms';
import type { Locale } from '@/lib/i18n';
import { tx } from '@/lib/v2';
import { btnLine, btnPri, Icon, PageHero, type IconName } from './ui';

type Values = Record<string, unknown>;
type Step = 1 | 2 | 3;

const TYPE_ICON: Record<FormType, IconName> = { mvpv: 'music', etcpv: 'star', longform: 'screen', shorts: 'phone', etc: 'dots' };
const OPTION_ICON: Record<string, IconName> = { rigging: 'layers', portfolio: 'lock', wip: 'eye', thumbnail: 'image', shorts: 'phone', ytSub: 'caption', editPoints: 'clap' };
// 시안의 짧은 안내문 (한국어). 일본어는 기존 번역을 쓴다.
const OPTION_NOTE: Record<string, string> = {
  rigging: '파츠분리가 되어있다면 ‘파츠분리 완료’를 골라 주세요',
  portfolio: '비공개시 추가금이 있어요',
  wip: '트위터에 작업과정이 올라가요. 비공개면 영상 업로드 후 올라가요',
  thumbnail: '신청시 +10,000원',
  shorts: '신청시 +10,000~30,000원',
  ytSub: '신청시 +10,000원',
  editPoints: '편집점 비제공시 가격이 추가돼요',
};

const panel = 'rounded-[20px] border border-white/8 bg-card/85 p-5 sm:p-7';
const input = 'w-full border bg-night text-fg outline-none placeholder:text-dim focus:border-pri';
const radio = (on: boolean) => `border-[1.5px] transition-colors ${on ? 'border-pri bg-pri/16' : 'border-white/10 bg-card/85 hover:border-white/30'}`;
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

export default function ApplyFlow({ locale, kakaoUrl, discordUrl }: { locale: Locale; kakaoUrl: string; discordUrl: string }) {
  const t = tx(locale);
  const [step, setStep] = useState<Step>(1);
  const [type, setType] = useState<FormType>('mvpv');
  const [subtype, setSubtype] = useState(FORMS.mvpv.subtypes[0]);
  const [values, setValues] = useState<Values>({});
  const [invalid, setInvalid] = useState<string[]>([]);
  const [agreed, setAgreed] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle');
  const [message, setMessage] = useState('');
  const top = useRef<HTMLDivElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);

  // 가격표에서 ?type=mvpv&sub=S타입 으로 들어오면 미리 골라 둔다. 브라우저 뒤로 가기는 이전 단계로.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const sub = q.get('sub') ?? '';
    const match = (ft: FormType) => (sub ? FORMS[ft].subtypes.find((s) => s.startsWith(sub)) : undefined);
    const asked = FORM_TYPES.find((ft) => ft === q.get('type'));
    const found = asked && match(asked) ? asked : FORM_TYPES.find(match) ?? asked;
    if (found) {
      setType(found);
      setSubtype(match(found) ?? FORMS[found].subtypes[0]);
    }
    const onPop = (e: PopStateEvent) => setStep(e.state?.applyStep ?? 1);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const def = FORMS[type];
  const texts = def.fields.filter((f) => f.side !== 'right');
  const options = def.fields.filter((f) => f.side === 'right');
  const label = (f: Field) => (f.kind === 'credits' && locale === 'ko' ? '크레딧' : tr(f.label, locale));
  const choice = (f: Field) => str(values[f.key]) || f.options![0];
  const set = (k: string, v: unknown) => {
    setValues((p) => ({ ...p, [k]: v }));
    setInvalid((p) => p.filter((x) => x !== k));
    setMessage('');
  };

  const scrollTop = () => requestAnimationFrame(() => top.current?.scrollIntoView({ block: 'start' }));
  function go(n: Step) {
    setMessage('');
    setStep(n);
    window.history.pushState({ ...window.history.state, applyStep: n }, '');
    scrollTop();
  }
  function reject(keys: string[]) {
    setInvalid(keys);
    setMessage(ui('invalid', locale));
    requestAnimationFrame(() => document.getElementById(`f-${keys[0]}`)?.focus());
  }
  function changeType(ft: FormType) {
    setType(ft);
    setSubtype(FORMS[ft].subtypes[0]);
    setInvalid([]);
    setValues((p) => ({ name: p.name, contact: p.contact })); // 이름·연락처만 이어서 쓴다
  }
  function next() {
    if (step === 1) return go(2);
    const missing = texts.filter((f) => f.required && !str(values[f.key])).map((f) => f.key);
    if (missing.length) return reject(missing);
    go(3);
  }

  async function submit() {
    if (!agreed) return setMessage(t('필독사항을 확인하고 체크해 주세요.', '必読事項を確認してチェックを入れてください。'));
    setStatus('sending');
    setMessage('');
    const filled = { ...values, ...Object.fromEntries(options.map((f) => [f.key, choice(f)])) };
    try {
      const res = await fetch('/api/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, subtype, values: filled, website: honeypot.current?.value ?? '' }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setStatus('done');
        window.scrollTo({ top: 0 });
        return;
      }
      setStatus('idle');
      if (data.error === 'invalid' && data.fields?.some((k: string) => texts.some((f) => f.key === k))) {
        setStep(2);
        return reject(data.fields);
      }
      setMessage(ui(data.error === 'too_many' ? 'tooMany' : 'failed', locale));
    } catch {
      setStatus('idle');
      setMessage(ui('network', locale));
    }
  }

  const kind = `${tr(FORM_LABELS[type], locale)} · ${tr(subtype, locale)}`;
  const answered = (keys: string[]) => texts.filter((f) => keys.includes(f.key) && str(values[f.key])).map((f): [string, string] => [f.key === 'name' ? t('신청자', '依頼者') : label(f), str(values[f.key])]);
  const kindRow: [string, string] = [t('영상 종류', '映像の種類'), kind];

  if (status === 'done')
    return (
      <section className="relative overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/v2/nebula.jpg" alt="" className="absolute inset-0 size-full object-cover object-[50%_40%] opacity-85" />
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(45%_55%_at_50%_30%,rgba(22,21,31,.35),rgba(22,21,31,.85)_75%),linear-gradient(0deg,#16151f_0%,rgba(22,21,31,0)_40%)]" />
        <div className="intro wrap relative flex flex-col items-center pt-20 pb-24 text-center lg:pt-30 lg:pb-35">
          <span className="flex size-22 items-center justify-center rounded-full border-[1.5px] border-pri bg-pri/18 text-soft"><Icon name="check" size={40} stroke={2.2} /></span>
          <h1 role="status" className="mt-8 text-[clamp(30px,5vw,48px)] leading-tight font-extrabold tracking-[-0.03em]">{ui('doneTitle', locale)}</h1>
          <p className="mt-4 text-lg text-soft lg:text-xl">{ui('doneBody', locale)}</p>
          <p className="mt-2 text-[15px] text-dim">{ui('doneNote', locale)}</p>
          <div className="mt-12 w-full max-w-140 rounded-[20px] border border-white/8 bg-card px-6 py-7 text-left sm:px-8">
            <h2 className="mb-2 text-sm font-extrabold tracking-wider text-acc">{t('보낸 신청 요약', '送信内容の概要')}</h2>
            <Rows rows={[kindRow, ...answered(['name', 'song', 'deadline'])]} />
          </div>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href={`/${locale}/v2`} className={btnPri}>{t('메인으로', 'メインへ')}</Link>
            <Link href={`/${locale}/v2/portfolio`} className={btnLine}>{t('포트폴리오 보기', 'ポートフォリオを見る')}</Link>
          </div>
        </div>
      </section>
    );

  const heads: Record<Step, [string, string]> = {
    1: [t('어떤 영상을 신청하시나요?', 'どの映像を申し込みますか？'), t('고른 종류에 맞춰 다음 질문이 바뀌어요.', '選んだ種類に合わせて次の質問が変わります。')],
    2: [t('신청 내용을 알려주세요', '依頼内容を教えてください'), ''],
    3: [t('추가 옵션을 고르고 확인해 주세요', '追加オプションを選んでご確認ください'), t('필요 없으면 기본값 그대로 두셔도 돼요.', '不要な場合は初期値のままで大丈夫です。')],
  };
  const groups: [string, Field[]][] = [
    [t('연락받을 정보', 'ご連絡先'), texts.filter((f) => ['name', 'contact'].includes(f.key))],
    [type === 'mvpv' ? t('곡 정보', '楽曲情報') : t('영상 정보', '映像情報'), texts.filter((f) => !['name', 'contact', 'deadline', 'etc'].includes(f.key)).sort((a, b) => Number(a.kind === 'credits') - Number(b.kind === 'credits'))],
    [t('일정 · 요청', '日程 · ご要望'), texts.filter((f) => ['deadline', 'etc'].includes(f.key))],
  ];
  const pair = texts.some((f) => f.key === 'headcount') && texts.some((f) => f.key === 'subLang'); // 인원수·자막언어는 나란히

  const steps: { name: string; rows: [string, string][] }[] = [
    { name: t('영상 종류', '映像の種類'), rows: [[t('영상 종류', '映像の種類'), tr(FORM_LABELS[type], locale)], [t('세부 타입', '詳細タイプ'), tr(subtype, locale)]] },
    { name: t('신청 내용', '依頼内容'), rows: answered(['name', 'song', 'deadline']) },
    { name: t('옵션 · 확인', 'オプション · 確認'), rows: [] },
  ];

  return (
    <>
      <PageHero locale={locale} image="half-moon" title={t('작업 신청하기', '制作を申し込む')} desc={t('신청서를 보내주시면 확인 후 2 ~ 3일 안에 연락드려요.', '申込書をお送りいただければ、確認後2~3日以内にご連絡します。')} />
      <div ref={top} className="wrap grid scroll-mt-20 items-start gap-10 pt-12 pb-20 lg:grid-cols-[1fr_340px] lg:pb-30">
        <form noValidate className="min-w-0" onSubmit={(e) => { e.preventDefault(); if (step === 3) submit(); else next(); }}>
          <div key={step} className="animate-fade-up">
            <div className="mb-7">
              <div className="text-[15px] font-extrabold text-lav">STEP {step} / 3</div>
              <h2 className="mt-2.5 text-[clamp(26px,4vw,36px)] leading-tight font-extrabold tracking-[-0.02em]">{heads[step][0]}</h2>
              <p className="mt-2.5 text-sub">
                {step === 2 ? <>{t(`${kind} 신청서예요. 별표(`, `${kind} の申込書です。（`)}<span className="text-amber">*</span>{t(') 항목은 꼭 적어 주세요.', '）の項目は必ずご記入ください。')}</> : heads[step][1]}
              </p>
            </div>

            {step === 1 && (
              <>
                <div role="group" aria-label={t('영상 종류', '映像の種類')} className="flex flex-col gap-2.5">
                  {FORM_TYPES.map((ft) => {
                    const on = ft === type;
                    return (
                      <button key={ft} type="button" aria-pressed={on} onClick={() => !on && changeType(ft)} className={`grid w-full grid-cols-[48px_1fr_24px] items-center gap-4.5 rounded-[18px] px-5.5 py-5 text-left ${radio(on)}`}>
                        <span className={`flex size-12 items-center justify-center rounded-[14px] ${on ? 'bg-pri text-night' : 'bg-white/6 text-mute'}`}><Icon name={TYPE_ICON[ft]} size={22} stroke={1.9} /></span>
                        <span className="min-w-0">
                          <span className="block text-[19px] font-extrabold">{tr(FORM_LABELS[ft], locale)}</span>
                          <span className={`mt-1 block text-sm ${on ? 'text-soft' : 'text-dim'}`}>{ft === 'mvpv' ? t('커버곡 · 오리지널 곡의 노래 MV와 PV', 'カバー曲 · オリジナル曲のMVとPV') : FORMS[ft].subtypes.filter((s) => s !== '기타').map((s) => tr(s, locale)).join(' · ')}</span>
                        </span>
                        <span className={`flex size-6 items-center justify-center rounded-full border-2 ${on ? 'border-pri bg-pri text-night' : 'border-white/25'}`}>{on && <Icon name="check" size={14} stroke={3.2} />}</span>
                      </button>
                    );
                  })}
                </div>
                <div className={`${panel} mt-9`}>
                  <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
                    <h3 className="text-xl font-extrabold">{t(`${FORM_LABELS[type]} 중 어떤 타입인가요?`, `${tr(FORM_LABELS[type], locale)}のどのタイプですか？`)}</h3>
                    <Link href={`/${locale}/v2/request/${type === 'mvpv' || type === 'longform' ? type : 'etc'}`} className="text-sm font-bold text-lav hover:text-fg">{t('가격표 보기', '料金表を見る')} →</Link>
                  </div>
                  <div role="group" aria-label={t('세부 타입', '詳細タイプ')} className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {def.subtypes.map((s) => <button key={s} type="button" aria-pressed={s === subtype} onClick={() => setSubtype(s)} className={`min-h-13 rounded-[14px] px-2 ${radio(s === subtype)} ${s === subtype ? 'font-extrabold' : 'font-semibold text-mute'}`}>{tr(s, locale)}</button>)}
                  </div>
                </div>
              </>
            )}

            {step === 2 && groups.map(([title, fields]) => fields.length > 0 && (
              <fieldset key={title} className={`${panel} mb-4`}>
                <legend className="float-left w-full text-lg font-extrabold">{title}</legend>
                <div className="clear-both grid gap-x-3.5 gap-y-4.5 pt-4.5 sm:grid-cols-2">
                  {fields.map((f) => {
                    const id = `f-${f.key}`;
                    const bad = invalid.includes(f.key);
                    const look = `${input} ${bad ? 'border-amber' : 'border-white/12'}`;
                    if (f.kind === 'credits') {
                      const c = (values[f.key] ?? {}) as Record<string, string>;
                      return (
                        <div key={f.key} role="group" aria-label={label(f)} className="flex flex-col gap-2.5 sm:col-span-2">
                          <span className="text-[15px] font-bold">{label(f)}</span>
                          {CREDIT_KEYS.map((k) => (
                            <label key={k} className="grid grid-cols-[72px_1fr] items-center gap-3 text-[15px] text-sub">{tr(k, locale)}
                              <input value={c[k] ?? ''} maxLength={200} placeholder={t('이름 또는 링크', 'お名前またはリンク')} onChange={(e) => set(f.key, { ...c, [k]: e.target.value })} className={`${look} h-12 rounded-xl px-4 text-[15px]`} />
                            </label>
                          ))}
                        </div>
                      );
                    }
                    const common = {
                      id, value: (values[f.key] as string) ?? '', required: f.required, 'aria-invalid': bad || undefined,
                      placeholder: f.placeholder && tr(f.placeholder, locale),
                      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(f.key, e.target.value),
                    };
                    return (
                      <div key={f.key} className={`flex flex-col gap-2 ${pair && ['headcount', 'subLang'].includes(f.key) ? '' : 'sm:col-span-2'}`}>
                        <label htmlFor={id} className="text-[15px] font-bold">{label(f)}{f.required && <span className="ml-1 text-amber">*</span>}</label>
                        {f.kind === 'textarea'
                          ? <textarea {...common} rows={4} maxLength={1500} className={`${look} rounded-[14px] px-4.5 py-4 leading-relaxed`} />
                          : <input {...common} maxLength={500} autoComplete={f.key === 'name' ? 'name' : 'off'} className={`${look} h-14 rounded-[14px] px-4.5`} />}
                      </div>
                    );
                  })}
                </div>
              </fieldset>
            ))}

            {step === 3 && (
              <>
                <div className="divide-y divide-white/7 rounded-[20px] border border-white/8 bg-card/85 px-5 py-2 sm:px-7">
                  {options.map((f) => (
                    <div key={f.key} className="flex flex-col justify-between gap-x-5 gap-y-3.5 py-5 xl:flex-row xl:items-center">
                      <span className="flex items-center gap-4">
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-pri/30 bg-pri/16 text-lav"><Icon name={OPTION_ICON[f.key] ?? 'dots'} size={22} stroke={1.9} /></span>
                        <span><span className="block text-[17px] font-extrabold">{label(f)}</span><span className="mt-1 block text-sm text-dim">{locale === 'ko' ? OPTION_NOTE[f.key] ?? f.note : f.note && tr(f.note, locale)}</span></span>
                      </span>
                      <div role="group" aria-label={label(f)} className="flex shrink-0 gap-0.5 self-start rounded-[13px] border border-white/10 bg-night p-1 xl:self-auto">
                        {f.options!.map((o) => {
                          const on = choice(f) === o;
                          return <button key={o} type="button" aria-pressed={on} onClick={() => set(f.key, o)} className={`h-10 rounded-[10px] px-3 text-sm whitespace-nowrap transition-colors sm:px-3.5 ${on ? 'bg-pri font-extrabold text-night' : 'font-semibold text-mute hover:text-fg'}`}>{tr(o, locale)}</button>;
                        })}
                      </div>
                    </div>
                  ))}
                </div>
                <div className={`${panel} mt-4`}>
                  <div className="mb-1.5 flex items-center justify-between">
                    <h3 className="text-lg font-extrabold">{t('신청 내용 확인', '依頼内容の確認')}</h3>
                    <button type="button" onClick={() => go(2)} className="text-sm font-bold text-lav hover:text-fg">{t('수정하기', '修正する')}</button>
                  </div>
                  <Rows rows={[kindRow, ...answered(texts.map((f) => f.key))]} />
                </div>
                <label className="mt-4 flex items-center gap-3 rounded-2xl border border-pri/35 bg-pri/12 px-5.5 py-4.5 text-[15px] font-bold">
                  <input type="checkbox" checked={agreed} onChange={(e) => { setAgreed(e.target.checked); setMessage(''); }} className="size-5 shrink-0 accent-pri" />
                  <span><a href={`/${locale}/v2/notice`} target="_blank" className="underline underline-offset-3 hover:text-lav">{t('필독사항', '必読事項')}</a>{t('을 확인했어요', 'を確認しました')}</span>
                </label>
              </>
            )}
          </div>

          {/* 허니팟: 사람에게는 보이지 않는 칸 */}
          <input ref={honeypot} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />
          {message && <p role="alert" className="mt-6 rounded-xl border border-amber/40 bg-amber/10 px-5 py-3.5 text-[15px] font-bold text-amber">{message}</p>}
          <div className="mt-10 flex items-center justify-between gap-4 lg:mt-12">
            {step > 1 ? <button type="button" onClick={() => go((step - 1) as Step)} className="inline-flex h-14 items-center gap-2 rounded-[14px] px-3 font-bold text-mute transition-colors hover:text-fg sm:px-5.5"><Icon name="back" stroke={2.2} />{t('이전', '戻る')}</button> : <span />}
            <button type="submit" disabled={status === 'sending'} className="inline-flex h-15 min-w-40 items-center justify-center gap-2.5 rounded-2xl bg-pri px-8 text-[17px] font-black text-night transition-colors hover:bg-lav disabled:opacity-60 sm:min-w-55">
              {step < 3 ? t('다음', '次へ') : ui(status === 'sending' ? 'sending' : 'submit', locale)}<Icon name="arrow" size={18} stroke={2.4} />
            </button>
          </div>
        </form>

        <aside aria-label={t('신청 진행 현황', '申し込みの進行状況')} className="rounded-[22px] border border-white/8 bg-card p-7 lg:sticky lg:top-24">
          <div className="flex items-baseline justify-between"><span className="text-lg font-extrabold">{t('진행 현황', '進行状況')}</span><span className="text-[15px] font-extrabold text-lav">{step} / 3</span></div>
          <div role="progressbar" aria-valuenow={step} aria-valuemin={1} aria-valuemax={3} aria-label={t('신청 진행', '進行')} className="mt-3.5 mb-6 h-1.5 overflow-hidden rounded-full bg-white/8"><div className="h-full rounded-full bg-pri transition-[width] duration-300" style={{ width: `${(step / 3) * 100}%` }} /></div>
          <ol>
            {steps.map((s, i) => {
              const n = i + 1;
              const done = n < step;
              const now = n === step;
              return (
                <li key={s.name} aria-current={now ? 'step' : undefined} className="relative grid grid-cols-[32px_1fr] gap-3.5 pb-5.5 last:pb-0">
                  {n < 3 && <span aria-hidden="true" className={`absolute top-8.5 bottom-0.5 left-3.75 w-0.5 ${done ? 'bg-pri' : 'bg-white/10'}`} />}
                  <span className={`flex size-8 items-center justify-center rounded-full border-[1.5px] text-sm font-black ${done ? 'border-pri bg-pri text-night' : now ? 'border-pri bg-pri/20' : 'border-white/20 text-dim'}`}>{done ? <Icon name="check" size={14} stroke={3.2} /> : n}</span>
                  <div className="min-w-0 pt-1">
                    <div className={now ? 'font-extrabold' : done ? 'font-bold' : 'font-bold text-dim'}>{s.name}{now && <span className="ml-2 rounded-full bg-pri/20 px-2 py-0.75 text-xs font-extrabold text-soft">{t('작성 중', '入力中')}</span>}</div>
                    {done && s.rows.length > 0 && (
                      <dl className="mt-2.5 flex flex-col gap-1.5 text-[13px]">
                        {s.rows.map(([k, v]) => <div key={k} className="flex justify-between gap-2.5"><dt className="shrink-0 text-dim">{k}</dt><dd className="truncate font-bold text-soft">{v}</dd></div>)}
                      </dl>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
          <div className="mt-6 border-t border-white/8 pt-5">
            <div className="mb-2.5 text-sm text-dim">{t('간단한 문의는 여기로', '簡単なお問い合わせはこちら')}</div>
            <div className="flex gap-2">
              {[[kakaoUrl, t('오픈카톡', 'オープンカカオ')], [discordUrl, t('디스코드', 'ディスコード')]].map(([url, name]) => <a key={name} href={url} target="_blank" rel="noopener noreferrer" className="flex h-10 flex-1 items-center justify-center rounded-[10px] border border-white/14 text-sm font-bold whitespace-nowrap text-soft transition-colors hover:border-lav hover:text-lav">{name}</a>)}
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}

function Rows({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="text-[15px]">
      {rows.map(([k, v]) => (
        <div key={k} className="grid grid-cols-[96px_1fr] gap-x-3.5 border-t border-white/7 py-3"><dt className="text-dim">{k}</dt><dd className="line-clamp-3 font-bold whitespace-pre-line">{v}</dd></div>
      ))}
    </dl>
  );
}
