// ESLint 기본 설정: JS / TS / HTML 과 공통 규칙(eslint/vue.js 에서도 쓴다)
import js from "@eslint/js";
import html from "@html-eslint/eslint-plugin";
import importLite from "eslint-plugin-import-lite";
import perfectionist from "eslint-plugin-perfectionist";
import unusedImports from "eslint-plugin-unused-imports";
import { defineConfig } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";
import { createStylistic, resolveFormat } from "./format.js";

export const jsFiles = "**/*.{js,mjs,cjs}";
export const tsFiles = "**/*.{ts,tsx,mts,cts}";

/** 브라우저 전역 변수를 쓰는 파일(기본값) */
export const defaultBrowserFiles = ["src/**", "public/**"];
/** Node 전역 변수를 쓰는 파일(기본값): 루트 설정 파일, scripts */
export const defaultNodeFiles = ["*.{js,mjs,cjs,ts,mts,cts}", "scripts/**"];

/** 안 쓰는 변수 검사 옵션(unused-imports/no-unused-vars 에 넘긴다) */
export const unusedVarsOptions = { args: "after-used", argsIgnorePattern: "^_", varsIgnorePattern: "^_", caughtErrors: "none", ignoreRestSiblings: true };

/** import 규칙이 쓰는 플러그인(JS / TS / Vue 설정이 같은 객체를 써야 한다) */
export const importPlugins = { "import": importLite, "perfectionist": perfectionist, "unused-imports": unusedImports };

// import 정리 규칙: 모두 --fix 로 고쳐진다
export const importRules = {
  // 안 쓰는 import 는 자동으로 지운다. 변수 검사는 unused-imports/no-unused-vars 가 맡는다(import 를 두 번 보고하지 않도록)
  "no-unused-vars": "off",
  "unused-imports/no-unused-imports": "error",
  "unused-imports/no-unused-vars": ["error", unusedVarsOptions],
  "import/first": "error",
  "import/no-duplicates": "error",
  "import/newline-after-import": ["error", { count: 1 }],
  // `import type { A }` 로 쓴다(@typescript-eslint/consistent-type-imports 의 separate-type-imports 와 맞춤)
  "import/consistent-type-specifier-style": ["error", "top-level"],
  // 정렬: type import -> Node 내장 -> 외부 패키지 -> 내부 경로 -> 상대 경로 -> side effect
  "perfectionist/sort-imports": ["error", {
    groups: [
      "type-import",
      ["type-parent", "type-sibling", "type-index", "type-internal"],
      "value-builtin",
      "value-external",
      "value-internal",
      ["value-parent", "value-sibling", "value-index"],
      "side-effect",
      "ts-equals-import",
      "unknown"
    ],
    newlinesBetween: "ignore",
    newlinesInside: "ignore",
    order: "asc",
    type: "natural"
  }],
  "perfectionist/sort-named-imports": ["error", { order: "asc", type: "natural" }],
  "perfectionist/sort-exports": ["error", { order: "asc", type: "natural" }],
  "perfectionist/sort-named-exports": ["error", { order: "asc", type: "natural" }]
};

// JS / TS / Vue script 공통 규칙
export const commonRules = {
  "no-console": "off",
  "no-debugger": "off",
  "symbol-description": "off",
  ...importRules,
  // 버그 방지
  "eqeqeq": ["error", "smart"],
  "no-eval": "error",
  "no-implied-eval": "error",
  "no-new-func": "error",
  "array-callback-return": "error",
  "no-self-compare": "error",
  "no-throw-literal": "error",
  "prefer-promise-reject-errors": "error",
  "no-sequences": "error",
  "no-extend-native": "error",
  "no-new-wrappers": "error",
  "default-case-last": "error",
  // 코드 정리(--fix 로 고쳐진다)
  "object-shorthand": ["error", "always", { avoidQuotes: true, ignoreConstructors: false }],
  "prefer-template": "error",
  "no-useless-rename": "error",
  "no-useless-return": "error",
  "no-useless-computed-key": "error",
  "no-unneeded-ternary": ["error", { defaultAssignment: false }],
  "no-unused-expressions": ["error", { allowShortCircuit: true, allowTaggedTemplates: true, allowTernary: true }],
  "no-use-before-define": "off",
  "no-template-curly-in-string": "error",
  // ESLint 10 recommended 에 새로 들어온 규칙: 커밋을 막지 않도록 경고로 둔다
  "no-useless-assignment": "warn",
  "preserve-caught-error": "warn"
};

// TS 규칙(.ts / .vue 의 <script lang="ts"> 공통)
export const tsRules = {
  "no-unused-expressions": "off",
  // unused-imports/no-unused-vars 가 맡는다
  "@typescript-eslint/no-unused-vars": "off",
  "@typescript-eslint/no-unused-expressions": commonRules["no-unused-expressions"],
  "@typescript-eslint/no-use-before-define": "off",
  "@typescript-eslint/no-explicit-any": "off",
  "@typescript-eslint/ban-ts-comment": ["error", { "ts-expect-error": "allow-with-description" }],
  "@typescript-eslint/consistent-type-imports": ["error", { disallowTypeAnnotations: false, fixStyle: "separate-type-imports", prefer: "type-imports" }]
};

/**
 * 경로 glob 과 JS/TS 확장자를 함께 만족하는 파일만 대상으로 한다(flat config 의 중첩 배열 = AND).
 * "**" 처럼 확장자 없는 glob 을 넘겨도 JSON / Markdown 이 검사 대상이 되지 않는다.
 */
export function scriptGlobs(patterns) {
  return patterns.map(p => [p, `**/*.{js,mjs,cjs,ts,tsx,mts,cts}`]);
}

/**
 * @param {object} [options]
 * @param {Partial<import("./format.js").defaultFormat>} [options.format] 포맷 값
 * @param {string[]} [options.browser] 브라우저 전역 변수를 쓰는 파일 glob
 * @param {string[]} [options.node] Node 전역 변수를 쓰는 파일 glob
 * @param {boolean} [options.html] index.html 등 HTML 검사 여부
 */
export function createBase({ format, browser = defaultBrowserFiles, node = defaultNodeFiles, html: withHtml = true } = {}) {
  const f = resolveFormat(format);
  return defineConfig(
    {
      files: [jsFiles],
      plugins: importPlugins,
      extends: [js.configs.recommended],
      rules: commonRules
    },
    {
      files: [tsFiles],
      plugins: importPlugins,
      extends: [js.configs.recommended, tseslint.configs.recommended],
      rules: { ...commonRules, ...tsRules }
    },
    // 실행 환경별 전역 변수
    browser.length ? { files: scriptGlobs(browser), languageOptions: { globals: globals.browser } } : [],
    node.length ? { files: scriptGlobs(node), languageOptions: { globals: globals.node } } : [],
    {
      files: [jsFiles, tsFiles],
      extends: [createStylistic(f)]
    },
    // HTML (index.html 등)
    withHtml
      ? {
          files: ["**/*.html"],
          plugins: { html },
          extends: ["html/recommended"],
          language: "html/html",
          rules: {
            "html/indent": ["error", f.indent],
            "html/quotes": ["error", f.quotes === "single" ? "single" : "double"],
            // <meta />, <link /> 처럼 빈 요소의 자체 닫힘을 허용한다
            "html/require-closing-tags": ["error", { selfClosing: "always" }],
            "html/no-extra-spacing-tags": "off"
          }
        }
      : []
  );
}

export default createBase();
