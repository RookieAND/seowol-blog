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
- 사이트: https://seowol-site.vercel.app (main 푸시 시 자동 배포)
- 관리 화면(Sanity Studio): `/studio`
- Sanity 프로젝트 ID `cygqea4y`, 데이터셋 `production` (CORS: 배포 도메인 + localhost:3333, 웹훅: 게시 시 `/api/revalidate` 호출)
- Vercel 환경변수: `DISCORD_WEBHOOK_URL`(신청 알림), `YOUTUBE_API_KEY`, `REVALIDATE_SECRET`, `NEXT_PUBLIC_SANITY_*`
- 연도 버튼은 관리 화면 "사이트 설정 → 연도별 재생목록"에 라벨과 재생목록 주소로 넣는다. 영상 수와 최근 작업도 이 재생목록으로 계산한다. 새해에는 항목을 하나 추가하고 게시한다
