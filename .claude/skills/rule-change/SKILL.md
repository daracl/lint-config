---
name: rule-change
description: ESLint / Stylelint 규칙을 추가, 제거, 완화, 강화하거나 옵션을 바꿀 때 쓰는 절차. "규칙 추가", "규칙 꺼줘", "warn 을 error 로", "format 옵션 추가" 같은 요청에 사용한다.
---

# 규칙 변경 절차

1. **넣을 곳을 고른다**
   - JS / TS 공통: `eslint/base.js` 의 `commonRules`, import 관련: `importRules`, TS 전용: `tsRules`
   - `.vue`: `eslint/vue.js` 의 `vueRules`
   - 포맷 값(들여쓰기, 따옴표 등): `eslint/format.js`. script / template / html 세 곳에 같은 값이 적용되는지 확인한다
   - CSS 공통: `stylelint/index.js` 의 `commonRules`, SCSS 전용: `scssRules`
2. **규칙이 실제로 있는지 확인한다.** 설치된 플러그인 버전에서 이름이나 옵션이 바뀌었을 수 있다. `node_modules` 의 규칙 파일이나 문서로 확인하고 기억에 의존하지 않는다
3. **테스트를 추가한다.** `test/config.test.mjs` 에 걸려야 하는 코드와 통과해야 하는 코드를 한 쌍으로 넣는다(`eslintRules`, `stylelintRules` 도우미 사용)
4. **이 저장소 코드가 새 규칙에 걸리는지 본다.** `pnpm lint` 가 실패하면 `pnpm lint:fix` 후 남은 것을 고친다
5. **README 를 고친다.** 옵션 표, `format` 키 표, 예시가 바뀌었으면 같이 고친다
6. **`pnpm verify` 를 통과시킨다**
7. **버전 분류를 알려준다(버전은 올리지 않는다).** 보고할 때 이 변경이 patch / minor / major 중 무엇인지와 이유를 적는다
   - patch: 오류 수정, 규칙 결과가 바뀌지 않는 정리
   - minor: 규칙을 새로 켬, `warn` → `error`, 쓰는 프로젝트의 lint 결과가 바뀌는 모든 변경
   - major: 옵션 이름 / 형태 변경, ESLint / Stylelint 메이저 업그레이드
