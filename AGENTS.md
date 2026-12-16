# @daracl/lint-config

Daracl 프로젝트 공통 lint 설정 패키지. 빌드 단계 없이 소스(`eslint/`, `stylelint/`)가 그대로 npm 에 배포된다.
사용법과 옵션 표는 `README.md` 가 기준이다.

## 구조

| 경로 | 역할 |
| --- | --- |
| `eslint/index.js` | 진입점. `daracl(options, ...extra)` 가 flat config 배열을 만든다 |
| `eslint/base.js` | JS / TS / HTML 규칙(`createBase`, `commonRules`, `importRules`, `tsRules`). import 플러그인은 `importPlugins` 한 객체를 JS / TS / Vue 설정이 같이 쓴다 |
| `eslint/vue.js` | `.vue` 규칙(`createVue`, `vueRules`) |
| `eslint/format.js` | 포맷 기본값. script(@stylistic) / template(vue/*) / html 이 같은 값을 쓴다 |
| `eslint/globals.js` | `globals` 재export(`@daracl/lint-config/globals`) |
| `stylelint/index.js` | CSS / SCSS / `.vue` `<style>` 설정 |
| `eslint.config.js` | 이 저장소 자신의 lint 설정(위 설정을 그대로 쓴다) |
| `test/config.test.mjs` | 설정을 실제 ESLint / Stylelint 로 불러와 대표 규칙이 동작하는지 확인 |

## 명령

```bash
pnpm lint          # 이 저장소 lint
pnpm lint:fix
pnpm test          # node --test (설정 동작 테스트)
pnpm verify        # lint + test + pack --dry-run. 작업을 끝내기 전에 반드시 통과시킨다
```

패키지 매니저는 pnpm 만 쓴다(`npm install`, `yarn` 금지).

## 작업 규칙

- **규칙을 바꾸면 테스트도 바꾼다.** 규칙을 켜거나 끄거나 옵션을 바꾸면 `test/config.test.mjs` 에 걸리는 예 / 통과하는 예를 추가한다
- **README 와 같이 고친다.** 옵션, `format` 키, export 경로가 바뀌면 `README.md` 의 표와 예시를 같이 고친다
- **export 를 추가하면** `package.json` 의 `exports` 와 `files` 를 확인한다. 배포되는 것은 `eslint/`, `stylelint/` 뿐이다
- **의존성 위치**: 쓰는 프로젝트에서 필요한 플러그인 / 공유 설정은 `dependencies` 에 정확한 버전으로 고정한다. `eslint`, `stylelint`, `typescript` 는 `peerDependencies` 다
- **Prettier 는 쓰지 않는다.** 포맷은 `@stylistic`(ESLint)이 맡는다. Prettier 나 `eslint-config-prettier` 를 추가하지 않는다
- Stylelint 의 `customSyntax` 는 문자열이 아니라 import 한 모듈을 넘긴다(쓰는 프로젝트 기준으로 찾지 않게 하려는 것)
- 코드 스타일은 이 패키지의 규칙을 따른다: 큰따옴표, 세미콜론, 끝 쉼표 없음, 인자 하나인 화살표 함수는 괄호 생략. 주석은 한국어
- JS 파일을 고친 뒤에는 `pnpm lint:fix` 로 포맷을 맞춘다(자동 수정 훅이 없는 도구 기준)

## 규칙 변경 절차

ESLint / Stylelint 규칙을 추가, 제거, 완화, 강화할 때는 `.claude/skills/rule-change/SKILL.md` 의 절차를 따른다(넣을 곳 선택 → 규칙 존재 확인 → 테스트 추가 → README 수정 → `pnpm verify` → 버전 분류 보고).

## 버전과 배포

- 버전 분류: 오류 수정만 patch / 규칙 추가, `warn` → `error` 등 쓰는 쪽 결과가 바뀌면 minor / 옵션 이름 변경, ESLint / Stylelint 메이저 업그레이드는 major
- 배포는 GitHub Actions(`.github/workflows/publish-npm.yml`)가 한다. `master` 에 push 될 때 `package.json` 의 `version` 이 이전 커밋과 다르면 배포된다
- **로컬에서 `pnpm publish` / `npm publish` 를 실행하지 않는다.** 버전 올리기(`pnpm release:*`, `pnpm version`)와 push 는 사용자가 요청했을 때만 한다
- 사용자가 요청하지 않았으면 `package.json` 의 `version` 을 건드리지 않는다(바뀐 채 `master` 에 push 되면 바로 배포된다)
