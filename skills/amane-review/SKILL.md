---
name: amane-review
description: "Review a diff, branch, PR or implementation for repository standards and spec compliance. Report findings without editing code."
---

Reuse this repository's context. If unknown, check `git config --local --get-all ai.context` once in Git. For a single safe directory name, use `~/.ai-context/<name>/` and read its `AGENTS.md` if present. Team rules take priority.

## Scope

Use the supplied before/after delta for an implementation review. Otherwise ask for a missing baseline unless the user specified a scope such as uncommitted changes (HEAD). Validate the ref and merge base. For branch work inspect `git diff --merge-base <ref>`, `git log <ref>..HEAD --oneline` and relevant untracked files from `git ls-files --others --exclude-standard`. Respect narrower ranges. Stop on invalid or empty input. Separate unrelated existing edits.

## Two independent checks

Prefer the supplied requirement, issue or conversation. For a tracked task, locate the external `tasks/<slug>/` by reference or plan title. Clarify ambiguous matches. Use `SPEC.md` for acceptance criteria and `PLAN.md` for scope and verification. Check the actual diff even if the shared plan reports completion. Without a spec, use explicit requirements from the plan or request. If none exist, mark the Spec check skipped.

When supported and authorized, run each applicable check in a fresh parallel subagent with the same scope and necessary evidence. Otherwise make separate passes.

- **Standards** — Read applicable AGENTS.md, CONTRIBUTING.md, CODING_STANDARDS.md and local conventions. Look for concrete regressions and maintainability risks such as misleading names, duplication, misplaced behavior, repeated branching or unnecessary abstractions. Project rules take precedence. Avoid speculative smells and checks already enforced by tools.
- **Spec** — Trace each expected behavior and exclusion to the change and its tests. Check missing, incorrect and extra behavior, including boundary cases. Do not infer requirements from the implementation alone.

Report in Chinese under `## Standards` and `## Spec`. For each actionable finding give location, trigger, impact and correction direction. Allow zero findings. End with counts and the most consequential issue per axis, without combining rankings. Report in chat, including for unconfigured projects. Only on explicit request save `tasks/<slug>/REVIEW.md` in an existing external task. Leave code and task progress untouched.
