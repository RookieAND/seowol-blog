/** 검색어 비교용: 대소문자·전각/반각·공백·# 차이를 없앤다 */
export const norm = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[\s#]+/g, '');

/** 검색어를 공백으로 나눠, 모든 낱말이 필드 중 하나에 들어 있으면 일치 */
export function matches(q: string, fields: (string | undefined)[]) {
  const words = q.split(/\s+/).map(norm).filter(Boolean);
  if (!words.length) return true;
  const hay = fields.filter(Boolean).map((f) => norm(f as string));
  return words.every((w) => hay.some((h) => h.includes(w)));
}
