# @daracl/lint-config (Claude Code)

프로젝트 공통 지침은 `AGENTS.md` 가 기준이다. 내용은 거기에만 쓰고 이 파일에는 Claude Code 전용 사항만 둔다.

@AGENTS.md

## 하네스(.claude/)

- `.claude/settings.json`: 검증 명령은 허용, 버전 올리기는 확인, publish 는 차단. Write / Edit 뒤에 `.claude/hooks/lint-file.mjs` 가 고친 JS 파일을 `eslint --fix` 한다
- `.claude/skills/rule-change`: 규칙 변경 작업 절차
- Write / Edit 로 고친 JS 파일은 훅이 자동으로 포맷하므로 `pnpm lint:fix` 를 따로 돌릴 필요는 없다
