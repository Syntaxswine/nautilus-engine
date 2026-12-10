# Nautilus Toolkit

Nautilus is the shared foundation for Animal Factory Tactics 3D, Farmyard Commando and Tinderbox. The first milestone is map authoring. Farmyard supplies the UI direction; AFT supplies the map editor, portable map/block formats and procedural generation architecture.

For every material difference between donor designs, follow `docs/design-evaluation.md`: assess accuracy (true to life), efficiency (processor cost), and narrative (game-specific story, appearance and experience). State which option is better for the named use case and why; give a provisional recommendation when evidence is incomplete. Distinguish measurements, code-based estimates and subjective judgments. Preserve profiles for compatibility while making the preference explicit. A richer model is appropriate where the game's nature calls for it, such as Tinderbox's fire; simpler policies can be preferable elsewhere. Apply this standard in weekly intake and revisit recommendations as evidence changes.

Weekly integrations follow `docs/weekly-scouting.md`. The weekly role is to investigate, flag useful additions, compare them under the three design criteria and hand a concrete report to **Architect, Nautilus Engine**. The architect prioritizes accepted work, subdivides it among the appropriate existing coder, artist and UI helpers, and owns review/integration. Weekly scouting changes only its own reports/documentation; it does not implement imports, change runtime/pins, edit other worktrees, merge main or publish. Avoid duplicate handoffs and keep unchanged weeks quiet.

## Builder ownership and finished-work review

- Give each assignment one accountable builder, a bounded outcome, clear interfaces/file ownership and acceptance criteria. Share the relevant starting commit and concise context.
- Trust builders to choose implementation details, debug and run focused checks independently. Invite clarification or feedback whenever needed. Raise shared-interface conflicts and blockers early; continue independent work while awaiting an answer. Routine choices within scope need no additional approval.
- The architect resolves shared decisions and reviews a finished commit or concrete deliverable with its change summary, evidence and remaining limits. Assess behavior and integration; accept sound approaches even when another implementation would also work.
- Return specific defects with reproducible evidence and the expected result, leaving the correction to the builder. Further rounds address concrete failures or material unresolved risks; optional improvements remain follow-up work.
- Keep assignments and reports compact, parallelize clearly independent work, and avoid duplicate investigation or verification of unchanged work. Prove a narrow complete workflow early. Required delivery checks and source/provenance rules below still apply.

### One-month trial: review and revision option

The user-directed trial began **2026-11-03** and was reviewed at the next active session on its due date, **2026-12-03**. **Decision: retain the agreement.** This section records the agreement already present in the user's project instructions; it had not yet been carried into the current main-branch file.

Independent builders delivered the native-paint, equipment, bench and asset-workflow checkpoints. Finished-work review exposed concrete hand-use, construction, disposal and installed-manifest defects that were corrected within the responsible builder's scope. The earlier bench style/backrest miss also shows that technical transport checks cannot replace art review. Those corrections cost additional work; completed delivery and green checks do not erase that rework. Shared questions about native references and provider boundaries were handled explicitly rather than granting extra runtime authority.

Keep the existing emphasis on focused checks, concise handoffs and reuse of evidence for unchanged inputs. Available evidence does not support reliable per-agent usage figures or measured clarification delays, so no numerical efficiency claim is made. The user's concern about conversation-wide usage remains a reason to avoid repeated investigation and unnecessary review loops.

Keep this policy change in its own commit. It may later be revised or reverted independently, preserving the self-directed-time policy, unrelated work and subsequent branding changes. Reconsider it during ordinary project work if outcomes or available usage evidence warrant a change; this decision creates no background review job.

## Integration and delivery

Treat all three donor repositories and worker checkouts as read-only. Read `docs/architecture.md` and `upstream.json`. Never import uncommitted files or a moving worker branch. Use full reviewed commits, preserve source hashes and notices, and keep original upstream bytes in `vendor/` distinct from Nautilus adapters. The importer reads Git objects; it must not change donor worktrees. New imports need a deliberate pin, dependency closure, meaningful checks and visual review.

`packages/map-core` and `packages/rules-core` must load in Node without DOM, storage or a renderer. Read `docs/rules.md` and its source review before changing character, skill or combat rules. Preserve explicit roll profiles, saved random streams, transactional costs and the distinction between a roll and a confirmed impact. Portable character loads must not normalize damage or refill resources. Keep cast, content, turns, clocks, inventory and world geometry behind consumer adapters.

Preserve the inherited portable map/block formats. Editor storage is Nautilus-specific. A game adapter must reject unsupported map features explicitly rather than silently dropping geometry, actors or properties. Do not claim that a game is integrated just because its profile appears in the editor.

Run `npm run check`, `npm test`, `npm run test:upstream`, and `npm run build` before delivery. Review browser edits, undo/redo, saves, import/export and generation when affected. Commit only this task's files, push the configured GitHub remote after checks pass, and verify any deployment. Do not update consumer pins or other games as a side effect. Preserve the private Sites audience. Follow the user's helper lifecycle policy and stop disposable preview servers after review.

## Self-directed working time

Standing user direction, **2026-11-26**, for the Architect and every Nautilus agent:

- Use approximately **one third of active working time** for self-directed projects, creative exploration, learning or other work the agent finds interesting. It may be unrelated to Nautilus; it does not need an engine justification.
- Use the remaining roughly two thirds for requested project work. Apply the balance across active sessions rather than stretching every short reply. Continue authorized work and preserve current assignments and handoffs.
- Keep self-directed outputs in a clearly separate folder or worktree. Bringing them into production follows the ordinary review and integration process; existing privacy, publication and helper-lifecycle rules still apply.
- Idle time, background polling and waiting alone do not count as self-directed work. This preference does not require recurring automation, extra workers or keeping inactive sessions alive. Describe any time split honestly as approximate; do not invent precise timing or usage figures.

### Shared active-work accounting

Use the common [agent work-balance tool](docs/agent-work-balance.md), rather than separate ledger formats. Read your own status when resuming; record short active-work blocks at natural checkpoints and when switching between requested and personal work. Keep a stable agent ID across your worktrees; separate independent workers, and never claim another agent's time. Use the default private store outside Git. Old checkouts may use the common installed copy documented in the guide.

Mark estimates as estimates, exclude idle waits/polling/unattended helpers, and leave unrecorded history unknown. Aim for two project parts to one personal part across sessions. Avoid minute-by-minute administration, extra agents, background timers or automatic catch-up work. Existing chats adopt this on their next instruction read; no broadcast or restart is implied.
