---
name: amane-review
description: "Review a diff, branch, PR or implementation for repository standards and spec compliance. Report findings without editing code."
---

Reuse the session's Amane context for this repository. If unknown, in a Git worktree check `git config --local --get ai.context` once. Only accept a single plain project name (letters, numbers, underscore, internal dots or hyphens), never a path. Under `~/.ai-context/<name>/`, read personal `AGENTS.md` if present and consult relevant `CONTEXT.md` entries on demand. Respect team rules first. Keep personal artifacts outside the checkout. Default to Chinese prose with English document keys and section headings.

## Scope

Use the supplied before/after delta for an implementation review. Otherwise ask for a missing baseline unless the user specified a scope such as uncommitted changes (HEAD). Validate the ref and merge base. For branch work inspect `git diff --merge-base <ref>`, `git log <ref>..HEAD --oneline` and relevant untracked files from `git ls-files --others --exclude-standard`. Respect narrower ranges. Stop on invalid or empty input. Separate unrelated existing edits.

## Two independent checks

Locate the supplied requirement, relevant issue or conversation, or matching external task SPEC.md and PLAN.md. Clarify ambiguous sources. If no spec is available, ask when needed and explicitly mark that check skipped.

When supported and authorized, run each applicable check in a fresh parallel subagent with the same scope and necessary evidence. Otherwise make separate passes.

- **Standards** — Read applicable AGENTS.md, CONTRIBUTING.md, CODING_STANDARDS.md and local conventions. Look for concrete regressions and maintainability risks such as misleading names, duplication, misplaced behavior, repeated branching or unnecessary abstractions. Project rules take precedence. Avoid speculative smells and checks already enforced by tools.
- **Spec** — Trace each expected behavior and exclusion to the change and its tests. Check missing, incorrect and extra behavior, including boundary cases. Do not infer requirements from the implementation alone.

Report in Chinese under `## Standards` and `## Spec`. For each actionable finding give location, trigger, impact and correction direction. Allow zero findings. End with counts and the most consequential issue per axis, without combining rankings. Keep results in chat unless explicitly asked to save REVIEW.md in an existing external task. Never modify the reviewed code.
