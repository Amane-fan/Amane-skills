---
name: amane-review
description: "Review a diff, branch, PR or implementation for repository standards and spec compliance. Report findings without editing code."
---

Reuse this session's resolution for the current repository. If unknown and the resolver is available, run `node "$HOME/.agents/skills/amane-init/scripts/resolve.mjs" --instructions` from the worktree (use the configured installation path). Only on `ready`, use `root` and follow `instructionsText` if present. Team rules take priority.

Report `invalid`, `missing` or `error`. Without a ready context, including when the resolver is unavailable, continue without personal persistence. Never auto-initialize, scan for or guess a context path, or put personal documents in the checkout.

## Scope

Use the supplied before/after delta for an implementation review. Otherwise ask for a missing baseline unless the user specified a scope such as uncommitted changes (HEAD). Validate the ref and merge base. For branch work inspect `git diff --merge-base <ref>`, `git log <ref>..HEAD --oneline` and relevant untracked files from `git ls-files --others --exclude-standard`. Respect narrower ranges. Stop on invalid or empty input. Separate unrelated existing edits.

## Two independent checks

Prefer the supplied requirement, issue or conversation. For a tracked task, locate the external `tasks/<slug>/` by reference or plan title. Clarify ambiguous matches. Use `SPEC.md` for acceptance criteria and `PLAN.md` for scope and verification. Check the actual diff even if the shared plan reports completion. Without a spec, use explicit requirements from the plan or request. If none exist, mark the Spec check skipped.

When supported and authorized, run each applicable check in a fresh parallel subagent with the same scope and necessary evidence. Otherwise make separate passes.

- **Standards** — Read applicable AGENTS.md, CONTRIBUTING.md, CODING_STANDARDS.md and local conventions. Look for concrete regressions and maintainability risks such as misleading names, duplication, misplaced behavior, repeated branching or unnecessary abstractions. Project rules take precedence. Avoid speculative smells and checks already enforced by tools.
- **Spec** — Trace each expected behavior and exclusion to the change and its tests. Check missing, incorrect and extra behavior, including boundary cases. Do not infer requirements from the implementation alone.

Report in Chinese under `## Standards` and `## Spec`. For each actionable finding give location, trigger, impact and correction direction. Allow zero findings. End with counts and the most consequential issue per axis, without combining rankings. Report in chat, including for unconfigured projects. Only on explicit request save `tasks/<slug>/REVIEW.md` in an existing external task. Leave code and task progress untouched.
