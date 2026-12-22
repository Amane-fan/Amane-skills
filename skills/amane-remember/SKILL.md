---
name: amane-remember
description: "Use only when explicitly asked to remember, correct, or remove durable project knowledge in Amane CONTEXT.md."
---

Require an explicit request or confirmation of the specific knowledge. Never infer permission from solving a task.

Reuse the session's Amane context for this repository. If unknown, in a Git worktree check `git config --local --get ai.context` once. Only accept a single plain project name (letters, numbers, underscore, internal dots or hyphens), never a path. Under `~/.ai-context/<name>/`, read personal `AGENTS.md` if present and consult relevant `CONTEXT.md` entries on demand. Respect team rules first. Keep personal artifacts outside the checkout. Default to Chinese prose with English document keys and section headings.

Without a configured context, offer a draft in chat and mention amane-init. Otherwise read the existing `CONTEXT.md` before editing. Save only confirmed, reusable facts such as operational pitfalls, persistent constraints and verified commands. Exclude secrets, private samples, transient progress and speculative explanations. For a shared context, identify the relevant repository.

Use concise entries under relevant English headings such as `## Conventions`, `## Commands` or `## Pitfalls`. Include a relative source path or verification step when useful. Merge duplicates, replace outdated facts in place and ask about unresolved contradictions. Preserve unrelated text. Create the file only for the first actual entry. Report the path and the change.
