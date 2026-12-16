// PostToolUse 훅: Claude 가 고친 JS 파일을 ESLint 로 자동 수정하고, 남은 오류는 Claude 에게 돌려준다.
// 훅 입력(JSON)은 stdin 으로 들어온다. 종료 코드 2 면 stderr 내용이 Claude 에게 전달된다.
import { isAbsolute, relative, resolve } from "node:path";
import { ESLint } from "eslint";

const root = resolve(import.meta.dirname, "../..");

let input = "";
for await (const chunk of process.stdin) input += chunk;

let payload = {};
try {
  payload = JSON.parse(input);
} catch {
  // 입력이 없거나 JSON 이 아니면 할 일이 없다
}

const file = payload.tool_input?.file_path ?? payload.tool_response?.filePath;
const rel = file ? relative(root, resolve(root, file)) : "";
// 저장소 밖, node_modules, JS 가 아닌 파일은 건너뛴다
const skip = !rel || rel.startsWith("..") || isAbsolute(rel) || rel.split(/[\\/]/).includes("node_modules") || !/\.(?:js|mjs|cjs)$/.test(rel);

if (!skip) {
  const eslint = new ESLint({ cwd: root, fix: true });
  if (!await eslint.isPathIgnored(rel)) {
    const results = await eslint.lintFiles([rel]);
    await ESLint.outputFixes(results);
    const errors = results.flatMap(r => r.messages.filter(m => m.severity === 2).map(m => `${rel}:${m.line}:${m.column} ${m.ruleId ?? "parse"} ${m.message}`));
    if (errors.length > 0) {
      console.error(`ESLint 오류가 남아 있습니다(자동 수정 불가):\n${errors.join("\n")}`);
      process.exitCode = 2;
    }
  }
}
