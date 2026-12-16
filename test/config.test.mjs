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

test("globals 재export", async () => {
  const { default: globals } = await import("@daracl/lint-config/globals");
  assert.ok("describe" in globals.jest);
});
