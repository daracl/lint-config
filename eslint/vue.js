// ESLint Vue 설정: .vue 파일 규칙(공통 규칙은 eslint/base.js)
// <style> 블록은 stylelint(@daracl/lint-config/stylelint) 가 검사한다.
import js from "@eslint/js";
import vue from "eslint-plugin-vue";
import { defineConfig } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";
import vueParser from "vue-eslint-parser";
import { commonRules, defaultBrowserFiles, importPlugins, tsRules } from "./base.js";
import { createStylistic, createVueTemplateRules } from "./format.js";

// 컴포넌트 작성 규칙
export const vueRules = {
  // 블록 순서: script -> template -> style
  "vue/block-order": ["error", { order: ["script", "template", "style"] }],
  "vue/attributes-order": "off",
  "vue/multi-word-component-names": "off",
  "vue/no-v-html": "off",
  "vue/require-default-prop": "off",
  "vue/require-prop-types": "off",
  "vue/max-attributes-per-line": "off",
  "vue/singleline-html-element-content-newline": "off",
  "vue/multiline-html-element-content-newline": "off",
  "vue/html-self-closing": "off",
  "vue/component-name-in-template-casing": ["error", "PascalCase"],
  "vue/component-options-name-casing": ["error", "PascalCase"],
  "vue/custom-event-name-casing": ["error", "camelCase"],
  "vue/define-macros-order": ["error", { order: ["defineOptions", "defineProps", "defineEmits", "defineSlots"] }],
  "vue/dot-location": ["error", "property"],
  "vue/html-comment-content-spacing": ["error", "always", { exceptions: ["-"] }],
  "vue/no-unused-refs": "error",
  "vue/prefer-separate-static-class": "error",
  // template 안의 식에도 script 와 같은 기준을 적용한다
  "vue/eqeqeq": ["error", "smart"],
  "vue/object-shorthand": ["error", "always", { avoidQuotes: true, ignoreConstructors: false }],
  "vue/prefer-template": "error",
  "vue/no-irregular-whitespace": "error",
  // :foo="'bar'" -> foo="bar", {{ "text" }} -> text
  "vue/no-useless-v-bind": "error",
  "vue/no-useless-mustaches": "error",
  // :v-if="..." 같은 오타
  "vue/no-restricted-v-bind": ["error", "/^v-/"],
  "vue/padding-line-between-blocks": ["error", "always"]
};

/** 경로 glob 과 .vue 확장자를 함께 만족하는 파일(flat config 의 중첩 배열 = AND) */
function vueGlobs(patterns) {
  return patterns.map(p => [p, "**/*.vue"]);
}

/**
 * @param {object} [options]
 * @param {Partial<import("./format.js").defaultFormat>} [options.format] 포맷 값
 * @param {string[]} [options.browser] 브라우저 전역 변수를 쓰는 디렉터리 glob
 * @param {boolean} [options.autoImport] unplugin-auto-import 사용 여부(true 면 no-undef 를 끄고 vue-tsc 에 맡긴다)
 */
export function createVue({ format, browser = defaultBrowserFiles, autoImport = true } = {}) {
  const browserVue = vueGlobs(browser);
  return defineConfig(
    {
      files: ["**/*.vue"],
      plugins: importPlugins,
      extends: [js.configs.recommended, tseslint.configs.recommended, vue.configs["flat/recommended"], createStylistic(format)],
      languageOptions: {
        parser: vueParser,
        parserOptions: { parser: tseslint.parser, extraFileExtensions: [".vue"], sourceType: "module" }
      },
      rules: {
        ...commonRules,
        ...tsRules,
        ...vueRules,
        ...createVueTemplateRules(format),
        // Vite auto-import 로 들어오는 이름은 vue-tsc 가 검사한다
        ...(autoImport ? { "no-undef": "off" } : {})
      }
    },
    browserVue.length ? { files: browserVue, languageOptions: { globals: globals.browser } } : []
  );
}

export default createVue();
