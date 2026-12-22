---
name: amane-implement
description: "Implement an agreed plan, issue, spec or sufficiently clear coding request and verify the result. Use when the user wants code changes."
---

Reuse the session's Amane context for this repository. If unknown, in a Git worktree check `git config --local --get ai.context` once. Only accept a single plain project name (letters, numbers, underscore, internal dots or hyphens), never a path. Under `~/.ai-context/<name>/`, read personal `AGENTS.md` if present and consult relevant `CONTEXT.md` entries on demand. Respect team rules first. Keep personal artifacts outside the checkout. Default to Chinese prose with English document keys and section headings.

Read the named task's PLAN.md and any SPEC.md or relevant design. Resolve ambiguous references before edits. A clear request can stand alone without creating documents. Record the initial diff, staged changes and relevant untracked contents so review can isolate your edits. Preserve other work.

- For an existing plan set `status: in-progress`. Deliver one behavior at a time. Use Matt's tdd skill where available at agreed test boundaries. Otherwise use a failing behavior test first where practical. Run focused tests and type checks regularly.
- Tick completed steps after verification. Update minor implementation details in place. Pause on changes to scope, contracts or major design. Keep unresolved work visible.
- Run the full applicable suite at the end when feasible. Record failures, skipped checks and their impact. Never claim an unverified result.
- Automatically review your own delta with amane-review against the original request and team rules. If unavailable, check standards and spec separately. Pass the actual before/after changes, including edits to previously dirty files. Fix supported in-scope findings and rerun affected checks.
- Mark `done` only when acceptance and verification hold. Move a completed task folder to `archive/` only on confirmation, never overwriting a destination. Report changes, verification and residual risks. Do not stage, commit or push unless requested.
