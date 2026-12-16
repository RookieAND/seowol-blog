# 화면 설계

밤하늘과 달을 주제로 한 어두운 화면 하나만 있다(밝은 테마 없음). 기준 폭은 PC 1240px, 레이아웃이 크게 바뀌는 지점은 `lg`(1024px)다.

## 화면 지도
모든 화면은 `Header → main → Footer`(`components/layout/Shell.tsx`) 안에 들어간다. `Footer`에는 연락처(오픈카톡·디스코드·다른 사이트)가 단색 아이콘(`public/images/mark-*`)으로만 나온다.

| 주소 | 위에서부터의 구성 | 데이터 |
|---|---|---|
| `/` | 첫 화면(빛이 흐르는 SEOWOL + 별) → 흐르는 최근 작업 → 작업 현황 숫자 → 01 영상 종류 카드 3장 → 02 포트폴리오(사이트 설정의 대표작 6개를 위에 크게 2개·아래 4개, 빈 칸은 최신 영상, `HomeWorks`, 전체 보기) → 문의 → 다른 사이트 | `getSite` `getCounts` `getLatest` `getWorks` `getCommissionTypes` |
| `/request/[group]` | `PageHero` → 종류 탭 3개 → `TypeBrowser`(왼쪽 타입 목록, 오른쪽 가격·일정·예시) → 추가 옵션 → `NoticeSummary` → 밤하늘 배경 신청 띠(`stars.webp`) | `getCommissionTypes` `getVideoMetas` `getVideosByIds` |
| `/portfolio` | `PageHero`(총 편수) → `WorksBrowser`(연도·검색·분류·세부 타입·태그 → 카드 8개씩 더 보기) | `getCounts` `getWorks` `getYears` |
| `/notice` | `PageHero` → `NoticeTabs` → 번호 붙은 안내 카드 → 밤하늘 배경 신청 띠 | `getRequiredNotice` |
| `/notice/board` | `PageHero` → `NoticeTabs` → `NoticeBoard`(분류·검색·펼침, `#글ID`로 바로 열기) | `getNotices` |
| `/apply` | `ApplyFlow` 3단계(종류 → 내용 → 옵션·확인), 옆에 진행 현황, 보낸 뒤 완료 화면 | `getSite`, 전송은 `/api/apply` |

- `group`은 `mvpv`(MV & PV), `longform`(롱폼), `etc`(기타). `/request`는 `/request/mvpv`와 같은 내용이다.
- 신청서의 종류(`FORM_TYPES`)는 5가지라 `group`과 다르다. 가격표에서는 `/apply?type=mvpv&sub=S타입`으로 넘겨 미리 골라 둔다.
- `/request`와 `/notice`의 `PageHero`는 `layout.tsx`에 있다. 탭을 옮길 때 등장 애니메이션이 다시 돌지 않게 하려는 것이다.

## 공통 부품 (`components/ui/`)
새로 만들기 전에 여기서 찾는다.

| 부품 | 쓰임 |
|---|---|
| `Link` | 사이트 안 링크. `next/link` 대신 쓴다(누르기 직전에만 다음 화면을 미리 받아 Vercel 요청 수를 아낌) |
| `PageHero` | 하위 화면 맨 위. 배경 `crescent` `nebula` `moonrise` `moon-sea` 중 선택, `aside`에 오른쪽 상자 |
| `WorkCard` | 영상 카드. `size` `lg` `md` `sm` |
| `Thumb`, `PlayBadge` | 썸네일(마우스를 올리면 미리보기 재생), 재생 표시 |
| `GroupTabs`, `countBy` | 전체/MV & PV/롱폼/기타 탭과 개수 세기 |
| `Icon` | 선 아이콘. 이름은 `ICONS`에 있고, 없으면 24×24 path를 추가 |
| `RichText` + `prose`(`NoticeTabs.tsx`) | Sanity 본문 |
| `btnPri` `btnFill` `btnLine` | 버튼: 밝은 강조 / 흰 글자 강조 / 테두리 |
| `pill(on)` `band` `starBand` `Dot` `Empty` | 둥근 필터 버튼 / 안내 띠 / 밤하늘 배경 신청 띠 / 분류 색 점 / 빈 목록 안내 |

메인 화면 전용: `SectionTitle`(01·02 번호 제목), `CountUp`(올라가는 숫자), `Stars`.

## 색 (`app/site.css`의 `@theme`)
| 이름 | 쓰임 |
|---|---|
| `night` / `card` | 배경 / 카드 배경 |
| `fg` `soft` `mute` `sub` `dim` | 글자, 왼쪽부터 밝은 순서 |
| `pri` | 선택 표시, 강조 테두리 |
| `fill` | 흰 글자를 얹는 버튼·번호 |
| `tint` | 투명도와 함께 쓰는 옅은 배경·테두리 (`bg-tint/12`) |
| `lav` / `acc` | 마우스를 올렸을 때 / 작은 영문 제목 |
| `mvpv` `longform` `etc` | 분류 색 |

테두리는 `border-white/8`이 기본이다.

## 모양과 움직임
- `wrap`: 좌우 여백과 최대 폭. 섹션 안쪽은 항상 이것으로 감싼다.
- 모서리: 큰 카드 `rounded-[22px]`, 작은 카드 `rounded-[18px]`, 버튼 `rounded-xl`~`rounded-[14px]`.
- 제목: 화면 제목 `clamp(36px,6vw,56px)`, 섹션 제목 `clamp(28px,5vw,44px)`, 둘 다 `font-extrabold tracking-[-0.03em]`.
- `intro`: 화면을 열 때 자식이 차례로 나타남. `reveal`: 스크롤하면 나타남(`overflow-hidden` 안쪽에서는 쓰지 않는다). `stagger`: 한 줄 항목을 조금씩 늦게. `lift`: 카드가 떠오름. `nudge`: 화살표가 밀림.
- 계속 반복되는 애니메이션은 `opacity`와 `transform`만 움직인다. `font-weight`나 `width`처럼 배치를 바꾸는 속성은 휴대폰에서 끊긴다.
- `prefers-reduced-motion`이면 CSS 애니메이션은 모두 꺼진다. JS로 움직이는 것은 직접 확인해야 한다.

## 글꼴과 이미지
- 글꼴은 SUITE를 조각낸 `Seowol Sans`(`app/fonts/`)와 일본어 Noto Sans JP(Google 서버에서 받음). 문구를 바꿔도 글꼴을 다시 만들 필요는 없다.
- 배경 이미지는 WebP로 `public/images/`에 둔다. 브라우저가 30일 동안 저장하므로 그림을 바꾸면 파일 이름도 바꾼다. 유튜브 썸네일은 `<img>`로 바로 부른다(Vercel 이미지 변환을 쓰지 않는다).
