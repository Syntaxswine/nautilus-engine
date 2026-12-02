# Reusable Artist reference profiles

Source-only Artist candidate from verified main `364cc8bd90d6eb96bd71e69491311fef3cb4886b`, tree `6e6269ab59bdd53bbbc4ed12e0528738866867c7`. It adds two plain content records and comparison fixtures using accepted art; production assets, providers, APIs, package registration, editor/history and consumer pins are unchanged. Coder owns the optional headless authoring contract, Studio/UI, narrow content adapter and final integration/gates.

## Content to reuse

| Record | Applicable checks | Intentional limits |
| --- | --- | --- |
| [Painted bench / visual prop](../../art/reference-profiles/bench-painted.json) | Native dimensions, actual construction, skin, actual-player front/side comparison, owned/borrowed retirement | Visual-only; no collision, support or sitting. Seated reference is partial due walking cloth overlap. |
| [Held sword / round shield](../../art/reference-profiles/held-sword-shield.json) | Native art bounds/scale, actual main/off grip transforms and palms, rigid articulation capabilities, painted form/readability | Goat idle/guard at standard finish; seating checks are N/A. No hit, damage, reach/cost or action authority. |

The [small index](../../art/reference-profiles/index.json) locates both; [comparison-scenes.json](../../art/reference-profiles/comparison-scenes.json) carries the real model/profile/height, metre/frame conventions, authored reference pose, placements, camera/ruler settings and deliberate negative transforms. These are Artist-owned versioned content records, **not** a competing shared schema/registry. The Coder can adapt them without changing accepted art. The source fixture actually reads these actor/pose/placement/negative inputs.

## Actual player and deliberate failure controls

![Actual native player standing beside the accepted bench](previews/standing.png)

![Actual native player in a clearly labelled seated reference](previews/seated.png)

![Same actor/camera with accepted, wrong-height and reversed-back bench](previews/negative.png)

[Matched painted family](previews/style.png) · [Actual sword/shield grips, front and side](previews/equipment.png) · [Actual 11 m game-distance view](previews/game.png).

The player is the actual borrowed **goat / native-mammal-walk-v1**, normal native paint and skeleton, height **1.649517536 m**, scale 1. Native forward is Three +X; bench native front is negative Y, so the scene turns the bench by a quarter turn. Both use the same ground. Rulers have 0.1 m ticks and 0.5 m labels; the floor grid is 0.5 m. Front/side views are orthographic elevations; the actual game render uses a perspective camera 11 m horizontally from the scene. Native limb lengths, body geometry, UVs and scale are preserved.

The seated study is a **reversible review pose**, not a sit provider or gameplay action. The native contract still supplies idle/walk only. It moves the root down 0.23 m, solves the existing leg/arm chains and restores the borrowed transforms, active bone matrices and rifle visibility before disposal. Root translation is part of the study, not a change to the native origin or authoritative actor placement. Only a dedicated, paused preview actor may be borrowed. Normal GPU allocation can pad the skeleton's matrix storage; restoration checks compare the meaningful matrices and all transforms, not renderer padding.

**Coverage is partial:** joints and soles can be compared by eye, but the walking garment skin has 42 sampled vertices inside the seat boards. Do not call that a sitting-clearance pass. The [measured finding](FINDINGS.md) records hip/seat/knee/foot relationships, the limitation and a bounded future seam. It does not establish a bench defect. No geometry, skin, pose API or animation-role edit is smuggled into this tranche.

The negative controls use the identical native player pose/light/camera. The seat-only +0.18 m control fails all six seat/bearer contacts; the reversed-back control fails all four board/post checks. The actor never follows the wrong seat. Actual per-part bounds and sampled skin observations, rather than a good-looking box alone, support the result.

## Craft knowledge and focused evidence

The [compact painterly method](../../art/painterly-production-notes.md) preserves source/master and registration practice, deliberate UVs, silhouette versus painted detail, actual-character comparison, resource handling and fixed handoff. It has one real accepted bench example, the equipment style source, common failures/checks and public fixed source links. A future artist can fill the [one-screen contribution template](../../art/templates/artist-reference-contribution.md); no mandatory essay or universal seating checklist is added.

Reproduction in the source checkout (Node 22+, Git fixed objects, authoring Playwright/Edge):

```text
node tools/art-authoring-references/build-records.mjs
node --test tests/art-authoring-references.test.mjs
node tools/art-authoring-references/review.mjs
node tools/art-authoring-references/verify-browser.mjs
pwsh -NoProfile -File tools/art-authoring-references/verify-helpers.ps1
node tools/art-authoring-references/validate.mjs
```

`review.mjs --only seated` or `--only standing,negative` repeats only named evidence when a concrete change requires it. The helper has an actual bounded lifetime, nonsecret restart/identity records, and closes its isolated browser/HTTP server in `finally`. No user browser is attached. Stop disposable helpers after capture.

[Role-specific check results](check-results.json), [actual source camera/bounds/pose/grip evidence](source-review.json), [GPU/observer/restore evidence](resource-review.json), [source identities and new-file hashes](provenance.json), and [native helper verification](helper-verification.json) are adjacent. Seven focused tests cover the actual goat, source skinned surface transforms, native scales/lengths/grounding, exact restore/failed-target rollback, negative controls, honest overlap status and rigid grip/articulation limits. The actual renderer check retires three instances to zero geometry/texture counts despite a throwing/reentrant observer and confirms the actual game render camera. Release owned textures while renderer hooks remain alive; close the renderer afterward.

Resource facts are inherited from accepted art: bench 144 triangles / 12 mesh batches / one borrowed 1024² atlas; sword 300 triangles / four batches; round shield 1,324 triangles / three batches, each held item owning one 512² RGBA paint texture. Full reference scene counts include actual character paint, ground, debug markers and rulers and are recorded separately. No FPS or driver-memory claim is made. The two content JSON records are small source metadata; new PNGs are actual review renders, not new production art.

For accuracy, actual native geometry and preserved bone lengths give a defensible proportion reference while exposing unsupported seated cloth deformation. For efficiency, this reuses accepted assets and adds no production renderer/service; reference-tool costs are explicit, not an engine speed claim. For narrative, matched painted gear/props make style and player scale readable together (a visual judgment). Prefer this actual-player review over dimensions alone for prop fit, and preserve role-specific criteria for held equipment. Installed-package/UI integration and full four gates remain Coder-owned after acceptance; nothing is pushed or published by this local art checkpoint.
