# AGENTS.md

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 0. 沟通语言

- 一律使用**简体中文**回答。
- 代码、标识符、命令、日志等技术内容保持原文，不做翻译。

## 强制规范：任务结束前推送到 GitHub

- 每次 AI 任务只要新增、修改、删除或重命名了项目文件（包括文档和配置），就必须在任务结束前完成验证、Git 提交和 GitHub 推送。
- 只提交本次任务相关的改动。排除无关改动、密钥、凭据、用户数据及临时构建产物。
- 默认推送到 GitHub `origin` 上与当前工作分支同名的分支。用户指定目标分支时以用户要求为准。禁止强制推送。
- 推送后核对远端分支已包含本次提交，并在最终回复中报告分支和提交号。推送失败时排查并重试，仍被阻塞时明确说明原因及尚未推送的提交。

## 强制规范：使用统一设计的 UI 组件

- 所有应用自有页面、工具栏、弹窗和表单必须使用项目设计的 UI 组件，禁止直接展示浏览器或操作系统的默认控件外观。
- 禁止原生下拉框（`select`、`datalist`）、原生校验气泡及 `alert`、`confirm`、`prompt`。下拉选择统一复用 `Choice`，弹窗、输入、文件选择和提示使用统一的自定义样式与交互。
- 保留语义、焦点、键盘操作和无障碍支持。文件访问和窗口管理等系统能力由设计组件触发。验收时检查弹层遮挡、边界、滚动和键盘操作。

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.
