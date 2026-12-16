---
name: cms-field
description: Sanity 관리 화면(/studio)의 입력 항목을 추가·수정·삭제하거나 그 값을 사이트에 보여줄 때 사용한다. "관리 화면에서 ○○ 입력할 수 있게", "CMS 항목 추가", "스키마 수정" 같은 요청에 쓴다.
---
# 관리 화면 항목 바꾸기

먼저 정말 사람이 입력해야 하는 값인지 본다. 유튜브나 날짜로 알 수 있으면 `lib/site-data.ts`에서 계산한다.

## 추가
1. `sanity/schemas/<문서>.ts`에 `defineField`를 추가한다. `title`과 `description`은 개발을 모르는 사람이 읽는다. 어느 화면 어디에 보이는지, 비워 두면 어떻게 되는지 적는다.
2. 사람이 읽는 글이면 `localizedString`(한 줄)이나 `localizedRichText`(본문)를 쓴다.
3. `lib/sanity.ts`의 타입과 GROQ 조회에 항목을 추가한다. **조회에 빠뜨리면 오류 없이 빈 값이 된다.**
4. 기존 문서에는 값이 없으므로 타입은 `?`로 두고, 화면은 값이 없어도 깨지지 않게 한다. 읽을 때는 `pick(값, locale)`, 본문은 `pickBody`.
5. `lib/mock.ts`에 예시를 넣어 로컬에서도 보이게 한다.

## 삭제·형식 변경
- 저장된 값은 스키마에서 지워도 남아 관리 화면에 "Unknown field" 경고가 뜬다. 형식을 바꾸면 "Invalid property value"가 뜬다.
- 운영 데이터를 바꾸기 전에 사용자에게 확인하고, 바꿀 문서를 파일로 백업한다. 변환 예시는 `sanity/seedTool.tsx`의 `convert`.

마지막으로 `verify-site` 스킬로 확인한다.
