# 강서월 작업 의뢰 통합 사이트

Next.js (App Router) + Sanity CMS. ko/ja 지원.

## 실행
```
cp .env.example .env.local   # 값 채우기 (없으면 목 데이터로 표시)
npm run dev
```

## 화면 (`/ko`, `/ja`)
- 메인 `/`, 영상 타입 `/request/[group]`, 포트폴리오 `/portfolio`, 공지 `/notice`·`/notice/board`, 신청서 `/apply` (디스코드 웹훅 전송)
- 예전 화면 주소(`/contact`, `/portfolio/[group]`)와 검토용 `/v2` 주소는 `next.config.ts`에서 새 주소로 넘긴다

## 배포 / 환경변수 (Vercel)
- 사이트: https://seowol-site.vercel.app (main 푸시 시 자동 배포)
- 관리 화면(Sanity Studio): `/studio`
- Sanity 프로젝트 ID `cygqea4y`, 데이터셋 `production` (CORS: 배포 도메인 + localhost:3333, 웹훅: 게시 시 `/api/revalidate` 호출)
- 아직 Vercel에 넣어야 하는 값: `DISCORD_WEBHOOK_URL`, `YOUTUBE_API_KEY` (재생목록 ID는 Sanity "사이트 설정"에 입력)
