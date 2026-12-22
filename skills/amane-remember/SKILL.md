---
name: amane-remember
description: "Use only when explicitly asked to remember, correct, or remove durable project knowledge in Amane CONTEXT.md."
---

Require an explicit request or confirmation of the specific knowledge. Never infer permission from solving a task.

Reuse this session's resolution for the current repository. If unknown and the resolver is available, run `node "$HOME/.agents/skills/amane-init/scripts/resolve.mjs" --instructions` from the worktree (use the configured installation path). Only on `ready`, use `root` and follow `instructionsText` if present. Team rules take priority.

Report `invalid`, `missing` or `error`. Without a ready context, including when the resolver is unavailable, continue without personal persistence. Never auto-initialize, scan for or guess a context path, or put personal documents in the checkout.

Write only to the external project's `CONTEXT.md`. If persistence is unavailable, explain why and provide only a draft in chat. Suggest installing amane-init if the resolver is missing or initializing an unconfigured project.

Read existing entries before editing. Save only confirmed, reusable facts such as operational pitfalls, persistent constraints and verified commands. Exclude secrets, private samples, transient progress and speculative explanations. For a shared context, identify the relevant repository.

Use concise Chinese entries under English headings such as `## Conventions`, `## Commands` or `## Pitfalls` by default. Include a relative source path or verification step when useful. Merge duplicates, replace outdated facts in place and ask about unresolved contradictions. Preserve unrelated text. Create the file only for the first actual entry. Report the path and the change.
