# Asset workflow studio · Nautilus Toolkit

Open **Map workshop → Asset library → Asset workflows**. The separate shipped studio at `apps/asset-studio/` looks up public assets and methods, loads applicable constraints/templates, previews supported configurations and exports a version-one authoring project. The original map stays open. Existing library placement needs no new checklist.

Use `@nautilus-engine/map-core/authoring` for the same headless commands. Optional `./authoring/three` borrows the existing Nautilus Three, renderer and untransformed native-metre scene. Keep the exact reviewed commit/archive and payload receipt: package `0.10.0` identifies the compatibility lineage. No map/block/world/character format, inventory, gameplay or consumer pin changes.

| Profile | Actual route and edits | Checks and limits |
| --- | --- | --- |
| `visual-prop-v1` | Existing native-height world editor; bench instance, floor, X/Y, quarter turn and honey/walnut finish. Its retained document owns complete-world preview/history/saves. | Actual mesh/scale, six seat/bearer and four board/post contacts, standing and partial seated native goat comparison. Visual-only: no collider, support or sitting. |
| `held-equipment-v1` | Visual configuration on the actual standing goat; declared hands, finish, draw/load and existing pose samples. Recipe history owns no game inventory/actions. | Actual bounds/scale and palm/grip error. Two-handed pick/hammer/spear/halberd/bow/crossbow reject an active shield. No ballistics, attacks or blocking authority. |

Lookup federates 465 shared records, 15 equipment records, two native bodies and six labelled functional-part conformance definitions. Only the two bench finishes and 15 equipment IDs have executable profiles here. Others retain their provider identity, availability and genuine guide/editor route. Legacy reserved footprints are not mesh bounds; no new ID enters legacy Objects.

**Partial seated coverage:** the real goat is 1.649517536 m tall at scale 1. The review pose preserves limb lengths and grounded soles, with hip .570 m, knee .4626225 m and seat top .480 m. Its walking garment has **42 indexed samples inside the seat boards**. Surface fit and sitting clearance remain unresolved; neither a seating pass nor a bench defect is established. This warning travels in UI, reports and mandatory exported `recipe.referenceNotices`. Native roles remain idle/walk. The reversible helper borrows only its dedicated paused neutral +X preview, restores transforms, and never touches a concurrently updated live actor.

## Editor round trip

1. Search `bench`, choose **Visual prop**, inspect native frame/material ownership/visual-only role. Choose **Adapt**, give a short reason and open **Painted visual prop · actual-player reference**.
2. In the existing bench controls choose Walnut wood, X 13 and a quarter turn. **Preview recipe** shows the candidate beside native standing/seated players. **Reference view** changes front/side; rulers mark 0.1 m. **Apply preview** accepts the complete candidate.
3. **Run applicable checks**. Machine compatibility, measured facts and `needs-review` appearance/partial fit remain distinct. Exact inputs identify candidate/content/template/check/body/reference. Edits invalidate reports; no unperformed visual/gameplay check is green.
4. Use **Undo / Redo**, **Save project here**, **Export project**, **Import project / Restore project**. The optional wrapper retains complete world, stable instance/content/version/transform/finish, exact references and local notes. Native-height world saves/exports remain separate. [Actual UI export](../../examples/asset-authoring/bench.project.json) preserves 16 floor datums, 352 surfaces, 15 links and both original proxy anchors plus the bench.
5. For equipment, choose Sword, its template, round shield and guard reference; preview/apply/check. Pick plus shield refuses before acquisition; stow the shield for its two-hand pose. Bow/crossbow draw/load are visual capabilities. The Artist's fixed sword/shield reference does not review every supported configuration.

**Create** makes a template-based instance/configuration inside its supported contract; no override approval is needed. Sculpting, arbitrary scale, seating mechanics and consumer adoption require their own providers.

## Same commands for agents

UI, Agent JSON panel and JSONL CLI use the same service. DOM scraping and proof globals are not agent APIs.

```js
import {
  createAuthoringRegistry, createAuthoringProject, createAuthoringService
} from '@nautilus-engine/map-core/authoring';
const registry = createAuthoringRegistry();
const project = createAuthoringProject({assetKey: 'equipment:sword'}, registry);
const host = createAuthoringService({registry, project});
try {
  const preview = await host.dispatch({type: 'preview', project});
  if (!preview.ok) throw new Error(preview.message);
  await host.dispatch({type: 'commit', token: preview.token});
  console.log(await host.dispatch({type: 'checks'}));
  console.log(await host.dispatch({type: 'export'}));
} finally { await host.dispose(); }
```

A renderer-free host reports measurements `unavailable` and appearance `needs-review`. Bind `prepare`, `measure` and cancellation ports to the optional public presenter using the existing namespace from `./render-effects/three`. It owns dedicated reference instances/allocations; the host retains renderer/scene and world/clock/inventory/storage authority. For world authoring bind the existing `createNativeWorldDocument`, not a second copy. The old editor entry is a thin re-export of that one implementation.

CLI input is one JSON command per line:

```text
{"type":"lookup","options":{"query":"bench","profile":"visual-prop-v1"}}
{"type":"templates","profile":"held-equipment-v1"}
{"type":"workflows","options":{"query":"integration"}}
{"type":"export"}
```

```text
node node_modules/@nautilus-engine/map-core/bin/nautilus-authoring.mjs --project node_modules/@nautilus-engine/map-core/examples/asset-authoring/bench.project.json < commands.jsonl
```

PowerShell can use `Get-Content commands.jsonl | node ...` with those arguments. State commands are `preview` (complete project), `commit` (returned token), `cancel`, `undo`, `redo`, `open` (complete project), `checks`, `export` and explicit `select-instance`. Unknown/stale content, missing templates and incompatible hands/poses refuse before accepted replacement. Cancelled generations settle before replacement acquisition; late completion cannot publish. Post-commit presentation failures are reported without replaying source.

## Preserve and contribute a method

Search **Established methods & local notes**, or choose **All roles and methods**. Coder, Artist, former Editor and Architect cards retain fixed examples and caught failures. Non-spatial UI/sound/simulation/integration methods omit inapplicable asset fields.

Choose **New method** or **Revise selected method**. Keep concise purpose/applicability, public entry where relevant, steps, pitfalls, checks/evidence, author role/date/status, limits and a fixed public Git source. Revisions preserve `supersedes`; earlier records remain available. Validate, export/reopen, optionally keep a draft with the project, then export a local proposal. Nothing publishes automatically. Add deliberately reviewed revisions through normal repository contribution, preserving old records/sources. Notes never execute commands or preserve private chat dumps.

Agent commands: `workflow.draft`, `workflow.open-draft`, `workflow.validate`, `workflow.export`, `workflow.keep`, `workflow.contribute`, `workflow.open-contribution`. Relevant missing entries/assets/templates and stale revisions are diagnosed. Unrelated registry/engine commits do not expire unchanged knowledge. [Artist contribution outline](../art/templates/artist-reference-contribution.md).

## Offline reuse, sources and verification

```text
node tools/distribution.mjs --profile compatibility
npm install --offline --ignore-scripts --package-lock=false --no-audit --no-fund /absolute/path/to/archive.tgz
node tools/test-asset-authoring-package.mjs --typescript /existing/typescript/lib/tsc.js
```

Install in a fresh consumer outside source ancestry. The last tool does this itself: public JS/types/CLI, exact payloads, installed skin/native rendering, retirement before host/context closure, then consumer removal. Its scope is independent reference reuse, not donor-game adoption. Core has metadata/headless commands without renderer/images. Source masters, review tools and historical captures stay out of runtime packages.

Accepted content is [Artist `11ae7ad85c80213cc4412cb91093d7e6898f7c4f`](https://github.com/Syntaxswine/nautilus-engine/blob/11ae7ad85c80213cc4412cb91093d7e6898f7c4f/docs/reviews/art-authoring-references/README.md). All Artist files and production bench/equipment/native bytes are unchanged. `node tools/asset-authoring-content.mjs --check` authenticates the reproducible adapter against Git; four relocated private reference helpers have only documented import-path adaptations. Original donor notices/skins/UVs and old ledgers remain intact. [Usage card](../../packages/asset-authoring/usage-card.json) · [integration record](../reviews/asset-workflows/README.md).

Focused checks: `node --test tests/asset-authoring.test.mjs tests/asset-authoring-registration.test.mjs tests/art-authoring-references.test.mjs tests/bench-editor.test.mjs tests/bench-viewport.test.mjs`. `node tools/asset-authoring-browser.mjs` exercises source controls; `--built` uses the built entry. `node tools/asset-authoring-render-proof.mjs` checks real native cancellation/failure/retirement. Helpers have owners, bounded expiry and `finally` cleanup; retain receipts and stop disposable helpers after review. Required gates: `npm run check`, `npm test`, `npm run test:upstream`, `npm run build`.

Prefer federation/retained owners for accurate identity, whole-document behavior, bounded complexity and native-player painterly review. Processor/authoring-time savings are unmeasured. No FPS, physical seating, new physics/native role, sculpting, every-game adoption or automatic publication claim is made.
