# Original painted bench artwork

Original Nautilus Engine bench texture artwork, created with the built-in image-generation workflow. The exact prompt and UV registration guide are retained with the untouched 1254 × 1254 master in `source/`. The two supplied rendered style references are original, accepted Nautilus equipment/actor review images; their fixed reviewed art commit and image hashes are recorded in `packages/bench-assets/source.json`. No stock wood photograph or external texture is sampled.

`bench-atlas.png` is the deterministic 1024 × 1024 RGB packing of that saved master. `tools/bench-art/bake.mjs --check` verifies it using the recorded Sharp/libvips versions. Generating another image from the prompt is not guaranteed to reproduce this artwork. Surface pins, joins, grain and wear are paint. Honey and walnut are separate painted palettes in the same file, not a dark material tint.

The original Farmyard paint and notices remain byte-preserved in their existing vendor snapshot for historical comparison. See `packages/bench-assets/NOTICE.md` for the complete bench provenance and ownership boundary. No new blanket license is asserted.
