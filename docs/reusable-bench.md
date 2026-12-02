# Reuse a wooden bench

This small worked example follows discovery → placement/edit → save/export → reopen → independent reuse. The editor entry is the **separate native-height workshop**, `examples/extended-world.html`. From the main map workshop, use About → Open the native-height workshop. Its bench is not an inherited Objects prop, and no AFT map/block meaning is replaced.

The original family is `nautilus:wooden-bench`, with explicit `honey` and `walnut` content IDs, version `1.0.0`. API/profile version 1 and the existing strict world-v1 schema are distinct from engine version `0.10.0`. The usage card is [packages/bench-assets/usage-card.json](../packages/bench-assets/usage-card.json); `benchUsageCard()` exposes the same guide and entries. Installed package provenance supplies the fixed source commit/tree; adopt a reviewed snapshot rather than a moving branch.

## Place, edit and reopen

From the reviewed checkout:

```sh
npm run build
npm run serve
```

Open the server's printed URL plus `/examples/extended-world.html` (default `http://127.0.0.1:4517/examples/extended-world.html`). The opening world keeps its fifteen-story fixture, roof datum, lower neighbour and proxy actor anchors.

1. Open **Bench assets · visual only**. Choose Honey wood. Preview the default placement, or choose **Place in plan** and tap/click the working floor. The default native world starts on `floor:9`, shown to humans as Floor 10 at 19.08 m.
2. **Preview placement** loads the accepted paint and shows a temporary footprint/model. The accepted world and history remain unchanged. **Apply preview** places `bench-1` as one undoable edit.
3. Keep that instance selected. Choose Walnut wood and 90°, then Preview/Apply. The instance ID stays `bench-1`; exact content ID/version, position, floor and yaw remain explicit. Undo and Redo restore both the source and prepared view. Choose New bench to create a second instance, rather than moving the selected one.
4. **Save here**, **Export world**, **Native fixture**, then **Restore saved**. Import the exported JSON through **Import world** as well. Both paths preserve the complete surrounding world and working-floor identity where the editor save records it. Undo history is session-local and is not part of world-v1 export.

The exported entity has the existing world-v1 shape:

```json
{"id":"bench-1","kind":"content","content":{"id":"nautilus:wooden-bench:walnut","version":"1.0.0"},"floorId":"floor:9","position":{"x":12,"y":10.5,"h":19.08},"yawRadians":1.5707963267948966,"supportSurfaceId":null}
```

The selected content version fixes all 12 named seat/back/leg/rail parts and the finish. No part array is dropped into a legacy prop field. Legacy export refuses source it cannot preserve; use the complete world JSON.

## Public imports and independent consumer

Use the compatibility archive for this complete example. Core provides headless metadata; renderer/compatibility provide the borrowed-Three model entry and paint resource. The assets profile carries bench metadata and paint but does not promise a renderer.

```js
import {listSharedAssets} from '@nautilus-engine/map-core/assets';
import {benchContent,inspectBenchWorld,benchUsageCard} from '@nautilus-engine/map-core/assets/bench';
import {prepareBenchWorld,benchResourceURLs} from '@nautilus-engine/map-core/assets/bench/three';

const metadata = listSharedAssets({category:'Props'});
const inspected = inspectBenchWorld(exportedWorldJSON); // validates before allocation
const paint = new THREE.MeshStandardMaterial({map:hostOwnedWoodTexture});
const candidate = prepareBenchWorld(THREE, inspected.world, {woodMaterial:paint});
// Host validates its current revision/cancellation, attaches the candidate and
// atomically adopts its own source. On rejection, candidate.dispose().
scene.add(candidate.root);
// Later: candidate.dispose(); host paint/texture/scene/renderer survive.
```

`THREE` is the host's existing namespace. `hostOwnedWoodTexture` is loaded by the host from `benchResourceURLs().wood` or an explicitly supplied host material. That installed-relative PNG is the exact accepted wood resource; the provider creates no loader, renderer, global pool or timer. The [standalone consumer](../examples/bench-consumer/index.html) supplies its own scene, camera, loading, revision and cleanup boundary through public imports.

Generate the proof export through the ordinary editor workflow, then run:

```sh
node tools/bench-browser.mjs --built
node tools/bench-package-proof.mjs
```

For source comparison, run `node tools/bench-entry.mjs`, then `node tools/bench-browser.mjs` without `--built`. For the installed strict TypeScript proof, set `NAUTILUS_TYPESCRIPT` to an existing compiler's absolute `typescript/lib/tsc.js` before running the package tool. The finished checkpoint uses TypeScript 5.9.3 with `strict`, `exactOptionalPropertyTypes`, NodeNext and ES2023 without DOM. If no compiler is supplied, the tool explicitly records that types were not run.

The package tool records a content-addressed compatibility archive and installs it offline into a fresh temporary consumer directory outside the Nautilus checkout. It prints that directory and records the exact archive/source hashes. The independent browser serves only that directory, uses installed public imports/resources and opens the actual exported `bench-editor.world.json`. No sibling checkout, donor runtime or private editor code is available through that server. This bench viewer retains the complete world as data; its close view draws only the selected bench and a metre grid. It is not a general world renderer or a production donor game's adoption.

For a deliberate reuse in another directory, install the retained archive with `npm install --offline --ignore-scripts --no-audit --no-fund /absolute/path/to/compatibility-<hash>.tgz`. The package tool's printed consumer already contains `index.html`, `main.js`, the exported `bench.world.json`, an import map derived from the installed `package.json.exports`, and `node_modules`. Serve that directory as the web root with your ordinary static server, then open `/?world=bench.world.json`. Keep the exported JSON and archive together; no source checkout is required at runtime. The shipped example's template import map is for source/build comparison; use the installed export map in an independent host.

## Space, ownership and failure behavior

The bench is 1 m wide, 0.5 m deep and 0.88 m high. World axes are X/Y horizontal and h up; Three uses `(x,h,y)`. The origin is ground-centre and the front is negative local Y. Native scale stays one. Supported edits are X/Y placement on a declared floor, exact quarter-turn yaw and the two declared finishes. Arbitrary scale/yaw, unknown fields, IDs or stale content versions refuse before accepted replacement.

All three seat planks meet both side bearers at their 0.43 m underside. The bearers join the four ground-reaching legs. These are visible construction connections; they add no support or sitting rule. The original twelve part identities and overall dimensions stay fixed.

The initial collision role is **visual-only**: no solid collider, supporting top, sitting action or navigation rule is created. Source geometry queries remain those of the surrounding world. The role is fixed by the selected content version and is visible in discovery, UI and independent inspection. Other existing actor/content records remain explicit proxy anchors; the bench close view does not load those models.

The editor retains one document/history authority. It validates and prepares candidate model resources/attachments before a source commit. A rejected preparation preserves the accepted source, history and view. Native retirement or render notifications that fail after commit report committed state; they do not replay or undo the edit. Owned cleanup drains after throwing/reentrant observers, while borrowed paint resources survive. Cancellation settles pending paint preparation immediately and detaches the editor-owned image input before retry. An injected loader may still deliver a late Texture; that result is retired and cannot publish. Detaching input does not undo completed browser network/decode work.

Bench-owned native geometries/materials use the existing private engine cleanup owner. Disposal preserves listener order and native event identities while isolating throwing/reentrant observers, so later Three GPU retirement callbacks still run before aggregate errors surface. The independent viewer likewise owns its native image input: Clear keeps warm paint while that host remains active; final `dispose()` settles pending preparation and detaches its input before returning.

## Sources, checks and cleanup

See [source.json](../packages/bench-assets/source.json) and [NOTICE](../packages/bench-assets/NOTICE.md). Geometry/UVs and finish tints are original. The existing Farmyard wood PNG and original notices remain unchanged. Simple boxes preserve the bench's native parts; small grain/knots/seams stay in paint. This is a visual/design choice for a small reusable prop, not physical calibration or an FPS claim.

Focused identity, geometry, preview/history/save, unsupported-content, partial-allocation, native observer and pending-callback checks accompany desktop, 390 px touch and source/built/installed rendering evidence. The evidence receipts bind these to a fixed Git tree and installed archive. All four required engine gates run once on the final combined tree. No game pin, Sites publication, new shader/texture service or sitting mechanic is part of this example.

`node tools/bench-native-lifecycle.mjs` runs the narrow real first-draw observer/retirement proof with pass-through WebGL allocation counts. The installed package tool also holds a real paint request and proves final consumer teardown aborts it before the browser context closes. Evidence receipts bind the fixed tree, exact source objects and installed archive; the earlier uncorrected review/gate receipts remain separate.

The manual preview server stops after 30 minutes; use Ctrl+C sooner. Automated review helpers have bounded expiry, recorded identities and `finally` cleanup. No preview is retained by the finished checkpoint. Preserve the exported JSON and archive; rerun the named tools deliberately to recreate the consumer.
