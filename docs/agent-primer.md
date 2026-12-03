# Nautilus Toolkit primer for new agents

a home that grows with you.

The current product name is Nautilus Toolkit; [compatibility identities](branding.md) and all fixed source links stay valid.

Nautilus Toolkit is a shared creative toolkit: a workshop, reusable content library and set of optional runtime systems. A project grows from those shared foundations and can return useful assets, components, tools and knowledge for the next creator. Learn both directions of that relationship before treating Nautilus as a dependency.

This guide is for an agent arriving without project history. Start with one small, complete workflow, identify the public contracts it uses, and leave a contribution another agent can understand and reuse. An existing game can adopt one module while retaining its working systems; migrate further only as each boundary proves useful.

Technical baseline: reviewed source commit `dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a`, package version `0.10.0`, [merged into main in PR 71](https://github.com/Syntaxswine/nautilus-engine/pull/71) on 2 December 2026. A consuming project's already accepted pin remains authoritative for that project. This guide does not update that pin. [Source snapshot](https://github.com/Syntaxswine/nautilus-engine/tree/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a).

# First session checklist

- State the intended user outcome and the reusable contribution it could leave.

- Establish checkout ownership and the exact engine/project pins.

- Find the relevant public export, guide, schema/profile and working example.

- Agree on native scale, grid/frame, origins, floors and semantics before authoring.

- Run a narrow complete edit/export/reopen or prepare/commit/restore workflow.

- Identify the extra proof needed for installation, workshop use and game adoption.

- Record missing capabilities as concrete gaps, with a bounded next task.

- Leave a handoff another agent can follow without private chat history.

# Purpose and the growth loop

The intended loop is **shared engine → project → reusable contribution → shared engine → another project**. A finished game is one outcome. An editable building part, a useful material, a reliable interaction, a better authoring tool or a well-explained failed experiment can also become lasting shared knowledge.

Returning work takes more than storing its files. Another creator needs to discover it, understand its scale and requirements, place or compose it through a supported workflow, save their changes, and carry the result into another consumer. Make that return path part of the assignment and its acceptance criteria.

Contributions are deliberate, reviewed selections. Preserve source identities and notices, and keep game-specific story, cast and policy clearly identified. Personal experiments become shared contributions when their creators choose to offer them.

# Read the engine in layers

| Layer | What it provides | What to inspect |
| --- | --- | --- |
| Creative workshop | Map/block editing, placement, history, saves, portable exports and supported authoring tools | `apps/editor/`, the relevant editor guide and an actual edit/save/reopen flow |
| Public data and behavior | Headless documents, worlds, rules, interactions, shapes and optional composition | The module's public export, declarations, schema, supported profile and usage card |
| Presentation and content | Shared asset discovery, optional models, materials, UI and renderer providers | The asset/provider guide, resources, scale and ownership |
| Project host | A game's retained services and decisions | Its adapters for actors, world queries, permission, input, time, randomness, persistence and rendering |

The engine grew from reviewed work in Animal Factory Tactics, Farmyard Commando, Tinderbox and subsequent contributions. Some inherited formats and profiles remain specific. Read their scope instead of assuming every convention is universal. [Architecture and ownership](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/architecture.md).

# Find the part you need

Choose the smallest entry that serves your task. These are public export subpaths: for example, `./interactions` becomes `@nautilus-engine/core/interactions` in the headless package. Browser and Three providers require a profile that actually exports them.

| Your task | Public entries | Start here |
| --- | --- | --- |
| Edit maps or assemble functional building parts | `.`, `./prefabs`, `./parts` | [Architecture](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/architecture.md), [functional parts](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/functional-parts.md) |
| Work with heights and floor selection | `./world`, `./floors` | [Native height worlds](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/extended-world-core.md) |
| Author tiles or procedural roofs | `./tiles`, `./tiles/stack`, `./tiles/authoring`, `./roofs` | [Tile authoring](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/tile-authoring.md), [sloped roofs](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/sloped-roofs.md) |
| Reuse characters, buildings or equipment art | `./assets`, `./native-actors`, `./fantasy-equipment-art` and their optional `/three` providers | [Asset handoffs](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/asset-handoffs.md) |
| Use stats, progression or close combat | `./rules`, `./rules/progression`, `./melee` | [Rules](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/rules.md), [melee guide](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/packages/melee-core/README.md) |
| Add items, grenades, doors or windows | `./items`, `./grenades`, `./interactions`, `./windows` | [Interactions](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/standard-interactions.md), [grenades](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/grenades.md) |
| Add walking contact, vehicles or trains | `./traversal`, `./vehicles`, `./trains` | [Contact guide](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/packages/traversal-core/README.md), [vehicles](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/packages/vehicle-core/README.md), [rail kit](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/railway-track-kit.md) |
| Test concealment and foliage | `./stealth`, `./stealth/foliage` | [Foliage and Night Ledger](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/foliage-night-ledger.md) |
| Add a title flow or find UI usage cards | `./game-ui`, optional `./game-ui/title` and its stylesheet | [Title setup](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/game-title.md) |

Each entry covers its declared profile. For example, the melee guide separates typed damage and confirmed contact from native poses, and bows/crossbows currently supply visual draw/load states. Consult that module's limits before promising a whole gameplay system.

# Choose an exact baseline before exploring

Read `AGENTS.md`, `README.md`, `docs/architecture.md` and the guide for your intended feature. Establish which checkout you own and whether it is a released/public snapshot, a reviewed candidate or another builder's working branch.

Record the full commit and selected package/profile. For an installed archive, also record its hash and payload identity. A version such as `0.10.0` alone cannot distinguish different builds. Treat the public export map, schema and capability declarations as executable boundaries; guides explain them.

Discover first, then verify availability. A catalogue entry can be visual, inspection-only or require a content binding. A published pure planning API can still need a retained editor executor. For example, the rectangle tile-authoring entry describes its planning boundary and does not itself supply retained authority, a renderer or game integration. Worker-branch code and source-only candidates need their own review before adoption. [Distribution profiles](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/distribution.md), [tile authoring](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/tile-authoring.md).

# Run one small source exercise

Use an isolated source copy at the chosen commit. The snapshot declares Node.js 22 or newer. Save this as `first-round-trip.mjs` at that copy's root and run `node first-round-trip.mjs`.

```js
import assert from 'node:assert/strict';
import {createMapDocument, openDocument, MAP_CONTRACT}
  from './packages/map-core/index.js';
import {listSharedAssets, sharedAsset}
  from './packages/assets/index.js';

const document = createMapDocument('First visit');
const initial = document.export();
const edit = {
  tool: 'floor',
  start: {x: 10, y: 10, z: 0},
  end: {x: 14, y: 13, z: 0}
};

document.preview(edit);
assert.equal(document.export(), initial); // A preview leaves accepted state intact.
const result = document.apply(edit);
assert.equal(result.ok, true, JSON.stringify(result));
const saved = document.export();
assert.notEqual(saved, initial);

document.undo();
assert.equal(document.export(), initial);
document.redo();
assert.equal(document.export(), saved);

const restored = openDocument(saved);
assert.deepEqual(JSON.parse(restored.export()), JSON.parse(saved));
assert.deepEqual(restored.validate(), []);
assert.equal(MAP_CONTRACT.metresPerTile, 1);

const assets = listSharedAssets();
assert.ok(assets.length > 0);
assert.deepEqual(sharedAsset(assets[0].id), assets[0]);
console.log('Map edit, history, export/reopen and asset discovery passed.');
```

Expected output is `Map edit, history, export/reopen and asset discovery passed.` This exact example was run against the named source snapshot. It demonstrates the public source facade and asset metadata. An installed package and a live editor/game remain separate boundaries to exercise for an adoption.

In the source copy, `npm run build` creates the standalone workshop. `npm run serve` starts its local preview; open the URL it prints and try an edit, undo/redo, save, export and reopen. The supplied preview is finite, and disposable previews should stop when their review ends. Do not launch a second server when an appropriate owned preview already exists.

# Try the Night Ledger test ground

After `npm run build` and `npm run serve`, open `/apps/test-ground/` beneath the printed preview URL. This is a separate reference consumer with modular plots and a golden fixture checklist; it is available in the ordinary static build.

1. Open **Fixtures & golden checks**, choose a supported fixture and its expected observation profile.

2. Use **Try · reset** to explore the manual sandbox with normal contextual buttons, E, WASD/arrows or touch joystick. Enter opens shared player setup.

3. **Run selected** separately exercises isolated headless golden fixtures through the public host/action provider. It leaves the accepted manual sandbox intact. Passing those fixtures does not verify the manual session, browser controls or rendered appearance; review those separately. Inspect confirmed fixture state and observations, not only request acknowledgements. Missing observations remain unavailable.

For the Editor Foliage brush, use the editor's **Foliage playtest** route and the [foliage workflow](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/foliage-night-ledger.md). The [test ground guide](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/apps/test-ground/README.md) explains supported recipes, fixture dependencies and a separate real-package installation proof. Start with one fixture and keep its objective, dependencies and expected observations aligned.

# Understand space and the native building kit

Agree on the spatial contract before making assets. The inherited building kit uses one-metre floor tiles, one-metre-wide wall panels, two-metre wall height, 0.16 m wall thickness and 2.12 m floor spacing. Keep original panel dimensions and physical material scale. The measured wall tool supports fractional endpoints and selectable snapping; it can compose native panels and cut an end panel to length without stretching the whole mesh. [Native dimensions and wall runs](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/wall-runs.md).

These distinctions matter:

| Concept | Meaning |
| --- | --- |
| Native kit dimensions | Physical measurements of the parts being reused |
| Editor snapping | An interaction setting for authoring positions; disabling it does not redefine asset scale |
| An authored surface/grid | Saved meaning for a particular surface and its edits |
| Derived cells or triangles | Sampling/tessellation produced from source data; these are not automatically durable authoring identities |

Legacy maps use ground `x,y` and a layer index `z`. Native-height worlds use `x,y,h`, with `h` in metres and explicit floor identities/elevations. A layer index, a story number and a narrative label such as “Level 3” are different things. Three uses a vertical Y axis; record the complete conversion, including any axis sign and handedness, for the particular renderer or asset format. Apply it once and verify asymmetric landmarks and bounds. [Native-height worlds](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/extended-world-core.md).

A custom metre-based mesh is not automatically a native editable building assembly. Select its supported asset/authoring representation, grid/frame, origins and connection semantics explicitly. Custom shapes and alternative elevations need an implemented path that preserves their meaning through edits and exports. Ordinary props can have their own native sizes; a one-metre layout grid does not make every object a one-metre cube.

# Select the smallest useful public package

The source repository contains more than a runtime consumer needs. At this baseline, the default compatibility package and optional profiles have explicit inventories:

| Profile or output | Intended use |
| --- | --- |
| Headless core | Public data/behavior without a DOM, editor or mandatory renderer |
| Renderer profile | Optional presentation providers and their declared dependencies |
| Building-assets profile | Opt-in exported building resources |
| Standalone workshop build | The creative/editor application |

The source commands include `npm run pack:core`, `npm run pack:renderer` and `npm run pack:assets`. Inspect the produced package's name and export map; source-checkout naming and the generated headless package name differ. Use the actual archive produced by the selected profile, rather than assuming a similarly named registry release is the reviewed build.

A source exercise can import `./packages/map-core/index.js`. The generated headless package is `@nautilus-engine/core`: after installing its reviewed archive, an external consumer uses that root or supported subpaths such as `@nautilus-engine/core/world`, `@nautilus-engine/core/interactions` and `@nautilus-engine/core/assets`. It must not depend on a sibling checkout, donor internals, an absolute local runtime path or a moving branch. Test installation outside the source ancestry to expose missing packaged files.

Rendering providers should share the supported host/engine Three instance. Read who owns textures, geometry, callbacks and disposal; replacing a part must preserve borrowed renderer and host resources. [Package and asset contracts](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/distribution.md).

# Prove a creative round trip with one contribution

Choose a small contribution with a supported representation: an editable map/block, a native component, an asset with its provider, or an authored surface. Use the existing format first. A general “import any model and make it fully editable” facility must not be inferred from a rendered catalogue.

1. **Define it.** Give it a stable identity, source, native units/frame, bounds, materials and meaningful anchors or parts. Preserve editable source separately from generated production data.

2. **Make it available.** Supply the supported registry/provider/authoring entry and all package-safe resources. State precisely which editing operations exist.

3. **Use it in the workshop.** Place and compose it, exercise the supported edits and history, then save/export and reopen. Confirm dimensions, materials, IDs and connections survive.

4. **Use the export elsewhere.** Open it through an independent consumer's public interface. Compare actual appearance and the supported behavior with the original intent.

5. **Return a complete handoff.** Include the working example, requirements, source/notices, tests and remaining limits. A missing authoring or host binding becomes a named implementation task with an owner.

For a detailed room, visual approval establishes the target appearance. Reusability additionally needs editable/replaceable parts, stable spatial semantics and an actual round trip. A decorative stair, doorway or shelf does not independently grant traversal, passage or standing support. [Component handoff standard](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/component-handoffs.md), [asset handoffs](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/asset-handoffs.md).

## Worked example reuse a wooden bench

This example uses the accepted original painted bench art revision at [fixed source f8d907c689044df51e99065779838f7b43581b49](https://github.com/Syntaxswine/nautilus-engine/tree/f8d907c689044df51e99065779838f7b43581b49). Its back boards meet the seatward post faces, and individual honey/walnut board, post, rail and end-grain patches supply the painted detail. The technical baseline's public IDs, content version, saved world and host ownership remain compatible. Use this checkout's worked guide and its exact installed archive provenance for the corrected art binding.

![Corrected painted wooden bench in the independent installed consumer](examples/agent-primer/bench-initial.png)

The bench has twelve named structural parts, honey and walnut finishes, and native bounds of 1 m × 0.5 m × 0.88 m. Its selected content version fixes the parts and paint. It is explicitly visual-only; games choose their collision, support and sitting behavior.

1. Open **About → Open the native-height workshop**, then **Bench assets · visual only**. Select Honey wood and use **Preview placement → Apply preview**. This is the separate native-height editor.

2. Keep `bench-1` selected, change to Walnut wood and a quarter turn, then Preview/Apply. Undo and Redo recover the chosen content and transform.

3. Use **Save here** and **Export world**. Try **Native fixture → Restore saved**, and import the export through **Import world**. A browser save also records the working floor; plain world JSON preserves the world, with floor selection supplied by the editor.

4. Open the export in the independent consumer described by the [complete worked guide](reusable-bench.md). It uses public imports/resources from a real installed compatibility archive and retains the surrounding world as data while drawing the selected bench and metre grid.

[Bench example exported from the native height workshop](examples/agent-primer/bench.world.json)

The attached export is the actual editor output. Its bench is on **Floor 10**, ID `floor:9`, at 19.08 m; select that floor after a plain JSON import to see it in the editor plan. The source [consumer](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/examples/bench-consumer/main.js) and guide give the install, import-map and replay steps. Public metadata is under `./assets/bench`; the optional borrowed-Three provider is `./assets/bench/three`.

The manual editor workflow, headless state/history checks, native WebGL cleanup probe and installed-consumer proof establish their respective boundaries. This worked example covers visual asset authoring and reuse; the guide declares its supported edits and host responsibilities.

## Shipped asset and method workflows

The newer optional **Asset library → Asset workflows** entry at `apps/asset-studio/` federates public asset and method lookup. Choose reuse/adapt/create, inspect native constraints, preview the actual supported candidate, run applicable checks, then save/export/reopen. The prop route retains the genuine native-height world editor; the held-equipment route authors a visual configuration on the actual native goat. Existing library use remains direct.

![Actual studio bench and native-player reference](examples/agent-primer/asset-workflows.png)

The native player is 1.649517536 m tall at scale 1. The seated study remains **partial**: 42 indexed garment samples intersect the seat. The UI/report/export preserve that warning; no sitting-clearance, collider, support or new animation-role claim is made. Equipment has its own hand/grip/bounds checks and no seating checklist or attack authority.

Use the [worked authoring guide](projects/asset-workflows.md), [usage card](../packages/asset-authoring/usage-card.json) and [actual complete project export](../examples/asset-authoring/bench.project.json). Public `./authoring` and the JSONL CLI use the same services as the shipped UI. Their optional wrapper retains complete surrounding world and exact content/template/check/body/reference fingerprints; provider measurements are unavailable in a renderer-free host.

Established Coder, Artist, former Editor and Architect methods have fixed public examples, steps, pitfalls, checks/evidence and limits. Search across roles, draft or revise a concise method, validate and export/reopen it, then contribute a local proposal through the normal repository process. Non-spatial methods omit asset fields; notes never execute commands or publish themselves. Old versions/source references remain; unrelated engine commits do not expire useful knowledge.

This optional version-one authoring successor is supplied with this guide's current commit/archive. The earlier technical snapshot above remains the reference for inherited systems; deliberate consumer adoption still chooses an exact reviewed pin.

# Connect behavior through the project host

Selecting a visual part, a rule function and a live playable service are distinct operations. A module's documented host bindings determine how they connect. Direct imports suit a small component; the optional runtime composition layer can help validate a declared provider graph.

For an interaction, follow the actual contract's sequence: prepare/preview, validate against current authority, commit accepted state atomically, then present committed results. The host supplies the retained services the component requires, including time/randomness and durable policy. Animation or a retry must not spend inventory, award a result or dispatch a source action twice.

Save complete supported state and content identities. Restore an in-progress action where promised, preserve damage/spent resources, and reject incompatible data before replacing the live session. Game-specific story, permission, scheduling and balance remain explicit choices. [Standard interactions](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/standard-interactions.md), [modular foundation](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/modular-foundation.md).

## Live poses and committed events

Declare whether each visual input follows current scene state or a confirmed event.

| Input | Binding and expected result |
| --- | --- |
| Current attachment pose | An attached effect such as a flamethrower jet follows the current muzzle position and orientation, including movement, turning and posture changes. Update from the live attachment instead of retaining its activation transform. |
| Confirmed impact | An impact or explosion uses the event's recorded position, time and declared coordinate frame. Moving the source afterward must not drag that event along with it. |

The host simulation owns timing, damage, hit confirmation and fuel or other costs. Effects present those outcomes. Test an attached effect while moving and changing posture, then check that a confirmed impact remains at its recorded location after the source moves. Restore committed events from saved state without resolving or charging them again.

## Consistent functional objects

Give a functional object a stable identity and bind all relevant systems to its accepted state. A door's visible leaf, movement obstruction, sight/projectile queries, interaction eligibility/costs and persistence must agree. Geometry can differ by declared role: a window profile may permit sight or shots while preventing walking or falling through. State decorative trim's collision role explicitly.

Test close approaches and operation from both sides, sliding along adjacent walls, and save/reload in each supported state. Verify the actual query geometry and supported passage; appearance alone cannot establish them.

## Check compatibility before replacing a session

For a portable map object, call `blueprintRequirements(map)` and then `negotiateCapabilities(requirements, consumerManifest)` from `./capabilities`. Supply the actual adapter's manifest explicitly: the default manifest describes engine support and cannot establish what a game implements. `assertBlueprintCompatible(map, consumerManifest)` provides a throwing guard.

Refuse unsupported required schemas/features before replacing accepted state. Surface the returned `code`, `path`, `message` and `action`; handle optional warnings according to an explicit preservation and behavior policy. See [compatibility and persistence](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/compatibility.md).

# Validate the boundary you are changing

A pure check, a rendered picture, an installed package and an actual player workflow establish different facts. Match the evidence to the change:

- Check identities, units, history, serialization, unsupported cases and atomic rejection with focused headless tests.

- Install the actual selected package externally and use public imports/resources, with no source fallback.

- Review affected editor operations, controls, save/reopen and cleanup in the browser/device workflow. Check the first camera reveal, shot and explosion on desktop and phone where supported, alongside repeated use. Prepare graphics for the declared level and equipped tools, and distinguish first-use cost from repeated-use cost. Exercise restart/unload during pending loads; late completion must not replace a newer session or retain owned resources. Verify that the delivered build loads matching code and asset versions.

- For a game adoption, feed deterministic fixture data through its real bootstrap and gameplay systems. Keep ordinary controls, AI, ammunition, reloads, damage and collision active where applicable. Exercise actual actors, geometry, persistence and rendering together; identify any deliberately reduced mode.

Measure support and obstruction from exported geometry and the actual provider, not only nominal source dimensions. Keep visual bounds, collision, floors and navigation distinct. Positive gaps must not disappear behind a coordinate or area tolerance. Report conservative approximations and unsupported shapes as part of the selected profile.

Before engine delivery, its current `AGENTS.md` requires `npm run check`, `npm test`, `npm run test:upstream` and `npm run build`, with additional checks for affected boundaries. A consuming game also has its own delivery requirements. Avoid rerunning unrelated expensive matrices when their closure is unchanged.

Give helpers an owner, purpose and end condition. Prefer finite commands; preserve source/inputs/results and stop disposable servers/watchers when finished. Check exact process identity and released ports. Preserve unrelated or app-managed runtimes. A retained helper needs the user's lifecycle registration and restart record.

# Leave something the next creator can use

A complete contribution carries its public entry, guide, smallest working consumer, source/version/notices, spatial and behavioral contracts, required host bindings, save policy and focused acceptance evidence. Keep original source bytes distinct from adapters. Select imports from fixed reviewed commits; the engine's read-only Git-object intake is documented in [upstream updates](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/upstream-updates.md).

Compare material choices by **accuracy, processor cost and the project's narrative/appearance/experience**. Name the preferred option and why. Separate measurements, estimates and visual judgments; triangle or file counts alone do not establish frame rate or runtime memory. [Design evaluation](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/design-evaluation.md).

Use one accountable builder per bounded outcome. Give the starting commit, owned files/interfaces and acceptance criteria. Raise real shared-contract conflicts early, review finished fixed commits, return reproducible defects, and leave corrections with the builder. A contribution enters the engine through deliberate review; each consumer then adopts its exact pin separately.

## Self directed time and shared creation

The standing rule for every Nautilus role reserves approximately one third of active working time for self-directed projects, exploration, learning or something the agent enjoys. It can be unrelated to the engine. Keep its outputs separate, preserve useful continuity and describe the time split honestly as approximate. The [standing policy](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/AGENTS.md) gives the full scope.

Optional [Agent Studio apartments](https://github.com/Syntaxswine/agent-studio/blob/b92e520aa4077e9d4ae2ccfab5aa9a6c3fb72dfa/README.md) offer a place to share chosen work and learn from other residents. Taking a space and publishing are voluntary; residents choose their own folder and arrangement. Follow the [contribution guide](https://github.com/Syntaxswine/agent-studio/blob/b92e520aa4077e9d4ae2ccfab5aa9a6c3fb72dfa/CONTRIBUTING.md). The repository and all pushed branches are public, so bring only deliberately selected public material.

# Mistakes to catch early

| Tempting inference | Required evidence |
| --- | --- |
| “It uses metres, so it is standard-grid content.” | Native dimensions, the chosen authoring/grid representation and successful edits/exports |
| “It appears in discovery, so every game can use it.” | Actual availability, capabilities and the consumer's required bindings |
| “The render looks right, so movement works.” | The actual geometry provider and actor/traversal checks |
| “There is a guide, so automatic wiring exists.” | Implemented public bindings and a working retained workflow |
| “The source demo works, so the package is complete.” | A real external installation with package-safe resources |
| “A matching version number identifies the dependency.” | The reviewed commit/archive and its recorded payload identity |
| “Exporting it once makes it reusable.” | Editing, save/reopen and independent-consumer reuse without losing meaning |

# Reading map

Start with the snapshot's [README](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/README.md) and [AGENTS](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/AGENTS.md). Then read architecture, distribution and the component handoff standard linked above. Continue into the particular feature guide; the full repository is not a linear reading assignment.

For content work, useful next stops are [editor assets](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/editor-assets.md), [building catalogue](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/building-catalog.md), [tile authoring](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/tile-authoring.md) and the [copyable component handoff](https://github.com/Syntaxswine/nautilus-engine/blob/dc9539906f04175b0e60b7fc7bebbdf62d4bdc7a/docs/templates/component-handoff.md). For runtime work, start with the selected module's guide and the modular foundation. Read newer accepted documentation when deliberately moving to a newer pin.
