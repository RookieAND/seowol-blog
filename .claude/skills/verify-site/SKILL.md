---
name: verify-site
description: 사이트 코드를 고친 뒤 실제로 동작하는지 확인할 때, 또는 커밋·배포 전에 사용한다. "확인해줘", "테스트해봐", "배포해도 돼?" 같은 요청에 쓴다.
---
# 확인 순서

1. `pnpm typecheck && pnpm check`
2. 실제 데이터로 빌드한다. 프로젝트 ID는 공개 값이다.
   ```
   NEXT_PUBLIC_SANITY_PROJECT_ID=cygqea4y pnpm build
   ```
   `/[locale]/...`과 `/studio`가 모두 `●`여야 한다. `ƒ`는 `/api/*`뿐이다. 다른 화면이 `ƒ`가 됐으면 요청마다 함수가 돌게 된 것이니 원인을 찾아 되돌린다.
3. `pnpm start -p 3333`으로 띄운다. 관리 화면은 3333번 포트에서만 Sanity에 연결된다.
4. 바꾼 화면을 `/ko`와 `/ja`, 폭 1280px와 390px로 캡처해서 본다. `agent-browser`가 있으면 그것으로, 실행 파일은 `~/.cache/ms-playwright/` 아래 Chromium을 쓴다.
5. 주소·메타 태그를 건드렸으면 `curl`로 `og:image`, `canonical`, 예전 주소 이동을 확인한다.
6. 직접 띄운 서버를 끈다.

`/api/apply`에 올바른 값을 보내면 실제 디스코드 채널로 알림이 간다. 꼭 필요할 때만, 이름에 `[테스트]`를 붙여 한 번만 보낸다.

배포 뒤에는 https://seowol-site.vercel.app 에서 바뀐 화면을 다시 확인한다.
