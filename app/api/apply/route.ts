import { NextRequest, NextResponse } from 'next/server';
import { CREDIT_KEYS, FORMS, FORM_LABELS, FORM_TYPES, MAX_LEN, type FormType } from '@/lib/apply-forms';
import { isDeadline } from '@/lib/deadline';

// 간단한 IP별 호출 제한 (서버리스에서는 인스턴스 단위로만 유효. 필요하면 외부 저장소로 교체)
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (limited(ip)) return NextResponse.json({ ok: false, error: 'too_many' }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'bad_json' }, { status: 400 });
  }

  // 스팸 방지용 허니팟: 사람은 비워 둔다. 봇이 채우면 성공한 척 응답만 한다.
  if (typeof body.website === 'string' && body.website) return NextResponse.json({ ok: true });

  const type = body.type as FormType;
  if (!FORM_TYPES.includes(type)) return NextResponse.json({ ok: false, error: 'bad_type' }, { status: 400 });
  const def = FORMS[type];
  const values = (body.values ?? {}) as Record<string, unknown>;
  const subtype = String(body.subtype ?? '');
  if (!def.subtypes.includes(subtype)) return NextResponse.json({ ok: false, error: 'bad_subtype' }, { status: 400 });

  const errors: string[] = [];
  const fields: { name: string; value: string; inline?: boolean }[] = [];

  for (const f of def.fields) {
    const raw = values[f.key];
    let text = '';
    if (f.kind === 'credits') {
      const c = (raw ?? {}) as Record<string, unknown>;
      text = CREDIT_KEYS.map((k) => (c[k] ? `${k}: ${String(c[k]).slice(0, 200)}` : '')).filter(Boolean).join('\n');
    } else if (f.kind === 'multi') {
      const arr = Array.isArray(raw) ? raw.map(String).filter((v) => f.options?.includes(v)) : [];
      text = arr.join(', ');
    } else if (f.kind === 'choice') {
      const v = String(raw ?? '');
      if (v && !f.options?.includes(v)) errors.push(f.key);
      text = v;
    } else {
      text = String(raw ?? '').trim().slice(0, MAX_LEN);
      if (f.kind === 'date' && text && !isDeadline(text)) errors.push(f.key);
    }
    if (f.required && !text) errors.push(f.key);
    if (text) fields.push({ name: f.label, value: clip(text, 1000), inline: text.length < 40 && f.kind !== 'textarea' });
  }
  if (errors.length) return NextResponse.json({ ok: false, error: 'invalid', fields: errors }, { status: 422 });

  const url = process.env.DISCORD_WEBHOOK_URL;
  if (!url) return NextResponse.json({ ok: false, error: 'not_configured' }, { status: 503 });

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      allowed_mentions: { parse: [] }, // 입력값 안의 @멘션이 실제 알림이 되지 않도록 차단
      embeds: [
        {
          title: `새 의뢰 신청 · ${FORM_LABELS[type]} / ${subtype}`,
          color: 0xa9a8f0,
          fields: fields.slice(0, 25),
          timestamp: new Date().toISOString(),
        },
      ],
    }),
  });
  if (!res.ok) return NextResponse.json({ ok: false, error: 'discord_failed' }, { status: 502 });
  return NextResponse.json({ ok: true });
}
