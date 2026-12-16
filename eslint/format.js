// 코드 포맷 옵션: script(@stylistic) 와 Vue template(vue/*) 규칙을 같은 값으로 만든다.
import stylistic from "@stylistic/eslint-plugin";

/**
 * 기본 포맷 값. @stylistic `configs.customize()` 옵션을 그대로 받으므로
 * arrowParens(boolean), quoteProps("as-needed" | "consistent-as-needed" ...), jsx 등도 넘길 수 있다.
 */
export const defaultFormat = {
  indent: 2,
  quotes: "double",
  semi: true,
  commaDangle: "never",
  braceStyle: "1tbs"
};

/**
 * @param {Partial<typeof defaultFormat>} [format]
 * @returns {typeof defaultFormat}
 */
export function resolveFormat(format = {}) {
  return { ...defaultFormat, ...format };
}

/**
 * script 포맷 규칙(@stylistic)
 * @param {Partial<typeof defaultFormat>} [format]
 */
export function createStylistic(format) {
  const f = resolveFormat(format);
  const config = stylistic.configs.customize(f);
  return {
    ...config,
    rules: {
      ...config.rules,
      // TS 유니언 타입의 `type A\n  = | ...` 표기를 그대로 둔다
      "@stylistic/operator-linebreak": ["error", "before", { overrides: { "=": "ignore" } }]
    }
  };
}

/**
 * Vue template 포맷 규칙(script 포맷 값과 맞춤)
 * @param {Partial<typeof defaultFormat>} [format]
 */
export function createVueTemplateRules(format) {
  const f = resolveFormat(format);
  return {
    "vue/html-indent": ["error", f.indent],
    "vue/html-quotes": ["error", f.quotes === "single" ? "single" : "double"],
    "vue/block-tag-newline": ["error", { multiline: "always", singleline: "always" }],
    "vue/comma-dangle": ["error", f.commaDangle],
    "vue/brace-style": ["error", f.braceStyle, { allowSingleLine: true }],
    "vue/quote-props": ["error", "consistent-as-needed"],
    "vue/space-infix-ops": "error",
    "vue/space-unary-ops": ["error", { nonwords: false, words: true }],
    "vue/arrow-spacing": ["error", { after: true, before: true }],
    "vue/block-spacing": ["error", "always"],
    "vue/comma-spacing": ["error", { after: true, before: false }],
    "vue/comma-style": ["error", "last"],
    "vue/key-spacing": ["error", { afterColon: true, beforeColon: false }],
    "vue/keyword-spacing": ["error", { after: true, before: true }],
    "vue/operator-linebreak": ["error", "before"]
  };
}
