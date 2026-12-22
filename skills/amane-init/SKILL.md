---
name: amane-init
description: "Only on explicit request to run amane-init, link a Git repository to a personal Amane context shared by its worktrees."
---

Run only when explicitly asked. From inside the target worktree, run `node "<skill-dir>/scripts/init.mjs"` using the absolute path of [the bundled script](scripts/init.mjs). Pass an optional project name as one argument. Do not change into the skill directory.

- The script reuses the local binding or defaults to the checkout root's basename. For a first run in a linked worktree, prefer the main repository name. Confirm ambiguous targets.
- On a name collision, offer a distinct name or explicit sharing. Only after the user confirms the exact shared project, run with `--share <name>`. Never replace an existing binding.
- The script binds local `ai.context` to `~/.ai-context/<name>/`. It creates `tasks/` for active work, `archive/` for completed work and, only if missing, a personal `AGENTS.md` from the [project template](assets/project-instructions.md).
- On success, use the returned path for this repository for the rest of the session, even after an earlier missing lookup. Read its instructions and report the path in Chinese. If blocked, explain the required access. Never redirect files into the checkout.
- Do not scan the project, populate knowledge or tasks, install hooks, or edit global or existing personal instructions.
