# 강서월 작업 의뢰 통합 사이트

Next.js (App Router) + 헤드리스 CMS 예정. ko/ja 지원.

## 실행
```
cp .env.example .env.local   # 값 채우기 (없으면 목 데이터로 표시)
npm run dev
```

## 현재 구현
- 공통 헤더(메뉴, 서브메뉴, 언어 전환), `/ko` `/ja` 라우팅
- 메인 페이지: 히어로, 현황표(경력 자동 계산 / 재생목록 개수), 대표작 6칸, 최신 영상 스트립, 연도 버튼
- `lib/youtube.ts`: 재생목록 개수, 최신 영상, JA localizations (키 없으면 목 데이터)

## 예정
Request / Notice / Portfolio / Contact 페이지, 신청 폼 5종(디스코드 웹훅), CMS 스키마

## 배포 / 환경변수 (Vercel)
- 사이트: https://seowol-site.vercel.app (main 푸시 시 자동 배포)
- 관리 화면(Sanity Studio): `/studio`
- Sanity 프로젝트 ID `cygqea4y`, 데이터셋 `production` (CORS: 배포 도메인 + localhost:3333, 웹훅: 게시 시 `/api/revalidate` 호출)
- 아직 Vercel에 넣어야 하는 값: `DISCORD_WEBHOOK_URL`, `YOUTUBE_API_KEY` (재생목록 ID는 Sanity "사이트 설정"에 입력)
