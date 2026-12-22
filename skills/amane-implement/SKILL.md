---
name: amane-implement
description: "Implement a clear coding request or continue a planned task across sessions or worktrees. Verify and review the changes."
---

Reuse this session's resolution for the current repository. If unknown and the resolver is available, run `node "$HOME/.agents/skills/amane-init/scripts/resolve.mjs" --instructions` from the worktree (use the configured installation path). Only on `ready`, use `root` and follow `instructionsText` if present. Team rules take priority.

Report `invalid`, `missing` or `error`. Without a ready context, including when the resolver is unavailable, continue without personal persistence. Never auto-initialize, scan for or guess a context path, or put personal documents in the checkout.

## Pick up the work

- A clear standalone request needs no initialization or task files. To continue a task, prefer the given reference. Otherwise match external `tasks/<slug>/` by slug and plan title. If unclear, ask before editing. Never guess from recency.
- Read the selected `PLAN.md` for steps and progress, `SPEC.md` for acceptance criteria if present, and relevant linked material. If the task cannot be found, ask for its location or the missing requirements.
- Check the current worktree's code, diff, index and relevant untracked files against completed steps. If prior work is missing here, report the discrepancy and confirm where to continue before changing code or shared progress. Preserve unrelated edits and capture the baseline for review.

## Implement and verify

- When starting a planned task set `status: in-progress` in its external PLAN.md. Deliver one behavior at a time. Use Matt's tdd skill where available at agreed test boundaries. Otherwise use a failing behavior test first where practical. Run focused tests and type checks regularly.
- Tick verified steps and record results in PLAN.md. Recheck the file before writes to preserve concurrent edits. Default to Chinese prose and English section names and keys. If blocked, report progress in chat, never in a replacement file in the checkout. Pause on changes to scope, contracts or major design.
- Run the full applicable suite at the end when feasible. Record failures, skipped checks and their impact. Never claim an unverified result.
- Automatically review your own delta with amane-review against the original request and team rules. If unavailable, check standards and spec separately. Pass the actual before/after changes, including edits to previously dirty files. Fix supported in-scope findings and rerun affected checks.
- Set `status: done` only when acceptance and verification hold. Move the task to the external `archive/<slug>/` only on confirmation, never overwriting a destination. Report changes, verification and residual risks. Do not stage, commit or push unless requested.
