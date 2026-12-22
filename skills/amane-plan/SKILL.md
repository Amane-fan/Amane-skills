---
name: amane-plan
description: "Turn a requirement, discussion, issue or existing spec into an implementation plan with independently verifiable steps. Use for planning before coding."
---

Reuse the session's Amane context for this repository. If unknown, in a Git worktree check `git config --local --get ai.context` once. Only accept a single plain project name (letters, numbers, underscore, internal dots or hyphens), never a path. Under `~/.ai-context/<name>/`, read personal `AGENTS.md` if present and consult relevant `CONTEXT.md` entries on demand. Respect team rules first. Keep personal artifacts outside the checkout. Default to Chinese prose with English document keys and section headings.

1. Reuse the discussion and read the referenced material. Check the relevant code, tests and public interfaces. Resolve facts yourself. Ask only about decisions that materially affect scope, behavior or testing. Suggest grill-me if substantial product questions remain.
2. Use the [plan template](references/plan.md) for every persistent task. Add the [spec template](references/spec.md) for meaningful requirements or decisions. For a simple fix put the goal and expected behavior directly in PLAN.md. Never require a separate ticket step.
3. Slice by observable behavior across layers. Start with a thin end-to-end path. Each slice should fit a fresh session, specify how to verify it and list only real blockers. For a mechanical migration, introduce compatibility, migrate in batches, then remove the old path.
4. For an initialized project use `tasks/<short-kebab-slug>/` under the external context. Reuse a matching task, clarify ambiguous matches, preserve completed work and user edits. Check the destination before writing. No context or no write access? Provide the plan in chat and explain how to persist it. Honor chat-only requests.
5. State scope, open questions and document paths. Wait for approval before implementation unless the user already authorized it. No code edits, tracker publication or Git commits during planning.
