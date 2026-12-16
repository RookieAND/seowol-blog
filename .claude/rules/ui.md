---
paths:
  - "app/[[]locale]/**"
  - "components/**"
  - "app/site.css"
---
# 화면 규칙
- 고치기 전에 `docs/ui.md`에서 그 화면의 구성과 이미 있는 부품을 확인한다. 화면 구성이나 공통 부품을 바꾸면 그 문서도 함께 고친다.
- 데이터는 서버 컴포넌트(`page.tsx`)에서 읽고, 누르고 입력하는 부분만 `'use client'`로 나눈다. 브라우저 부품은 `lib/sanity.ts`, `lib/youtube.ts`, `lib/site-data.ts`에서 타입만 가져온다(`import type`).
- 사이트 안 링크는 `next/link`가 아니라 `@/components/ui/Link`를 쓴다.
- 색은 `@theme`의 이름을 쓴다. 새 hex 값은 기존 색으로 안 될 때만 쓴다.
- 문구는 `tx(locale)('한국어', '日本語')`. 일본어 글이 더 길어지므로 고정 폭을 피한다.
- 모바일(390px)과 PC(1280px)에서 가로 스크롤이 생기지 않아야 한다.
- 장식 이미지는 `alt=""`, 켜고 끄는 버튼은 `aria-pressed`, 지금 위치 링크는 `aria-current`를 붙인다.
