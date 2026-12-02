# Rug spec

## Summary

A rug is a flat textile slab on the floor: a plan outline (rectangle, long runner, circle, oval), a thin body (5 mm
kilim to 45 mm shag), an edge treatment (fringe, tassels, binding, serging, a braided coil) and a woven design
(border and field, medallion, stepped diamonds, bands). It is the first type whose identity is almost entirely
**plan outline + surface design**. Seen from the side, every rug is the same 1 cm slab. That makes it fun in a different
way from wave 1 and 2. The geometry is cheap, so the budget goes to a richer pattern: a Persian medallion with corner
quarters and ivory guard stripes, a kilim of stepped lozenges with tasselled ends, a rag-braided oval of coloured
coils, a lumpy shag. Seeds differ first in **outline and construction** (kind × style, both cycled groups), then
**size**, **edge**, **layout** (border bands, coils, pile), **colours**, **motif** and **texture**.

Rugs anchor groupings in the wave-4 ensembles (living set: sofa + coffee table + rug + lamp). This spec keeps that in
view: the outline is analytic and exposed (`rugOutline(p)`), the top height is a param (`thickness`), and `kind` is
a pinnable group (W1) so a set can ask for "a rect rug" or "a runner".

Conventions for this type: the item is centred on x/z, the bottom face lies **exactly on y = 0**, and the **long axis
runs along x** (rect, runner and oval). The ±x short ends carry fringe and tassels. Rugs are symmetric, so +z has no
special meaning. The camera looks along (1.25, 1.2, 1.7), so x runs across the screen and every rug shows its full
length.

## Real-world references and dimensions

| Dimension | Real range | Used | Source |
|---|---|---|---|
| Rect area rugs | 3×5, 4×6, 5×7, 5×8, 6×9, 8×10, 9×12 ft; metric 91×122, 122×183, 152×213, 152×244, 183×274, 244×305 cm | 1.20×1.70 … 2.00×2.80 m (nominal picks ±3 %) [8×10 ft and up are room rugs that would need a 3.6 m cell; capped] | [HomeDepot sizes], [Nazmiyal], [Macy's] |
| Runner | 2–3 ft wide (0.61–0.91 m), 6–14 ft long; common 2×8, 2×10, 3×12 ft | width 0.60–0.90, length 1.80–2.80, aspect ≥ 2.5 | [HomeDepot sizes], [Nazmiyal] |
| Round | ⌀ 4, 6, 8, 10 ft (1.22, 1.83, 2.44, 3.05 m) | ⌀ 1.20–2.20 [2.44 does not fit a 2.4 m z cell] | [HomeDepot sizes], [Macy's] |
| Oval | 3×5 to 10×13 ft (braided ovals: 5×8, 7×9 common) | 1.00–1.60 wide, aspect 1.4–1.7, length ≤ 2.60 | [HomeDepot braided], [Wayfair braided] |
| Flatweave / kilim thickness | 3–5 mm (0.12–0.21 in) | 5–8 mm [lifted to ≥ 5 mm for depth precision, see Reading at grid distance] | [Kilim.com], [Wayfair pile] |
| Low pile | < 6 mm (< 0.25 in) | bound/jute 6–10 mm overall | [Wayfair pile], [Schoolhouse] |
| Medium pile | 6–19 mm (0.25–0.75 in) | Persian 8–14 mm, tufted modern 10–20 mm | [Wayfair pile], [Schoolhouse] |
| High pile / shag | ≥ 13–19 mm pile, shag "deep, uneven" | 25–45 mm (+ lumps ≤ 35 % of that) | [Wayfair pile], [OneKingsLane] |
| Braided rug thickness | 6–13 mm (0.24–0.5 in) | 10–16 mm | [HomeDepot braided], [Wayfair braided] |
| Braid width (one coil) | ≈ 2.5–4 cm (1–1.5 in) | coil pitch 3.5–6 cm [coarser on purpose: ≤ 20 coils keeps triangles ≤ 3.6k] | estimate from product photos |
| Fringe length | ≈ 5–10 cm on knotted Oriental rugs | 4–10 cm | estimate (listing photos; no source gives a standard) |
| Persian border width | ≈ 10–18 % of the rug width, flanked by 1–2 narrow guard stripes | 10–16 % of the short side, clamped 0.08–0.30 m; guards 1.2–3 cm | estimate (catalogue photos) |

Sources:
- [HomeDepot sizes] [Rug sizes for your space](https://www.homedepot.com/c/rug_sizes)
- [Nazmiyal] [Standard rug sizes](https://nazmiyalantiquerugs.com/blog/what-are-the-standard-sizes-of-rugs/), [Rug size chart](https://nazmiyalantiquerugs.com/rug-size-chart-and-guide/)
- [Macy's] [Standard rug sizes and shapes](https://macys.com/ce/how-to-choose-a-rug/standard-rug-sizes-shape)
- [Wayfair pile] [Rug pile heights: what they mean](https://www.wayfair.ca/sca/ideas-and-advice/guides/rug-pile-heights-what-they-mean-T23390)
- [Kilim.com] [Rug thickness guide](https://www.kilim.com/kilim-wiki/rug-thickness-guide)
- [Schoolhouse] [Rug pile height guide](https://schoolhouse.com/blogs/how-to/rug-pile-height-guide)
- [OneKingsLane] [Rug guide: pile height](https://www.onekingslane.com/live-love-home/rug-guide-rug-pile-height/)
- [HomeDepot braided] [Braided oval rugs (product listings)](https://www.homedepot.com/b/Flooring-Rugs/5-in/Oval/N-5yc1vZarfmZ1z0z6kgZ1z13oio)
- [Wayfair braided] [Braided area rugs](https://www.wayfair.com/rugs/sb1/braided-area-rugs-c215386-a1245~2144.html)

## Two cycled axes: style × kind (W1)

A rug has two independent silhouette axes, the same situation as the cabinet (W1):

- **kind** = plan outline and proportions: `rect`, `runner`, `round`, `oval`. At grid distance it is the strongest cue.
- **style** = construction and design language: the edge, thickness, surface relief and motif family.

Every style × kind combination exists in the real world: Persian runners and rounds, kilim runners, braided rects with
rounded corners, shag ovals. Each is buildable from the same outline family (below). With both axes as cycled groups,
"same rug as a runner" and "same shape as a kilim" are each one ⟳ press. The wave-4 living set can also pin `kind`
without hunting through styles. The definition declares `kinds` and uses `rollCycle(g, 'kind', kinds)`, the one
extra cycled group W1 allows. Kind does not read style and style does not read kind. Where a combination needs
adapting, the later groups do it (fringe only on straight ends; braided outlines get large corner radii).

## Styles

Weights sum to 1.00. On the floor the cue is the outline (kind) plus the edge and relief signature below, not colour.

### persian (weight 0.22)
- **Silhouette:** a medium-pile slab with a wide dark border ring framed by thin ivory guard stripes around a field that
  holds a central medallion (rect: plus corner quarter-medallions; runner: 2–4 repeated medallions). Rect and runner
  rugs have a cream fringe on both short ends.
- **Parts:** ring slab with zones [outer guard, border, inner guard, field]; fringe combs ×2 (rect/runner).

### kilim (weight 0.20)
- **Silhouette:** the thinnest rug (5–8 mm). An all-over field of stepped lozenges or bold bands, sometimes a narrow
  border. On rect and runner kinds each short end has a woven end band and a row of 6–16 chunky tassel bundles.
- **Parts:** ring slab [optional border, field]; end band `beam` ×2; tassel combs ×2 (rect/runner).

### braided (weight 0.13)
- **Silhouette:** concentric coils that follow the outline, so the top is ridged and each coil is a different rag
  colour. Round, stadium oval, or a rectangle with big rounded corners. No fringe: the outermost coil is the edge.
  It reads as "braided" even in grey.
- **Parts:** ring slab with ridged profile, one zone per coil, vertex-coloured.

### shag (weight 0.13)
- **Silhouette:** thick (25–45 mm), soft rounded rim, lumpy top (seeded height jitter on interior rings), usually one
  colour with bouclé texture. Its edge casts a real shadow, so it is the only rug that visibly sits *on* the floor.
- **Parts:** ring slab with jittered interior rings; optional serged rim zone.

### bound (weight 0.16)
- **Silhouette:** a natural-fibre (jute/sisal) flatweave in a herringbone weave texture, with a crisp contrasting
  binding tape (cotton, linen or leather, 2.5–6 cm) raised 1–2 mm around the whole edge. Clean, modern, no fringe.
- **Parts:** ring slab [binding, field]; optional field bands.

### modern (weight 0.16)
- **Silhouette:** hand-tufted, often with soft rounded corners or (oval kind) an organic **pebble** outline. Bold
  large-scale stripes, a line trellis (Beni Ourain), concentric rings or big spots. Some have a **carved** border:
  a band 2–4 mm lower than the field, with a visible step.
- **Parts:** ring slab [optional carved border, field], optional serged rim.

Deferred (Open questions): rag-rug stripes as a separate style (kilim bands cover it), Moroccan high-pile with tassels
on all four corners, hide/cowhide outline, layered rugs (two rugs stacked), runner with pom-pom trim.

## Outline family

Every rug body is built from rings that are **inward offsets of one plan outline**. Insets are exact (or close to exact)
in this family, so border and coil widths stay constant all the way round:

| `outlineShape` | Defined by | Inset by d | Used for |
|---|---|---|---|
| `roundRect` | half extents `hx`, `hz`, `corner` (≤ min(hx, hz)) | exact: roundRect(hx − d, hz − d, max(corner − d, 0)) | rect, runner, round (`corner = hx = hz`), braided oval as a stadium (`corner = hz`) |
| `ellipse` | `hx`, `hz` | offset curve along the ellipse normals (valid for d < hz²/hx; borders are clamped below it) | oval for persian, kilim, shag, bound, modern (50 %) |
| `pebble` | `hx`, `hz`, `wobble` (0.03–0.08 of hz), `lobes` 3–5, `lobePhase` | offset along the sampled normals (wobble keeps curvature low) | modern oval (50 %) |

`round` is a `roundRect` with `corner = hx = hz`. A stadium is `corner = hz`. Coil rings and the shader's `rings`
motif then share one definition: distance to the core box `[−(hx − corner), hx − corner] × [−(hz − corner), hz − corner]`.

## Parameters

Units in meters. Every field exists for every style; fields that do not apply take neutral values (`0`, `false`,
`null`, `'none'`), so the field set is fixed (R2).

### Master table

| Name | Range / set | Distribution | Depends on | Group |
|---|---|---|---|---|
| `style` | persian, kilim, braided, shag, bound, modern | `rollStyle(g, styles)`: 0.22 / 0.20 / 0.13 / 0.13 / 0.16 / 0.16 at re-roll 0 (R1) | none | style |
| `kind` | rect, runner, round, oval | `rollCycle(g, 'kind', kinds)`: 0.45 / 0.20 / 0.20 / 0.15 at re-roll 0 (W1) | none | kind |
| `length` | rect: nominal {1.70, 1.95, 2.30, 2.40, 2.80}; runner 1.80–2.80; round = diameter; oval 1.40–2.60 | per-kind table below, then `× (0.97–1.03)` jitter, then clamp | style, kind | size |
| `width` | rect: nominal {1.20, 1.33, 1.60, 1.70, 2.00}; runner 0.60–0.90; round ⌀ 1.20–2.20; oval 1.00–1.60 | per-kind table below; clamped ≤ 2.20 (round), ≤ 2.00 (rect) | style, kind | size |
| `hx`, `hz` | `length / 2`, `width / 2` | derived | length, width | size |
| `thickness` | persian 0.008–0.014 · kilim 0.005–0.008 · braided 0.010–0.016 · shag 0.025–0.045 · bound 0.006–0.010 · modern 0.010–0.020 | uniform | style | size |
| `outlineShape` | roundRect, ellipse, pebble | rect, runner, round → roundRect; oval → braided: roundRect (stadium) · modern: pebble 0.5 / ellipse 0.5 · others: ellipse | style, kind | size |
| `corner` | rect/runner: persian, kilim, bound 0.004–0.012 · shag 0.04–0.10 · modern 0.008 (0.5) or 0.08–0.30 (0.5) · braided 0.35–0.50 × width; round: `hx`; braided oval: `hz`; ellipse/pebble: 0 | weighted then uniform; clamped ≤ min(hx, hz) | style, kind, width | size |
| `wobble`, `lobes`, `lobePhase` | 0.03–0.08 × hz / int 3–5 / 0–2π (pebble only, else 0) | uniform / int / uniform | outlineShape | size |
| `edgeRadius` | `clamp(thickness × (0.35–0.50), 0.002, 0.45 × thickness)`; shag `0.6 × thickness` | uniform then clamp / derived | thickness | size |
| `outlineSteps` | roundRect: 4 × (cornerSteps + 1), cornerSteps 2 (corner < 0.03) / 4 (< 0.15) / 8; circle and ellipse 40; stadium 2 × 18; pebble 56 | derived | outline | size |
| `edgeKind` | fringe, tassels, binding, serged, none (per-style table) | weighted pick; round/oval: fringe and tassels → serged | style, kind | edge |
| `fringeLength` | fringe 0.04–0.10 · tassels 0.06–0.10 · else 0 | uniform | edgeKind | edge |
| `fringeCount` | fringe: `clamp(round(2·hz / pitch), 12, 90)` with pitch 0.012–0.024 · tassels: `clamp(round(2·hz / pitch), 4, 16)` with pitch 0.09–0.16 · else 0 | derived from a rolled pitch | edgeKind, size | edge |
| `fringeTaper` | fringe 0.6–0.9 (tip width ÷ base width) · tassels 0.25–0.4 · else 0 | uniform | edgeKind | edge |
| `fringeSplay` | 0–6° max yaw per strand (hashed per strand in build) | uniform | edgeKind | edge |
| `fringeJitter` | 0–0.25 (length variation fraction, hashed per strand) | uniform | edgeKind | edge |
| `fringeHeight` | 0.003–0.004 (strand roof height) | uniform | edgeKind | edge |
| `endBand` | tassels: 0.015–0.04 (woven end band width along x) · else 0 | uniform | edgeKind | edge |
| `bindingWidth` / `bindingLift` | binding: 0.025–0.06 / 0.001–0.002 · else 0 | uniform | edgeKind | edge |
| `sergeWidth` / `sergeLift` | serged: 0.008–0.014 / 0.0005–0.0015 · else 0 | uniform | edgeKind | edge |
| `overallLength`, `overallWidth` | `2·hx + 2·fringeLength`, `2·hz` | derived | size, edge | edge |
| `edgeInset` | `bindingWidth + sergeWidth` (the first inset of the layout zones) | derived | edge | edge |
| `guardCount` | persian: 2 (0.6) / 1 (0.3) / 0 (0.1) · kilim with border: 0 (0.6) / 1 (0.4) · else 0 | weighted | style | layout |
| `guardWidth` | 0.012–0.03 (when guardCount > 0, else 0) | uniform | guardCount | layout |
| `borderWidth` | persian 0.10–0.16 × min(2hx, 2hz) · kilim 0 (0.5) or 0.06–0.12 · modern 0 (0.5) or 0.04–0.10 · bound, shag, braided 0; clamped to 0.08–0.30 when > 0 and so that `fieldHz ≥ 0.20` (round: field radius ≥ 0.30), and ≤ 0.9 × hz²/hx for ellipses | weighted then uniform then clamp | style, size, edge | layout |
| `carveDepth` | modern with border: 0 (0.5) or 0.002–0.004 · else 0; clamped ≤ thickness − 0.006 | weighted then uniform then clamp | style, borderWidth, thickness | layout |
| `fieldInset` | `edgeInset + guardCount·guardWidth + borderWidth` (bound: the inner band is a zone inside the field, not part of the inset) | derived | edge, layout | layout |
| `fieldHx`, `fieldHz` | `hx − fieldInset`, `hz − fieldInset` (pebble: same, approximate) | derived | size, fieldInset | layout |
| `coilPitch` | braided 0.035–0.06 · else 0 | uniform | style | layout |
| `coilCount` | braided: `clamp(floor(min(hx, hz) / coilPitch), 6, 20)`; `coilPitch` re-derived = `min(hx, hz) / coilCount` · else 0 | derived | size, coilPitch | layout |
| `coilRidge` | braided 0.25–0.45 × thickness · else 0 | uniform | thickness | layout |
| `pileStep` / `pileJitter` | shag: 0.06–0.10 (interior ring spacing) / 0.15–0.35 × thickness · else 0 | uniform | style, thickness | layout |
| `innerBandGap` / `innerBandWidth` | bound: 0.010–0.040 inside the binding / 0.006–0.020 (a second, narrow binding-coloured band; trim role) · else 0 | uniform | style | layout |
| `pileSeed` | int 0–9999 (shag lumps, braided coil colour order, fringe hash; W5 "detail from a param seed") | int | none | layout |
| `fieldColor`, `borderColor`, `motifColor`, `motifColor2`, `motifColor3`, `trimColor` | per-style palette recipes (below); all six drawn every seed | pickers, then guards | style | palette |
| `fieldName`, `borderName` | paint name or `null` (for describe) | derived | palette | palette |
| `fieldMotif` | medallion, diamond, lattice, stripes, rings, floral, dots, coils, none (per-style table) | weighted; runner/round adaptations below | style, kind | pattern |
| `borderMotif` | persian: none 0.45 / dots 0.25 / floral 0.30 · others: none | weighted | style | pattern |
| `motifSpacing` | diamond 0.18–0.40 (kilim 0.20–0.45) · lattice 0.14–0.26 · stripes 0.12–0.50 (period) · rings 0.10–0.25 · dots 0.15–0.30 · floral 0.10–0.16 · else 0 | uniform | fieldMotif | pattern |
| `motifWidth` | line or band fraction: diamond/medallion 0.06–0.18 · lattice 0.04–0.08 · stripes 0.2–0.6 · rings 0.3–0.6 · dots `size` 0.18–0.30 · else 0 | uniform | fieldMotif | pattern |
| `motifSteps` | kilim: 3–6 (always stepped) · persian 0 (0.6) / 4–6 (0.4) · else 0 | weighted / int | style, fieldMotif | pattern |
| `motifNested` | diamond/medallion 1–3 · else 0 | int | fieldMotif | pattern |
| `medallionShape` | lozenge 0.5 / round 0.3 / stepped 0.2 (kilim: stepped) · else `'none'` | weighted | style, fieldMotif | pattern |
| `medallionRadius` | 0.24–0.36 × min(2·fieldHx / repeat, 2·fieldHz) · else 0 | uniform then derived | fieldMotif, layout | pattern |
| `medallionRepeat` | `clamp(round(0.9 × fieldHx / fieldHz), 1, 4)` (runner → 2–4) · else 0 | derived | fieldMotif, layout | pattern |
| `medallionCorners` | persian rect with repeat = 1: true 0.6 / false 0.4 · else false | weighted | fieldMotif, kind | pattern |
| `stripeAxis` | runner: `'x'` (bands across the length) · else `'x'` 0.75 / `'z'` 0.25 · `null` without stripes | weighted | fieldMotif, kind | pattern |
| `stripeIrregular` | kilim 0.4–1 · bound 0–0.2 · modern 0–0.3 · else 0 | uniform | style, fieldMotif | pattern |
| `coilOrder` | braided: banded 0.6 / random 0.4 · else `'none'` | weighted | style | pattern |
| `fieldTexture` | for motif-less parts: linen 0.4 / bouclé 0.2 / herringbone 0.2 / flat 0.2 · bound: herringbone 0.7 / linen 0.3 · shag: bouclé | weighted | style | finish |
| `thread` | 0.8–1.3 (linen/bouclé thread scale; shag bouclé 2.0–3.5 for big loops) | uniform | fieldTexture | finish |
| `abrash` | persian, kilim 0.08–0.25 · others 0–0.08 (low-frequency tone banding of hand-dyed wool) | uniform | style | finish |
| `pileNoise` | 0.1–0.4 (fine pile speckle inside `ornament`, fades at distance) | uniform | none | finish |
| `trimTexture` | linen 0.6 / flat 0.4 (leather binding: flat) | weighted | palette | finish |
| `roughness` | 0.85–0.95 · modern 0.70–0.90 (viscose sheen) | uniform | style | finish |

### Per-style tables

| Field | persian | kilim | braided | shag | bound | modern |
|---|---|---|---|---|---|---|
| rect nominal weights (120×170 / 133×195 / 160×230 / 170×240 / 200×280) | .10 / .20 / .30 / .20 / .20 | .15 / .25 / .30 / .15 / .15 | .30 / .35 / .25 / .10 / 0 | .30 / .30 / .25 / .15 / 0 | .10 / .25 / .30 / .20 / .15 | .15 / .25 / .30 / .15 / .15 |
| round ⌀ weights (1.20 / 1.50 / 1.80 / 2.00 / 2.20) | .15 / .30 / .30 / .15 / .10 | .25 / .35 / .25 / .15 / 0 | .35 / .40 / .25 / 0 / 0 | .35 / .35 / .20 / .10 / 0 | .20 / .30 / .25 / .15 / .10 | .20 / .30 / .25 / .15 / .10 |
| oval / runner | oval 1.0–1.6 × aspect 1.4–1.7 (braided ≤ 2.4 long); runner 0.60–0.90 × 1.80–2.80, aspect ≥ 2.5 | same | same | same | same | same |
| edgeKind (rect/runner) | fringe .85 / serged .15 | tassels .7 / fringe .3 | none | none .6 / serged .4 | binding | serged .6 / none .4 |
| edgeKind (round/oval) | serged | serged | none | none .6 / serged .4 | binding | serged .6 / none .4 |
| fieldMotif | medallion .55 / diamond .25 / floral .20 | diamond .5 / stripes .3 / medallion .2 | coils | none .7 / rings .15 / stripes .15 (rings on round only, else none) | none .7 / stripes .3 | stripes .3 / lattice .3 / rings .2 / dots .2 |

Kind adaptations (pattern group, from params, no extra draws): `rings` on a rect becomes rounded-rect rings around
the core box (that is what the family gives anyway). A `medallion` on a runner repeats 2–4 times (`medallionRepeat`).
`medallionCorners` applies only to rect kinds with one medallion. A round persian has no corners and no fringe.

### Palette recipes (palette group)

All six colours are drawn on every seed, so the streams stay stable and the calm test sees every hex. Paint picks use
the new weighted `paintColor(r, { weights })` (below). Fallback without it: `paintColor(r)` re-drawn until the name
is in the style's set is **not** allowed (variable draw count). Use the unweighted `paintColor` and accept the wider
range instead.

| Style | fieldColor | borderColor | motifColor / motifColor2 / motifColor3 | trimColor |
|---|---|---|---|---|
| persian | paint {oxblood .35, navy .25, terracotta .20, cream .10, slate blue .10} | paint: warm field → {navy .5, charcoal .3, cream .2}; cool/cream field → {oxblood .5, terracotta .3, charcoal .2} | `harmoniousSecondary(field, 'light')` / `accentColor(r, field)` / `shade(border, +0.25)` | ivory `capSaturation(0.11, 0.15–0.25, 0.82–0.88)` (the bed's ivory) |
| kilim | paint {terracotta .30, oxblood .20, ochre .15, cream .15, charcoal .10, olive .10} | paint {charcoal .3, cream .3, ochre .2, slate blue .1, teal .1} | `accentColor(r, field)` / `harmoniousSecondary(field, 'dark')` / `harmoniousSecondary(field, 'light')` | ivory, as persian |
| braided | `fabricColor(r, { mood: 'muted' })` | `accentColor(r, field)` | `harmoniousSecondary(field, 'dark')` / `shade(field, +0.2)` / `paintColor` | `shade(field, −0.15)` |
| shag | `fabricColor(r, { mood })`, mood neutral .6 / muted .4 | `shade(field, −0.12)` | `harmoniousSecondary(field, light/dark)` / `accentColor` / `shade(field, +0.1)` | `shade(field, −0.2)` |
| bound | jute `capSaturation(0.09–0.11, 0.28–0.40, 0.55–0.68)` | `shade(field, −0.12)` | `shade(field, −0.18)` / `shade(field, +0.12)` / `paintColor` | binding: `pickLeather` .35 / paint {charcoal, navy, olive, cream} .40 / `fabricColor(neutral)` .25; all three candidates are drawn on every seed (fixed draw count), one is chosen |
| modern | `fabricColor(r, { mood })`, muted .5 / bold .3 / neutral .2 | `harmoniousSecondary(field, mode)`, mode from `HARMONY_MODES` | `accentColor(r, field)` / `harmoniousSecondary(field, 'dark')` / `shade(field, +0.15)` | `shade(field, −0.2)` |

Guards (palette group, after the draws):
- **Floor contrast.** The default ground is `#ece8e1` (l ≈ 0.90). `fieldColor` and `borderColor` are capped at
  l ≤ 0.80 with `shade` (pale rugs fade into the floor; the stool, bed and shelf reviews all hit this). `trimColor`
  (ivory fringe and guards) is exempt: it is detail, and the dark border frames it.
- **Border vs field.** If |Δl(field, border)| < 0.10, `shade(border, −0.15)` (or +0.15 when the border is already dark).
- **Coil contrast (braided).** Neighbouring coil colours differ by Δl ≥ 0.06. The order is built in `build` from the
  four colours and `pileSeed`; the palette guard only ensures the four colours span Δl ≥ 0.15.

## Re-roll groups

Modern streams (`${itemSeed}/${group}/${n}`). `style` (R1) and `kind` (W1) are cycled.

| Order | Group | Owns | Reads | Visibly changes |
|---|---|---|---|---|
| 1 | `style` | style | none | construction, edge, relief, motif family |
| 2 | `kind` (`rollCycle`) | kind | none | outline: rect / runner / round / oval |
| 3 | `size` | length, width, hx, hz, thickness, outlineShape, corner, wobble, lobes, lobePhase, edgeRadius, outlineSteps | style, kind | size, thickness, corner softness, pebble shape |
| 4 | `edge` | edgeKind, fringeLength, fringeCount, fringeTaper, fringeSplay, fringeJitter, fringeHeight, endBand, bindingWidth, bindingLift, sergeWidth, sergeLift, overallLength, overallWidth, edgeInset | style, kind, size | fringe vs tassels vs serging, fringe length and density, binding width. `appliesTo: (p) => p.style !== 'braided'` (neutral `'none'`, 0) |
| 5 | `layout` | guardCount, guardWidth, borderWidth, carveDepth, fieldInset, fieldHx, fieldHz, coilPitch, coilCount, coilRidge, pileStep, pileJitter, innerBandGap, innerBandWidth, pileSeed | style, size, edge | border and guard bands, carving, coil count, shag lumps, bound inner band |
| 6 | `palette` | fieldColor, borderColor, motifColor, motifColor2, motifColor3, trimColor, fieldName, borderName | style | all colours |
| 7 | `pattern` | fieldMotif, borderMotif, motifSpacing, motifWidth, motifSteps, motifNested, medallionShape, medallionRadius, medallionRepeat, medallionCorners, stripeAxis, stripeIrregular, coilOrder | style, kind, layout | the woven design |
| 8 | `finish` | fieldTexture, thread, abrash, pileNoise, trimTexture, roughness | style, palette | fibre texture, abrash, sheen |

Group ids `kind`, `size`, `edge` and `layout` are type-specific. Labels: Style, Shape, Size, Edge, Layout, Colours,
Pattern, Texture.

Later-group fields that may change when an earlier group is re-rolled (isolation allow-list):
- **Re-roll `kind`:** every `size` field. Edge: `edgeKind` (fringe ↔ serged on round/oval), `fringeCount`,
  `overallLength`, `overallWidth`. Layout: `borderWidth` clamp, `fieldHx`, `fieldHz`, `coilCount`, `coilPitch`.
  Pattern: `fieldMotif` (shag rings on round only), `medallionRepeat`, `medallionRadius`, `medallionCorners`,
  `stripeAxis`.
- **Re-roll `size`:** edge: `fringeCount`, `overallLength`, `overallWidth`. Layout: `borderWidth` clamp, `carveDepth`
  clamp, `fieldInset`, `fieldHx`, `fieldHz`, `coilCount`, `coilPitch`, `coilRidge`, `pileJitter`. Pattern:
  `medallionRadius`, `medallionRepeat`.
- **Re-roll `edge`:** layout: `fieldInset`, `fieldHx`, `fieldHz`, `borderWidth` clamp. Pattern: `medallionRadius`,
  `medallionRepeat`.
- **Re-roll `layout`:** pattern: `medallionRadius`, `medallionRepeat`.
- **Re-roll `palette`:** finish: `trimTexture` (leather binding forces flat).
- **Re-roll `pattern`, `finish`:** no later dependants.

Change rates: every group owns a continuous field that applies to every style it covers (size: `thickness`; edge:
lengths or band widths; layout: `borderWidth` / `coilPitch` / `pileJitter` / `guardWidth`, and for styles with no bands
the always-drawn `pileSeed`; palette: colour draws; pattern: `motifSpacing`, or `coilOrder` + the hash order for braided;
finish: `thread`, `roughness`). A bound rug's layout re-roll moves its inner band (`innerBandGap`, `innerBandWidth`),
so every layout re-roll is visible (open question 6, resolved).

## Kit reuse map

| Part | Helper | Notes |
|---|---|---|
| Rug body (all styles) | new rug-local `ringSlab` (below) on `outlinePoints` | One closed slab, one geometry per zone. Bottom face planar at y = 0. |
| Rect / runner / round outline | `roundRect` sampling in `outlinePoints` | Could use `superellipseShape` for the ellipse, but it has no exact insets and no normals; `outlinePoints` replaces it. |
| Rounded corners (outline sampling) | sofa-local `roundedPolygonShape` | Not used: R7 lists "rugs" as its promote trigger, but `ringSlab` needs sampled points with normals and exact insets, not a `Shape`. No promotion needed (see Open question 8). |
| Fringe strands, tassel bundles | new rug-local `fringeComb` (below) | Strands lie on the floor, base overlapping the body rim by 5 mm (connected). |
| Kilim end band | `beam` (along z, width `endBand`, thickness `thickness + 0.001`, radius `edgeRadius`) | Sits across each short end, over the last `endBand` of the body; 44 tris each. |
| Braided coil colours | `paintVertices(geometry, hex)` per coil zone + `kit.materials.vertexColor({ roughness })` | One role; coil zone i takes colour `order[i]`. |
| Field motifs | `kit.materials.pattern({ kind: 'ornament', … })` (new core kind) | Fallback: existing kinds, see the `ornament` request. |
| Floral field (persian millefleur), border dots | `pattern` kinds `floral`, `dots` | Spacing ≥ 0.10 so they fade cleanly at grid distance. |
| Jute / bouclé / linen texture | `pattern` kinds `herringbone` (jute: `band` 0.02–0.04, `spacing` band/3), `linen` (`texture: 'boucle'` for shag) | Only `[base]` as colours for linen (catalogue rule). |
| Binding, serging, guards, fringe | `kit.materials.solid(trimColor, roughness)` or `pattern({ kind: 'linen' })` | Leather binding: `solid`, roughness 0.6. |
| Colours | `paintColor` (weighted, new), `fabricColor`, `accentColor`, `harmoniousSecondary`, `shade`, `capSaturation`, `pickLeather` | Every hex through a picker (calm test). |
| No shadow for flat rugs | `userData.noShadow = true` on body and fringe when `thickness < 0.02` | `mergeByMaterial` masks them in the shadow pass without an extra draw call (see Reading at grid distance). |
| Floor-layer offset | `asFloorLayer(material)` on every rug material (V6) | Polygon offset in the colour pass only. |
| Merge / dispose | `mergeByMaterial`, `disposeObject` | Done by the app. |

**Material roles (R5, W4), max 3 draw calls:**

| Role | Parts | Material |
|---|---|---|
| field | field zone (+ the rim walls when there is no border, binding or serge) | `pattern(ornament \| floral \| dots)` with the motif colours, or `herringbone` / `linen` / `solid` when `fieldMotif = none` |
| border | border zone + the rim walls | `pattern(ornament, motif 'plain', abrash)` or `dots` / `floral` (`borderMotif`) in `borderColor`; omitted without a border |
| trim | guards, fringe, tassels, kilim end bands, binding, serge (+ rim walls when the outermost zone is binding or serge) | `solid` / `linen` in `trimColor`; omitted when unused |
| decor (braided only) | every coil zone | `vertexColor()`; braided uses no other role |

Persian worst case: field + border + trim = 3 draws. Braided: 1. Kilim: 2–3. Shag: 1–2. Bound: 2. Modern: 1–3.

**Triangle estimates.** `ringSlab` costs `2·N` per ring strip, plus `N` for the bottom cap and `N` for the inner cap
(N = outline samples). The rim uses 3 strips (wall, 2 bevel facets, R3).

| Rug | Parts | Tris |
|---|---|---|
| Persian rect, 2 guards, fringe 90 × 2 | slab: N = 36, rim 3 + 4 zone strips → 7·72 + 72 = 576; fringe 180 × 5 = 900 | ≈ 1.5k |
| Persian round ⌀ 2.2 | N = 40: 7·80 + 80 = 640 | ≈ 0.65k |
| Kilim runner, border, tassels 16 × 2 | slab ≈ 430; tassels 32 × 5 = 160; end bands 88 | ≈ 0.7k |
| Braided, 20 coils, N = 40 | 2 strips per coil (crest + valley) → 40·80 = 3.2k; rim + caps ≈ 0.4k | ≈ 3.6k (max) |
| Shag ⌀ 2.0, pileStep 0.06 | 17 jittered rings + rim → 20·80 + 80 | ≈ 1.7k |
| Bound rect, binding with lift (step wall) | ≈ 6 strips × 72 + 72 | ≈ 0.5k |
| Modern pebble, carved border | N = 56: rim 3 + step wall + 2 zone strips → 6·112 + 112 | ≈ 0.8k |

Every rug is far under 6k. The braided coil cap (`coilCount ≤ 20`) is the only budget guard. Rugs are the cheapest
type in the catalogue, which matters for wave 4: a rug under every set costs almost nothing.

## New helpers requested

### Core (architect)

| Helper | Signature | Why | Reusable by |
|---|---|---|---|
| **K1. `ornament` shader pattern kind** (9th program; approved, V4 / A9, cap raised to 10) | `pattern({ kind: 'ornament', colors: [ground, b, c, d], motif: 'plain' \| 'stripes' \| 'diamond' \| 'medallion' \| 'rings', spacing, width, steps, nested, axis: 'x' \| 'z', irregular, abrash, pile, radius, repeat, corners, shape: 'lozenge' \| 'round' \| 'stepped', fieldX, fieldZ, seed })` | Rug designs are large-scale, **centred** and symmetric: a medallion at the item origin, corner quarters at the field corners, lozenge lattices and bands mirrored about the centre. No existing kind can do that. `ticking` is one uniform stripe; `gingham` is checks, not diamonds; nothing is centred. Details below. | lamp shades (bands, diamonds), pots (bands), cushions and upholstery (harlequin diamonds), wave-4 tablecloths |
| **K2. More pattern params** (approved, V4) | a kind's `params(spec)` may return up to 12 numbers → `uPatP`, `uPatQ`, `uPatR` (vec4 each); the extra uniforms are declared only in that kind's GLSL | `ornament` needs about 12 scalars (motif, axis, corners and repeat can be packed into one float). Old kinds are unchanged: same GLSL, same program key. | any future kind |
| **K3. `paintColor(r, { weights } = {})`** (approved, V5 / A3) | Like `pickWood`'s A2 option: without `weights`, today's code path; with `{ name: w }` (missing names 0), `weightedPick` over those paints. Still exactly 3 draws. | Persian and kilim palettes are recognisable only in their own families (madder, indigo, ochre, ivory). Unweighted paints give sage and powder-blue Persians. | lamps (shade paints), plant pots (glaze families), wardrobe |
| **K4. Floor-layer depth offset** (approved as the wrapper `asFloorLayer(material)`, V6 / A8) | `kit.materials.*(…, { floorLayer: true })` → `polygonOffset = true, polygonOffsetFactor = −1, polygonOffsetUnits = −4` (applied to the colour pass only; the depth/shadow material is unchanged) | Thin parts on the floor (fringe roofs at 3–4 mm, kilims at 5 mm) against the ground plane (y = 0) and the floor grid lines (y = 0.001), at 35–50 m camera distance. Details under Reading at grid distance. Fallback: the generator sets the three properties on its own materials in `build` (pure, legal). | doormats, bath mats, wave-4 floor zones, any decal-like flat part |
| **K5. R3 ruling for flat outlines** (approved as R3a, V7) | Flat rug outlines may use up to 56 outline samples (circle/ellipse 40, pebble 56) | R3 allows 16 sides only for discs > ⌀ 0.8 m. The rug's outline *is* its silhouette, and the rug is flat, so a 16-gon on a ⌀ 2.2 m circle shows 2 cm flats (r·(1 − cos(π/16)) = 2.1 cm). At 40 samples the flats are 3 mm, and the cost is about 100 extra tris. | round table tops > ⌀ 1.2 m (optional) |

#### K1 detail: `ornament` motifs

All coordinates are the merged mesh's local position projected on the dominant face plane (y faces → (x, z)), so
`(0, 0)` is the item centre. **No phase shift from `seed` on the layout:** rugs must stay symmetric. `seed` only
drives `irregular`, `abrash` and `pile`. Colours: A ground, B primary motif, C secondary, D tertiary (missing ones
derived with `shade`, like every kind).

| Motif | Definition | Fields used |
|---|---|---|
| `plain` | ground only, plus `abrash` and `pile` | abrash, pile |
| `stripes` | bands mirrored about 0 along `axis` (`c = abs(coord) / spacing`); each period holds 2–3 bands in B/C/D with widths from `width` and, with `irregular > 0`, hashed per period index (rag / kilim rhythm) | spacing, width, axis, irregular |
| `diamond` | lattice of lozenges centred on the origin (L1 distance in a 45°-rotated cell of `spacing`); `nested` concentric bands B → C → D; `steps > 0` quantises the coordinates to `spacing / (2·steps)` first, so `steps` = stair steps per lozenge edge (stepped kilim edge; K3 ruling); `width` alone with `nested = 0` = line trellis | spacing, width, steps, nested |
| `medallion` | `repeat` centres along x at `(i − (repeat − 1)/2) · 2·fieldX / repeat`; `shape` lozenge (L1, stretched to the field aspect), round (L2) or stepped (L1 quantised); `nested` bands; `corners` adds quarter medallions (0.6·radius, colour C) at (±fieldX, ±fieldZ) | radius, repeat, shape, nested, steps, corners, fieldX, fieldZ |
| `rings` | bands of `spacing` around the core box `(fieldX − fieldZ, 0)` (circle when fieldX = fieldZ); colours cycle B, C, D, A by ring index | spacing, width, fieldX, fieldZ |
| all | `abrash`: low-frequency tone drift across x (±0.04 l, hand-dyed wool); `pile`: fine speckle that fades like `linen` | abrash, pile, seed |

Anti-aliasing and fading follow the existing kinds (`patFill`, `patFade`, `patFootprint`), with sizes from
`scale` × fields. Field ranges (clamped by `normalizePattern`): `spacing` 0.04–1.0, `width` 0.02–0.6, `steps` 0–8,
`nested` 0–3, `irregular` 0–1, `abrash` 0–0.4, `pile` 0–1, `radius` 0.05–1.2, `repeat` 1–4, `fieldX` / `fieldZ`
0.1–1.5.

**Fallback if K1 is rejected or slips** (the rug still ships): `stripes` → `ticking` (`direction` across the long
axis, `width` 0.3–0.45, 2 colours); `diamond` and `lattice` → `gingham` at spacing 0.15–0.3 (checks instead of
lozenges); `medallion` → `plain` becomes `linen` and the medallion is dropped (Persian = border bands + fringe only);
`rings` → none. Styles stay distinct through geometry (fringe, tassels, coils, shag, binding, border zones). Braided
does not depend on K1 (vertex colours).

### Generator-local (R7)

| Helper | Signature | Why | Reusable by / promote when |
|---|---|---|---|
| `outlinePoints(outline, steps)` | `outline = { shape: 'roundRect' \| 'ellipse' \| 'pebble', hx, hz, corner, wobble, lobes, lobePhase }` → `{ points: [[x, z]…], normals: [[nx, nz]…], inset(d) → { points, normals } }`, counter-clockwise from +x | Sampled outline with outward normals and exact insets for `roundRect` (see Outline family). Pure, no THREE. Also gives `rugOutline(p)` for wave 4. | wave-4 set placement (rug under the coffee table); a mat type |
| `ringSlab({ outline, steps, thickness, edgeRadius, zones, profile, jitter })` | `zones: [{ to: insetDepth, lift = 0, id }]` from the rim inward (the last zone closes the centre); `profile(d) → yOffset` (optional: braided ridges `−coilRidge·(1 − cos(2π d / coilPitch))/2`, carved steps); `jitter: { amp, step, seed }` (optional: shag interior rings every `step`, y-only hash jitter `amp·hash(seed, ring, i)`, never on the rim or bottom) → `{ geometries: { [zoneId]: BufferGeometry } }` | One closed, non-indexed slab: planar bottom cap at y = 0, vertical rim wall up to `thickness − edgeRadius`, 2 bevel strips (quarter round, R3), top rings at each zone boundary. A `lift` change between zones adds a vertical step wall to the outer zone, so binding and carved borders are real steps and adjacent zones share the boundary with no gap and no overlap (no z-fighting). The inner cap of a roundRect/stadium fans onto the core box segment; an ellipse/pebble closes with an ear-clipped polygon (`ShapeUtils.triangulateShape`). Every vertex y ∈ [0, thickness + max lift + jitter]. No UVs (shader patterns only). | doormat / bath mat, table placemats and runners (wave 4), lamp base discs; promote on the second user |
| `fringeComb({ x, z0, z1, count, length, taper, height, splay, jitter, seed, dir })` | → `BufferGeometry`, strands along ±x from the rug's short end at `x` | Each strand is a triangular roof prism lying on the floor: base width `0.9 × (z1 − z0)/count` (fringe) or `0.6 ×` (tassels), tip width `taper ×` base, roof height `height`, 5 tris (2 roof quads + tip; the floor face is omitted because the camera never sees it, and `maxPolarAngle` is 0.49π). Length and yaw are hashed per strand from `seed` (`jitter`, `splay`). Strand bases start 5 mm inside the rim (connected). Bottom vertices at y = 0. | bed throws with fringe, lamp-shade fringe (hanging variant), tablecloths |

The fringe roof is a deliberate R3 reading: a strand has no rounded edge to bevel. Its two roof facets are the "≥ 2
facets" that catch light. A `beam` per strand (44 tris) would cost 8k for a dense fringe. Open question 3 asks the
architect to confirm.

## Reading at grid distance (flat-item notes)

Numbers for the default grid (9 × 9, cell 3.2 × 2.4, `src/app/scene.js` framing): extent ≈ 15.4 m, camera ≈ 37 m
from the target along (1.25, 1.2, 1.7), so the far rows are ≈ 50 m away, seen at ≈ 25–30° elevation. FOV 38° at 1080
px gives ≈ 0.03 m per pixel at 45 m.

- **Thickness is invisible; the outline is everything.** A 1 cm rim is a third of a pixel. Rugs read by outline,
  border ring and big motifs. Hence: borders ≥ 8 cm (≈ 3 px), medallion radius ≥ 0.2 m, lattice cells ≥ 0.14 m,
  stripe periods ≥ 0.12 m. Smaller detail (floral, dots, pile) fades to its average colour by the shader's design, so
  there is no moiré.
- **Edge highlight.** `edgeRadius` 0.35–0.5 × thickness gives the rim two lit bevel facets. At item distance that is a
  1–2 px light line separating the rug from the floor, which helps light rugs. The border ring is geometry (its own
  zone and material), so it stays crisp at any distance even if a motif fades.
- **Depth precision (z-fighting).** Near 0.05 m, 24-bit depth: resolution ≈ z² / (near · 2²⁴) ≈ 3 mm at 50 m. Two
  horizontal surfaces h apart, seen at elevation α, are separated along the ray by about h / sin α ≈ 2.4 h at 25°.
  - Rug top (≥ 5 mm) vs ground (y = 0): ≥ 12 mm separation, 4× the resolution. Safe. This is why kilims are lifted from
    3–5 mm to ≥ 5 mm.
  - Fringe roof (3–4 mm) vs floor grid lines (y = 0.001): 2–3 mm × 2.4 ≈ 5–7 mm, about 2× the resolution. Marginal:
    grid lines may flicker through the fringe in the far rows. K4 (polygon offset on the rug materials) fixes this
    and also covers phones with less depth precision. The rug's bottom face at y = 0 is coplanar with the ground, but
    it faces down and is back-face culled (the camera never goes below `maxPolarAngle` 0.49π), so it never fights.
  - Zones inside the rug share their boundary vertices and never overlap, so there are no coplanar decals.
- **Shadows.** The sun sits at ≈ 48° elevation. The shadow map is 4096² over ≈ 31 m (≈ 7.5 mm per texel), and
  `normalBias` is 0.02 m. A 5–14 mm rug would cast a 1–2 texel sliver whose ground lookup, offset 2 cm up, mostly
  misses it, so the result is a speckled, aliased edge rather than a shadow. Ruling proposed: **rugs with `thickness <
  0.02` set `userData.noShadow`** on body and fringe (they still *receive* shadows, which matters when furniture
  stands on them in wave 4). Shag (25–45 mm) casts: a 2–4 cm soft shadow line grounds it nicely. Self-shadow acne on
  the rug top is not a risk (normal bias along +y).
- **Pale rugs on the pale floor.** The ground is `#ece8e1`. The palette guard caps field and border lightness at 0.80.
  Ivory fringe and guards are exempt (they sit inside or beside darker zones). If the M5 "evening" dark theme lands,
  the guard needs a mirror cap (Open question 9).
- **Solo view.** `frameObject` uses the bounding sphere and an elevation of ≈ 24°. A 2.8 m rug becomes a thin
  parallelogram filling a third of the frame. Open question 5 asks the ui-engineer for a per-type solo elevation
  (≈ 45–55° for rugs).

## Failure modes and guards

| Failure | Guard | Test |
|---|---|---|
| Item outside the cell | Body length ≤ 2.80, fringe ≤ 0.10 → `overallLength ≤ 3.00`; `width ≤ 2.20` | fits cell (x < 3.10, z < 2.30, W2 `spacingZ`) |
| Taller than a rug | `thickness + max(lift) + pileJitter ≤ 0.061` | sane size, `maxSize.height` 0.07 |
| Floating or sunken rug | Bottom cap exactly at y = 0; jitter, ridges and carving only move top rings down or up within [0, thickness + lift] | grounded; type check `flatOnFloor` (every vertex with a −y face normal at y = 0 ± 0.1 mm) |
| Fringe floating or detached | Strand bases start 5 mm inside the rim and lie on y = 0 | connected (bbox overlap), `flatOnFloor` |
| Fringe on a curved edge | `edgeKind` fringe/tassels only for rect/runner; round/oval → serged | param contract |
| Tassels wider than the end | `fringeCount × base width ≤ 2·hz − 2·corner` | param contract |
| Border eats the field | `borderWidth` clamp: `fieldHz ≥ 0.20` (round: field radius ≥ 0.30) | param contract |
| Ellipse inset self-intersects | Inset depth ≤ 0.9 × hz²/hx (min radius of curvature) | `ringSlab` unit test: insets are simple polygons |
| Pebble outline concave or self-intersecting | `wobble ≤ 0.08 × hz`, `lobes ≤ 5` keep curvature positive | `outlinePoints` unit test over 2,000 seeds: convex |
| Braided coils exceed budget | `coilCount ≤ 20`, N ≤ 40 → ≤ 3.6k | budget test |
| Coils misalign with colours | Colours are per zone (vertex colours), not a shader, so they follow the ridges exactly | visual |
| Medallion cut by the border | `medallionRadius ≤ 0.36 × min(2·fieldHx / repeat, 2·fieldHz)`; corners at the field corners | visual (pattern board) |
| Motif too fine at grid distance (rug reads as a flat colour field) | Minimum motif sizes above; Persian always has geometric border zones | visual at grid distance |
| Motif off-centre (asymmetric rug) | `ornament` layout has no seed phase; mirrored stripes | K1 unit test: colour at (x, z) = colour at (−x, z) = colour at (x, −z) for `plain`/`irregular = 0` motifs |
| Carved step exposes the floor | `carveDepth ≤ thickness − 0.006` | `ringSlab` unit test (min top y ≥ 0.006) |
| Z-fighting with the ground or grid | Thickness ≥ 5 mm; fringe roof ≥ 3 mm; K4 polygon offset; zones never overlap | visual at grid distance (far rows) |
| Shadow speckle along thin rims | `noShadow` for `thickness < 0.02` | visual |
| Pale rug invisible on the floor | l ≤ 0.80 caps on field and border | colour check in a type test |
| Border same tone as field | |Δl| ≥ 0.10 guard | type test |
| Loud colour clash (bench/patterns deferred issues) | Style palette families via weighted paints; motif colours only from `harmoniousSecondary` / `accentColor` / `shade` | colour-calm test (every hex incl. `trimColor` and unused motif colours) |
| Tipping / unstable | Not possible (flat), but `stable` needs a contact hull: the bottom cap provides it | stable |
| Off-centre bbox | Outline symmetric; fringe on both ends with the same count; per-strand length and yaw are hashed by strand index only, so the two ends mirror each other exactly (architect ruling on open question 4) | type check `centred` (5 mm, unchanged) |
| NaN geometry | Clamped corner ≤ min(hx, hz); `edgeRadius ≤ 0.45 × thickness`; zone insets strictly increasing (zero-width zones dropped) | finite |
| Re-roll combos (round kind with a fringe edge left over) | Edge, layout and pattern re-evaluate their clamps from the current kind and size | sweep with random reroll maps |

Proposed `TYPE_RULES.rug`:
- `maxSize: { width: 3.0, height: 0.07, depth: 2.3 }`
- Checks: `centred`, `flatOnFloor`, `fringeOnFloor` (every `fringe` mesh vertex y ∈ [0, 0.005]).

## describe() rows

| Section (group) | Label | Value format |
|---|---|---|
| style | Style | `persian` · `kilim` · `braided` · `shag` · `bound` · `modern (carved)` |
| kind | Shape | `rect` · `runner` · `round` · `oval` · `pebble` |
| size | Size | `160 × 230 cm` / `⌀ 180 cm` / `80 × 250 cm` |
| size | Thickness | `11 mm` / `pile 38 mm` |
| edge | Edge | `fringe 7 cm × 64` / `tassels × 10 · end band` / `binding 4 cm (leather)` / `serged` / `none` (⟳ hidden for braided) |
| layout | Border | `border 24 cm · 2 guards` / `carved border 6 cm` / `none` |
| layout | Coils | `14 coils` (braided) |
| layout | Pile | `shaggy (lumps 1 cm)` (shag) |
| palette | Colours | `{ swatches: [fieldColor, borderColor if bordered, motifColor, trimColor if used] }` |
| pattern | Field | `medallion × 3 (stepped)` / `stepped diamonds` / `trellis` / `stripes (rag)` / `rings` / `coils, banded` / `plain` |
| pattern | Border | `dots` / `floral` / `plain` (persian only) |
| finish | Texture | `jute herringbone` / `bouclé` / `linen · abrash` |

`swatches` (top level): fieldColor, borderColor (when bordered), motifColor, motifColor2 (when the motif uses it),
trimColor (when trim is used).

## Grid cell

**spacing: 3.2 m, spacingZ: 2.4 m, gridSize: 9.**

- **What drives it:** x: the longest rug is a 2.80 m rect or runner body plus 2 × 0.10 m fringe = 3.00 m; limit
  3.2 − 0.1 = 3.10 (headroom 0.10). z: the widest is a ⌀ 2.20 m round rug; limit 2.4 − 0.1 = 2.30 (headroom 0.10).
- **Non-square cells (W2):** rugs are the textbook W2 case ("low, deep-less"). They are flat, so tight rows hide
  nothing, and a square 3.2 m cell would leave about 1 m of bare floor between rows of rects and runners.
- **Floor:** 9 × 3.2 = 28.8 m by 9 × 2.4 = 21.6 m (sofa 25.2 m square, bed 23.4 m square). 81 items × ≈ 1.2k average
  tris ≈ 0.1M tris, the lightest grid in the catalogue.
- **Smaller alternative:** cap the body at 2.40 m (8 ft) with fringe ≤ 0.08 → cell 2.8 × 2.4. That drops the 200 × 280
  nominal size and the longest runners (Open question 2).
- **All view:** packing uses measured footprints, so a 3 m rug takes a 3 m slot among chairs. Proposed `mixWeight`:
  **0.5** (like the bed); the architect recommends **0.3** (gate item 6). Open question 7 asks whether rugs should appear in All at all.
- **Seed form:** `${seed}-rug-${n}`. `plural: 'rugs'`. `kinds: { rect: 0.45, runner: 0.20, round: 0.20, oval: 0.15 }`.

## Open questions

1. **`ornament` as the 9th shader program (K1).** The catalogue caps shader kinds at 8, and wave 2 deferred `cane`
   because of it. Rugs need centred, symmetric large-scale motifs (medallion, stepped diamonds, mirrored bands, rings)
   that no current kind can draw. The cap exists for program count; one more program compiles once and is shared by
   every rug (and later lamp shades and cushions). Raise the cap to 9 (or review it together with `cane` and any
   lamp/plant requests), or ship rugs on the fallback mapping?
2. **Rug sizes vs cell.** Real living-room rugs are 2.4 × 3.0 m (8 × 10 ft) and up. The spec caps the body at
   2.00 × 2.80 m and ⌀ 2.20 m to fit a 3.2 × 2.4 cell. Accept that, or cap at 2.40 m with a 2.8 × 2.4 cell (smaller,
   denser grid, but no "big" rugs)?
3. **Fringe strands as 5-tri roof prisms** instead of `beam`s (R3 reading). A dense fringe with beams would cost
   ~8k triangles. Confirm that roof prisms satisfy R3 for strands.
4. **Fringe jitter vs the `centred` check.** Per-strand length jitter on both ends can shift the bbox by up to
   ~1.25 cm. Mirror the jitter between the two ends (exactly centred, slightly less organic), or loosen the rug's
   `centred` tolerance to 15 mm?
5. **Solo view for flat items.** At the default ≈ 24° solo elevation a rug is a thin sliver. Should definitions be
   able to hint a solo elevation (e.g. `view: { elevation: 50 }`, ui-engineer), or should the rug accept the default?
6. **Layout re-roll on bound rugs.** Bound rugs have no border, coils or pile, so a layout re-roll only changes the
   invisible `pileSeed`. Give `layout` an `appliesTo: (p) => p.style !== 'bound'`, or give bound rugs a layout feature
   (e.g. an inner contrast band inside the binding, 0–0.04 m)? Recommendation: the inner band. It is real (double
   binding) and keeps every group useful.
7. **All view.** Rugs in a mixed grid lie flat between chairs and sofas. Include them with `mixWeight` 0.5, or
   exclude rugs from All until wave 4 puts them *under* sets?
8. **`roundedPolygonShape` promotion.** R7 named rugs as its promote trigger. The rug does not need it (`outlinePoints`
   samples with normals and exact insets). Close that trigger, or have `outlinePoints` replace `roundedPolygonShape`
   in the sofa later?
9. **Evening theme.** If the M5 dark theme lands, the floor-contrast guard (field/border l ≤ 0.80) needs a dark-floor
   counterpart, and it would depend on the theme. Should palettes stay theme-independent (and accept dark rugs fading
   on a dark floor), or should the guard read a fixed "floor lightness" constant per theme?
10. **Wave-4 contract.** Ensembles will place furniture *on* rugs. Should furniture stand at y = 0 and sink
    `thickness` into the pile (simple; K4's polygon offset keeps the rug drawn above the feet), or be lifted to
    `thickness` (needs a per-rug lift in set placement)? This spec exposes `rugOutline(p)` and `thickness` for either.
11. **FPV walk (7.3).** Rugs must not be collision footprints when walk collision lands. Add `walkable: true` to the
    definition now, or let 7.3 treat any item lower than ~5 cm as walkable?
12. **Deferred styles.** Cowhide outline, Moroccan high-pile with corner tassels, layered rugs, pom-pom trim. Any of
    these for v1?

## Architect review (wave 3, M5)

**Verdict: approved with edits.** The outline family with exact insets is the right core idea: borders, coils and the
shader's rings share one definition, every zone is real geometry, and rugs stay the cheapest type in the catalogue.
The depth-precision and shadow analysis is correct and drives two small kit additions. Final names, signatures and
order are in `specs/_kit-additions-wave3.md`.

Changes (applied above):
1. **K1 `ornament` approved (V4)** as the 9th shader kind; the cap goes from 8 to 10 (slot 10 reserved for `cane`). No
   seed phase on the layout. Unit test: mirror symmetry for `irregular = 0`. The fallback mapping stays valid if A9
   lands after the generator.
2. **K2 approved (V4):** `uPatQ` / `uPatR` only for kinds returning more than 4 params; the eight existing kinds are
   untouched.
3. **K3 approved (V5 / A3):** `paintColor(r, { weights })`. The bound binding draws all three candidates on every seed
   and then chooses (edited).
4. **K4 approved as `asFloorLayer(material)` (V6 / A8)**, together with `userData.noShadow` below 0.02 m thickness.
5. **K5 approved as R3a (V7)**; 5-tri fringe roof prisms are an accepted R3 reading (open question 3).
6. **Two cycled groups** (`style` + `kind`, fixed weights) fit W1 / V8 as is; the existing kinds-distribution test
   applies.
7. **Fringe jitter is mirrored** between the two ends (hash by strand index only), so `centred` keeps its 5 mm
   tolerance (open question 4).
8. **Bound rugs get an inner band** in `layout` (`innerBandGap`, `innerBandWidth`, trim role), so the layout re-roll is
   always visible (open question 6).
9. **Solo view:** `view: { soloElevation: 50 }` on the definition (V3, ui-engineer).
10. **Walkable:** no flag; items ≤ 0.08 m tall are walk-through when 7.3 adds collision (V3).
11. **Evening theme:** palettes stay theme-independent (V11); the evening ground stays a mid tone (V2).
12. **Grid (V14):** 3.2 × 2.4, gridSize 9.

Answers: 8 — the `roundedPolygonShape` rug trigger is closed (remaining triggers: table rounded tops, corner shelves);
10 — deferred to the M6 spec (default: furniture stands on y = 0, the offset keeps the rug drawn above the floor).
**Human gate:** 2 (sizes and cell, recommended as specified), 7 (All view: recommended `mixWeight` 0.3), 12 (no extra
styles in wave 3).

Notes for the generator-engineer:
- `ringSlab` may triangulate the ellipse / pebble inner cap with `ShapeUtils.triangulateShape` in `build` (pure).
- `outlinePoints` is pure and THREE-free: reuse it in `rugOutline(p)` and the type checks.
- Pale-on-pale: the l ≤ 0.80 cap is against the day ground; do not read any app state for it.
- Braided rugs use only the vertex-colour role (W4): no shader patterns on coils.
