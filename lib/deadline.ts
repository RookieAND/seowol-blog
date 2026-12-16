/** 한국 날짜 기준 오늘 (YYYY-MM-DD) */
export const seoulToday = () => new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);

/** 숫자만 쳐도 YYYY-MM-DD 모양으로 맞춘다 */
export function formatDate(raw: string) {
  const d = raw.normalize('NFKC').replace(/\D/g, '').slice(0, 8);
  return [d.slice(0, 4), d.slice(4, 6), d.slice(6)].filter(Boolean).join('-');
}

/** 달력에 있는 날짜이고 오늘 이후인지 */
export function isDeadline(v: string, today = seoulToday()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v) && v >= today;
}
