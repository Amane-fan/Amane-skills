---
name: amane-explore
description: "Trace existing code paths, explain architecture, or investigate how a repository works. Read-only, including for unfamiliar projects."
---

Reuse the session's Amane context for this repository. If unknown, in a Git worktree check `git config --local --get ai.context` once. Only accept a single plain project name (letters, numbers, underscore, internal dots or hyphens), never a path. Under `~/.ai-context/<name>/`, read personal `AGENTS.md` if present and consult relevant `CONTEXT.md` entries on demand. Respect team rules first. Keep personal artifacts outside the checkout. Default to Chinese prose with English document keys and section headings.

Work without initialization if unconfigured. Start from the question and locate a concrete entry point. Follow calls, data transformations and side effects to the observable result. Check tests and configuration for exceptions. For broad questions, map the boundaries first and drill into the relevant path.

Cite file paths and symbols, distinguish verified behavior from inference, and name what would resolve uncertainty. Use a small diagram when it clarifies the flow. Keep findings in chat. Do not edit files, run mutating commands, initialize a project, or create a task. Suggest saving only durable discoveries.
