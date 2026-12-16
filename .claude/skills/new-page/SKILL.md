---
name: new-page
description: 사이트에 새 화면(주소)을 추가할 때 사용한다. "페이지 추가", "새 화면 만들어줘", "메뉴에 ○○ 추가" 같은 요청에 쓴다. 한국어·일본어 화면, 제목·설명, 사이트맵, 메뉴까지 빠짐없이 연결한다.
---
# 새 화면 추가

1. `docs/ui.md`를 읽고 가장 비슷한 화면을 고른다. 단순한 화면은 `app/[locale]/portfolio/page.tsx`가 좋은 본보기다.
2. `lib/seo.ts`의 `PAGES`에 주소와 [제목, 설명]을 두 언어로 추가한다. 사이트맵과 OG 태그는 여기서 자동으로 만들어진다.
3. `app/[locale]/<주소>/page.tsx`를 만든다.
   ```tsx
   export const generateMetadata = metadataFor('/<주소>');

   export default async function NamePage({ params }: { params: Promise<{ locale: string }> }) {
     const { locale } = await params;
     if (!isLocale(locale)) notFound();
     const t = tx(locale);
     return <><PageHero locale={locale} image="nebula" title={t('제목', 'タイトル')} desc={t('설명', '説明')} />{/* <section className="wrap ..."> */}</>;
   }
   ```
4. 그 화면 전용 부품은 `components/<주소>/`에 둔다.
5. 메뉴에 보여야 하면 `components/layout/Nav.tsx`의 `items`에 추가한다. 모바일에서 메뉴가 넘치는지 확인한다.
6. 주소를 바꾸거나 없앤 것이라면 `next.config.ts`의 `redirects`에 예전 주소를 추가한다.
7. `docs/ui.md`의 화면 지도에 한 줄 추가하고 `verify-site` 스킬로 확인한다. 빌드 결과에서 새 주소가 `●`(정적)이어야 한다.
