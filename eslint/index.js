// @daracl/lint-config ESLint 진입점
//
// eslint.config.js
//   import daracl from "@daracl/lint-config/eslint";
//   export default daracl({ ignores: ["types/auto/**"] });
import { defineConfig, globalIgnores } from "eslint/config";
import { createBase } from "./base.js";
import { createVue } from "./vue.js";

export { commonRules, createBase, importPlugins, importRules, jsFiles, tsFiles, tsRules, unusedVarsOptions } from "./base.js";
export { createStylistic, createVueTemplateRules, defaultFormat } from "./format.js";
export { createVue, vueRules } from "./vue.js";

/** 항상 제외하는 경로 */
export const defaultIgnores = ["**/dist/**", "**/coverage/**"];

/**
 * @param {object} [options]
 * @param {boolean} [options.vue] .vue 검사 여부(기본 true)
 * @param {boolean} [options.html] .html 검사 여부(기본 true)
 * @param {boolean} [options.autoImport] unplugin-auto-import 사용 여부(기본 true, .vue 의 no-undef 를 끈다)
 * @param {string[]} [options.ignores] 추가로 제외할 경로
 * @param {string[]} [options.browser] 브라우저 전역 변수를 쓰는 파일 glob(기본 src/**, public/**)
 * @param {string[]} [options.node] Node 전역 변수를 쓰는 파일 glob(기본 루트 설정 파일, scripts/**)
 * @param {Partial<import("./format.js").defaultFormat>} [options.format] 포맷 값(indent, quotes, semi, commaDangle, braceStyle)
 * @param {...import("eslint").Linter.Config | import("eslint").Linter.Config[]} overrides 프로젝트 전용 설정(마지막에 덧붙인다)
 */
export default function daracl(options = {}, ...overrides) {
  const { vue = true, html = true, autoImport = true, ignores = [], browser, node, format } = options;
  return defineConfig(
    globalIgnores([...defaultIgnores, ...ignores]),
    createBase({ format, browser, node, html }),
    vue ? createVue({ format, browser, autoImport }) : [],
    ...overrides
  );
}
