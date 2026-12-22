---
name: amane-plan
description: "Turn a requirement, discussion, issue or existing spec into an implementation plan with independently verifiable steps. Use for planning before coding."
---

Reuse this session's resolution for the current repository. If unknown and the resolver is available, run `node "$HOME/.agents/skills/amane-init/scripts/resolve.mjs" --instructions` from the worktree (use the configured installation path). Only on `ready`, use `root` and follow `instructionsText` if present. Team rules take priority.

Report `invalid`, `missing` or `error`. Without a ready context, including when the resolver is unavailable, continue without personal persistence. Never auto-initialize, scan for or guess a context path, or put personal documents in the checkout.

1. Reuse the discussion and read the referenced material. Check code, tests, public interfaces and relevant constraints in the external `CONTEXT.md` if available. Ask only about decisions that materially affect scope, behavior or testing. Suggest grill-me if substantial product questions remain.
2. For persistent work use the external `tasks/<short-kebab-slug>/`. Prefer the specified task. Otherwise match by directory and plan title, clarifying ambiguous matches. Read existing documents before updating them. Never reuse an unrelated directory. For chat-only requests, missing context or blocked writes, give the plan in chat. If persistence is needed, suggest installing amane-init for a missing resolver or initializing an unconfigured project.
3. Slice by observable behavior across layers. Start with a thin end-to-end path. Each slice should fit a fresh session, specify how to verify it and list only real blockers. For a mechanical migration, introduce compatibility, migrate in batches, then remove the old path.
4. Use the [plan template](references/plan.md) for the task's `PLAN.md` (steps, status, verification). For substantial requirements or decisions, add `SPEC.md` using the [spec template](references/spec.md). For simple fixes keep the goal in PLAN.md. Default to Chinese prose and English headings and keys. Preserve existing progress and user edits.
5. State scope, open questions and document paths. Wait for approval before implementation unless the user already authorized it. Never put personal plans in the checkout. No code edits, tracker publication or Git commits during planning.
