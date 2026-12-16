# @daracl/lint-config

Daracl 프로젝트 공통 lint 설정입니다.

- **ESLint** (flat config, ESLint 10): JS / TS / HTML / Vue. 코드 포맷은 `@stylistic` 이 맡는다(Prettier 미사용)
- **Stylelint** (Stylelint 18): CSS / SCSS / `.vue` 의 `<style>`. 클래스명은 kebab-case 또는 BEM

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
import { createBase, createVue, commonRules, tsRules, vueRules } from "@daracl/lint-config/eslint";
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

```bash
pnpm publish   # publishConfig.access = public
```
