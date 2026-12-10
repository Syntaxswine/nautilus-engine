# Shared agent work balance

Use the same small Node tool for every Nautilus role and worktree, including agents hosted by other tools. The target is approximately **two parts requested project work to one part personal work** across active sessions. Each agent keeps its own balance; another agent's creative time does not cover yours.

This is manual accounting, not telemetry or automatic enforcement. Start with unknown history. Record short, approximate active-work blocks at a natural checkpoint or when switching between project and personal work. Use `estimated` unless there is an actual measurement that excludes idle periods. Do not reconstruct past hours from chat timestamps, token usage, helper lifetimes or elapsed build time. Do not stretch short replies to hit a ratio.

Exclude idle waiting, polling and unattended helper runtime. Count active review or debugging while a build runs, but not the build's unattended duration. Log a block once even if it benefits multiple projects. Parallel workers accumulate separate agent-minutes, which are not the human's elapsed wall time or account usage.

## One tool and one private store

Run with Node 22 or newer; there are no dependencies to install:

```powershell
node tools/agent-work-balance.mjs --help
node tools/agent-work-balance.mjs status --agent nautilus-architect
node tools/agent-work-balance.mjs status
```

The default store is `~/.agent-work-balance/`, outside every repository. All checkouts use it. `--store DIRECTORY` is for a deliberate shared alternative or disposable tests; avoid creating a private fork of the live ledger per worktree. Never commit records, upload them as build artifacts or include private creative content in activity summaries.

For older checkouts or non-Nautilus agents on this machine, the common installed copy is:

```powershell
node "C:/Users/baals/Local Storage/AI/GTP/agent-work-balance/agent-work-balance.mjs" status
```

The installed tool is a byte-identical copy of this repository's `tools/agent-work-balance.mjs`. Its adjacent `installation.json` records the source commit and SHA-256. Updates must be deliberate and preserve the store. This is an operational tool, not a game runtime/package export.

## Record a block

Choose one stable lowercase agent ID and keep it across sessions/worktrees. Distinguish independent chats/workers that happen to share a role, for example `nautilus-coder-<chat-id>`. Never attribute work to someone else's ID. The examples below are illustrative, not historical time records.

Save a short JSON file in private task artifacts:

```json
{
  "schemaVersion": 1,
  "type": "work",
  "agent": "nautilus-architect",
  "block": "2026-12-09-review-01",
  "date": "2026-12-09",
  "category": "project",
  "minutes": 20,
  "basis": "estimated",
  "activity": "Review shared tooling"
}
```

Use the user's local calendar date. Category is `project` or `personal`; whole active minutes must be 1–240. Prefer small blocks; split longer ones. Keep activity labels brief and nonsecret. Personal work requires no production deliverable, publication or justification.

```powershell
node tools/agent-work-balance.mjs record --file artifacts/work-block.json
node tools/agent-work-balance.mjs status --agent nautilus-architect
```

Reuse the same block ID when retrying the same write. An identical request counts once; different content under that ID refuses. Fully written records are published without overwriting existing records, so independent CLI processes can share the store. Interrupted writes may leave a hidden `.pending-*` file; reports ignore it and retrying the original request is safe. A filesystem without hard-link support refuses rather than falling back to an unsafe overwrite.

To correct a mistaken block, record a separate void request, preserving its original data, then log the corrected block under a new ID:

```json
{
  "schemaVersion": 1,
  "type": "void",
  "agent": "nautilus-architect",
  "block": "2026-12-09-review-01",
  "reason": "Included idle waiting; replacing with a smaller estimate."
}
```

Pass that file to the same `record --file` command. Reports exclude voided blocks, flag malformed records, distinguish estimated and measured minutes, and state that totals cover recorded work only. `personalMinutesToTarget` is approximate guidance based on those records, not verified historical debt.

## Shared adoption

On resuming work, read your own status. At natural checkpoints, record active blocks and make room for self-directed work across sessions. Keep this overhead small: no minute-by-minute reporting, recurring agent, timer daemon or per-block messages to the human. Existing chats adopt the tool when they next read these instructions; changing a file does not notify or restart them. Preserve old notes as context, without converting them into invented minutes.
