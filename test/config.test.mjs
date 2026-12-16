// 배포 전 검사: 설정을 실제 ESLint / Stylelint 로 불러와 대표 규칙이 동작하는지 확인한다.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ESLint } from "eslint";
import stylelint from "stylelint";
import daracl from "../eslint/index.js";
import stylelintConfig from "../stylelint/index.js";

/** 코드 한 조각을 lint 해서 걸린 규칙 id 목록을 돌려준다 */
async function eslintRules(code, filePath, options) {
  const eslint = new ESLint({ overrideConfigFile: true, overrideConfig: daracl(options), cwd: import.meta.dirname });
  const [result] = await eslint.lintText(code, { filePath });
  const fatal = result.messages.find(m => m.fatal);
  assert.equal(fatal, undefined, fatal?.message);
  return result.messages.map(m => m.ruleId);
}

async function stylelintRules(code, codeFilename) {
  const { results } = await stylelint.lint({ code, codeFilename, config: stylelintConfig, configBasedir: import.meta.dirname });
  return results[0].warnings.map(w => w.rule);
}

test("TS: 기본 포맷(큰따옴표, 세미콜론, 끝 쉼표 없음)", async () => {
  const rules = await eslintRules("const a = 'x'\nexport const b = [a,]\n", "src/a.ts");
  assert.ok(rules.includes("@stylistic/quotes"));
  assert.ok(rules.includes("@stylistic/semi"));
  assert.ok(rules.includes("@stylistic/comma-dangle"));
});

test("TS: 올바른 코드는 통과", async () => {
  const rules = await eslintRules("import type { A } from \"./a\";\n\nexport const b: A = { x: [1, 2] };\n", "src/a.ts");
  assert.deepEqual(rules, []);
});

test("format 옵션: 작은따옴표 + 끝 쉼표", async () => {
  const format = { quotes: "single", commaDangle: "always-multiline" };
  const ok = await eslintRules("export const a = [\n  'x',\n];\n", "src/a.ts", { format });
  assert.deepEqual(ok, []);
  const bad = await eslintRules("export const a = [\n  \"x\"\n];\n", "src/a.ts", { format });
  assert.ok(bad.includes("@stylistic/quotes"));
  assert.ok(bad.includes("@stylistic/comma-dangle"));
});

test("버그 방지 규칙: eqeqeq, no-eval, no-throw-literal", async () => {
  const rules = await eslintRules("export function f(a, b) {\n  if (a == b) eval(\"1\");\n  throw \"x\";\n}\n", "src/a.js");
  assert.ok(rules.includes("eqeqeq"));
  assert.ok(rules.includes("no-eval"));
  assert.ok(rules.includes("no-throw-literal"));
  // smart: null 비교는 허용
  assert.deepEqual(await eslintRules("export const f = a => a == null;\n", "src/a.js"), []);
});

test("코드 정리 규칙: object-shorthand, prefer-template", async () => {
  const rules = await eslintRules("const a = \"x\";\nexport const b = { a: a, c: a + \"y\" + a };\n", "src/a.ts");
  assert.ok(rules.includes("object-shorthand"));
  assert.ok(rules.includes("prefer-template"));
});

test("import: 안 쓰는 import, 중복, 순서", async () => {
  const unused = await eslintRules("import { a, b } from \"./a\";\n\nexport const c = a;\n", "src/a.ts");
  // import 는 unused-imports 만 보고한다(중복 보고 없음)
  assert.deepEqual(unused, ["unused-imports/no-unused-imports"]);
  const vars = await eslintRules("const a = 1;\nconst _b = 2;\n", "src/a.ts");
  assert.deepEqual(vars, ["unused-imports/no-unused-vars"]);
  const order = await eslintRules("import { b } from \"./b\";\nimport { z, a } from \"./a\";\nimport { c } from \"./b\";\nexport const d = [a, b, c, z];\n", "src/a.ts");
  assert.ok(order.includes("perfectionist/sort-imports"));
  assert.ok(order.includes("perfectionist/sort-named-imports"));
  assert.ok(order.includes("import/no-duplicates"));
  assert.ok(order.includes("import/newline-after-import"));
  const ok = await eslintRules("import type { T } from \"./t\";\nimport { readFile } from \"node:fs\";\nimport { ref } from \"vue\";\nimport { a, z } from \"./a\";\n\nexport const d: T = [a, z, ref, readFile];\n", "src/a.ts");
  assert.deepEqual(ok, []);
});

test("Vue: template 식 규칙과 script setup 의 import", async () => {
  const bad = "<script setup lang=\"ts\">\nimport { ref } from \"vue\";\nimport Used from \"./Used.vue\";\nimport Unused from \"./Unused.vue\";\n\nconst a = ref(1);\n</script>\n<template>\n  <Used :title=\"'x'\" :v-if=\"a == 1\">{{ \"text\" }}</Used>\n</template>\n";
  const rules = await eslintRules(bad, "src/A.vue");
  for (const id of ["vue/eqeqeq", "vue/no-useless-v-bind", "vue/no-useless-mustaches", "vue/no-restricted-v-bind", "vue/padding-line-between-blocks", "unused-imports/no-unused-imports"]) {
    assert.ok(rules.includes(id), id);
  }
  // template 에서만 쓰는 import 는 안 쓰는 것으로 보지 않는다
  assert.equal(rules.filter(r => r === "unused-imports/no-unused-imports").length, 1);
  const ok = "<script setup lang=\"ts\">\nimport { ref } from \"vue\";\nimport Used from \"./Used.vue\";\n\nconst a = ref(1);\n</script>\n\n<template>\n  <Used v-if=\"a === 1\" title=\"x\">text</Used>\n</template>\n";
  assert.deepEqual(await eslintRules(ok, "src/A.vue"), []);
});

test("Vue: block-order 와 template 포맷", async () => {
  const code = "<template>\n  <div :class='a'>{{ a }}</div>\n</template>\n\n<script setup lang=\"ts\">\nconst a = \"x\";\n</script>\n";
  const rules = await eslintRules(code, "src/A.vue");
  assert.ok(rules.includes("vue/block-order"));
  assert.ok(rules.includes("vue/html-quotes"));
});

test("vue: false 면 .vue 는 검사하지 않는다", async () => {
  const eslint = new ESLint({ overrideConfigFile: true, overrideConfig: daracl({ vue: false }), cwd: import.meta.dirname });
  // 맞는 설정이 없는 파일은 ESLint 가 무시 대상으로 본다
  assert.equal(await eslint.isPathIgnored("src/A.vue"), true);
  assert.equal(await eslint.isPathIgnored("src/a.ts"), false);
});

test("HTML: 들여쓰기 검사", async () => {
  const rules = await eslintRules("<!DOCTYPE html>\n<html>\n<head>\n<title>t</title>\n</head>\n</html>\n", "index.html");
  assert.ok(rules.includes("html/indent"));
});

test("전역 변수: src 는 browser, 루트 설정 파일은 node", async () => {
  assert.deepEqual(await eslintRules("console.log(window.location);\n", "src/a.ts"), []);
  assert.deepEqual(await eslintRules("console.log(process.env.X);\n", "vite.config.mjs"), []);
});

test("Stylelint: BEM 허용, camelCase 클래스 거부", async () => {
  assert.deepEqual(await stylelintRules(".a-b__c-d--e {\n  color: red;\n}\n", "a.css"), []);
  assert.ok((await stylelintRules(".badClass {\n  color: red;\n}\n", "a.css")).includes("selector-class-pattern"));
});

test("Stylelint: SCSS 와 .vue <style lang=scss>", async () => {
  assert.deepEqual(await stylelintRules("$w: 1px;\n\n.a {\n  width: $w;\n  &__b {\n    margin: 0;\n  }\n}\n", "a.scss"), []);
  const vue = "<template>\n  <div style=\"width: 100%\" />\n</template>\n\n<style lang=\"scss\" scoped>\n.a {\n  margin: 0px;\n}\n</style>\n";
  assert.ok((await stylelintRules(vue, "A.vue")).includes("length-zero-no-unit"));
});

test("Stylelint: stylelint-disable 주석 검사", async () => {
  // 필요 없는 disable 은 오류
  const needless = await stylelintRules("/* stylelint-disable-next-line color-named -- 이유 */\n.a {\n  color: red;\n}\n", "a.css");
  assert.ok(needless.includes("--report-needless-disables"));
  // 이유 없는 disable 은 경고
  const { results } = await stylelint.lint({ code: ".a {\n  /* stylelint-disable-next-line length-zero-no-unit */\n  margin: 0px;\n}\n", codeFilename: "a.css", config: stylelintConfig, configBasedir: import.meta.dirname });
  assert.deepEqual(results[0].warnings.map(w => [w.rule, w.severity]), [["--report-descriptionless-disables", "warning"]]);
  // 이유를 적으면 통과
  assert.deepEqual(await stylelintRules(".a {\n  /* stylelint-disable-next-line length-zero-no-unit -- 외부 CSS 와 맞춤 */\n  margin: 0px;\n}\n", "a.css"), []);
});

test("globals 재export", async () => {
  const { default: globals } = await import("@daracl/lint-config/globals");
  assert.ok("describe" in globals.jest);
});
