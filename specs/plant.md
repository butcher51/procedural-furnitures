# Plant spec

## Summary

A potted plant: a lathe-turned pot standing on the floor (optionally on a saucer, a legged plant stand or a pedestal)
with a plant growing out of its soil. It is the wave's "big charm for little code" type. The pot is a single revolved
profile, the soil a disc, and the plant a handful of repeated low-poly primitives (leaf blades, fronds, stems, ribbed
lathe bodies) laid out by a small seeded growth rule. Seeds differ first by **plant silhouette** (a mound of arching
heart leaves, a leafy tree, a fan of upright swords, a fountain of fronds, a ribbed cactus column or rosette, vines
spilling over the rim), then by **pot silhouette** (tapered flowerpot, straight cylinder, bellied urn, low bowl, square
planter, footed mid-century pot), then by size, stand, leaf density and colours. Plant and pot are separable: one ⟳
repots the same plant, another regrows the plant in the same pot. The type adds two kit pieces: a **lathe shell**
(revolved profile with a wall, rim, ribs and squircle sections) shared with the lamp shades, and a **leaf / frond
primitive** that writes vertex-coloured, double-sided blades into one typed array, which shelf decor can reuse later.

## Real-world references and dimensions

| Dimension | Range | Source |
|---|---|---|
| Nursery pot diameters | 4″ (0.10 m) to 14″ (0.36 m) in 2″ steps; a 1-gallon (#1) pot is 0.165 m across the top, 0.127 m at the base, 0.165 m tall | [Balcony Garden Web pot sizes](https://balconygardenweb.com/plant-pot-sizes-inches-to-gallon/), [Almanac container size chart](https://almanac.com/container-size-chart) |
| Decor floor planter for a 3–4 ft fiddle-leaf fig | 10″ (0.25 m) planter | [Home Depot Costa Farms fiddle-leaf fig](https://www.homedepot.com/p/Costa-Farms-Fiddle-Leaf-Fig-Indoor-Plant-in-10-in-Decor-Planter-Average-Shipping-Height-3-4-ft-Tall-CO-FL11-3-CYL/318768904) |
| Fiddle-leaf fig (Ficus lyrata) indoors | mature 2–3 m × 1.0–1.5 m; leaves up to 0.45 × 0.30 m, usually smaller, broad apex and narrow waist | [KPU plant database](https://plantdatabase.kpu.ca/PlantPrint/fily), [Garden Design](https://gardendesign.com/houseplants/fiddle-leaf-fig.html), [NC State Extension](https://plants.ces.ncsu.edu/plants/all/ficus-lyrata/) |
| Monstera deliciosa indoors | typically 1.5–2.5 m tall, spread up to 1.5 m; leaves 0.25–0.90 m long, heart-shaped with splits and holes; up to about 0.46 m wide indoors | [NC State Extension](https://plants.ces.ncsu.edu/plants/all/monstera-deliciosa/), [The Plant Company](https://theplantcompany.co.nz/cm-monstera-deliciosa-size) |
| Snake plant (Sansevieria / Dracaena trifasciata) | 0.6–1.2 m tall (dwarf 'Hahnii' 0.15 m); spread 0.3–0.6 m; stiff upright leaves 25–75 mm wide | [NC State Extension](https://plants.ces.ncsu.edu/plants/all/sansevieria-trifasciata), [RHS](https://www.rhs.org.uk/plants/sansevieria), [Penn State Extension](https://extension.psu.edu/snake-plant-a-forgiving-low-maintenance-houseplant) |
| Kentia palm (Howea forsteriana) indoors | 1.5–3.0 m; arching fronds 0.6–1.5 m long | [NC State Extension](https://plants.ces.ncsu.edu/plants/kentia-forsteriana/), [Penn State palms as houseplants](https://extension.psu.edu/palms-as-houseplants), [Homes & Gardens](https://www.homesandgardens.com/gardens/how-to-care-for-a-kentia-palm) |
| Column cactus (Cereus peruvianus) indoors | commonly about 1 m, up to about 2.4 m | [Gardening Know How](https://www.gardeningknowhow.com/ornamental/cacti-succulents/scgen/peruvian-apple-cactus.htm), [Plant Finder (Platt Hill)](https://plants.platthillnursery.com/12120026/Plant/Print?id=27341) |
| Pothos (Epipremnum aureum) | vines 1.5–3 m indoors; leaves 75–200 mm | [Clemson HGIC](https://hgic.clemson.edu/factsheet/how-to-grow-pothos-indoors/), [Penn State Extension](https://extension.psu.edu/pothos-as-a-houseplant) |
| Mid-century plant stand | 0.43–0.48 m tall (17–19″) typical, tall ones 1.0–1.08 m; holds 0.165–0.23 m pots; a 1950s base is 0.33 × 0.33 m | [Chairish 1960s tripod stand](https://chairish.com/product/18190542/1960s-mid-century-modern-tripod-plant-stand), [1stDibs tripod stands](https://www.1stdibs.com/buy/tripod-plant-stands/), [Sorbus adjustable stand (Best Buy)](https://www.bestbuy.com/product/sorbus-adjustable-metal-plant-stand-mid-century-style-flower-pot-holder-10-to-16-inches-planter-stand-brown/JJ86C85JZ9/sku/10932712) |

Takeaways: floor pots are 0.15–0.45 m across and 0.6–1.3 × as tall as wide (bowls 0.4–0.6 ×). Plants in the showroom
sit at the *young indoor* end of the ranges (overall 0.35–2.2 m), so the grid stays readable and the tallest items
match a bookcase. Leaves are scaled up 1.2–1.5 × against real juvenile plants on purpose: fewer, larger leaves read
better at grid distance and cost fewer triangles. Proportion rule used: pot diameter ≈ 0.2–0.35 × plant height for
upright plants, ≥ 0.3 × spread for mounding plants.

## Styles

Six plant styles (the `style` group, silhouettes) and six pot forms (the cycled `kind` group). Any plant can sit in any
pot; the shape group scales the pot to the plant.

Abbreviations in the tables: **Mo** monstera, **Fi** fiddle, **Sw** sword, **Pa** palm, **Ca** cactus, **Tr** trailing.

### Plant styles

#### monstera (weight 0.20)
- Silhouette: a wide, low-to-mid mound. 5–14 long stalks (petioles) rise from the soil and arch outward, each ending
  in one big heart-shaped blade tilted toward the viewer, the outer ones nearly horizontal. Wider than tall.
- Forms: `open` (stalks only) or `pole` (a moss pole from the soil to 0.55–0.75 × height, with the upper stalks
  leaning on it; reads taller and narrower).
- Parts: petioles (`tube`, 4 sides) · blades (`leafBlade` outline `split`: heart base, 0–3 notches per side on mature
  leaves, young inner leaves whole) · optional moss pole (lathe solid, vertex-coloured moss) · soil disc.

#### fiddle (weight 0.16)
- Silhouette: a small indoor tree. A bare brown trunk (1–3 stems) and a column of large, stiff, violin-shaped leaves
  spiralling up the upper part, held 30–60° above horizontal.
- Forms: `column` (one trunk, leaves from 0.3 × height up), `bush` (2–3 stems from the soil, leaves almost to the soil),
  `standard` (a bare trunk to 0.55–0.7 × height, then a dense ball-shaped crown; a "lollipop" tree).
- Parts: trunk and stems (`tube`, 5–6 sides, slight S-curve) · leaves (`leafBlade` outline `fiddle`, 8 mm petiole
  stub) · soil disc.

#### sword (weight 0.18)
- Silhouette: a stiff fan or bundle of upright, pointed straps. Vertical, spiky, narrow; the cleanest vertical
  silhouette in the grid.
- Forms: `fan` (one clump, blades fanning 0–25° from vertical) or `clumps` (2–3 clumps spread across the soil, slight
  lean outward).
- Parts: blades (`leafBlade` outline `strap`, closed thin solid, slight twist) · soil disc.

#### palm (weight 0.16)
- Silhouette: a fountain. Long arching fronds with drooping leaflets; tall, airy, wider at the top than the pot.
- Forms: `fountain` (fronds straight from the soil, like a young kentia or parlour palm) or `canes` (1–5 thin bare canes
  of different heights, each topped by 2–4 fronds, like an areca).
- Parts: canes (`tube`, 5 sides) · fronds (`frond`: arched rachis ribbon + paired folded leaflets) · soil disc.

#### cactus (weight 0.16, label "Cactus & succulent")
- Silhouette: ribbed solid shapes with no leaves; three readable forms.
- Forms: `column` (1–3 ribbed columns of different heights, 0–2 saguaro arms each), `cluster` (3–7 ribbed globes and
  short barrels, optional 1–3 small flowers on top), `rosette` (an agave/aloe star of 10–24 thick pointed blades,
  outer ones splayed to 50–80°, inner ones upright; low and wide, best in bowls).
- Parts: ribbed bodies (`latheShell` solid with `ribs`, round top) · arms (rotated ribbed stub + vertical ribbed body)
  · rosette blades (`leafBlade` outline `lance`, closed thin solid) · flowers (6-sided cup lathe) · top dressing disc
  (pebbles or soil).

#### trailing (weight 0.14)
- Silhouette: a pot (usually raised on a stand) with a small leafy mound on top and 3–9 vines spilling over the rim
  and hanging down the sides. The only style whose foliage hangs below the rim.
- Parts: mound (8–20 small heart leaves on short stems) · vines (`tube`, 4 sides, Catmull-Rom path over the rim and
  down) with small leaves (`leafBlade` outline `heart`) or pearls (8-tri octahedra) along each strand · soil disc.

Readability at grid distance (grey, no colour): Mo = wide mound of plates on sticks, Fi = brown stick + leaf column or
lollipop, Sw = vertical spikes, Pa = tall fountain, Ca = ribbed columns / blobs / star, Tr = pot with hanging strands.

### Pot forms (`kind`, label "Pot")

All pots are one `latheShell` (outer profile, rim, inner wall down to the soil), centred on the y axis.

| Kind (weight) | Silhouette | Profile |
|---|---|---|
| `tapered` (0.24) | Classic flowerpot, narrower at the foot, often with a collar band | foot radius = top × taper 0.68–0.82, rim `band` likely |
| `cylinder` (0.22) | Straight modern planter | taper 0.94–1.0, small rounded foot, rim `none` or `roll` |
| `belly` (0.16) | Urn / ginger jar: narrow foot, bulging body, short neck, flared lip | foot 0.55–0.7 × belly radius, belly at 0.45–0.6 × height, neck 0.7–0.85 × belly |
| `bowl` (0.14) | Low wide bowl on a foot ring | height 0.4–0.6 × diameter, curved wall, foot ring |
| `square` (0.12) | Square planter with rounded corners, slightly tapered | same profile swept around a squircle section (exponent 5–8), 16 steps |
| `footed` (0.12) | Mid-century pot lifted on 3–4 short splayed peg legs | cylinder or bowl body (picked in shape) + `buildLegs` pegs |

`kind` weights are fixed (not style-dependent) because the cycled-group distribution test (W1) checks them over all
seeds. Plant–pot fit is solved by sizing, not by excluding combinations.

## Parameters

Lengths in meters, angles in degrees. "U(a, b)" is uniform. Every style returns the same field set; unused fields are
`0`, `false`, `null` or `'none'`. As on the table and shelf, each group pre-draws a fixed number of `r.next()` values
and maps them, so the stream does not shift when a style skips a field (the foliage layout is regenerated from
`foliageSeed`, W5).

### style

| Name | Range / set | Distribution | Depends on | Group |
|---|---|---|---|---|
| `style` | monstera · fiddle · sword · palm · cactus · trailing | `rollStyle(g, styles)`; 0.20 / 0.16 / 0.18 / 0.16 / 0.16 / 0.14 at re-roll 0 | — | style |

### kind (label "Pot")

| Name | Range / set | Distribution | Depends on | Group |
|---|---|---|---|---|
| `kind` | tapered · cylinder · belly · bowl · square · footed | `rollCycle(g, 'kind', definition.kinds)`; 0.24 / 0.22 / 0.16 / 0.14 / 0.12 / 0.12 | — | kind |

### shape (plant envelope and pot body)

| Name | Range / set | Distribution | Depends on | Group |
|---|---|---|---|---|
| `form` | Mo `open` 0.75 / `pole` 0.25 · Fi `column` 0.5 / `bush` 0.3 / `standard` 0.2 · Sw `fan` 0.6 / `clumps` 0.4 · Pa `fountain` 0.5 / `canes` 0.5 · Ca `column` 0.45 / `cluster` 0.30 / `rosette` 0.25 · Tr `vines` | weighted pick | style | shape |
| `plantHeight` (soil top to the highest foliage point, target) | Mo 0.45–1.20 · Fi column/bush 0.80–1.70, standard 0.80–1.40 · Sw 0.35–1.00 · Pa 0.80–1.70 · Ca column 0.40–1.60, cluster 0.12–0.35, rosette 0.20–0.55 · Tr mound 0.10–0.25 | U, then clamped so `overall ≤ 2.20` with `MAX_STAND` (below) | style, form, standKind | shape |
| `spread` (foliage diameter target) | Mo `plantHeight × U(1.0, 1.5)` · Fi column 0.35–0.65, bush 0.5–0.9, standard crown 0.45–0.75 · Sw `plantHeight × U(0.35, 0.6)` · Pa `plantHeight × U(0.7, 1.0)` · Ca column derived from the columns, cluster/rosette `potDiameter × U(0.8, 1.6)` · Tr mound `potDiameter × U(0.9, 1.3)`; all clamped ≤ 1.30 | U / derived | style, form, plantHeight | shape |
| `potDiameter` (outer, at the widest point) | `clamp(scale × U(0.8, 1.2), dMin, dMax)` with scale Mo `0.32·spread` · Fi `0.24·plantHeight` · Sw `0.42·spread` · Pa `0.22·plantHeight` · Ca column `0.24·plantHeight`, cluster/rosette `0.55·spread` · Tr 0.15–0.28; dMin/dMax Mo 0.24/0.45 · Fi 0.22/0.45 · Sw 0.15/0.34 · Pa 0.24/0.45 · Ca 0.12/0.40 · Tr 0.15/0.28; then raised to `≥ 0.2·plantHeight` and `≥ 0.3·spread` (mounding styles) | U / derived | style, form, plantHeight, spread | shape |
| `potHeight` (floor of the pot body to the rim top) | `potDiameter × aspect` with aspect from one draw u mapped per kind: tapered 0.85–1.00 · cylinder 0.80–1.20 · belly 0.95–1.30 · bowl 0.40–0.60 · square 0.80–1.10 · footed 0.55–0.85 (body only); clamped 0.08–0.70 | U (one draw, mapped) | kind, potDiameter | shape |
| `taper` (foot radius ÷ widest radius) | tapered 0.68–0.82 · cylinder 0.94–1.00 · belly 0.55–0.70 · bowl 0.50–0.65 · square 0.80–0.95 · footed 0.75–1.00 | U (one draw, mapped) | kind | shape |
| `bellyAt` (height of the widest point ÷ potHeight) | belly 0.45–0.60 · bowl 0.70–0.85 · else 1 (widest at the rim) | U | kind | shape |
| `neck` (mouth radius ÷ widest radius) | belly 0.70–0.85 · bowl 0.92–1.00 · else 1 | U | kind | shape |
| `rim` | tapered `band` 0.6 / `roll` 0.2 / `none` 0.2 · cylinder `none` 0.6 / `roll` 0.4 · belly `flare` · bowl `roll` 0.5 / `none` 0.5 · square `band` 0.4 / `none` 0.6 · footed `none` 0.7 / `roll` 0.3 | weighted pick | kind | shape |
| `rimHeight` | band 0.12–0.20 × potHeight (≥ 0.02) · roll 0.012–0.025 · flare 0.03–0.06 · none 0 | U | rim, potHeight | shape |
| `rimOut` (how far the rim stands proud of the wall) | band 0.008–0.02 · roll 0.006–0.012 · flare 0.02–0.04 · none 0 | U | rim | shape |
| `wall` (thickness at the rim) | 0.008–0.018 (≥ 0.006 + 0.02·potDiameter) | U | potDiameter | shape |
| `soilDepth` (rim top to soil top) | 0.015–0.05, ≤ 0.25·potHeight; belly ≤ neck height so the soil sits in the neck | U | potHeight, kind | shape |
| `footedBody` | footed: `cylinder` 0.6 / `bowl` 0.4 · else `none` | weighted pick | kind | shape |
| `footHeight` | footed 0.08–0.20 · else 0 | U | kind | shape |
| `sides` | lathe sides: 10 when potDiameter < 0.30, else 12; square 16 (squircle steps) | derived | potDiameter, kind | shape |
| `sectionExponent` | square 5–8 · else 2 (circle) | U | kind | shape |
| `standKind` (the on/off toggle for the stand group) | footed → `none`. Else Mo/Fi/Pa `none` 0.55 / `saucer` 0.20 / `legs` 0.20 / `pedestal` 0.05 · Sw/Ca `none` 0.40 / `saucer` 0.25 / `legs` 0.25 / `pedestal` 0.10 · Tr `legs` 0.45 / `pedestal` 0.35 / `saucer` 0.10 / `none` 0.10 | weighted pick, then the height fallback below | style, kind | shape |

`MAX_STAND` (constant, m): `none` 0 · `saucer` 0.035 · `legs` Mo/Fi/Pa 0.30, Sw/Ca 0.55, Tr 0.75 · `pedestal` Mo/Fi/Pa
0.40, Sw/Ca/Tr 0.80. Shape clamps `plantHeight` against `2.20 − footHeight − potHeight − MAX_STAND[style][standKind]`, so
any stand re-roll keeps the item ≤ 2.20 m (the same trick as the shelf's `maxBaseHeight`). If that clamp would push
`plantHeight` below the style's minimum, `standKind` steps down (pedestal → legs → saucer → none) until it fits. All of
this happens inside shape; the stand group only picks heights below the cap.

### stand (type-specific group, label "Stand")

`appliesTo: (p) => p.standKind !== 'none'` (the toggle lives in shape, W5 rule 5). Neutral values otherwise. Every
applying stand kind owns at least one continuous field, so the change rate is ~100 %.

| Name | Range / set | Distribution | Depends on | Group |
|---|---|---|---|---|
| `standHeight` | saucer: dish height 0.02–0.035 · legs: Mo/Fi/Pa 0.15–0.30, Sw/Ca 0.25–0.55, Tr 0.40–0.75 · pedestal: Mo/Fi/Pa 0.25–0.40, Sw/Ca/Tr 0.45–0.80; always ≤ `MAX_STAND` | U | standKind, style | stand |
| `saucerDiameter` | saucer: pot foot diameter × U(1.20, 1.40) · else 0 | U | standKind, shape | stand |
| `legCount` (R6) | legs: 3 at 0.6 / 4 at 0.4 · else 0 | weighted pick | standKind | stand |
| `legThickness` | legs 0.014–0.028 · else 0 | U | standKind | stand |
| `legSides` | legs: 6 at 0.4 / 8 at 0.3 / 4 at 0.3 (4 = square legs, finished in wood or paint only) · else 4 | weighted pick | standKind | stand |
| `legTaper` | legs 0.6–1.0 · else 1 | U | standKind | stand |
| `legSplay` | legs 0.03–0.10, clamped ≤ 0.35·legHeight (R6) · else 0 | U | standKind, legHeight | stand |
| `ringLift` (ring above the pot foot) | legs 0.04–0.10, ≤ 0.5·potHeight, ≤ bellyAt·potHeight · else 0 | U | standKind, shape | stand |
| `legHeight` | legs: `standHeight + ringLift` (= `fp.top`, R6) · else 0 | derived | standHeight, ringLift | stand |
| `legInset` | 0 (anchors on the ring, `fp.anchors`) | constant | — | stand |
| `railRadius` (ring and cross rails) | legs 0.005–0.009 · else 0 | U | standKind | stand |
| `pedestalBase` | pedestal: `disc` 0.5 / `tripod` 0.3 / `cone` 0.2 · else `none` | weighted pick | standKind | stand |
| `pedestalRadius` (base) | pedestal: `max(potFootRadius, 0.12) × U(1.0, 1.4)` · else 0 | U | standKind, shape | stand |
| `columnRadius` | pedestal 0.018–0.04 · else 0 | U | standKind | stand |
| `capRadius` (plate under the pot) | pedestal: pot foot radius × U(1.05, 1.2) · else 0 | U | standKind, shape | stand |

### foliage (type-specific group, label "Plant")

Reads style, kind, shape, stand. Always applies; `foliageSeed` changes on every re-roll, so the change rate is 100 %.

| Name | Range / set | Distribution | Depends on | Group |
|---|---|---|---|---|
| `foliageSeed` | integer 0 … 2³¹ − 1 | U int (1 draw) | — | foliage |
| `density` | 0–1 (maps to the count ranges below) | U | — | foliage |
| `leafScale` | 0.85–1.20 (× the style's base leaf size) | U | — | foliage |
| `droop` | 0–1 (Mo petiole arch and blade tilt, Pa frond arch, Tr vine outward drift, Sw/Ca rosette splay) | U | — | foliage |
| `lobes` | Mo 0–3 notches per side on mature leaves (0 at 0.2, else uniform 1–3) · else 0 | weighted pick | style | foliage |
| `vineLeaf` | Tr `heart` 0.7 / `pearl` 0.3 · else `none` | weighted pick | style | foliage |
| `vineCount` | Tr int 3–9 · else 0 | U int | style | foliage |
| `vineLength` (longest strand) | Tr `U(0.4, 1.0) × (rimY − floorClearance)`, `floorClearance` = 0.04 above the floor, or 0.03 above a pedestal base top · else 0 | U / derived | style, shape, stand | foliage |
| `leafColor` | `pickFoliage(r, { family })` (new F3; 3 draws), family by style: Mo/Fi/Tr `deep` 0.6 / `fresh` 0.4 · Sw `deep` 0.5 / `grey` 0.5 · Pa `fresh` 0.6 / `deep` 0.4 · Ca `grey` 0.5 / `blue` 0.3 / `fresh` 0.2 | picker | style | foliage |
| `leafColor2` (undersides, new growth, inner rows) | `shade(leafColor, +0.08, 0.9)` (Sw: `shade(leafColor, −0.06)` for the cross bands) | derived | leafColor | foliage |
| `variegation` | Sw `edge` 0.40 / `bands` 0.25 / `none` 0.35 · Mo `splash` 0.10 / `none` 0.90 · Tr `splash` 0.25 / `none` 0.75 · Ca rosette `edge` 0.3 / `none` 0.7 · else `none` | weighted pick | style, form | foliage |
| `variegationColor` | `pickFoliage(r, { family: 'variegation' })` (cream or lime, 3 draws, always drawn) | picker | — | foliage |
| `stemColor` | Fi trunk: `pickWood(r)` tone shaded −0.1 (bark, 3 draws, always drawn) · Pa canes `shade(leafColor, −0.05, 0.7)` · else `leafColor2` | picker / derived | style | foliage |
| `hasFlowers` | Ca cluster: chance 0.35 · else false | chance | style, form | foliage |
| `flowerColor` | `paintColor(r, { weights: { 'dusty rose': 1, ochre: 1, cream: 1, terracotta: 1 } })` (3 draws, always drawn; V5) | picker | — | foliage |
| `topDressing` | `soil` 0.55 / `bark` 0.15 / `moss` 0.15 / `pebbles` 0.15; Ca: `pebbles` 0.6 / `soil` 0.4 | weighted pick | style | foliage |
| `dressingColor` | soil `muted(0.07, 0.25, 0.20–0.26)` · bark `shade(bark, −0.15)` · moss `pickFoliage(family 'moss')` · pebbles `STONE_TONES` grey terrazzo / travertine | derived from pre-drawn values | topDressing | foliage |
| `leafCount`, `foliageTris` | summary of the regenerated layout (for `describe()` and the budget test) | derived: `generateParams` runs `layoutFoliage` once | foliageSeed, all earlier groups | foliage |

Counts by `density` (before the triangle budget cuts): Mo petioles 5–14 · Fi leaves 12–40 (standard crown 24–48) ·
Sw blades 5–16 · Pa fountain fronds 6–14, canes 1–5 × 2–4 fronds · Ca column 1–3 bodies, 0–2 arms each; cluster 3–7
globes; rosette 10–24 blades · Tr mound leaves 8–20, leaves per strand every 0.05–0.09 m.

### palette (label "Colours")

`appliesTo: (p) => ['glazed', 'matte', 'pattern'].includes(p.potFinish) || p.standFinish === 'painted'`.

| Name | Range / set | Distribution | Depends on | Group |
|---|---|---|---|---|
| `paint` | `paintColor(r)` (3 draws), pushed away from the leaves: when the hue is within 0.08 of `leafColor`'s and ΔL < 0.15, `shade(paint, ±0.2)` (direction away from the leaves) | picker / derived | foliage | palette |
| `accent` | `accentColor(r, paint)` (3 draws): pattern secondary base, painted stand | picker | paint | palette |

### finish (reads every earlier group it needs)

| Name | Range / set | Distribution | Depends on | Group |
|---|---|---|---|---|
| `potFinish` | weights by kind: tapered `terracotta` 0.45 / `matte` 0.20 / `glazed` 0.20 / `white` 0.10 / `stone` 0.05 · cylinder `matte` 0.25 / `glazed` 0.20 / `white` 0.15 / `black` 0.10 / `stone` 0.15 / `pattern` 0.15 · belly `glazed` 0.55 / `matte` 0.20 / `pattern` 0.15 / `white` 0.10 · bowl `stone` 0.30 / `glazed` 0.25 / `matte` 0.25 / `terracotta` 0.20 · square `wood` 0.35 / `stone` 0.25 / `matte` 0.20 / `black` 0.10 / `white` 0.10 · footed `glazed` 0.40 / `matte` 0.30 / `white` 0.15 / `pattern` 0.15 | weighted pick | kind | finish |
| `potPattern` | `pattern`: `ticking` vertical 0.4 (`spacing` 0.02–0.05, `width` 0.3–0.45) / `dots` 0.35 (`spacing` 0.03–0.06) / `herringbone` 0.25 (woven-basket look, `band` 0.02–0.03) · `stone` with grey terrazzo: `terrazzo` · else `null` | weighted pick | potFinish, stoneName | finish |
| `stoneName` | `STONE_TONES` pick (always drawn); bowls never `black marble` | pick | kind | finish |
| `potColor` | terracotta: `paintColor(r, { weights: { terracotta: 1 } })` (3 draws, always drawn) · matte/glazed/pattern: `paint` · stone: stone tone · white/black: `FRAME_COLORS` · wood: wood hex | derived | potFinish, palette | finish |
| `potSecondary` | pattern: `harmoniousSecondary(swatch(paint), mode)` with mode `light` 0.4 / `white` 0.3 / `dark` 0.3 · else `null` | pick / derived | potPattern, palette | finish |
| `potRoughness` | glazed 0.30–0.45 · else 0.85 | U / constant | potFinish | finish |
| `standFinish` | legs: `wood` 0.45 / `black` 0.30 / `metal` 0.15 (renormalised away when `legSides = 4`) / `painted` 0.10 · pedestal: `black` 0.4 / `white` 0.3 / `stone` 0.3 · saucer: `match` (pot material) · footed pegs: `wood` 0.6 / `black` 0.4 · none: `none` | weighted pick | standKind, legSides, kind | finish |
| `woodName`, `grain` | `pickWood(r)` (3 draws, always drawn); grain `fine` 0.4 / `plain` 0.6 (never `bold` on thin legs) | picker / pick | — | finish |
| `standColor` | wood hex · `FRAME_COLORS.black/white/metal` · painted: `accent` · stone: stone tone · match/none: `null` | derived | standFinish, palette | finish |

## Re-roll groups

Modern grouped RNG; item seed `${seed}-plant-${n}`; no `itemSeed` or `legacyRng`. `definition.kinds` = the pot
weights (W1: the one extra cycled group; group id and field `kind` like the cabinet's, label "Pot").

| Order | Group | Owns (`fields`) | `reads` | Visibly changes |
|---|---|---|---|---|
| 1 | `style` (via `rollStyle`) | style | — | the plant species; ⟳ steps through the other styles, keeping the pot form and colourway |
| 2 | `kind` (label "Pot", via `rollCycle`) | kind | — | the pot silhouette only; ⟳ steps through the other pot forms, same plant |
| 3 | `shape` | form, plantHeight, spread, potDiameter, potHeight, taper, bellyAt, neck, rim, rimHeight, rimOut, wall, soilDepth, footedBody, footHeight, sides, sectionExponent, standKind | style, kind | plant sub-form and size, pot size and proportions, rim, whether there is a stand |
| 4 | `stand` (label "Stand", `appliesTo` standKind ≠ none) | standHeight, saucerDiameter, legCount, legThickness, legSides, legTaper, legSplay, ringLift, legHeight, legInset, railRadius, pedestalBase, pedestalRadius, columnRadius, capRadius | style, shape | stand height, legs vs pedestal details, saucer size |
| 5 | `foliage` (label "Plant") | foliageSeed, density, leafScale, droop, lobes, vineLeaf, vineCount, vineLength, leafColor, leafColor2, variegation, variegationColor, stemColor, hasFlowers, flowerColor, topDressing, dressingColor, leafCount, foliageTris | style, kind, shape, stand | the plant regrows: leaf count, arrangement, droop, greens, variegation, top dressing. Pot and stand stay |
| 6 | `palette` (label "Colours", `appliesTo` something painted) | paint, accent | foliage | pot paint, pattern and painted-stand accent |
| 7 | `finish` (label "Finish") | potFinish, potPattern, stoneName, potColor, potSecondary, potRoughness, standFinish, woodName, grain, standColor | kind, shape, stand, palette | terracotta vs glazed vs stone vs wood vs pattern, stand material |

Pot vs plant: **separable.** ⟳ Pot (kind) leaves the plant's streams untouched; `shape` re-maps the pot's aspect and
taper from the same draws, and `foliage` re-runs its layout against the new pot (the rim and mouth move), so leaf
positions shift slightly while the count, colours and character stay. ⟳ Plant (foliage) never moves the pot or the
stand. ⟳ Style changes the species but keeps the pot form and colours.

Cross-group dependencies the isolation test must allow:
- `kind` → `shape` (aspect, taper, rim weights, `standKind` = none for footed, `sides`), `finish` (`potFinish` weights).
- `shape` → `stand` (`saucerDiameter`, `pedestalRadius`, `capRadius`, `ringLift` from the pot foot and height).
- `shape`, `stand` → `foliage` (`vineLength`, `leafCount`, `foliageTris`: the layout reads the pot mouth, rim height and
  stand obstacles).
- `foliage` → `palette` (`paint` contrast push against `leafColor`).
- `stand` → `finish` (`standFinish` weights read `standKind` and `legSides`).
- `palette.appliesTo` reads `finish` fields (as on the table and shelf), so `paint` and `accent` are drawn on every
  seed.
- Why the greens live in `foliage`, not `palette`: "regrow the plant" should be able to bring a variegated or
  blue-grey plant, and repainting the pot should not recolour the leaves (open question 5 offers a split).

## Kit reuse map

| Part | Helper | Notes |
|---|---|---|
| Pot body (every kind) | core `latheShell(outer, { sides, exponent, thickness: wall, floor: soilY − 0.012, bottom: 'closed' })` (V1) from the plant-local `POT_PROFILES[kind]` | `outside` and `inside` both on the pot material: outer wall, rounded lip, inner wall down to `soilY − 0.012`, inner floor. ≈ 240–360 tris (`latheShellTris`). Square: `exponent` 5–8, 16 steps. |
| Fallback before L1 lands | core `latheSolid(profile, sides)` with a profile that walks up the outside, over the rim and down the inside to the soil | Works for round pots today (the profile closes on the axis under the soil); square falls back to 8 sides with a 22.5° phase. |
| Soil / top dressing | `latheSolid([[rIn(soilY), soilY − 0.01], [0.97·rIn, soilY], [0, soilY + mound]], sides)` + `paintVertices` | Plant role, so a patterned pot never patterns the soil. ≈ 80 tris. |
| Footed pot pegs | `buildLegs({ legCount: 3 \| 4, legThickness, legSides, legTaper, legSplay }, mats, { anchors, top: footHeight })` | Explicit leg object (R6); local constants for the pegs (they are not the stand group's legs). Anchors on 0.7 × foot radius. |
| Saucer | `latheShell(dish, { sides: 12, thickness, bottom: 'closed' })` (≈ 150 tris), pot material | Pot foot sits on the saucer floor. |
| Plant stand legs | `buildLegs(legParams, mats, { anchors: ringAnchors, top: legHeight })` + `legLines` | Anchors on the ring at 120° / 90°, splayed radially. |
| Stand ring | `buildStretchers(lines, 'ring', standHeight + ringLift, { radius: railRadius })` | Closed tube touching the pot wall (radius from `radiusAt`). |
| Stand cross (pot seat) | `buildStretchers(lines, 'cross', standHeight − railRadius, { radius: railRadius })` | Hub + spokes; the pot foot rests on top of them. |
| Pedestal | `buildPedestal({ top: standHeight, base, baseRadius, columnRadius, cap: { radius: capRadius, height: 0.012 } }, mat)` | Pot foot on the cap top. |
| Petioles, stems, trunks, canes, vines | `tube` maths (Catmull-Rom, 4–6 sides), written into the foliage array | Bases buried 1 cm under the soil top or inside the parent stem; tips hidden under the blade base. |
| Leaves, blades, rosette blades | new **F1** `leafBlade(opts)` | Double-sided or closed thin solid, vertex-coloured. |
| Palm fronds | new **F2** `frond(opts)` | Rachis ribbon + leaflet pairs. |
| Cactus bodies, globes, moss pole | `latheShell(profile, { ripple: { count: ribs, depth: ribDepth, kind: 'pleat' \| 'flute' }, thickness: 0, bottom: 'closed' })` | Ribbed solids: `sides = 2·ribs` (pleat) or `4·ribs` (flute), R3a caps 24 / 48. Moss pole: plain lathe, 6 sides. |
| Pearls (string-of-pearls vines) | 8-tri octahedron in the foliage writer | ≈ 8 tris each. |
| Cactus flowers | `DECOR.cup` profile at 6 sides, open side up | ≈ 60 tris each, ≤ 3. |
| All plant matter in one mesh | **F4** `writeFoliage(records, colours)` (local) → one non-indexed `position` / `normal` / `color` geometry, like `buildDecor` | One mesh, one draw call (plant role). |
| Merge | `mergeByMaterial` | W4 colour rule: only the vertex-colour group keeps `color`. |
| Colours | `paintColor`, `accentColor`, `harmoniousSecondary`, `shade`, `muted`, `swatch`, `pickWood`, `STONE_TONES`, `FRAME_COLORS`, new **F3** `pickFoliage` / `FOLIAGE` | All hex in params. |
| Materials | `kit.materials.solid(potColor, roughness)` / `pattern({ kind, … })` / `wood(wood, { grain })` (pot role), `vertexColor()` (plant role), `wood` / `frame(color, finish)` / `solid` (stand role) | ≤ 3 roles, below. |
| Not used | `puffy`, `beam`, `buildApron`, `buildTrestle`, `fronts.js`, `soft.js`, `layoutShelfContents` | — |

### Material roles (R5)

| Role | Parts | Material |
|---|---|---|
| pot | pot shell, saucer | `solid(potColor, potRoughness)` / `pattern({ kind: potPattern.kind, colors: [potColor, potSecondary], seed })` / `pattern(terrazzo)` / `wood(wood, { grain })` with `grainAlong(pot, 'y')` |
| plant | leaves, blades, fronds, stems, trunk, canes, vines, pearls, cactus bodies, flowers, moss pole, soil / top dressing | `kit.materials.vertexColor()` (one per item, W4) |
| stand | stand legs, ring, cross, pedestal, footed pegs | `wood(...)` / `frame(color, 'metal')` / `solid(color)` |

Item-wide maximum: **3 draw calls** (pot + plant + stand). Items without a stand or pegs use 2 (saucers share the pot
material). No emissive or glass.

## New helpers requested

Two shared pieces (lathe shell with the lamp, foliage writer with future shelf decor) and one palette addition.

| Helper | Signature | Why | Reusable by |
|---|---|---|---|
| **L1** (merged into core V1 / A2: `latheShell(profile, { sides, phase, exponent, ripple, thickness, floor, bottom, top }) → { outside, inside }`; original request below) `latheShell(profile, { sides = 10, exponent = 2, phase = 0, ribs = 0, ribDepth = 0, thickness = 0, inner = null, closeBottom = true, closeTop = false })` (core, `geometry.js` or a new `lathe.js`) | Revolves an outer `[[r, y], …]` profile (bottom → top) around y. `exponent` > 2 sweeps around a squircle (`superellipseShape` maths) so a square planter or square shade has flat sides and rounded corners; `ribs` / `ribDepth` scale the radius per angular step (`1 − ribDepth` on odd steps, `sides = 2·ribs`) for fluted pots, pleated shades and cactus ribs. With `thickness > 0` (or an explicit `inner` profile) it adds an inner wall offset inward and a rounded lip joining them at the top (2 steps, R3), and closes the bottom when `closeBottom`. `thickness = 0` with both caps is a solid like `latheSolid`. Non-indexed, UVs u around / v along in meters. Tris `2·sides·(outer + inner + lip points)`. | A pot is a shell with an open top; a lamp shade is a shell open at both ends; a fluted ginger-jar lamp base and a ribbed cactus are ribbed solids. `latheSolid` cannot do walls, lips, squares or ribs. | lamp (shades, bases), plant (pots, saucers, cactus, moss pole), later `DECOR` vases, wardrobe knobs |
| **L2** (V1: `smoothProfile` → core `latheProfile`, `radiusAt` core, `POT_PROFILES` stays plant-local) `POT_PROFILES` + `smoothProfile(controls, steps)` + `radiusAt(profile, y)` (core, with L1; pure, no THREE) | `smoothProfile`: quadratic-Bézier / Catmull-Rom sampling of 3–5 control points into `steps` points, mm-rounded. `radiusAt(profile, y)`: linear radius lookup. `POT_PROFILES[kind](dims) → { outer, inner, soilY, mouthRadius, footRadius }`: the six pot kinds as pure profile builders | Bellies and bowls need smooth curves from a few numbers; placement and every clearance guard (rim, ring, vines) need the radius at a height without building geometry. The lamp's urn / ginger-jar bases use the same `belly` profile. | lamp, plant; table centrepieces |
| **F1** `leafBlade({ length, width, outline: 'oval' \| 'lance' \| 'heart' \| 'fiddle' \| 'strap' \| 'split', rows = 4, fold = 0, curl = 0, twist = 0, lobes = 0, thickness = 0, colours: { top, bottom, edge?, splash? }, splashSeed })` → `{ position, normal, color }` typed arrays in leaf space; `leafTris(opts)` | Base at the origin, length along +z, width along x, face normal +y. `fold` = V angle at the midrib, `curl` = bend along the length (droop), `twist` about z. `outline` gives the half-width per row; `split` pulls edge vertices to the midrib at `lobes` rows (monstera notches). `thickness = 0`: double-sided (back faces duplicated with reversed winding, `bottom` colour), `8·(rows − 1)` tris; `> 0`: closed diamond-section thin solid (sword, agave), `8·rows` tris. Variegation by face (`edge` on the outer faces, `splash` by a pure hash of `splashSeed` and face index). | Leaves are the type's main triangle cost and the shapes repeat across five styles. One writer keeps the budget formula exact, and shelf decor plants need the same blades later. | plant; later shelf/desk decor `plant` records, ferns |
| **F2** `frond({ length, rachisWidth, pairs, leafletLength, leafletWidth, arch, droop, colours })` → typed arrays in frond space; `frondTris(opts)` | Arched rachis ribbon (6 segments) with `pairs` folded leaflets (2 tris per side) shrinking toward the tip. Tris `8·pairs + 24`. | Palm fronds built as 12 × 14 separate `leafBlade`s would cost 4× as much. | plant (palm, later ferns) |
| **F3** (approved, A4) `FOLIAGE` + `pickFoliage(r, { family })` (core, `palette.js`) | Tones `{ name, h, s, l }` in families `deep` (forest, jungle), `fresh` (leaf, spring), `grey` (sage, eucalyptus), `blue` (agave, glaucous), `moss`, plus `cream` and `lime` variegation tones. Exactly 3 draws (pick, h ± 0.01, l ± 0.04). Every tone over the full jitter passes `colourIsCalm` (unit test) | Greens have the tightest chroma limits (0.07 at 130–160°). `paintColor` has three greens and `fabricHue` under-weights green on purpose. Plants need 5–8 calm, distinct greens that do not read grey. | plant, later decor plants, rug leaf motifs |
| **F4** `layoutFoliage(r, p, frame) → records` + `writeFoliage(records, colours) → BufferGeometry` (generator-local, `src/furniture/plant/`) | Pure: draws only from `createRng(String(p.foliageSeed))`; records `{ k: 'leaf' \| 'frond' \| 'stem' \| 'body' \| 'pearl' \| 'flower', base: [x, y, z], yaw, pitch, roll, size…, parent }`, mm- and 0.1°-rounded. `frame` = `plantFrame(p)`: pot outer and mouth radii via `radiusAt`, `rimY`, `soilY`, ring, `legLines`, pedestal base. Stops placing at `budget = 5800 − potTris(p) − standTris(p)`. `writeFoliage` writes every record into one typed array (no per-leaf `Mesh`); `userData.foliage` = records for the type checks | Growth rules, clearances and balance live in one place; regenerated, not stored (W5). | promote to core with F1/F2 when shelf decor plants land (R7) |
| `plantFrame(p)`, `potTris(p)`, `standTris(p)` (generator-local) | Pure: pot profile, mouth, rim, soil, stand obstacles; exact triangle counts | Shared by params (budget, summary), build and the type checks. | — |

## Failure modes and guards

| Failure | Guard | Test |
|---|---|---|
| Floating leaves | Every record has a `parent` (petiole, stem, trunk, vine or the soil); its base is the parent's end point or a point on the parent curve at parameter t, mm-rounded. Stems start 0.01 below the soil top inside `0.85 × mouth radius`. | type check `foliageAttached`: every record base within 1 mm of its parent curve, or inside the soil disc (r ≤ mouth, soilY − 0.015 ≤ y ≤ soilY) |
| Leaves or stalks through the pot wall or rim | `layoutFoliage` tests each record's exact outline vertices (≤ 7 rows, cheap) against the pot: a vertex below `rimY + 0.01` must be outside `outerRadiusAt(y) + 0.008` (or inside the mouth and above the soil). On a hit it raises the pitch in 8° steps (max 4), then shortens the petiole by 15 %, then drops the record. Stems cross the rim plane inside `0.9 × mouth radius`. | type check `foliageClearsPot`: every plant-role vertex with y < rimY has `r ≥ outerRadiusAt(y) − 0.001`, or `r ≤ mouthRadius` and y ≥ soilY − 0.015 |
| Vines through the stand (legs, ring, pedestal base) | Strand azimuths keep ≥ 25° from leg azimuths; each leaf centre keeps `leafSize/2 + legRadius + 0.005` from every `legLines` axis (`pointOnLeg`), else the strand ends before it. Strands hang outside the ring (`r ≥ ringRadius + railRadius + 0.01`). Over a pedestal base, strands end 0.03 above its top. | type check `vinesClearStand` (analytic, from records + `legLines`); visual review |
| Foliage through the floor | Vine length ≤ `rimY − 0.04` along the drop; leaf tips pitched below horizontal are clamped to y ≥ 0.02; monstera outer blades are lifted when a tip would go below `0.5 × potHeight` | grounded; type check: plant-role min y ≥ 0.015 |
| Tipping (asymmetric crowns, one-sided fronds) | Azimuths follow the golden angle (137.5° ± 15°). After layout, the analytic xz bbox centre of the foliage must be within `0.5 × contactRadius` of the axis (`contactRadius` = pot foot, saucer, pedestal base or splayed leg feet); otherwise the outermost record on the heavy side is shortened by 15 % (≤ 6 passes), then dropped | shared `stable` (bbox centre inside the floor contact hull); unit test of `layoutFoliage` balance over 2,000 seeds |
| Top-heavy look (huge plant in a tiny pot) | `potDiameter ≥ max(dMin, 0.2 × plantHeight, 0.3 × spread)` (derived clamp in shape) | param contract test |
| Too wide or tall for the cell | `spread ≤ 1.30`; the layout clamps leaf reach to r ≤ 0.64 from the axis; overall ≤ 2.20 via `MAX_STAND` | fits cell (< 1.40); sane size `maxSize { width: 1.35, height: 2.25, depth: 1.35 }` |
| Pot does not sit on the stand or saucer | Pot foot y = saucer floor top, pedestal cap top, or the cross-rail top (`standHeight`); ring radius = `outerRadiusAt(ringLift) + railRadius` (touches the wall); `ringLift ≤ bellyAt·potHeight` so the ring never floats in a belly or bowl undercut | connected (2 mm); type check `potSeated`: pot min y equals the support top ± 1 mm |
| Soil missing, sunk or z-fighting with the pot floor | Soil disc bottom 0.01 below its top, radius = `innerRadiusAt(soilY − 0.01)` − 1 mm; pot inner floor at `soilY − 0.012` | type check: soil top inside the mouth, below the rim |
| Plant emerges outside a belly pot's neck | Stem bases inside `0.85 × mouthRadius`; soil sits in the neck (`soilDepth ≤ neck height`) | `foliageAttached` |
| Ribbed cactus arms floating or crossing | Arm stubs start 0.6 × body radius inside the body, the elbow body starts at the stub end; arms at 0.35–0.75 × body height, arms of one body ≥ 120° apart; cluster bodies placed as non-overlapping circles in plan (`r_i + r_j + 0.005`) on the soil disc, sunk 0.01 | `foliageAttached`; visual review |
| Leaf-on-leaf z-fighting | No two records share yaw and pitch within 2°; blades fold ≥ 6°, so coplanar overlaps are rare | visual review (snapshot close-up) |
| Unreadable silhouette (every style becomes a green blob) | Style envelopes and counts; `density` caps (monstera ≤ 14 leaves, palm ≤ 14 fronds); sword never leans > 25°; cactus never uses leaves | visual review on the grey contact sheet (open question 9) |
| Triangle blow-up (leaves) | Every record's cost comes from `leafTris` / `frondTris` / tube formulas; the layout stops at `5800 − potTris − standTris`; style maxima below | budget: ≤ 6k tris, ≤ 3 draws over 500 seeds; unit test `foliageTris` equals the built plant mesh |
| Build time | One typed-array writer, no per-leaf `Mesh` or `BufferGeometry`; trig per record, not per vertex where possible | budget report (≤ 4 ms median) |
| Leaves invisible from below or behind | Blades are double-sided by geometry (reversed back faces, `bottom` colour), not `DoubleSide`, so shadows and flat normals stay correct | unit test: every thin blade triangle has a reversed twin |
| Loud greens or neon variegation | All greens from `pickFoliage`, cream / lime from `FOLIAGE`, flowers from `paintColor` | colour-calm test incl. vertex colours (K8) |
| Green pot vanishes against green leaves | `paint` push (hue within 0.08 and ΔL < 0.15 → `shade` ± 0.2) | unit test on the contrast rule |
| Pattern smeared on a lathe | Shader patterns are item-space triplanar; vertical ticking and dots read fine on 10–16-sided walls, terrazzo is ideal; no `gingham` / `floral` on pots | pattern board (pots added to the cylinder row); visual review |
| Wood grain round the pot | Square wood planters get `grainAlong(pot, 'y')` (staves) | visual review |
| Layout differs between params and build | One pure `layoutFoliage`, mm / 0.1° rounding before trig, the same call in params (counts) and build | unit test: `leafCount`, `foliageTris` equal the built records |
| Large params | Records regenerated from `foliageSeed` (W5) | unit test `JSON.stringify(params).length < 2500` |

Joined pairs the intersection review must allow: pot–soil, stem–soil, stem–stem (branching), leaf–stem, leaf–leaf
(plants overlap), pole–petiole, arm–body, body–body sunk in soil, pot–saucer, pot–cap, pot–cross rails, pot–ring,
ring–leg, leg–cross, peg–pot.

### Triangle estimates (foliage + pot + stand)

| Style | Typical part costs | p50 (est.) | max (by construction) |
|---|---|---|---|
| monstera | blade `split` 7 rows ≈ 48, petiole 4 sides × 6 seg × 2 = 48; 10 leaves | 1.4k | 2.6k |
| fiddle | `fiddle` 4 rows = 24; trunk 6 sides × 10 seg × 2 = 120 per stem; 28 leaves | 1.3k | 2.4k |
| sword | strap solid 5 rows = 40; 11 blades | 0.9k | 1.4k |
| palm | frond 12 pairs = 120; 11 fronds; canes ≈ 60 each | 2.0k | 3.0k |
| cactus | ribbed body 8 ribs × 7 points ≈ 256; arms 2 × 200; rosette blade 40 × 18 | 1.1k | 2.3k |
| trailing | heart leaf 2 rows = 8; strand 12 leaves + stem 80 ≈ 180; 6 strands + mound | 1.9k | 3.4k |
| pot / soil / stand | shell 240–360, soil 80, saucer 150, legs + ring + cross ≈ 450, pedestal ≈ 220 | — | ≤ 900 |

Every item stays well under 6k; the hard cap is the layout budget (5.8k total).

## describe() rows

| Section (group) | Label | Value format |
|---|---|---|
| style | Plant | `monstera` · `fiddle-leaf fig` · `snake plant` · `palm` · `cactus` / `succulent` (rosette) · `trailing` |
| kind | Pot | `tapered pot` · `cylinder` · `belly urn` · `bowl` · `square planter` · `footed pot` |
| shape | Size | `1.2 m tall · pot ⌀ 32 × 30 cm` (real overall height from the analytic bbox) |
| shape | Form | `open` · `moss pole` · `single trunk` · `bush` · `standard` · `fan` · `clumps` · `fountain` · `canes` · `columns` · `cluster` · `rosette` · `vines` |
| shape | Rim | `collar` · `rolled` · `flared` · `plain` |
| stand | Stand | `saucer` · `3 legs · 45 cm` · `pedestal · 60 cm`; `none` (no ⟳) |
| foliage | Plant | `14 leaves` · `9 fronds` · `11 blades` · `5 vines · 70 cm` · `3 columns, 4 arms` |
| foliage | Greens | `{ swatches: [leafColor, leafColor2, variegationColor if any] }`; the label carries the variegation: `Greens (edged)` |
| foliage | Topping | `soil` · `bark` · `moss` · `pebbles` |
| palette | Colours | `{ swatches: [paint, accent] }` (only when it applies) |
| finish | Pot finish | `terracotta` · `glazed` · `matte` · `white` · `black` · `marble` / `travertine` / `terrazzo` · `oak staves` · `striped` / `dotted` / `woven` |
| finish | Stand finish | `walnut wood` · `black` · `metal` · `painted` · `white` · `stone`; hidden when there is no stand or pegs |

Top-level `swatches`: `[potColor, leafColor, standColor if any, potSecondary if any]`.

## Grid cell

**spacing: 1.5 m, gridSize: 11** (121 items, 16.5 m across).

- Max footprint: 1.30 m (monstera / palm spread clamp, leaf reach ≤ 0.64 m from the axis) → fits-cell limit
  `1.5 − 0.1 = 1.40 > 1.30`. Most items are 0.3–0.9 m wide, so the grid reads like a garden-centre aisle.
- Square cells (R4); no `spacingZ` (plants are round in plan).
- Height up to 2.20 m (tall palms and fiddles); at 1.5 m spacing a tall palm may hide a small cactus behind it from
  the default camera. Check in the snapshot; the fallback is spacing 1.6.
- Triangles: p50 ≈ 1.6k → ≈ 0.2M tris for the grid, far below the chair grid.
- All view: `mixWeight` 1 (proposed; open question 7).

## Determinism

- Item seed `${seed}-plant-${n}`, modern grouped RNG; `style` via `rollStyle`, `kind` via `rollCycle`.
- Variable-length foliage is regenerated in `build` from `foliageSeed` (W5); params hold the recipe only.
- `layoutFoliage` rounds every placement to mm and every angle to 0.1° before any trig, so params-time counts and
  build-time records agree across platforms. Rejection loops (pot clearance, balance, stand clearance) have fixed
  maximum passes and draw nothing extra: each record pre-draws its fixed set of values, so a rejected leaf never
  shifts later leaves.
- Splash variegation uses a pure hash of (`foliageSeed`, record index, face index), not the stream.

## Later: plants as shelf and table decor (noted, not designed)

`plant` is already reserved in `DECOR_KINDS` (W5) with no geometry. Once F1 and L1 exist, a small potted plant can
become a decor record (pot painted in vertex colours, since the decor role has no shader patterns): a succulent
rosette or a sword clump in a `cup`-sized pot on a shelf board or cabinet top, or a trailing plant at the end of a
shelf. Points to settle then, not now: trailing vines hang below the board front and would break `decorInside` (a
surface needs a "may overhang" flag, or decor vines stay short); `CONTENT_TRIS.plant` must be a per-record budget
(≈ 200–400); the decor writer needs `writeFoliage` in core (the F4 promotion trigger under R7).

## Open questions

1. **Pot as the cycled `kind` group (W1).** The plant uses its one extra cycled group for the pot form (group id and
   field `kind`, label "Pot", like the cabinet, so the existing kinds-distribution test applies). Plant species stay
   the `style`. OK, or should the pot be an ordinary `pot` group (`g.roll`, below the 90 % change rate unless it owns
   continuous fields) and keep `kind` free?
2. **Double-sided leaves by geometry.** F1 duplicates each blade's faces with reversed winding (2× leaf tris, correct
   shadows and flat normals, the underside gets its own colour). The alternative is `side: DoubleSide` on the plant's
   vertex-colour material (half the tris, one colour on both sides, shadow acne on thin blades). Recommended: geometry.
3. **Calm greens.** The calm rule caps green chroma at 0.07, which is grey-green. Is a muted `FOLIAGE` palette fine,
   or should foliage get a small chroma allowance (e.g. 1.15 × the limit for `FOLIAGE` tones only)?
4. **Where the leaf primitive lives (R7).** F1/F2 have one user now; shelf decor plants would be the second.
   Recommended: L1/L2/F3 in core now (the lamp is a second user of L1/L2), F1/F2/F4 local in `src/furniture/plant/`,
   written as pure typed-array writers so promotion is a move.
5. **Greens in `foliage` vs a separate `greens` group.** One ⟳ "Plant" regrows the plant and brings new greens. Split
   into `foliage` (arrangement) and `greens` (colours), like the shelf's covers question?
6. **L1 signature with the lamp spec.** The lamp designer (in parallel) will want shells open at both ends, maybe a
   pleated (ribbed) drum and a square shade. Please merge both requests into one `latheShell` signature in the wave-3
   kit additions.
7. **Grid and All view.** Spacing 1.5 / gridSize 11 with up to 2.2 m tall palms; `mixWeight` 1. Should plants get a
   higher All-view weight (small, cheap, charming fillers), e.g. 1.25?
8. **Sub-forms.** Monstera moss pole, fiddle `standard` (lollipop tree), cactus `rosette` (agave, not a cactus) and
   string-of-pearls vines add charm and code. Keep all, or trim?
9. **Grey-sheet readability.** Monstera mounds and palm fountains may blur at grid distance. Accept a visual-review
   threshold (each style recognisable on the grey contact sheet), or add hard rules such as "monstera spread ≥ 1.2 ×
   height, palm height ≥ 1.4 × spread"?
10. **Trailing without a stand (10 %).** Vines stop 4 cm above the floor. Allow vines to pool on the floor instead
    (more realistic, but the grounded and clearance checks get more complex)?
11. **Flowers.** Cactus flowers (35 % of clusters) are the only non-green accent on a plant. Keep, or leave plants
    flowerless in wave 3?

## Architect review (wave 3, M5)

**Verdict: approved with edits.** The plant / pot split is the right shape: species are the style, pot forms the cycled
`kind`, and foliage is a regenerated layout (W5) with a budget by construction. Clearance, balance and attachment
guards are analytic and testable. Final names, signatures and order are in `specs/_kit-additions-wave3.md`.

Changes (applied above):
1. **Lathe API merged with the lamp (V1).** Core `src/core/lathe.js`: `latheProfile` (replaces `smoothProfile`),
   `radiusAt`, `latheShell(profile, { sides, phase, exponent, ripple, thickness, floor, bottom, top }) → { outside,
   inside }`, `latheShellTris`. Ribs are `ripple: { count, depth, kind: 'pleat' | 'flute' }`; the inner wall stopping
   at the soil is `floor`; put both results on the pot material. `POT_PROFILES` stays plant-local (lamp bodies are a
   different family); `plantFrame`, `potTris` (via `latheShellTris`), `standTris` stay local.
2. **No variable draw counts (V5).** `flowerColor` and terracotta `potColor` use the new weighted
   `paintColor(r, { weights })`; `variegationColor` uses `pickFoliage(r, { family: 'variegation' })`.
3. **`FOLIAGE` / `pickFoliage` in core (A4, V9)**, every tone calm over its jitter. No chroma allowance by default
   (gate item 3).
4. **Double-sided leaves by geometry** (open question 2): approved.
5. **F1, F2, F4 stay local (R7)**, written as typed-array writers so promotion to `fill.js` is a move once decor plants
   land.
6. **`kind` = pot form (open question 1)**: approved; the existing kinds-distribution test applies unchanged (group id
   and field `kind`, fixed weights).
7. **R3a (V7):** fluted / ribbed lathes up to `4·count` ≤ 48 (flute) and `2·count` ≤ 24 (pleat); square pots 16.
8. **Grid (V14):** 1.5 square, gridSize 11. `mixWeight` 1 recommended (gate item 6; the designer's 1.25 is the
   alternative).

Answers: 5 — greens stay in `foliage` (one ⟳ "Plant" regrows the plant with new greens); 6 — done (V1); 9 — a
visual-review threshold on the grey sheet, no extra hard rules (monstera spread ≥ 1.0 × height is already in the
ranges); 10 — no floor pooling in wave 3 (vines stop 4 cm above the floor). **Human gate:** 3 (calm greens), 7
(All-view weight), 8 and 11 (sub-forms and flowers, recommended: keep all).

Notes for the generator-engineer:
- Until `latheShell` lands, use the `latheSolid` fallback for round pots only; do not ship square pots on the 8-sided
  fallback.
- `palette.appliesTo` reads finish fields: keep `paint` / `accent` drawn on every seed (as on the table and shelf).
- The paint contrast push (`shade(paint, ±0.2)`) is a derived colour: keep it through `shade` so the calm test holds.
- Budget unit test: `foliageTris + potTris + standTris` equals the built mesh triangle count for 500 seeds.
