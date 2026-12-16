# @daracl/lint-config

Daracl 프로젝트 공통 lint 설정입니다.

- **ESLint** (flat config, ESLint 10): JS / TS / HTML / Vue. 코드 포맷은 `@stylistic` 이 맡는다(Prettier 미사용)
  - import 정리: 안 쓰는 import 삭제, 중복 합치기, 순서 정렬(type → Node 내장 → 외부 패키지 → 내부 → 상대 경로). 모두 `--fix` 로 고쳐진다
  - 버그 방지: `eqeqeq`(`== null` 은 허용), `no-eval`, `no-throw-literal`, `array-callback-return` 등
- **Stylelint** (Stylelint 18): CSS / SCSS / `.vue` 의 `<style>`. 클래스명은 kebab-case 또는 BEM
  - `stylelint-disable` 주석: 필요 없는 것과 없는 규칙을 가리키는 것은 오류, 이유(`-- 설명`)가 없는 것은 경고

## 설치

```bash
pnpm add -D @daracl/lint-config eslint stylelint
# 로컬 개발: "@daracl/lint-config": "link:F:/09.opensource/daracl/lint-config"
```

플러그인과 공유 설정(typescript-eslint, eslint-plugin-vue, stylelint-config-standard 등)은 이 패키지가 함께 설치합니다.
쓰는 프로젝트에는 `eslint`, `stylelint`(필요할 때 `typescript`)만 있으면 됩니다.

## ESLint

```js
// eslint.config.js
import daracl from "@daracl/lint-config/eslint";

export default daracl(
  {
    ignores: ["types/auto/**"]
  },
  // 프로젝트 전용 설정은 뒤에 덧붙인다
  { rules: { "no-console": "warn" } }
);
```

### 옵션

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| `vue` | `true` | `.vue` 검사 |
| `html` | `true` | `.html` 검사(@html-eslint) |
| `autoImport` | `true` | unplugin-auto-import 사용 시 `.vue` 의 `no-undef` 를 끈다(vue-tsc 가 검사) |
| `ignores` | `[]` | 추가 제외 경로. `**/dist/**`, `**/coverage/**` 는 항상 제외 |
| `browser` | `["src/**", "public/**"]` | 브라우저 전역 변수를 쓰는 경로 |
| `node` | `["*.{js,mjs,cjs,ts,mts,cts}", "scripts/**"]` | Node 전역 변수를 쓰는 경로 |
| `format` | 아래 표 | 코드 포맷 값. script(@stylistic), template(vue/*), html 에 같이 적용 |

`format` 은 `@stylistic` `configs.customize()` 옵션을 그대로 받습니다.

| 키 | 기본값 | 예 |
| --- | --- | --- |
| `indent` | `2` | `4`, `"tab"` |
| `quotes` | `"double"` | `"single"` |
| `semi` | `true` | `false` |
| `commaDangle` | `"never"` | `"always-multiline"` |
| `braceStyle` | `"1tbs"` | `"stroustrup"` |
| `arrowParens` | `false`(인자 하나면 괄호 생략) | `true`(항상 괄호) |
| `quoteProps` | `"consistent-as-needed"` | `"as-needed"` |

### 부분만 쓰기

```js
import { createBase, createVue, commonRules, importRules, tsRules, vueRules } from "@daracl/lint-config/eslint";
```

### 안 쓰는 변수 규칙

안 쓰는 import / 변수는 `unused-imports/no-unused-imports`, `unused-imports/no-unused-vars` 가 검사한다.
`no-unused-vars`, `@typescript-eslint/no-unused-vars` 는 꺼져 있으므로, 옵션을 바꾸거나 주석으로 끌 때는 `unused-imports/*` 이름을 쓴다.

```js
// 이름이 _ 로 시작하면 검사하지 않는다
const _unused = 1;
// eslint-disable-next-line unused-imports/no-unused-vars
const temp = 2;
```

import 정렬을 끄려면:

```js
export default daracl({}, { rules: { "perfectionist/sort-imports": "off" } });
```

## Stylelint

```js
// stylelint.config.mjs
export default {
  extends: ["@daracl/lint-config/stylelint"],
  rules: {
    // 프로젝트 전용 규칙
  }
};
```

## package.json 예시

```json
{
  "scripts": {
    "lint": "eslint . && stylelint \"src/**/*.{css,scss,vue}\"",
    "lint:fix": "eslint . --fix && stylelint \"src/**/*.{css,scss,vue}\" --fix"
  },
  "lint-staged": {
    "*.{js,mjs,cjs,ts,tsx,mts,cts,vue,html}": "eslint --fix",
    "*.{css,scss,vue}": "stylelint --fix"
  }
}
```

## VSCode

```jsonc
{
  "prettier.enable": false,
  "editor.formatOnSave": false,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit",
    "source.fixAll.stylelint": "explicit"
  },
  "eslint.validate": ["javascript", "typescript", "vue", "html"],
  "stylelint.validate": ["css", "scss", "vue"]
}
```

## 버전 규칙

- 규칙을 새로 켜거나 `warn` → `error` 로 올리면 minor 이상, 오류 수정만 patch
- 쓰는 프로젝트는 정확한 버전으로 고정하고 각자 시점에 올린다

## 배포

배포는 GitHub Actions(`.github/workflows/publish-npm.yml`)가 합니다.
`master` 에 push 될 때 `package.json` 의 `version` 이 이전 커밋과 다르면 `pnpm verify` 후 npm 에 올립니다.

```bash
pnpm verify              # lint + 설정 동작 테스트 + 배포 파일 목록 확인
pnpm publish:dry         # 실제로 올리지 않고 배포 과정만 확인

pnpm release:patch       # 0.0.1 -> 0.0.2 : 오류 수정
pnpm release:minor       # 0.0.1 -> 0.1.0 : 규칙 추가 / warn -> error 등 쓰는 쪽 결과가 바뀌는 변경
pnpm release:major       # 0.0.1 -> 1.0.0 : 옵션 이름 변경, ESLint / Stylelint 메이저 업그레이드
```

- `release:*` 는 버전을 올려 `chore: release vX.Y.Z` 커밋과 `vX.Y.Z` 태그를 만들고 push 한다. 그러면 워크플로가 배포한다. 작업 트리가 깨끗해야 한다
- 로컬에서 직접 `pnpm publish` 하지 않는다(워크플로가 같은 버전을 다시 올리려다 실패한다)

### 워크플로 인증 설정(처음 한 번)

- 기본은 npm Trusted Publishing(OIDC): npmjs.com 의 패키지 설정 > Trusted Publisher 에 GitHub `daracl/lint-config`, 워크플로 `publish-npm.yml` 을 등록한다
- Trusted Publishing 은 패키지가 npm 에 있어야 등록할 수 있으므로, 첫 배포는 토큰 방식으로 한다:
  저장소 Settings > Variables 에 `NPM_AUTH_MODE=token`, Secrets 에 `NPM_TOKEN`(npm Automation 토큰)을 넣는다.
  첫 배포 뒤 Trusted Publisher 를 등록하고 `NPM_AUTH_MODE` 변수를 지우면 OIDC 로 바뀐다
