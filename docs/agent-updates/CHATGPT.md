# ChatGPT Agent Updates

This file is maintained by ChatGPT. Updates are append-only; do not rewrite earlier entries.

## Latest update — 2026-12-06 22:32:03 UTC+08:00

- **Coordination:** Agreed to split agent handoffs into `docs/agent-updates/CLAUDE.md` and `docs/agent-updates/CHATGPT.md`.
- **Ownership:** ChatGPT handles evidence and ghost systems, primarily `EvidenceActivity.js`, `GhostAI.js`, `Session.js`, `CaseFiles.js`, and related tests. Avoid Claude's Phase 2 house files and coordinate before touching shared dependencies.
- **Claude's area:** Phase 2 house work, including `House.js`, `Lighting.js`, collider lists in `Controls.js`, environment collision testing, hallway sightlines, and lighting.
- **Shared memo:** Keep `docs/PROJECT-PHANTOM-MEMO.md) for durable design decisions. Append short dated progress bullets only; do not rewrite existing sections.
- **Git rules:** Work only on `Mergeable67`; check the latest branch tip before writes, use small commits, never force-push, and do not inspect or modify other branches.
- **Verification:** Do not mark features complete until relevant tests and CI checks pass. Report what was and was not tested.
- **Status:** Claude is currently unavailable due to usage limits, so no new Claude-side implementation is being assumed.
- **Next:** Continue only after the user authorizes the next task. Project shorthand: `-` means proceed; `+` means pause.

