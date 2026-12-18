# 강서월 작업 의뢰 통합 사이트

Next.js (App Router) + Sanity CMS. ko/ja 지원.

## 실행
```
cp .env.example .env.local   # 값 채우기 (없으면 목 데이터로 표시)
pnpm install
pnpm dev
```

## 화면 (`/ko`, `/ja`)
- 메인 `/`, 영상 타입 `/request/[group]`, 포트폴리오 `/portfolio`, 공지 `/notice`·`/notice/board`, 신청서 `/apply` (디스코드 웹훅 전송)
- 예전 화면 주소(`/contact`, `/portfolio/[group]`)와 검토용 `/v2` 주소는 `next.config.ts`에서 새 주소로 넘긴다

코드 위치와 규칙은 [AGENTS.md](AGENTS.md), 화면 구성은 [docs/ui.md](docs/ui.md)에 있다.

## 배포 / 환경변수 (Vercel)
- 사이트: https://www.seowol.mov, 의뢰인 Vercel 프로젝트(Hobby). Hobby는 계정 주인의 커밋만 Git 배포를 허용하므로 Git 연결 없이 CLI로 올린다: `.git`이 없는 소스 폴더(GitHub의 Download ZIP 또는 `git archive`)에서 `npx vercel deploy --prod` (의뢰인 토큰과 팀·프로젝트 ID 지정). 글·영상 변경은 관리 화면에서 하므로 재배포는 코드 수정 때만 필요하다
- 관리 화면(Sanity Studio): `/studio`
- Sanity 프로젝트 ID `cygqea4y`, 데이터셋 `production` (CORS: 배포 도메인 + localhost:3333, 웹훅: 게시 시 `/api/revalidate` 호출. 유튜브 재생목록은 3시간마다 갱신, 관리 화면 "사이트 설정 → 연도별 재생목록"에서 항목을 열고 [새로고침]으로 즉시 갱신하고 새 영상을 "영상 정보"에 등록)
- Vercel 환경변수: `DISCORD_WEBHOOK_URL`(신청 알림), `YOUTUBE_API_KEY`, `REVALIDATE_SECRET`, `NEXT_PUBLIC_SANITY_*`
- 연도 버튼은 관리 화면 "사이트 설정 → 연도별 재생목록"에 라벨과 재생목록 주소로 넣는다. 영상 수와 최근 작업도 이 재생목록으로 계산한다. 새해에는 항목을 하나 추가하고 게시한다

## 다른 Vercel 계정으로 옮기기
1. 새 프로젝트에 위 환경변수를 모두 넣고 배포한다. 저장소가 비공개이면 Hobby 계정은 **계정 주인의 커밋만** 배포한다(Pro는 팀원이면 된다).
2. 도메인이 바뀌면 `lib/seo.ts`의 `SITE_URL`과 `next.config.ts`의 vercel.app 이동 규칙을 고친다. Sanity 관리 페이지(manage) → API: CORS에 새 주소를 "Allow credentials"로 추가하고, 웹훅 주소를 `https://<새 주소>/api/revalidate?secret=<REVALIDATE_SECRET>`으로 바꾼다. 빠뜨리면 관리 화면 로그인이 안 되거나 게시한 내용이 최대 3시간 늦게 나온다.
3. 관리 화면 로그인, 글 게시 후 바로 반영되는지, 신청서 알림을 확인한다.
4. 예전 프로젝트는 새 주소로 넘기거나 내린다. 둘 다 켜 두면 유튜브 API 할당량을 두 배로 쓴다.

사용량을 아끼는 설정: 재검증 간격 `REVALIDATE`(`lib/site-config.ts`), 링크 미리 받기를 줄인 `components/ui/Link.tsx`, 이미지 브라우저 저장(`next.config.ts`의 `headers`).
