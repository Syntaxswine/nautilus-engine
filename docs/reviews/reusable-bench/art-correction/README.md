# Bench construction and painterly skin correction

Source art candidate from fixed main `5062fa1a1341b91bacab0d694854bbe669f9c069` (tree `7b7df4f0e6a964ba7b4305c4657316d88d02b4c7`). This corrects the backrest facing and replaces the generic stretched/tinted door wood with an original, deliberately laid-out bench skin. It is a local Artist handoff; package registration/installed integration and whole-engine delivery belong to the Coder after visual acceptance.

The two back boards now occupy native Y **0.15–0.19 m**, against the seating-side faces of the uprights at **0.19–0.25 m**. Front is negative Y. Their rear/front contact plane is 0.19 m, with overlap in X and height at each of four board/post contacts. Painted timber pins identify the fixing positions. There are no protruding posts on the sitter's side of the back boards. The rear-post move preserves the exact actual and declared 1 × 0.5 × 0.88 m footprint, while retaining 0.04 m overlap with the rear seat plank and 0.03 m with each side bearer. The upper bearers and all six seat-plank contacts at height 0.43 m are unchanged.

All twelve part IDs, family/content IDs, content version, placement frame, ground-centre origin, quarter turns, working floors and supported edits are preserved. `index.js`, both public declarations and the usage card are byte-identical. This remains **visual-only**: no sitting, support, collision or gameplay behavior is added. The native character is standing in the comparisons.

## Images

![Matched old and corrected bench, honey and walnut](before-after.png)

![Native front, back, side and seating-side views](contact-sheet.png)

[Honey close](honey-close.png) · [Walnut close](walnut-close.png) · [Rear construction](back-close.png) · [Side construction](side-close.png) · [Native scale and accepted style](native-scale.png) · [11 m matched tactical comparison](game-distance.png).

These are actual source-native Three renders. Matched before/after views use identical camera transforms/projections and lighting per pair. Baseline geometry, UVs and tints come from exact fixed Git objects; review relocation changes only imports/resource URLs and retains the unchanged public content validator. All models are scale 1. The accepted native goat, axe and wooden shield are actual in-engine style/scale references, not flat cutouts. The unadorned contact views report 144 actual rendered triangles and 12 calls per bench. Scene views also include floor/grid/reference-actor costs; do not attribute those counts to the bench.

## Paint and ownership

The [original atlas](../../../../assets/benches/painted-v1/bench-atlas.png) contains honey on its left half and a separately painted warm walnut palette on its right. The five seat/back planks, four posts and three rails each receive distinct patches. Broad faces use the whole individual board; narrow edges use quieter bands; end caps use painted growth arcs. Four-pixel UV insets avoid neighbouring islands. Fixing pins, join shadows, grain, worn lips and light bevel accents are all pixels. There is no additional surface mesh, normal/bump/displacement map or shader.

Both finish multipliers are white so walnut's painting stays visible and an intentional host colour remains intact. `benchResourceURLs().wood` keeps the same property/return shape but resolves the original bench atlas. The host still supplies the existing Three namespace and owns its painted material/texture/sampler. A model owns twelve private geometries and one private cloned material, with no texture clones or pools. The accepted observer-safe cleanup implementation is unchanged. In source metadata `wood.commit` is empty for original in-tree art; the digest and enclosing reviewed engine commit pin it, rather than a fictitious donor commit.

The [master, exact prompt and UV guide](../../../../assets/benches/painted-v1/source/) and [source manifest](../../../../packages/bench-assets/source.json) retain the creation inputs and hashes. The built-in `image_gen` tool produced the original 1254² master; packing resizes it to 1024² with Lanczos3 and no repaint/recolour. Image generation is stochastic. Exact packing from the saved master is reproducible with the recorded Sharp 0.35.5 / libvips 8.18.7 versions. The old Farmyard atlas and its notices are untouched and retained for historical comparison.

## Measured inventory

| Per native bench / runtime skin | Before | Correction |
| --- | ---: | ---: |
| Triangles / mesh batches | 144 / 12 | 144 / 12 |
| Vertices / geometry buffer bytes | 288 / 10,080 | 288 / 10,080 |
| Owned geometries / cloned materials | 12 / 1 | 12 / 1 |
| Borrowed texture references | 1 | 1 |
| PNG size | 1254² RGB | 1024² RGB |
| Encoded PNG bytes | 2,757,790 | 1,599,049 |
| RGBA8 base allocation arithmetic | 6,290,064 | 4,194,304 |
| RGBA8 full mip chain arithmetic | 8,384,072 | 5,592,404 |

These are generated buffer counts, actual encoded bytes/dimensions and explicit RGBA8 allocation arithmetic, not measured driver memory or an FPS claim. The retained original master adds 2,559,686 authoring bytes; the old vendor atlas is still present. The source/review archive therefore grows even though the runtime texture payload is smaller. [Detailed measurements](measurements.json) also record runtime JavaScript bytes, native bounds and contacts.

For accuracy, this construction puts the backrest on the usable side and connects every major load-bearing piece visually. For efficiency, geometry/material counts are unchanged and the runtime texture is smaller. For narrative, the new coherent brushwork and visible walnut midtones match the accepted painted native gear better than the generic wood treatment. The corrected skin/construction is preferred for Nautilus's painted tactical assets; that style judgment is subjective. The inherited compatibility/profile and visual-only boundaries stay intact.

## Focused proof and reproduction

From the source checkout, with Node 22+ and authoring dependencies available:

```text
node tools/bench-art/baseline.mjs --check
node tools/bench-art/bake.mjs --check
node tools/bench-art/measure.mjs
node tools/bench-art/validate.mjs
node tools/bench-art/review.mjs
node tools/bench-art/verify-browser.mjs
pwsh -NoProfile -File tools/bench-art/verify-helpers.ps1
```

Sharp is needed only by guide/packing/inventory tools; Playwright plus Edge by source review. Tools resolve the installed authoring dependencies or the Codex bundled dependency directory. The baseline tool requires the fixed Git object above. `--only <image-name>` on the review tool repeats one named view if a concrete defect requires it; no preview server is retained.

The fifteen focused tests prove the sitter-side four back contacts, unchanged six bearer contacts/other structure and full bounds; per-part/end-grain UV regions and palette separation; deterministic instance arrays; existing placement/rejection behavior; repeated, reentrant and throwing cleanup; rollback; and borrowed paint preservation. [Focused result](focused-checks.json), [source browser counts/cameras/native evidence](source-review.json), [actual GPU retirement check](resource-review.json) and [helper verification](helper-verification.json) are adjacent.

The GPU check uploads two additional finishes from the actual PNG, then retires them separately. Geometry memory returns to the source scene baseline, the second instance survives the first retirement, borrowed texture/material state is preserved, later renderer disposal hooks still run after an early throwing observer, and repeated retirement is terminal. The review host subsequently retires its own paint/floor and returns geometry/texture counts to zero. Review helpers have real short expiry, restart/identity records and supported finally-close paths; native verification confirms their recorded processes exited and ports were released.

No package/global registry, public export, editor, consumer pin, save, gameplay, native-actor or shared cleanup source is changed. No installed-package or whole-engine release claim is made by this art checkpoint. The Coder's bounded successor must carry the new renderer dependency/asset/source/notice closure and update any shared guide/registration evidence before publication. The original construction is intentionally simple and upright; pins are painted cues and there is no interior mortise mesh or structural simulation.
