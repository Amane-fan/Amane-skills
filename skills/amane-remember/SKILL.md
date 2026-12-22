---
name: amane-remember
description: "Use only when explicitly asked to remember, correct, or remove durable project knowledge in Amane CONTEXT.md."
---

Require an explicit request or confirmation of the specific knowledge. Never infer permission from solving a task.

Reuse this repository's context. If unknown, check `git config --local --get-all ai.context` once in Git. For a single safe directory name, use `~/.ai-context/<name>/` and read its `AGENTS.md` if present. Team rules take priority.

Write only to the external project's `CONTEXT.md`. If unconfigured, offer a draft in chat and mention amane-init. If access is blocked, explain what is missing and keep the draft in chat.

Read existing entries before editing. Save only confirmed, reusable facts such as operational pitfalls, persistent constraints and verified commands. Exclude secrets, private samples, transient progress and speculative explanations. For a shared context, identify the relevant repository.

Use concise Chinese entries under English headings such as `## Conventions`, `## Commands` or `## Pitfalls` by default. Include a relative source path or verification step when useful. Merge duplicates, replace outdated facts in place and ask about unresolved contradictions. Preserve unrelated text. Create the file only for the first actual entry. Report the path and the change.
