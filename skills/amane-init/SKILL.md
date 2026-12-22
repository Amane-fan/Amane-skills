---
name: amane-init
description: "Only on explicit request to run amane-init, link a Git repository to a personal Amane context shared by its worktrees."
---

Run only when explicitly asked. From inside the target worktree, run `node "<skill-dir>/scripts/init.mjs"` using the absolute path of [the bundled script](scripts/init.mjs). Pass an optional project name as one argument. Do not change into the skill directory.

- The script reuses the local binding or defaults to the checkout root's basename. For a first run in a linked worktree, prefer the main repository name. Confirm ambiguous targets.
- On a name collision, offer a distinct name or explicit sharing. Only after the user confirms the exact shared project, run with `--share <name>`. Never replace an existing binding.
- Report the resulting path in Chinese. If writing outside the workspace is blocked, describe the required access. Do not redirect files into the checkout.
- Do not scan the project, create knowledge or tasks, install hooks, or edit global instructions. Existing personal instructions must survive repeat runs.
