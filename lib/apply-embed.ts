// 신청서를 디스코드 Embed 메시지로 꾸민다. (글자 수 한도: 필드 1,024자, 설명 4,096자, 전체 6,000자)
export type Row = { key: string; label: string; kind: string; side?: string; text: string };

const COLORS: Record<string, number> = { mvpv: 0xa2b5e3, etcpv: 0xf2c07c, longform: 0x6fd3c1, shorts: 0xff8fab, etc: 0xc9c7d6 };
const DEFAULTS = ['선택안함', '신청안함']; // 고르지 않은 옵션은 빼서 추가 신청만 눈에 띄게
const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
/** 닉네임의 _ * 같은 글자가 기울임 등으로 바뀌지 않게 한다. 링크는 그대로 둔다 */
const plain = (s: string) => s.replace(/https?:\/\/\S+|[\\*_~`|>#[\]]/g, (m) => (m.length > 1 ? m : `\\${m}`));

const dday = (date: string, today: string) => {
  const n = Math.round((Date.parse(date) - Date.parse(today)) / 86_400_000);
  return `${date} (${n === 0 ? '오늘' : `D-${n}`})`;
};

export function applyEmbed({ type, typeLabel, subtype, locale, rows, today }: { type: string; typeLabel: string; subtype: string; locale: string; rows: Row[]; today: string }) {
  const build = (short: number, long: number) => {
    const val = (r: Row) => clip(r.kind === 'date' ? dday(r.text, today) : plain(r.text), short);
    const answers = rows.filter((r) => r.side !== 'right');
    const head = ['name', 'contact', 'deadline'];
    const icon: Record<string, string> = { name: '👤 ', contact: '📮 ', deadline: '📅 ' };
    const top = head.map((k) => {
      const r = answers.find((x) => x.key === k);
      return { name: `${icon[k]}${r?.label ?? '희망 마감일'}`, value: r ? val(r) : '미정', inline: true };
    });
    const mid = answers.filter((r) => !head.includes(r.key) && r.kind !== 'textarea').map((r) => ({ name: r.label, value: val(r), inline: r.text.length < 40 && !r.text.includes('\n') }));
    const options = rows.filter((r) => r.side === 'right' && !DEFAULTS.includes(r.text)).map((r) => `- ${r.label}: **${r.text}**`);
    const body = answers.filter((r) => r.kind === 'textarea').map((r) => `**${r.label}**\n${clip(plain(r.text), long)}`).join('\n\n');
    return {
      author: { name: '새 의뢰 신청이 들어왔어요' },
      title: `${typeLabel} · ${subtype}`,
      ...(body && { description: body }),
      color: COLORS[type] ?? COLORS.etc,
      fields: [...top, ...mid, ...(options.length ? [{ name: '⚙️ 선택 옵션', value: options.join('\n'), inline: false }] : [])],
      footer: { text: `강서월 의뢰 신청서 · ${locale === 'ja' ? '일본어' : '한국어'} 화면에서 작성` },
    };
  };
  const full = build(1000, 3000);
  // 모든 칸을 끝까지 채운 드문 경우에만 전체 한도에 맞춰 줄인다 (넘으면 디스코드가 메시지를 통째로 거부한다)
  return size(full) <= 5900 ? full : build(350, 1500);
}

export const size = (e: { author: { name: string }; title: string; description?: string; footer: { text: string }; fields: { name: string; value: string }[] }) =>
  [e.author.name, e.title, e.description ?? '', e.footer.text, ...e.fields.flatMap((f) => [f.name, f.value])].join('').length;
