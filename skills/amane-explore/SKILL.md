---
name: amane-explore
description: "Trace existing code paths, explain architecture, or investigate how a repository works. Read-only, including for unfamiliar projects."
---

Reuse this repository's context. If unknown, check `git config --local --get-all ai.context` once in Git. For a single safe directory name, use `~/.ai-context/<name>/` and read its `AGENTS.md` if present. Team rules take priority.

For project conventions or known pitfalls, consult relevant entries in the external `CONTEXT.md` if available. Otherwise work directly from the repository. Leave tasks and archives alone unless the question concerns them.

Start from the question and locate a concrete entry point. Follow calls, data transformations and side effects to the observable result. Check tests and configuration for exceptions. For broad questions, map the boundaries first and drill into the relevant path.

Cite file paths and symbols, distinguish verified behavior from inference, and name what would resolve uncertainty. Use a small diagram when it clarifies the flow. Answer in Chinese by default, in chat only. Do not edit files, run mutating commands, initialize a project, or create a task. Suggest saving only durable discoveries.
