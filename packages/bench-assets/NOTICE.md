# Wooden bench sources

The native bench definition, semantic part names, finish tints, geometry/UV construction and editor binding are original Nautilus Engine work. Content family `nautilus:wooden-bench`, content version `1.0.0`, profile `native-visual-bench-v1` describe this fixed recipe. There is no sampled model or donor geometry import.

The wood paint is reused unchanged from Farmyard Commando commit `251bf8094b5f9ebe44208443084c1a6d6658512a`, original path `sites/tactical-animal/dist/aft/assets/environment/hybrid-surfaces/wood-factory-v2.png`. Its 2,757,790 bytes have SHA-256 `fd84b8b6dffb4974ce19c51d8a8e0dbe7295a2dddcf8c262eaa94e542ed64021`. The existing immutable `vendor/farmyard-door-visuals/251bf8094b5f9ebe44208443084c1a6d6658512a` snapshot, provenance and original MIT notice remain the source record. See the root `NOTICE.md` and snapshot notices for the preserved terms.

The model receives the host Three namespace and a borrowed painted material. It clones only private finish materials, samples board regions with private geometry UVs and never mutates or disposes the borrowed material, texture, sampler, Source or renderer. No image pixels, shader or texture service are added.

Visual content grants no collider, support, sitting, inventory or other gameplay behavior. Any game adoption requires its own explicit integration and policy.
