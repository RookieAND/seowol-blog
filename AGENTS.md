# 강서월 작업 의뢰 사이트

영상 제작자 강서월의 의뢰 안내·포트폴리오·신청서 사이트. Next.js App Router, Tailwind 4, Sanity(관리 화면 `/studio`), Vercel. 모든 화면이 한국어 `/ko`와 일본어 `/ja`로 나온다.

## 먼저 읽을 것
- 화면을 만들거나 고칠 때: [docs/ui.md](docs/ui.md) (화면별 구성, 공통 부품, 색·여백)
- 배포·환경변수: [README.md](README.md)

## 어디에 무엇이 있나
| 하려는 일 | 파일 |
|---|---|
| 화면 | `app/[locale]/<화면>/page.tsx` (서버에서 데이터를 읽어 부품에 넘김) |
| 한 화면에서만 쓰는 부품 | `components/<화면>/` |
| 여러 화면이 쓰는 부품 | `components/ui/`, 머리글·바닥글 `components/layout/` |
| 색·애니메이션·공통 클래스 | `app/site.css` |
| 제목·설명·OG·사이트맵 | `lib/seo.ts`의 `PAGES` |
| Sanity 읽기 / 입력 항목 | `lib/sanity.ts` / `sanity/schemas/` |
| 유튜브 읽기 | `lib/youtube.ts`, 화면용으로 합친 값은 `lib/site-data.ts` |
| 신청서 질문 / 디스코드 알림 | `lib/apply-forms.ts` / `lib/apply-embed.ts` |
| 예전 주소 이동 | `next.config.ts` |

## 명령
pnpm만 쓴다. `pnpm dev`, `pnpm typecheck`, `pnpm check`(순수 함수 확인), `pnpm build`

## 지킬 것
- 화면 문구는 `tx(locale)('한국어', '日本語')`로 두 언어를 함께 쓴다.
- 화면은 모두 정적 생성이다. `cookies()`, `headers()`, `searchParams`, `proxy.ts`를 넣으면 요청마다 함수가 돌아 Vercel CPU를 쓴다.
- 화면 부품에서 다른 화면 폴더(`components/<다른 화면>/`)를 가져오지 않는다. 함께 쓰게 되면 `components/ui/`로 옮긴다. 예외: 영상 타입 화면의 `NoticeSummary`.
- `main`에 푸시하면 바로 운영에 배포된다. 사용자가 요청할 때만 푸시한다.
- 웹훅 주소와 API 키는 환경변수에만 둔다.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
