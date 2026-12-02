# Painterly production notes

Choose an accepted shape **and** an accepted in-engine painting as references. Keep the source/master, native dimensions, mapping and meaning of the asset available to the next artist. The [shared modular workflow](https://github.com/Syntaxswine/tinderbox/blob/17875ebfafe1e83bc0081ad5020638fde4d60302/docs/art/shared-modular-art-workflow.md) is the fuller source; these notes are a compact, worked Nautilus method. That fixed guide is 20,246 bytes, SHA-256 `3321b5bc7b40786898e06dd43f3bc17ae84b29fc1cf221ee2bf9e2481ab64238`.

1. **Settle the design cheaply.** Show a readable 2D shape/paint target, axes, pivot, connections and the actual player at scale 1. Separate visual bounds from gameplay meaning. A numeric bench height alone misses a reversed back, poor fit or the wrong native player.
2. **Model what needs depth.** Spend geometry on silhouette, major bevels/guards/bosses, openings, moving pieces and deformation. Keep a denser working sculpt when useful, then simplify while protecting these forms and all native grips/connections. The AFT character pattern of about 30,000 author triangles to roughly 5,000–10,000 runtime triangles is guidance for comparable characters, not a quota for every prop. Count triangles, not ambiguous “faces.”
3. **Lay out deliberate paint regions.** Give boards, posts, end grain, wrap/fitting areas and contrasting material planes intentional UV space, grain direction and padding. Preserve borrowed character UV/projection contracts. Keep exact registration views/guides and their camera order. A generic wood swatch stretched over every part does not establish a painterly finish.
4. **Let the skin carry small detail.** Paint broad tonal planes, grain, seams, wraps, fasteners, insignia, recess shadows and edge wear. Avoid converting every line into raised mesh. Retain the unmodified generated master, exact prompt, reference identities and packing inputs. Generation can be stochastic; packing from the retained master should reproduce exact pixels and hashes.
5. **Check the actual assembly.** Inspect front/back/side and close/game-distance views under matched light. Use the real native player, not a scaled stand-in. For held art inspect the actual grip nodes and hand surfaces; for a prop inspect its joinery and relevant body relationships. A walking rig's seated study may expose cloth overlap: preserve that limitation instead of marking sitting as passed.
6. **Measure and retire.** Report actual mesh/triangle/material/texture counts and encoded bytes; distinguish upload arithmetic from driver memory or FPS. Supply the host's existing Three, declare borrowed versus owned resources, exercise two instances/replacement/disposal, and restore a borrowed reference pose even on failure.
7. **Hand off a fixed result.** Include native metadata, source/provenance/notices, focused checks, representative images and limits in one clean commit. Source art, installed package, gameplay and publication are separate milestones. Let the accountable integrator own shared registration/gates; retain prior accepted checkpoints.

## One real accepted example

The [painted bench](https://github.com/Syntaxswine/nautilus-engine/blob/364cc8bd90d6eb96bd71e69491311fef3cb4886b/docs/reviews/reusable-bench/art-correction/README.md), Artist commit `f8d907c689044df51e99065779838f7b43581b49`, preserves twelve major pieces and a 1 × 0.5 × 0.88 m native footprint. It needs only 144 triangles. The [original master/prompt/guide](https://github.com/Syntaxswine/nautilus-engine/tree/364cc8bd90d6eb96bd71e69491311fef3cb4886b/assets/benches/painted-v1/source) produce one 1024² honey/walnut atlas with separate board/post/rail/end regions. Pins and worn lips are paint. The material clone preserves host colour instead of hiding walnut under a dark tint.

The initial generic door-wood treatment and wrong-side backrest were missed in review. The corrected [matched comparison](https://github.com/Syntaxswine/nautilus-engine/blob/364cc8bd90d6eb96bd71e69491311fef3cb4886b/docs/reviews/reusable-bench/art-correction/before-after.png) and actual contact checks catch them: the back boards sit toward the user, four board/post contacts meet at native Y .19 m, and six seat/bearer contacts meet at h .43 m. A nice isolated render and a correct outer box were insufficient evidence.

The [accepted equipment paint pass](https://github.com/Syntaxswine/nautilus-engine/blob/364cc8bd90d6eb96bd71e69491311fef3cb4886b/docs/reviews/fantasy-equipment/art/painted-v2/before-after.png), fixed Artist `700bc3e93de495400bb74a6b3b7618b1426fb1f3`, is the companion style reference: modeled wrap ridges/fasteners and surface ornament became deliberate painted skins while silhouettes, sockets and functional moving parts remained. Its atlas/source tradeoff and exact counts are recorded with that work; fewer triangles alone never establish FPS.

## Common failures and a useful check

| Failure | Check |
| --- | --- |
| Generic/noisy swatch, hidden by tint | Compare per-part UV regions and both finishes to an accepted rendered style at the same light/camera |
| Correct box, wrong construction | Check actual board/post/bearer contact planes and inspect front/back/side |
| “Fits” only because the actor was resized | Record native model/profile/height and all scales; show it beside the prop with ground/rulers |
| Joints fit but clothing cuts through the seat | Inspect skinned surfaces, retain the reference warning; do not infer a production sitting role |
| Held item attached by guessed origin | Compare actual socket world transforms with actual native palms and preserve grip axes |
| Attractive source preview, missing package resource | Integrator opens the installed example without donor/authoring paths before promotion |

Start a new contribution with the [small template](templates/artist-reference-contribution.md). Fill what applies; explain an N/A instead of inventing behavior or writing a long essay.
