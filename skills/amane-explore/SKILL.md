---
name: amane-explore
description: "Trace existing code paths, explain architecture, or investigate how a repository works. Read-only, including for unfamiliar projects."
---

Reuse this session's resolution for the current repository. If unknown and the resolver is available, run `node "$HOME/.agents/skills/amane-init/scripts/resolve.mjs" --instructions` from the worktree (use the configured installation path). Only on `ready`, use `root` and follow `instructionsText` if present. Team rules take priority.

Report `invalid`, `missing` or `error`. Without a ready context, including when the resolver is unavailable, continue without personal persistence. Never auto-initialize, scan for or guess a context path, or put personal documents in the checkout.

For project conventions or known pitfalls, consult relevant entries in the external `CONTEXT.md` if available. Otherwise work directly from the repository. Leave tasks and archives alone unless the question concerns them.

Start from the question and locate a concrete entry point. Follow calls, data transformations and side effects to the observable result. Check tests and configuration for exceptions. For broad questions, map the boundaries first and drill into the relevant path.

Cite file paths and symbols, distinguish verified behavior from inference, and name what would resolve uncertainty. Use a small diagram when it clarifies the flow. Answer in Chinese by default, in chat only. Do not edit files, run mutating commands, initialize a project, or create a task. Suggest saving only durable discoveries.
