// @daracl/lint-config Stylelint 설정: CSS / SCSS / .vue 의 <style> 블록
//
// stylelint.config.mjs
//   export default { extends: ["@daracl/lint-config/stylelint"] };

// customSyntax 를 문자열로 주면 stylelint 가 쓰는 프로젝트 기준으로 찾으므로, 모듈을 직접 넘긴다
import postcssHtml from "postcss-html";
import postcssScss from "postcss-scss";

// BEM: block(-name)__element(-name)--modifier(-name)
export const bemPattern = "^[a-z][a-z0-9]*(?:-[a-z0-9]+)*(?:__[a-z0-9]+(?:-[a-z0-9]+)*)?(?:--[a-z0-9]+(?:-[a-z0-9]+)*)?$";

// 공통 완화 규칙
export const commonRules = {
  "selector-class-pattern": [bemPattern, { message: selector => `클래스 "${selector}" 는 kebab-case 또는 BEM(block__element--modifier) 형식이어야 합니다` }],
  "selector-id-pattern": null,
  "keyframes-name-pattern": null,
  // 빈 줄 규칙은 끈다
  "rule-empty-line-before": null,
  "comment-empty-line-before": null,
  "declaration-empty-line-before": null,
  "at-rule-empty-line-before": null,
  // 표기 방식만 다른 규칙
  "color-function-notation": null,
  "color-function-alias-notation": null,
  "alpha-value-notation": null,
  "media-feature-range-notation": null,
  "import-notation": null,
  "value-keyword-case": ["lower", { camelCaseSvgKeywords: true, ignoreKeywords: ["currentColor"], ignoreFunctions: ["v-bind"] }],
  "font-family-name-quotes": null,
  "no-descending-specificity": null,
  // Element Plus 등 vendor prefix 를 그대로 쓰는 경우
  "property-no-vendor-prefix": null,
  "value-no-vendor-prefix": null,
  "selector-no-vendor-prefix": null
};

// SCSS 규칙(.scss / .vue 의 <style lang="scss"> 공통)
export const scssRules = {
  ...commonRules,
  "scss/double-slash-comment-empty-line-before": null,
  "scss/load-partial-extension": null,
  "scss/dollar-variable-pattern": null,
  "scss/at-mixin-pattern": null,
  "scss/percent-placeholder-pattern": null
};

// extends 는 stylelint 가 이 파일 위치 기준으로 찾으므로 쓰는 프로젝트에 공유 설정을 설치할 필요가 없다
export default {
  extends: ["stylelint-config-standard", "stylelint-config-recommended-vue/scss"],
  // stylelint-disable 주석 검사: 필요 없는 것, 없는 규칙을 가리키는 것은 오류, 이유(-- 설명)가 없는 것은 경고
  reportNeedlessDisables: true,
  reportInvalidScopeDisables: true,
  reportDescriptionlessDisables: [true, { severity: "warning" }],
  rules: commonRules,
  overrides: [
    {
      files: ["**/*.scss"],
      extends: ["stylelint-config-standard-scss"],
      customSyntax: postcssScss,
      rules: scssRules
    },
    {
      // .vue 의 <style lang="scss">
      files: ["**/*.vue"],
      extends: ["stylelint-config-standard-scss", "stylelint-config-recommended-vue/scss"],
      customSyntax: postcssHtml,
      rules: scssRules
    }
  ]
};
