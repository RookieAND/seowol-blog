---
paths:
  - "lib/**"
  - "sanity/**"
  - "app/api/**"
  - "next.config.ts"
---
# 데이터·서버 규칙
- Sanity 읽기는 `lib/sanity.ts`에만 두고 `next: { revalidate: REVALIDATE, tags: ['sanity'] }`를 붙인다. 이 태그가 있어야 게시 즉시 화면이 바뀐다.
- 유튜브는 3시간(`lib/site-config.ts`의 `REVALIDATE`)마다 갱신된다. 게시 웹훅에서 유튜브 캐시까지 비우지 않는다(글 하나 고칠 때마다 전체를 다시 받게 된다).
- 메인과 포트폴리오 상단의 영상 수(`getCounts`)는 재생목록과 등록 영상을 ID로 합쳐 세고, 의뢰자가 내린 비공개·삭제 영상도 넣는다. 포트폴리오의 탭과 결과 숫자는 실제로 나오는 영상만 센다. 재생목록에만 있고 등록하지 않은 영상은 `guessType`이 분류를 추측하고, 모르면 "MV & PV · 타입외"로 나온다. 연도 버튼은 사이트 설정의 `playlists`(라벨 + 재생목록)를 따르고, 라벨의 연도가 가장 큰 것이 올해다.
- 외부 호출이 실패해도 화면은 떠야 한다. 기존 함수처럼 빈 목록이나 `null`을 돌려준다.
- Sanity에 연결하지 않은 로컬에서는 `lib/mock.ts` 예시가 나온다. 새 조회 함수를 만들면 예시도 추가한다.
- 자동으로 알 수 있는 값(영상 수, 최신 영상)은 관리 화면 입력 항목으로 만들지 않는다.
- 신청서 질문은 `lib/apply-forms.ts` 한 곳에서 정의하고 화면과 서버 검증이 함께 쓴다. 새 문구의 일본어는 `lib/apply-i18n.ts`에 추가한다.
- `lib/format.ts`, `lib/deadline.ts`, `lib/apply-embed.ts` 같은 순수 함수를 바꾸면 `scripts/check.mjs`에 확인을 추가한다.
- 금액은 `money(locale, 원, 엔)`(`lib/format.ts`)으로 고른다. 일본어 화면은 엔화이고, 엔화를 입력하지 않은 금액만 `ウォン`으로 나온다. 환율로 계산해 만들지 않는다.
