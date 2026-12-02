# Kit additions for wave 3

Backlog M5, the wave-3 counterpart of 2.6 and of `specs/_kit-additions-wave2.md` (architect). Inputs: `specs/lamp.md`,
`specs/plant.md`, `specs/rug.md`, `specs/wardrobe.md`, the wave-1 rulings R1–R7 (`specs/_kit-additions.md`) and the
wave-2 rulings W1–W9 (`specs/_kit-additions-wave2.md`), all still in force, the current `src/core/**`,
`src/furniture/{cabinet,bed}`, `src/app/{scene,mix,walk,walk-physics}.js`, `plan/02-architecture.md` and
`plan/07-backlog.md` (M5, M6, M7, deferred issues).

The file has three parts:

1. **Cross-spec rulings** V1–V14. They are already applied to the four specs (each spec ends with an "Architect
   review"). The questions that need the product owner are collected at the end ("Decisions for the human gate").
2. **Helper list** in implementation order, deduplicated across the specs, with owner file, signature, test file and
   users; what stays generator-local (R7).
3. **Implementation checklist**, including the regression gates and the proposed parallel split.

Every new core helper gets a unit test and a row in the furniture-kit skill's helper catalogue in the same PR.

---

## Part 1: Cross-spec rulings

### V1. One lathe API for shades, pots, cactus bodies and globes

The lamp asked for `latheProfile` + `latheShell(profile, sides, { thickness, rim, closed, ripple, phase }) → { outside,
inside }`; the plant for `smoothProfile` + `radiusAt` + `POT_PROFILES` + `latheShell(profile, { sides, exponent, ribs,
ribDepth, thickness, inner, closeBottom, closeTop })` returning one geometry. They are the same helper. **Ruling: one
new module `src/core/lathe.js`:**

| Export | Signature | Notes |
|---|---|---|
| `latheProfile` | `latheProfile(knots, { steps = 2 } = {}) → [[r, y], …]` | Centripetal Catmull-Rom through `[[r, y], …]` knots, `steps` samples per span, knots kept exactly, r clamped ≥ 0, y forced non-decreasing (a dip is flattened), every value mm-rounded. Replaces the plant's `smoothProfile`. |
| `radiusAt` | `radiusAt(profile, y) → r` | Linear lookup, clamped to the profile's y range. Pure, no THREE. For clearance guards (pot rim, stand ring, vines, shade vs body, bulb inside shade). |
| `latheShell` | `latheShell(profile, { sides = 12, phase = 0, exponent = 2, ripple = null, thickness = 0, floor = null, bottom = 'open', top = 'open' }) → { outside, inside }` | See below. |
| `latheShellTris` | `latheShellTris(pointCount, options) → { outside, inside, total }` | Exact counts for budgets (`potTris`, lamp shade costs), equal to the built geometry (unit test). |

`latheShell` behaviour:
- `profile` is the **outer** wall, bottom → top, in the item's y. Both results are non-indexed, flat normals, UVs in
  meters (u around, v along the profile), so shader patterns and `boxProjectUVs` conventions hold.
- `thickness > 0`: `inside` is the profile offset inward by `thickness` along its 2D normal (clamped so r ≥ 0.002 and
  the walls never cross). Every **open** end gets a rounded lip joining outside and inside (2 facets, R3). The lip
  belongs to `outside`.
- `bottom: 'closed'`: `outside` gets a bottom disc; `inside` gets a floor disc at `floor ?? y0 + thickness`. `floor`
  may be higher (pot: the inner wall stops at `soilY − 0.012` and closes there, the soil covers it). `top: 'closed'`
  mirrors it (rarely needed).
- `thickness = 0`: a solid. `inside` is `null`; ends where r ≠ 0 are capped when `bottom` / `top` is `'closed'`
  (cactus bodies, opal globes, the moss pole). This is `latheSolid` with flat normals, meter UVs, ripple and squircle.
- `exponent > 2`: the section is a superellipse (`superellipseShape` maths, `sides` steps around, phase 45° so flat
  sides face ±x/±z). Square pots, later square shades.
- `ripple: { count, depth, kind: 'pleat' | 'flute' }` modulates r around the axis, **inward only** (the bbox radius
  stays the profile's max r): `pleat` = triangle wave, sides forced to `2·count`; `flute` = rounded scallops, sides
  forced to `4·count`. Pleated shades, fluted pots and cactus ribs (the plant's `ribs` / `ribDepth` become
  `ripple: { count: ribs, depth: ribDepth, kind: 'pleat' | 'flute' }`). `ripple` with `exponent > 2` throws.
- Tris: walls `2·sides·(P − 1)` each, lips `4·sides` per open end, discs `sides` each.
- `inside` is a separate geometry so the caller chooses its material: the lamp puts it on the emissive role, the plant
  on the pot material (same material, so `mergeByMaterial` joins it).

Stays generator-local (R7): `POT_PROFILES` (plant: the six pot kinds → `{ outer, soilY, mouthRadius, footRadius }`),
`shadeProfile` / `bodyProfile` / `BULB_PROFILES` (lamp). The plant asked for `POT_PROFILES` in core for lamp urns, but
the lamp's jar and gourd are solid bodies with a neck to the socket, a different family. Promote a shared
`LATHE_FAMILIES` table when decor plants or a vase type need pot profiles (the plant spec's "Later" section is the
trigger). `latheSolid` stays as it is (table, `turnedPost`, `DECOR`).

### V2. Emissive role, draw calls, one shared light

- **New role `emissive`** via `kit.materials.emissive(hex, { intensity = 1 })`: `MeshStandardMaterial` with `color` and
  `emissive` = hex, `emissiveIntensity` = intensity, roughness 0.9, flat shading, `userData.role = 'emissive'`,
  `userData.glow = intensity`. At most **one** per item. It is never folded into another role and always counts as
  its own draw call.
- **Draw calls.** An item with an emissive role may use ≤ 4 ordinary roles + 1 emissive = **5** (inside the plan's
  ≤ 6 for emissive/glass items). No wave-3 type uses `glass`; the 6th slot stays unused. Lamp: ≤ 5. Plant ≤ 3, rug ≤ 3,
  wardrobe ≤ 4 (no emissive).
- **Translucent shades** keep their own role and gain a glow through `withGlow(material, color, intensity)` (exported
  from `materials.js`: sets `emissive`, `emissiveIntensity`, `userData.glow`), not through new options on `solid` /
  `pattern` / `frame`. The existing factory signatures stay untouched (zero regression surface).
- **Light.** The app keeps **one** `PointLight` (`castShadow = false`, finite `distance`, `decay` 2) in the scene from
  boot for every type, intensity 0. On selection it moves to the selected item's first light source (item matrix ×
  local point) and takes its colour and strength; deselection sets intensity 0. Lights are never added or removed at
  runtime (three.js recompiles every program when the light count changes). Build adds no lights; the kit rule "don't
  add per-item lights" stands.
- **Theme scaling.** The app scales `emissiveIntensity = userData.glow × themeGlow` over every material that has
  `userData.glow` (one traversal, no rebuild). The day theme uses `themeGlow = 1`.
- **Colour-calm scans emissive.** The test-engineer adds `material.emissive` (when non-black) to the calm scan.
  `warmWhite` is built to pass; translucent-shade glows reuse picker colours.
- **Evening theme scope** is a product choice (gate item 5). If approved: it scales every `userData.glow` material
  (today only lamps carry one), dims the hemisphere and sun, darkens background and ground to a **mid** tone (ground l
  0.40–0.55, never near-black) so pale and dark rugs both stay visible; params never read the theme (V11).

### V3. New optional contract members

| Proposal | Ruling | Shape |
|---|---|---|
| `balance(params)` (lamp arc) | **Approved, reshaped slightly.** | Optional, pure: `{ x, z }`, the analytic centre of mass in item space, from a documented mass table in the generator. When present, `stable` tests it instead of the bbox centre (test-engineer, `tests/helpers/invariants.js`). The type's own unit test must check that `balance` moves toward a heavier part when that part's mass grows (no constant returns). The marble-block arc lamp stays. |
| `lightSources(params)` (lamp) | **Approved, reshaped.** | Optional, pure: `[{ x, y, z, color, strength, range }]` in item space: bulb centre, hex colour (the lamp's `glowColor`, so the app never imports `warmWhite`), `strength` 0–1 (relative; the app maps it to candela per theme), `range` in m (`PointLight.distance`). The app uses the first entry only. |
| Solo-view elevation hint (rug) | **Approved.** | Optional `view: { soloElevation }` on the definition, degrees above the horizon, used only by `frameObject` in solo view (default ≈ 24°, today's direction (1.45, 1.1, 1.95)). Rug: 50. Owner: ui-engineer. |
| `walkable` flag (rug, FPV 7.3) | **Rejected; derived instead.** | When 7.3 adds collision, items whose merged bbox height is ≤ 0.08 m are walk-through. Rugs (≤ 0.07) qualify with no flag and so would any doormat later. Written into `plan/02` for 7.3. |
| `userData.display` (lamp stands) | **Approved, on the material.** | `mergeByMaterial` drops part `userData`, so the stand's **material** carries `userData.display = true` (and the parts too, for pre-merge checks). The stand role never shares a material instance with other parts, even when the colour key matches, and is never folded. A later "hide stands" toggle or the M6 ensembles find it after merge. |
| Stand off via `dna` (lamp, wave 4) | **Approved in principle, deferred to M6.** | `generateParams` may set `stand: 'none'` from `dna`; the field set stays fixed. No new group. |

### V4. Shader patterns: cap, `ornament`, extra params

- **Cap raised from 8 to 10 kinds.** The cap exists so a grid compiles a bounded number of programs; one more program
  compiled once and shared by every rug is cheap. Slot 9: **`ornament`** (approved as specified in `specs/rug.md` K1,
  including "no seed phase on the layout": `seed` only drives `irregular`, `abrash`, `pile`). Slot 10 is reserved for
  `cane` (wave-2 deferral) and needs its own review. Each new kind needs a pattern-board row and a perf run
  (`scripts/pattern-board.mjs --perf`).
- **K2 extra params approved:** a kind's `params(spec)` may return up to 12 numbers, uploaded as `uPatP`, `uPatQ`,
  `uPatR` (vec4). `uPatQ` / `uPatR` are declared only in that kind's GLSL and only created by `patternUniforms` when the
  kind returns more than 4 numbers, so the eight existing kinds keep identical GLSL, uniforms and program keys
  (`pattern-<kind>-1`). Enums (`motif`, `shape`, `axis`) are packed as small integers.
- Lamps and pots use existing kinds only (no further programs).

### V5. Weighted `paintColor`

**Approved** (rug K3; the plant needs it too): `paintColor(r, { weights } = {})`, like `pickWood`'s A2 option. Without
`weights`, today's code path, byte-identical. With `weights` (`{ name: w }`, missing names 0), `weightedPick` over those
paints. Still exactly 3 draws. Users: rug (style paint families), plant (terracotta pots = `{ terracotta: 1 }`, cactus
flowers = `{ 'dusty rose', ochre, cream, terracotta }`; the spec's "re-drawn until" is a variable draw count and is
replaced). Rule repeated for all four specs: **never re-draw a picker until it fits**; use weights or a fixed number of
draws.

### V6. Floor-layer depth offset

**Approved as a wrapper**, not as an option on every factory: `asFloorLayer(material)` in `materials.js` sets
`polygonOffset = true`, `polygonOffsetFactor = −1`, `polygonOffsetUnits = −4`, `userData.floorLayer = true` and returns
the material. The shadow depth pass is unchanged (it does not use the colour material's offset). Program keys do not
change. Users: rug body, fringe and trim materials. Combined with `userData.noShadow` on rugs thinner than 0.02 m
(approved, existing `shadowMask` mechanism: no extra draw call).

### V7. R3a: hero outlines and lathes may use more samples

R3 keeps "≥ 2 facets on a rounded edge" and "cylinders 4–12 sides" for ordinary parts. New exception for the parts that
**are** the silhouette:

| Part | Max samples / sides |
|---|---|
| Flat plan outlines lying on the floor (rug) | circle / ellipse 40, stadium 36, pebble 56, roundRect corners 2 / 4 / 8 steps by corner radius |
| Lamp shades and shells ⌀ ≥ 0.30 | 16 (12 below) |
| Pleated shells | `2·count`, count ≤ 18 (≤ 36 sides) |
| Fluted pots / ribbed cactus bodies | `4·count` ≤ 48 (flute), `2·count` ≤ 24 (pleat) |
| Square pots (squircle sweep) | 16 |
| Lamp discs ⌀ ≥ 0.30 (arc base disc) | 16 |

Rug fringe strands as 5-tri roof prisms are an accepted R3 reading (a strand has no rounded edge; the two roof facets
catch the light). Plant leaves are thin blades (no bevel) by the same reading.

### V8. Cycled groups generalised (W1)

W1 allowed one extra cycled group per type, declared as `definition.kinds` (id `kind`, fixed weights). Wave 3 has three
users: plant `kind` (pot form, fixed weights), rug `kind` (outline, fixed weights) and wardrobe `look` (design
language, **weights by style**). **Ruling:**

- `kinds: { id: w }` stays the shorthand for `{ id: 'kind', weights }` (cabinet, plant, rug unchanged).
- A definition may instead declare `cycled: { id: 'look', byStyle: { [style]: { [value]: w } } }` (wardrobe). Group id =
  field name. `generateParams` calls `rollCycle(g, 'look', cycled.byStyle[style])`; `rng.js` does not change.
- Still at most **one** extra cycled group per type. Lamps do not cycle `form` (it is a plain pick inside `shape`,
  which owns continuous fields).
- Core helper `cycledGroup(definition) → { id, weightsFor(params) } | null` in `item.js` (reads `kinds` or `cycled`).
- **Test** (test-engineer, `tests/unit/kinds-distribution.test.js`) iterates `cycledGroup` instead of `definition.kinds`:
  (1) every weight table sums to 1 and the group exists with `fields: [id]`; (2) fixed weights: ±4 pp over 2,000 seeds
  at re-roll 0 (unchanged); by style: ±4 pp per style bucket over **5,000** seeds (smallest wardrobe bucket ≈ 1,100);
  (3) cycle: re-rolls 1…k−1 visit every other value of the item's **current** style's table once, re-roll k returns the
  base. A style re-roll that changes the table restarts nothing: the count stays, the table changes (expected).

### V9. Foliage greens and double-sided leaves

- **`FOLIAGE` + `pickFoliage(r, { family })` go to core `palette.js`** (colour is a cross-type convention, R7). Families
  `deep`, `fresh`, `grey`, `blue`, `moss`, `variegation` (cream, lime). Exactly 3 draws (pick, h ± 0.01, l ± 0.04).
  Every tone over the full jitter passes `colourIsCalm` (unit test).
- **No chroma allowance for greens** (architect recommendation; the product owner decides, gate item 3). The calm rule
  is the showroom's identity and the green caps are where loud colours fail first. Tones are designed at 0.88–0.95 ×
  the limit, with deep greens at l 0.28–0.45 where a 0.07 chroma still reads clearly green. If the grey-sheet review
  shows grey plants, the fallback is a 1.15 × allowance scoped to `FOLIAGE` tones only, decided at the wave-3 gate.
- **Double-sided leaves by geometry** (reversed back faces with their own `bottom` colour), not `side: DoubleSide`:
  correct shadows and flat normals, one material shared with the soil and stems. Approved.

### V10. Display stands and items that are not furniture

Lamp plinths and gantries are part of the item (grounded, connected, stable hold), in their own `stand` role, marked as
in V3. Plant stands (legs, pedestal, saucer) are **product**, not display: no `display` flag. Rugs need no stand. Whether
small lamps stand on plinths and pendants hang from a gantry at all is a product choice (gate item 1).

### V11. Params never read the app

Theme, camera and grid never enter params. The rug's floor-contrast guard (field and border l ≤ 0.80 against the day
ground `#ece8e1`) stays a constant; the evening theme constrains its own ground tone instead (V2). Same for any future
theme.

### V12. Wardrobe promotions and their regression gate

Second users arrive for several cabinet and bed helpers (R7). **Ruling: promote, behind a new wave-2 hash file.**

- **Gate (W6b).** `tests/helpers/geometry-hash.js` gains `WAVE2_TYPES = ['shelf', 'cabinet', 'desk', 'bed']` and a
  second golden `tests/golden/wave2-geometry-hashes.json` (seeds 1–200 each, plus re-roll maps over style, `kind`,
  `base`, `fronts`, `hardware`, `finish`). `scripts/geometry-hash.mjs --check` checks both files;
  `tests/unit/wave1-geometry-hash.test.js` gets a wave-2 sibling. The baseline is generated **on `main` before any
  promotion** and committed first. `materialKey` stays unchanged, so the wave-1 file is not regenerated.
- Chair golden (params + geometry) and both hash files must be unchanged after every promotion. Bed has no golden of
  its own: the wave-2 hashes are its gate.

| Promotion | From → to | Gate |
|---|---|---|
| `archTopShape(width, height, rise, steps = 6)` | bed `build.js` → `geometry.js` (bed imports it; `scallopShape`, `buildLadder` stay in bed) | bed hashes |
| `buildCaseBase(kind, opts, mat) → Object3D[]` for `legs`, `frameLegs`, `plinth`, `skirt`, `bun`, `panelEnds` | cabinet `build.js` → new `src/core/casework.js` | cabinet hashes |
| `handleFromParams(p)` (W9 params → `hw`) | cabinet `layout.js` `handleSpec` → `fronts.js` | cabinet hashes |
| `materialFromKey(key, m, opts)`, `foldRoles(roles, order, max)` | cabinet `makeMaterial` / role folding → new `src/core/roles.js` | cabinet hashes (Defer) |

`hairpin` and `metalFrame` stay cabinet-local (no second user). `buildCaseBase` takes an explicit options object with
the cabinet's field names (`width`, `depth`, `frontZ`, `legHeight`, `plinthInset`, `skirtCut`, `skirtCutHeight`,
`skirtFoot`, `bunRadius`, `legs: { count, thickness, sides, taper, splay, insetX, insetZ }`, `apronHeight`,
`endThickness`, `endCut`, `bodyTop`); it never reads a whole `params` object, so the wardrobe and cabinet stay free to
name other fields differently.

### V13. Fronts additions for tall doors and sliding panels

- `hw.doorY` and `hw.barMax` (wardrobe F1) are approved, additive: `doorY = null` and `barMax = 0.32` reproduce today's
  `handleSlots` exactly (cabinet and desk hashes). A door whose top is below `doorY` keeps today's rule; a door spanning
  `doorY` puts the handle centre at `doorY` (clamped inside the door); a door entirely above `doorY` (top-row
  cupboards) puts the handle near its **bottom**, at `y0 + doorDrop`.
- `buildFronts(…, { frontMats })` (F2): `frontMats(front, i) → { front, insert } | null`, additive.
- `solveSliding` (F5) goes into core `fronts.js`: it returns the shared layout shape (`fronts`, `open`, `members`,
  `closed`, `face`, `stats`, plus `reveal`) that `handleSlots`, `planHandles` and `buildFronts` already consume, so it
  is part of the front vocabulary (W9), and the cabinet's deferred sliding sideboards will use it.
- The wardrobe does **not** pass `maxDoorH`: 2 m doors are real; the option stays for other users.
- `SHELF_MOODS.closet` + a `fold` record (F7) in `fill.js`: approved, **Defer** (fallback: empty shelves).
- Garments (`layoutRail`, `buildGarments`, `GARMENT_TRIS`) stay wardrobe-local (R7); written as pure typed-array
  writers like `buildDecor` so promotion is a move.
- Mirror: `kit.materials.mirror({ color, roughness = 0.12, metalness = 0.35 })`, `userData.role = 'mirror'`, one of the
  4 ordinary roles (not glass). There is no environment map; a pale, glossy, slightly metallic grey reads as a mirror.

### V14. Grid cells and All-view weights

| Type | spacing × spacingZ | gridSize | Max x / z footprint | Driver | `mixWeight` (gate item 6) |
|---|---|---|---|---|---|
| lamp | 2.1 × 1.5 | 11 | 1.95 × 0.80 | arc reach (clamped); tripod foot in z | 1 |
| plant | 1.5 × 1.5 | 11 | 1.30 × 1.30 | monstera / palm spread clamp | 1 (designer asked 1.25) |
| rug | 3.2 × 2.4 | 9 | 3.00 × 2.20 | 2.80 m body + 2 × 0.10 fringe; ⌀ 2.20 round | 0.3 (designer asked 0.5) |
| wardrobe | 2.6 × 2.2 | 7 | 2.30 × 0.78 | 4-door hinged + overhang; spacingZ set by height (2.25 m) | 0.5 |

All fit `spacing − 0.1` and `spacingZ − 0.1`. W2 said `spacingZ` is "for low deep-less types"; the wardrobe is tall but
shallow, and its 2.2 m row pitch exists to keep the next row's top half visible (as the shelf's square 1.8 did).
Approved. `mixWeight` stays per type: no per-style weights (wardrobe question 10 rejected; it would complicate
`pickType` for one type). Adding four types reshuffles every `type=all` slot, as in wave 2: note it in the PR.

---

## Part 2: Helper list, in implementation order

Priority: **W3** = a wave-3 generator needs it. **Defer** = the spec names a working fallback. Regression risk covers
the chair golden, the wave-1 hashes (W6) and the new wave-2 hashes (V12).

### Phase A: core primitives (additive)

| # | Helper | Owner file | Signature | Test file | Users | Priority | Regression risk |
|---|---|---|---|---|---|---|---|
| A1 | `latheProfile`, `radiusAt` | new `src/core/lathe.js` | V1 | new `tests/unit/lathe.test.js` (knots kept, mm-rounded, monotone y, same knots → same points; `radiusAt` interpolation and clamping) | lamp (shades, bodies), plant (pots, clearances) | W3 | None (new module) |
| A2 | `latheShell`, `latheShellTris` | `src/core/lathe.js` | V1 | `tests/unit/lathe.test.js` (bbox r = max profile r with ripple; inner never crosses outer; closed bottom watertight; tris = `latheShellTris`; squircle flat sides; flat normals; meter UVs) | lamp (shades, torchiere bowl), plant (pots, saucers, cactus, moss pole) | W3 (plant fallback: `latheSolid` walking up, over the rim and down; lamp has none: critical path) | None |
| A3 | `paintColor(r, { weights } = {})` | `src/core/palette.js` | V5 | `tests/unit/palette-helpers.test.js` (no-weights path identical to the old code for 2,000 streams; 3 draws; only weighted names returned) | rug, plant | W3 (rug fallback: unweighted) | None on the default path; wave-1 / wave-2 hashes |
| A4 | `FOLIAGE`, `pickFoliage(r, { family })` | `src/core/palette.js` | V9 | `tests/unit/palette-helpers.test.js` (every tone ± jitter calm; 3 draws; family filter) | plant | W3 | None |
| A5 | `warmWhite(kelvin) → hex` | `src/core/palette.js` | Tanner-Helland blackbody fit, mixed 55 % toward white, then `capSaturation`; pure | `tests/unit/palette-helpers.test.js` (1800–4000 K all calm; monotone warmth) | lamp (glow and light colour) | W3 | None |
| A6 | `materials.emissive(hex, { intensity = 1 })`, `withGlow(material, color, intensity)` | `src/core/materials.js` | V2 | new `tests/unit/materials.test.js` (role, `userData.glow`, emissive set; `withGlow` leaves the factory output otherwise identical) | lamp | W3 | None (new functions) |
| A7 | `materials.mirror({ color, roughness = 0.12, metalness = 0.35 })` | `src/core/materials.js` | V13 | `tests/unit/materials.test.js` | wardrobe | W3 (fallback `frame(mirrorColor, 'metal')`) | None |
| A8 | `asFloorLayer(material)` | `src/core/materials.js` | V6 | `tests/unit/materials.test.js` | rug | W3 (fallback: set the three properties in the rug build) | None |
| A9 | `ornament` kind + `uPatQ` / `uPatR` | `src/core/patterns.js` | V4, `specs/rug.md` K1 / K2 | `tests/unit/patterns.test.js` (normalisation, clamps, program key, eight old kinds' uniforms and GLSL unchanged; symmetry: colour at (x, z) = (−x, z) = (x, −z) via a JS mirror of the motif maths for `irregular = 0`); pattern-board row | rug (later shades, cushions) | Defer (rug fallback mapping in its spec) | Old kinds: uniforms and program keys unchanged (unit test + hashes) |
| A10 | `cycledGroup(definition)` | `src/core/item.js` | V8 | `tests/unit/core-helpers.test.js`; the generalised `kinds-distribution.test.js` (test-engineer) | wardrobe; cabinet, plant, rug via `kinds` | W3 | None |

### Phase B: promotions (each behind the V12 gate; the old caller switches in the same PR, the local copy is deleted)

| # | Helper | From → owner file | Test file | Users | Priority | Regression risk |
|---|---|---|---|---|---|---|
| B0 | Wave-2 hash baseline | `tests/helpers/geometry-hash.js`, `tests/golden/wave2-geometry-hashes.json`, `scripts/geometry-hash.mjs` (test-engineer) | `tests/unit/wave2-geometry-hash.test.js` | gate for B1–B4, C1–C3 | **First**, from `main` | None (new file) |
| B1 | `archTopShape` | bed → `src/core/geometry.js` | `tests/unit/geometry-helpers.test.js` | bed, wardrobe (pediment) | W3 (fallback: wardrobe cornice only) | Low: bed hashes |
| B2 | `buildCaseBase(kind, opts, mat)` | cabinet → new `src/core/casework.js` | new `tests/unit/casework.test.js` (grounded, extents per kind, tris) | cabinet, wardrobe | W3 (no fallback worth having: a copy forks the base bugs) | **Medium**: cabinet hashes over every `baseKind` |
| B3 | `handleFromParams(p)` | cabinet `handleSpec` → `src/core/fronts.js` | `tests/unit/fronts.test.js` | cabinet, wardrobe | W3 | Low: cabinet hashes |
| B4 | `materialFromKey(key, m, opts)`, `foldRoles(roles, order, max)` | cabinet → new `src/core/roles.js` | new `tests/unit/roles.test.js` | cabinet, wardrobe; lamp may adopt | Defer (fallback: wardrobe-local role map; merge later) | Medium: cabinet hashes |

### Phase C: fronts additions

| # | Helper | Owner file | Test file | Users | Priority | Regression risk |
|---|---|---|---|---|---|---|
| C1 | `hw.doorY`, `hw.barMax` | `src/core/fronts.js` (`handleSlots`, `fitBar`), `src/core/handles.js` (`HANDLE_DEFAULTS`, `normalizeHandle`) | `tests/unit/fronts.test.js` (defaults identical over every cabinet template; door spanning / above / below `doorY`) | wardrobe | W3 (fallback: per-item `doorDrop`, 0.32 bars) | Low: cabinet and desk hashes |
| C2 | `buildFronts(…, { frontMats })` | `src/core/fronts.js` | `tests/unit/fronts.test.js` | wardrobe (one mirrored door), later cabinet accents | W3 (fallback: mirror only as inserts) | None on default |
| C3 | `solveSliding(field, { count, overlap, trackGap, thickness, open = 0, openIndex, openDir })` | `src/core/fronts.js` | `tests/unit/fronts.test.js` (same-track panels disjoint; overlap; `open` range; leading-edge `hinge`; revealed range) | wardrobe; later cabinet | W3 (fallback: wardrobe-local copy) | None |
| C4 | `SHELF_MOODS.closet`, `fold` record | `src/core/fill.js` | `tests/unit/fill.test.js` | wardrobe | Defer (fallback: empty shelves) | Shelf hashes (moods are additive) |

### Contract, app and test work (not core; for the other owners)

| Item | Owner | Users |
|---|---|---|
| `balance(params)` in `stable` | test-engineer (`tests/helpers/invariants.js`) | lamp |
| Emissive in the calm scan | test-engineer (`colour-calm.test.js`) | lamp |
| Generalised cycled-group test (V8) | test-engineer | wardrobe, plant, rug, cabinet |
| `TYPE_RULES` for lamp, plant, rug, wardrobe (as proposed in each spec, with the review edits) | test-engineer (`tests/invariants/types.js`) | all four |
| Shared `PointLight` + `lightSources` | ui-engineer (`scene.js`, `main.js`) | lamp |
| `view.soloElevation` in `frameObject` | ui-engineer | rug |
| `mixWeight`s (V14), cells | ui-engineer reads them already; generators declare | all four |
| Evening theme (if approved) | ui-engineer | lamp, rug |
| Walk-through rule (≤ 0.08 m) | ui-engineer with 7.3 | rug |
| Furniture-kit skill + `plan/02` | architect | — |

### Generator-local (R7)

| Helper | Lives in | Promote when |
|---|---|---|
| `shadeProfile`, `bodyProfile`, `BULB_PROFILES`, `buildBulb`, `buildFitter`, `solveArmPose`, `arcPoints`, `lampBalance` | lamp | `LATHE_FAMILIES` with a vase type; `solveArmPose` with a second articulated item |
| `buildPlinth`, `buildGantry` | lamp | another type needs a display stand → core `display.js` |
| `POT_PROFILES`, `plantFrame`, `potTris`, `standTris` | plant | decor plants or a vase type |
| `leafBlade` / `leafTris` (F1), `frond` / `frondTris` (F2), `layoutFoliage` / `writeFoliage` (F4) | plant | shelf / desk decor `plant` records (then into `fill.js`) |
| `outlinePoints`, `ringSlab`, `fringeComb`, `rugOutline` | rug | doormats, placemats, wave-4 set placement |
| `corniceProfile`, `barnDoor`, `buildRackFrame`, `rails`, `surfaces` | wardrobe | shelf / bookcase crowns; coat stands |
| `layoutRail`, `buildGarments`, `GARMENT_TRIS`, `garmentOutline` | wardrobe | coat stand / hall tree, room mode |
| cabinet `hairpin`, `metalFrame` | cabinet | a second user |

### Rejected, deferred or already covered

| Request | Decision |
|---|---|
| Plant `smoothProfile`, `ribs` / `ribDepth`, `inner`, `closeBottom` / `closeTop`; lamp `latheShell(profile, sides, …)`, `closed`, `rim` | Merged into V1 (`latheProfile`, `ripple`, `floor`, `bottom` / `top`). Lips are always rounded. |
| `POT_PROFILES` in core | Local (V1). |
| `glow` option on `solid` / `pattern` / `frame` | Replaced by `withGlow` (V2). |
| `floorLayer` option on every factory | Replaced by `asFloorLayer` (V6). |
| `walkable` flag | Rejected, derived from height (V3). |
| `glass` role | Not needed in wave 3 (opal globes are emissive, mirrors have their own role). |
| Chroma allowance for greens | Not by default (V9, gate item 3). |
| Per-style `mixWeight` (wardrobe racks) | Rejected (V14). |
| `roundedPolygonShape` "rugs" promotion trigger | Closed: the rug uses its own `outlinePoints`. Remaining triggers: table rounded tops, corner shelves. |
| `cane` pattern kind | Still deferred; slot 10 reserved (V4). |
| Lamp `buildHandle` knobs | Not needed (finials are lathe orbs). |
| Rug furniture-on-rug contract (sink vs lift) | Deferred to the M6 spec. Default until then: furniture stands on y = 0; `asFloorLayer` keeps the rug drawn above the feet it surrounds. |
| Ajar hinged doors, sleeves on garments, fifth wardrobe style | Not in wave 3 (gate item 8 recommendations). |

---

## Part 3: Implementation checklist (M5 kit, architect)

1. **B0 first** (test-engineer, on `main`): wave-2 hash baseline committed. Without it, no promotion merges.
2. Phase A in any order. **A2 `latheShell` is the long pole** (lamp has no fallback, the plant's fallback is weak):
   start it first. A9 `ornament` is the second-longest and may slip behind the rug generator (fallback mapping).
3. Phase B in the order B1 → B3 → B2 → B4, then C1 → C2 → C3 → C4. After each step: chair golden byte-identical,
   wave-1 and wave-2 hashes identical (`node scripts/geometry-hash.mjs --check`), `npm test` green.
4. Unit tests per helper as listed. For A9 also the pattern board and `--perf` with an ornament on every rug role.
5. Update the furniture-kit skill (module table: `lathe.js`, `casework.js`, `roles.js`; catalogue rows; materials:
   `emissive`, `withGlow`, `mirror`, `asFloorLayer`; shader kinds table: `ornament`, cap 10; contract table: `balance`,
   `lightSources`, `view`, `cycled`; budgets: R3a and the 5-draw emissive rule) and `plan/02` (contract, budgets,
   walk-through rule).
6. Hand off: B0, V8 test, emissive calm scan, `balance` in `stable`, `TYPE_RULES` (test-engineer); PointLight,
   `soloElevation`, evening theme if approved (ui-engineer).

### Proposed parallel split (worktree-sized)

| Stream | Owner | Contents | Unblocks | Size |
|---|---|---|---|---|
| K1 lathe | architect | A1, A2 (+ skill rows) | lamp, plant | M |
| K2 colour & materials | architect | A3, A4, A5, A6, A7, A8, A10 | lamp (glow), plant (greens), rug (paints, offset), wardrobe (mirror) | S |
| K3 ornament | architect | A9 | rug motifs (fallback exists) | M |
| K4 casework & fronts | architect | B1–B4, C1–C4, after B0 | wardrobe | M–L |
| T1 gates & tests | test-engineer | B0 (first), V8 test, emissive calm, `balance` in `stable`, `TYPE_RULES` | K4, all generators | S–M |
| U1 app | ui-engineer | PointLight + `lightSources`, `soloElevation`, evening theme (if approved) | lamp, rug | S–M |

Generator work (generator-engineer, one worktree each, after the ★ gate):

| Generator | Needs merged | Can start on |
|---|---|---|
| lamp | K1, K2 | params, pose solver, arc maths, stands (no lathe needed) while K1 lands |
| plant | K1, K2 | params, `layoutFoliage`, leaf / frond writers (local) while K1 lands |
| rug | K2 (K3 optional) | everything: `ringSlab`, `outlinePoints`, `fringeComb` are local; motifs on the fallback until K3 |
| wardrobe | K4 (K2 for mirror) | params, templates, rack frames, garments (local) while K4 lands |

Merge order suggestion: T1/B0 → K2 → K1 → K4 → K3 → generators as their streams land → U1 → orchestrator verify →
visual-review loop.

---

## Decisions for the human gate (M5 ★)

Everything else above is an architect ruling. These need the product owner:

1. **Lamp display stands** — table and task lamps on a display plinth, pendants under a display gantry, both part of
   the item (lamp questions 1, 2). Recommended: yes to both.
2. **Lamp style set** — keep the added `task` (balanced-arm) style; defer sconce, chandelier, banker's lamp, paper
   lantern, task-arm springs (lamp question 9). Recommended: keep task, defer the rest.
3. **Calm greens** — no chroma allowance for foliage; revisit a 1.15 × `FOLIAGE`-only allowance only if the grey sheet
   reads grey (plant question 3). Recommended: no allowance now.
4. **Point light** — one shared light on the selected lamp; on in the day theme too, subtle (lamp question 5).
   Recommended: on in both themes.
5. **Evening theme** — ship it in wave 3 as a toggle; it scales every glowing material, keeps a mid-tone ground (lamp
   question 8, rug question 9). Recommended: yes, as a toggle, default off.
6. **All view** — lamp 1, plant 1 (designer asked 1.25), rug 0.3 (designer asked 0.5, or exclusion), wardrobe 0.5;
   `type=all` links reshuffle (plant question 7, rug question 7, wardrobe questions 9, 10). Recommended: as listed.
7. **Rug sizes** — body ≤ 2.00 × 2.80 m, round ⌀ ≤ 2.20, cell 3.2 × 2.4 (rug question 2). Recommended: yes (no 8 × 10 ft
   room rugs until M6).
8. **Scope trims** — plant sub-forms kept (moss pole, lollipop fiddle, agave rosette, string-of-pearls) and cactus
   flowers kept (plant questions 8, 11); no rug extra styles (cowhide, Moroccan, layered, pom-pom; rug question 12); no
   ajar wardrobe doors, flat garment outlines (no sleeves), no fifth wardrobe style (wardrobe questions 6–8).
   Recommended: as listed.
9. **Wardrobe `look` as the cycled group** with style-dependent weights (V8; wardrobe question 1) — the second cycled
   ⟳ button is "Look" on wardrobes, "Pot" on plants, "Shape" on rugs. Recommended: yes.
