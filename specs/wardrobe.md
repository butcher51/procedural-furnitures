# Wardrobe spec

## Summary
A wardrobe is the tallest box in the showroom: a 1.8–2.25 m case on a base, closed by hinged doors or sliding panels,
or, in its open form, a free-standing garment rack with clothes on hangers. The type reuses the cabinet family's whole
front machinery (`buildCarcass`, `solveFronts`, `buildFronts`, the handle library, the W9 front vocabulary), so the new
work goes into what makes a wardrobe a wardrobe:
- **Four silhouettes** that read at 45 m: a flat-topped tall slab with 2–4 door columns (`hinged`), a flush frame with
  overlapping panels on two tracks (`sliding`), a crowned and footed period piece (`armoire`), and an open frame with a
  rail of hanging clothes (`rack`).
- **Visible interiors where they are earned:** the rack always shows clothes. Hinged wardrobes may have an open hanging
  niche and sliding wardrobes may have one panel slid aside, so a strip of clothes shows. Closed bays get no interior
  geometry at all (no hidden triangles).
- **Procedural garments:** shirts, knits, dresses, coats and trousers as flat extruded outlines on hooks, coloured by
  vertex colour in a single draw call, laid out by a seeded rail layout (W5: recipe in params, records regenerated in
  `build`).

Seeds differ by silhouette (style), the design language inside it (look), door count and proportions, base, face grid,
handles, finish, and the clothes on the rail. `S` re-proportions, `C` recolours, ⟳ Clothes re-hangs the rail without
touching the furniture.

**Wardrobe is its own type, not a fifth cabinet kind.** The cabinet's kind windows (≤ 1.4 m tall, ≤ 0.6 m deep) and its
2.3 × 1.5 cell do not fit 2.25 m tall, 0.68 m deep pieces. The interior and rack logic would also bloat the cabinet. The
two types share core helpers and the W9 vocabulary instead. The promotions this needs are listed under New helpers.

## Real-world references and dimensions
| Dimension | Range | Source |
|---|---|---|
| Freestanding wardrobe height | 1.80–2.00 m typical; system wardrobes 2.01 / 2.36 m (PAX); small units 1.81 m | [Lazada HDB wardrobe sizing guide](https://home.lazada.sg/simple-wardrobe-sizing-guide-for-hdb-master-and-common-bedrooms-sg/), [IKEA PAX/KAMMAR 100×60×201](https://www.ikea.gr/en/products/pax-kammar-gull-wardrobe-combination-100x60x201-cm/09572518), [IKEA SMÅSTAD 60×42×181](https://www.ikea.com/gb/en/p/-s09549071) |
| Wardrobe depth | 0.60 m standard: an adult hanger is 0.40–0.45 m wide and hangs across the rail; sliding-door units 0.66 m (track zone in front) | [Lazada HDB guide](https://home.lazada.sg/simple-wardrobe-sizing-guide-for-hdb-master-and-common-bedrooms-sg/), [IKEA PAX/GRIMO sliding 150×66×201](https://www.ikea.com/gb/en/p/-s39502270), [FCI London: built-in wardrobe depth](https://www.fcilondon.co.uk/blog/how-deep-should-built-in-wardrobes-be/) |
| Width by door count | 2-door 0.80–1.20 m; 3–4 doors 1.5–2.2 m; sliding 1.5–2.5 m | [Lazada HDB guide](https://home.lazada.sg/simple-wardrobe-sizing-guide-for-hdb-master-and-common-bedrooms-sg/), [IKEA PAX/GRIMO](https://www.ikea.com/gb/en/p/-s39502270) |
| Hinged door width | ≤ 0.60 m per leaf (hinge load); 0.40–0.55 typical | [Lazada HDB guide](https://home.lazada.sg/simple-wardrobe-sizing-guide-for-hdb-master-and-common-bedrooms-sg/); matches the solver's `maxDoorW` 0.6 |
| Hanging lengths (rail to hem incl. hanger) | shirts and blouses ≈ 0.80 m; coats ≈ 1.00; short dresses ≈ 1.20; long dresses and coats 1.5–1.9 | [IKEA: find your clothes storage system](https://www.ikea.com/gb/en/rooms/bedroom/how-to/step-by-step-find-your-perfect-clothes-storage-system-pubf9da8ed0/) |
| Armoire | h 1.52–2.13 m (60–84 in, most 1.8–2.0), w 0.76–1.52 m (30–60 in, 40 in most common), d 0.46–0.61 m (18–24 in); e.g. 40 × 22 × 78 in | [Armoire sizes guide](https://thesize-net.pages.dev/armoires), [DutchCrafters Colonial armoire](https://www.dutchcrafters.com/Amish-Colonial-Armoire/p/2838?so=1), [Wayfair: how to measure an armoire](https://www.wayfair.ca/sca/ideas-and-advice/guides/how-to-measure-an-armoire-for-a-fabulous-fit-T23748) |
| Garment rack | rail height 1.50–1.88 m (59–74 in, adjustable 1.0–1.8); width 1.09–1.9 m (43–75 in); feet depth 0.43–0.58 m (17–23 in) | [Lowe's single-rail rolling rack](https://www.lowes.com/pd/Home-Basics-Sunbeam-Single-Rail-Adjustable-Rolling-Garment-and-Wardrobe-Organizing-Rack-Black/1003050734), [Lowe's IRIS metal garment rack](https://lowes.com/pd/IRIS-Free-Standing-Metal-Garment-Rack/5000164153), [Wayfair rolling clothing rack 103 cm](https://www.wayfair.co.uk/storage-organisation/pdp/rebrilliant-103cm-rolling-clothing-rack-u110620206.html) |
| Closet rod | ⌀ 25–32 mm; 50–70 mm below the shelf or top above it | Designer estimate (standard oval/round wardrobe rails) |
| Handle height on tall doors | Centre ≈ 0.95–1.15 m above the floor (hand height), not near the door top | Designer estimate; wardrobe listings with long vertical bars centred at hip to chest height |
| Wardrobe bar pulls | 0.20–0.64 m long (long pulls on tall doors) | Designer estimate from product listings |
| Crown (cornice) | 0.06–0.14 m tall, projecting 0.025–0.06 m; provincial arched pediments rise 0.06–0.15 m | Designer estimate from period armoires |
| Plinth / base clearance | plinth 0.06–0.10 m; mid-century legs 0.10–0.22 m; bun feet 0.06–0.10 m | Same windows as `specs/cabinet.md` |

## Styles
Style weights sum to 1.00. Each style has a **look** (design language), a cycled group of its own (see Re-roll groups
and open question 1). Look codes: hinged `mo` modern, `mc` midcentury, `sh` shaker; sliding `fl` flush, `sj` shoji,
`bn` barn; armoire `cl` classic, `pr` provincial, `co` cottage; rack `tb` tube, `af` aframe, `pp` pipe, `tn` turned.

### hinged (weight 0.32)
- Silhouette: a tall flat-topped rectangle, 0.8–2.2 m wide, divided into 2–4 tall door columns by vertical gap lines,
  on a recessed plinth, slab ends or short legs. Handles at hand height. Optional drawer band at the bottom, a row of
  short top-cupboard doors, or an open niche with hanging clothes.
- Parts: carcass (`buildCarcass`), top (flush or small overhang; shaker: small stepped cornice), base (plinth / slab
  ends / legs / rail-frame legs / skirt / bun), fronts and handles (`buildFronts`), optional open rail bay (dividers,
  rail, optional hat shelf, garments).
- Looks: `mo` 0.40 (slab doors, plinth or slab ends, long bars, grooves or push), `mc` 0.30 (raised on splayed legs,
  continuous grain, wooden lips, cane inserts), `sh` 0.30 (inset framed doors, small cornice, knobs, skirt or bun feet).

### sliding (weight 0.24)
- Silhouette: a wide flush box (1.2–2.2 m) framed by its sides, top and a bottom track, holding 2–3 wide panels
  (0.6–0.85 m each) that overlap by a visible step. Panels are often split into 2–3 panes of different material
  (wood, paint, mirror). In 35 % of flush and shoji seeds one panel is slid aside, showing a strip of hanging clothes.
- Parts: carcass with deeper sides and top (track zone), top and bottom tracks, panels on two z-tracks, panes, pulls,
  optional visible interior (rail, garments).
- Looks: `fl` 0.45 (slab or thin-framed panels, 1–3 panes, mirror panes, edge pulls or slots), `sj` 0.30 (shoji
  lattice of slim bars over a pale paper pane, recessed pulls), `bn` 0.25 (plank barn doors with a Z or X brace hanging
  by straps from an exposed black rail mounted on the face, always closed).

### armoire (weight 0.22)
- Silhouette: a narrower (0.9–1.6 m), near-monumental piece with a projecting crown (stepped cornice or an arched
  pediment) and a visible base (bun feet, an arched or bracket-cut skirt), two framed doors (three, with a mirrored
  centre door, in 20 %), usually over a drawer row.
- Parts: carcass, cornice (extruded moulding profile), optional pediment (arch outline), base (bun / skirt / plinth /
  short legs), framed or insert doors, drawers, knobs or ring pulls, optional mirror insert.
- Looks: `cl` 0.40 (stepped cornice, bun feet or bracket skirt, framed doors, knobs or rings), `pr` 0.35 (arched
  pediment, arched skirt, framed doors, rings or knobs), `co` 0.25 (painted, simple cap top, skirt or plinth, cane or
  accent insert doors, knobs).

### rack (weight 0.22)
- Silhouette: an open frame (two uprights joined by a top rail) 0.8–1.6 m wide with a row of hanging clothes, plus
  often a low shelf with boxes or baskets. Nothing hides the clothes: the garments are the silhouette.
- Parts: frame (look-dependent), rail, feet, optional bottom shelf (and a top shelf on pipe racks), garments with hooks,
  optional shelf contents.
- Looks: `tb` 0.35 (thin steel or brass tube bent into an inverted U, bar feet or casters), `af` 0.25 (wooden A-frame
  ends with a round rail through the apex, slatted bottom shelf), `pp` 0.20 (black pipe frame with fittings, floor
  flanges on a wood plank base, optional top plank), `tn` 0.20 (turned wooden posts with finials on cross feet, a
  valet-style rail).

## Parameters
Units are meters. "U(a, b)" = uniform. "pick{…}" = `weightedPick`. All fields exist on every seed; unused fields get
neutral values (`0`, `false`, `null`, `'none'`). Same **draw rule** as the cabinet: each group draws all its values in a
fixed order, unconditionally, then maps them through the style and look tables and clamps.

### style
| Name | Range / set | Distribution | Depends on | Group |
|---|---|---|---|---|
| style | hinged, sliding, armoire, rack | `rollStyle(g, styles)`: pick{.32, .24, .22, .22} at re-roll 0 (R1) | — | style |

### look (reads style)
| Name | Range / set | Distribution | Depends on | Group |
|---|---|---|---|---|
| look | hinged {mo .40, mc .30, sh .30}; sliding {fl .45, sj .30, bn .25}; armoire {cl .40, pr .35, co .25}; rack {tb .35, af .25, pp .20, tn .20} | `rollCycle(g, 'look', LOOKS[style])`, declared as `cycled: { id: 'look', byStyle: LOOKS }` (V8). Re-roll k visits every other look of the current style once | style | look |

### shape (reads style, look)
Draws, in order: uCount, uUnit, uHeight, uDepth, uPanel, uTopT, uTopOver, uCrownH, uCrownP, uRise, uCrownKind (11).

| Name | Range / set | Distribution | Depends on | Group |
|---|---|---|---|---|
| leafCount (door columns; sliding: panels) | hinged pick{2 .45, 3 .25, 4 .30}; sliding pick{2 .60, 3 .40}; armoire pick{2 .80, 3 .20}; rack 0 | pick | style | shape |
| unitWidth (one door column / panel) | hinged 0.40–0.55; sliding 0.60–0.85; armoire 0.45–0.60 (3-door 0.42–0.50); rack 0 | U | style, leafCount | shape |
| width (x, carcass outer) | hinged `leafCount·unitWidth + 2·panel`; sliding `leafCount·unitWidth − (leafCount − 1)·0.045 + 2·panel`; armoire as hinged; rack U(0.80, 1.60) from uUnit. Clamp hinged/sliding ≤ 2.20 (shrink `unitWidth`), armoire ≤ 1.55, then `width + 2·crownProjection ≤ 2.30` | derived, clamp | leafCount, unitWidth, panel | shape |
| height (floor to top surface; armoire: to the cornice top, pediment excluded; rack: to the rail top) | hinged mo/sh 1.85–2.25, mc 1.70–2.00; sliding 1.95–2.25; armoire 1.80–2.10; rack tb/af 1.50–1.80, pp 1.55–1.85, tn 1.45–1.70 | U | style, look | shape |
| depth (back to the front face of the fronts; rack: foot spread) | hinged 0.55–0.62; sliding 0.60–0.68; armoire 0.52–0.62; rack 0.40–0.55 (tn 0.42–0.50) | U | style, look | shape |
| panel (board thickness; rack 0) | 0.018–0.025 | U | — | shape |
| topKind | hinged mo pick{flush .7, overhang .3}, mc overhang, sh cornice; sliding flush; armoire cl cornice, pr pick{pediment .65, cornice .35}, co pick{overhang .7, cornice .3}; rack none | pick (uCrownKind) | style, look | shape |
| topThickness (flush / overhang slab; 0 for cornice) | 0.018–0.030 | U | topKind | shape |
| topOverhang (front and ends; never back) | flush 0; overhang 0.008–0.020 | U | topKind | shape |
| crownHeight (cornice, incl. frieze) | sh 0.05–0.08; armoire 0.08–0.14; else 0 | U | topKind, style | shape |
| crownProjection | sh 0.015–0.030; armoire 0.025–0.060; else 0 | U | topKind | shape |
| pedimentRise (arch above the cornice, front only) | pediment 0.06–0.15, clamp `height + pedimentRise ≤ 2.25`; else 0 | U | topKind, height | shape |

### base (reads style, look, shape)
Draws, in order: uKind, uLegH, uLegT, uSides, uTaper, uSplay, uInsetX, uInsetZ, uPlinth, uCut, uCutH, uFoot, uBun,
uRackFoot, uRackTube, uRackShelf, uShelfH, uTopShelf (18).

| Name | Range / set | Distribution | Depends on | Group |
|---|---|---|---|---|
| baseKind | hinged mo {plinth .60, panelEnds .25, legs .15}; mc {legs .70, frameLegs .30}; sh {plinth .45, skirt .30, bun .25}; sliding fl/sj {plinth .80, panelEnds .20}, bn {plinth .70, legs .30 (black square)}; armoire cl {bun .45, skirt .35, plinth .20}, pr {skirt .70, bun .30}, co {skirt .50, plinth .30, legs .20}; rack `rackFrame` | pick | style, look | base |
| legCount | legs / frameLegs: 6 when width > 1.5 (`rowAnchors` 3 per row), else 4; others 0 (R6) | derived | baseKind, width | base |
| legHeight (clear height under the carcass, `fp.top`) | legs mc 0.12–0.22, mo 0.10–0.15, co/bn 0.08–0.14; frameLegs 0.12–0.20; plinth 0.06–0.10; skirt 0.08–0.15; bun 0.06–0.10; panelEnds 0.06–0.12; rack 0. Clamp `≤ 0.11 × height` | U, clamp | baseKind, height | base |
| legThickness | mc 0.035–0.050; mo 0.025–0.035; co 0.040–0.050; bn 0.030–0.040 | U | look | base |
| legSides | mc pick{8 .5, 6 .3, 4 .2}; mo 8; co 4; bn 4 | pick | look | base |
| legTaper | mc 0.55–0.75; mo 0.80–1.0; co 0.70–0.85; bn 1 | U | look | base |
| legSplay | mc legs U(0.008, 0.025), clamp `≤ 0.15 × legHeight` and `≤ legInsetX`; else 0 | U, clamp | look, legHeight | base |
| legInsetX / legInsetZ | legs 0.04–0.10 / 0.03–0.05; frameLegs 0.06–0.12 / 0.03–0.05; bun 0.04–0.08 / 0.04–0.06 | U | baseKind | base |
| apronHeight | frameLegs 0.035–0.055; else 0 | U | baseKind | base |
| plinthInset (front and ends) | plinth 0.02–0.05 (mo 0.035–0.06) | U | baseKind, look | base |
| skirtCut | skirt: pr arch; cl notch (bracket feet); co pick{arch .5, notch .5}; else 'none' | pick | baseKind, look | base |
| skirtCutHeight / skirtFoot | 0.6–0.85 × legHeight / 0.08–0.14 | U | legHeight | base |
| bunRadius | 0.035–0.050 | U | — | base |
| rackFrame | rack: tb `utube`, af `aframe`, pp `pipe`, tn `posts`; else 'none' | derived | look | base |
| rackFoot | tb pick{bar .6, casters .4}; pp pick{plank .6, flange .4}; af 'splay'; tn 'cross'; else 'none' | pick (uRackFoot) | look | base |
| rackTube (tube / pipe ⌀, wood section) | tb 0.022–0.032; pp 0.027–0.034; af 0.035–0.045 (beam width); tn 0.045–0.060 (post); else 0 | U | look | base |
| rackShelf | tb chance .5; af chance .7; pp plank: true, flange: chance .5; tn chance .3; else false | chance | look, rackFoot | base |
| rackShelfHeight | 0.06–0.22 (plank: the plank top, 0.05–0.08) | U | rackShelf | base |
| rackTopShelf (plank above the rail) | pp chance .4; else false. Raises the frame by 0.25–0.30 m; clamp `height + 0.30 ≤ 2.15` | chance | look, height | base |

### fronts (reads style, look, shape, base; `appliesTo: p.hasFronts`)
Draws, in order: uTemplate, uConstruction, uGap, uEdge, uFrame, uThick, uBevel, uDoorStyle, uDrawerStyle, uInsert,
uMirror, uGrainMode, uA, uB, uC, uD, uOpen, uSlide, uPanes, uPaneSplit, uOverlap, uTrack, uBrace, uHatShelf (24).
Rack: neutral values, `hasFronts: false`.

| Name | Range / set | Distribution | Depends on | Group |
|---|---|---|---|---|
| template | hinged / armoire: one id from the (leafCount, look) table below; sliding: `SL` | pick | style, look, leafCount | fronts |
| plan | the front plan tree (JSON), template + slot values; null for sliding | derived | template, uA…uD | fronts |
| topRow (top cupboards wrapper, hinged only) | height ≥ 2.10: mo chance .35, sh .25, mc 0; row height U(0.35, 0.45) | chance (uD) | height, look | fronts |
| construction | mo/mc/fl/sj/bn/co overlay; sh pick{inset .7, overlay .3}; cl/pr pick{inset .5, overlay .5} | pick | look | fronts |
| gap / edge / reveal | as cabinet (gap 0.003–0.006, mo 0.004–0.008; edge full overlay 0.001–0.003; reveal 0.002–0.003) | U | look | fronts |
| frameWidth | 0.018–0.025, ≥ panel | U | panel | fronts |
| frontThickness / frontBevel | 0.018–0.024 / 0.003–0.005 | U | — | fronts |
| doorStyle | mo slab; mc pick{slab .7, insert .3}; sh framed; cl pick{framed .8, insert .2}; pr framed; co pick{insert .6, framed .4}; fl pick{slab .55, insert .45 (thin aluminium frame)}; sj insert (lattice); bn slab (planks) | pick | look | fronts |
| insertKind | insert doors / panes: mc cane; cl mirror; co pick{cane .5, accent .5}; fl pick{mirror .55, accent .25, paint .20}; sj paper; else none | pick | doorStyle, look | fronts |
| mirrorDoors | none, one, centre, panes. hinged mo with leafCount ≥ 3: chance .25 → `one` (the outermost single door, right side unless the template puts the drawer column there); armoire leafCount 3 → `centre` (always); armoire insert + mirror → all insert doors; fl mirror → `panes`; forced `none` when `interiorVisible` | derived, pick (uMirror) | template, insertKind | fronts |
| drawerStyle | sh/cl/pr pick{framed .6, slab .4}; else slab | pick | look | fronts |
| doorFrameWidth | framed/insert 0.05–0.08; fl insert (aluminium) 0.018–0.030; sj stile 0.035–0.045 | U | doorStyle, look | fronts |
| grainMode | mc pick{continuous .7, classic .3}; else classic (doors y) | pick | look | fronts |
| openBay | true when the plan has an `R` (open rail) leaf | derived | plan | fronts |
| hatShelf | openBay: chance .5; shelf 0.22–0.30 below the bay top | chance (uHatShelf) | openBay | fronts |
| slideOpen (sliding: fraction of one panel slid over its neighbour) | fl/sj chance .35 → U(0.35, 0.80); bn 0; and 0 when `mirrorDoors ≠ none` | chance, U | look, mirrorDoors | fronts |
| slidePanel (index of the panel that moved) | 2 panels: 1 (front track, right); 3 panels: 1 (middle, front track) | derived | leafCount | fronts |
| slideDir | 3 panels: pick{left .5, right .5}; 2 panels: left | pick | leafCount | fronts |
| overlap (panel overlap) | 0.030–0.060 | U | — | fronts |
| trackGap (front track to back track) | 0.006–0.010 | U | — | fronts |
| trackKind | fl pick{metal .6, body .4}; sj body; bn 'barn' (exposed black flat-bar rail on the face) | pick | look | fronts |
| paneSplit | fl pick{1 .45, [0.62, 0.38] .2, [0.38, 0.62] .1, [1/3, 1/3, 1/3] .25}; sj lattice `{ cols: 2–3, rows: 4–6 }`; bn 1 | pick | look | fronts |
| paneMaterials | per pane `front` / `insert`: 1 pane: insert when insertKind ≠ none (50 %), 2 panes: the larger pane front, the other insert; 3 panes: middle insert | derived | paneSplit, insertKind | fronts |
| braceKind (barn) | pick{z .5, x .2, none .3}; else none | pick | look | fronts |
| interiorVisible | `openBay` or `slideOpen > 0` (rack: true, set in base by style) | derived | plan, slideOpen | fronts |
| hasFronts | style ≠ rack | derived | style | fronts |

#### Templates (hinged and armoire)
Same notation as `specs/cabinet.md`. New leaf **`R`** = an open rail bay: `{ leaf: 'open', shelves: 0, rail: true }`
(the solver ignores `rail`; the wardrobe maps every solver `open` cell to a rail bay, since its templates have no other
open leaves). Per-call solver options: `minOpenW: 0.35`, `minOpenH: 0.90`, `maxDoorW: 0.60`, `maxDrawerW: 1.0`
(A2-3: 1.5), `maxFronts: 16`, fallback `{ leaf: 'doors', hinge: 'auto' }`. Do not pass `maxDoorH`: 2 m doors are
real (V13).

| leafCount | Id | Plan | Slots | mo | mc | sh |
|---|---|---|---|---|---|---|
| 2 | H2-1 | `P` (one pair) | — | .45 | .40 | .45 |
| 2 | H2-2 | `y[P / D×2 @0.18–0.24]` doors over a drawer row (1–2 rows) | rows 1–2 | .25 | .30 | .35 |
| 2 | H2-3 | `x[P(1) \| R(1)]`, side from uC | — | .30 | .30 | .20 |
| 3 | H3-1 | `x[P \| P(hinge left) \| P]`, symmetric | — | .40 | .35 | .40 |
| 3 | H3-2 | `x[P(2) \| y[P (0.55–0.65) / Dn](1)]`, side from uC | n = 3 | .25 | .30 | .35 |
| 3 | H3-3 | `x[P(1) \| R(1) \| P(1)]`, symmetric | — | .35 | .35 | .25 |
| 4 | H4-1 | `P` (two pairs) | — | .40 | .35 | .35 |
| 4 | H4-2 | `y[P / D×4 @0.18–0.24]` | — | .20 | .30 | .40 |
| 4 | H4-3 | `x[P(1.5) \| R(1) \| P(1.5)]`, symmetric (side bays become pairs above 0.6 m) | — | .40 | .35 | .25 |

`topRow` wraps the chosen plan as `y[P @rowHeight / plan]` (the solver gives the top row 2–4 short doors).

| leafCount | Id | Plan | cl | pr | co |
|---|---|---|---|---|---|
| 2 | A2-1 | `y[P / D×2 @0.18–0.24]` | .45 | .30 | .40 |
| 2 | A2-2 | `P` tall pair to the base | .25 | .45 | .35 |
| 2 | A2-3 | `y[P / Dn]`, n = 2, full-width drawers | .30 | .25 | .25 |
| 3 | A3-1 | `x[P \| P(hinge left) \| P]`, centre door mirrored | .60 | .60 | .60 |
| 3 | A3-2 | `y[x[P \| P(hinge left) \| P] / D×3 @0.18–0.24]` | .40 | .40 | .40 |

Every (leafCount, look) column sums to 1.00. Explicit `hinge: 'left'` on the middle door keeps it from becoming a
`centred` door (which would get a flap-style handle top-centre).

### hardware (reads style, look, fronts; `appliesTo: p.hasFronts`)
Draws, in order: uKind, uSize, uScale, uY, uInset, uProj, uLip, uProfile (8). Neutral for racks.

| Name | Range / set | Distribution | Depends on | Group |
|---|---|---|---|---|
| doorHandle | mo {bar .45, groove .25, cutout .15, none .15}; mc {lip .35, bar .30, knob .20, tab .15}; sh {knob .60, bar .20, ring .20}; cl {knob .40, ring .30, bar .30}; pr {ring .55, knob .45}; co {knob .75, bar .25}; fl {lip .50 (edge pull on the leading edge), cutout .25, bar .25}; sj {cutout .60 (recessed hikite), groove .40}; bn {bar .70 (square, black), ring .30} | pick | look | hardware |
| drawerHandle | knob → knob; bar → bar; ring → ring; lip → lip; tab → tab; cutout → cutout; groove → groove; none → none (same kind on drawers; cup only on co/sh drawers, 30 %) | derived | doorHandle | hardware |
| handleY (centre height of door handles, absolute) | 0.95–1.15 | U | — | hardware |
| barLength (door bars) | mo / bn 0.29–0.61 (snapped to 32 mm); mc/sh/cl/co 0.16–0.29 | U | look | hardware |
| barProfile | bn, mo pick{square .4, round .6}; else round | pick | look | hardware |
| knobDiameter | 0.032–0.042 (larger than the cabinet's: wardrobe scale, and the cabinet's "lumpy small knobs" issue) | U | — | hardware |
| ringDiameter | 0.040–0.055 | U | — | hardware |
| projection | as cabinet per kind | U | doorHandle | hardware |
| cutoutWidth / cutoutHeight | doors (vertical slot): 0.10–0.16 / 0.030–0.040 | U | — | hardware |
| lipFraction | 1 (door lips are vertical edge pulls) | fixed | — | hardware |
| tabLength | 0.050–0.075 | U | — | hardware |
| doorInset | 0.035–0.060 | U | — | hardware |
| vPos (drawers) | as cabinet | pick | drawerHandle | hardware |

### palette (`appliesTo`: something is painted)
| Name | Range / set | Distribution | Depends on | Group |
|---|---|---|---|---|
| paint | hex | `paintColor(r)` (3 draws) | — | palette |
| accent | hex | `accentColor(r, paint)` (3 draws) | — | palette |

### finish (reads style, look, base, fronts, hardware, palette)
Draws, in order: uBody, uFront, uCrown, wood (3 via `pickWood(r, { weights: WOOD_BIAS[look] })`), uGrain, uHw,
uHwJitter, leather (3 via `pickLeather`), uBase, uSheen, uFrame, uRail, uShelf, mirror l jitter (19, all unconditional).

| Name | Range / set | Distribution | Depends on | Group |
|---|---|---|---|---|
| bodyFinish | wood, painted | mo {wood .45, painted .55}; mc {.85, .15}; sh {.45, .55}; fl {.40, .60}; sj {.85, .15}; bn {.80, .20}; cl {.85, .15}; pr {.60, .40}; co {.15, .85}; rack: tb/pp n/a, af/tn wood | look | finish |
| frontFinish | match, painted, accent, metal | as cabinet per family (mo ↔ modern, mc ↔ midcentury, sh/cl/pr/co ↔ shaker, bn ↔ industrial); fl {match .55, accent .25, painted .20 (wood body)} | look, bodyFinish | finish |
| crownFinish | match, wood | painted body: pick{wood .4, match .6}; else match | bodyFinish | finish |
| woodName | `WOODS` name | `pickWood(r, { weights: WOOD_BIAS[look] })`, always drawn. mo {oak .35, birch .35, walnut .20, honey .10}; mc {walnut .45, honey .25, oak .15, cherry .15}; sh/cl {oak .35, cherry .30, walnut .15, mahogany .10, honey .10}; pr {oak .40, honey .30, cherry .20, walnut .10}; co {birch .40, oak .30, honey .30}; sj {birch .35, honey .30, oak .25, walnut .10}; bn {oak .35, walnut .30, honey .20, mahogany .15}; af {oak .35, honey .35, birch .30}; tn {walnut .35, mahogany .25, cherry .25, oak .15} | look | finish |
| grain | fine, plain, bold | pick{fine .25, plain .65, bold .10} (2 m doors: mostly plain, against the deferred pinstripe and bold-grain issues) | — | finish |
| leatherName | `LEATHERS` name (tabs only) | `pickLeather(r)`, always drawn | — | finish |
| hardwareFinish | brass, black, metal, white, wood, leather, front, none | per look like the cabinet family; bn black; fl lip → metal (aluminium); then the **contrast rule** (below) | look, doorHandle, frontFinish | finish |
| baseFinish | body, wood, black, metal, paint | as cabinet; never white on the floor | look, baseKind | finish |
| rackFrameFinish | tb pick{black .45, metal .35, brass .20}; pp black; af/tn wood | pick | look | finish |
| railFinish | tb/pp = frame; af pick{wood .5, brass .5}; tn pick{wood .6, brass .4}; wardrobe rails metal | pick | look | finish |
| rackShelfFinish | wood (af/tn: frame wood), tb pick{wood .7, frame .3} | pick | look | finish |
| mirrorColor | hex: `shade(swatch(FRAME_COLORS.metal), +0.10 ± 0.03)` (pale cool grey) | derived + jitter | mirrorDoors | finish |
| paintSheen | 0.45–0.80 | U | — | finish |
| bodyColor / frontColor / crownColor / hardwareColor / baseColor / insertColor / frameColor / railColor | hex or null | derived as in the cabinet (all through the pickers) | all above | finish |
| roles | `{ body, front, hardware, crown, base, insert, mirror, frame, rail, shelf, decor }` → role key | derived by the role merge below | colours | finish |

**Contrast rule (deferred cabinet issues).** If `|L(hardware) − L(front)| < 0.25` (OKLCH L), switch black → metal,
wood → brass, metal → black. Wood knobs and lips are only rolled on painted fronts, or on wood fronts with a wood two
steps away in lightness (walnut on birch). Brass lips on cream fronts switch to wood.

**Role merge (≤ 4 materials, R5, W4).** Priority: body, front, hardware, then the fourth slot: `decor` (garments,
whenever `interiorVisible`) > `mirror` > `insert` > `crown` > `base`. Folding when more than 4 keys remain: base → body
(wood) else hardware; crown → body; insert → front; mirror never folds: `mirrorDoors` is forced `none` whenever
`interiorVisible` (decided in fronts), so mirror and decor never compete. Rack: `frame`, `rail` (folds into frame when
the same key), `shelf`, `decor` (≤ 4).

### clothes (last group, W5; reads style, shape, base, fronts; `appliesTo: p.interiorVisible`)
Draws, in order: uMood, fillSeed (integer), uDensity, uSort, uHanger, hanger colour (3, `pickWood`), 5 × `fabricColor`
(15), accent (3, `accentColor`), uShelfMood (27). Neutral values when no interior is visible.

| Name | Range / set | Distribution | Depends on | Group |
|---|---|---|---|---|
| clothesMood | capsule (few, tonal, gaps), boutique (spaced, sorted by colour), lived (dense, mixed) | pick{.30, .30, .40}; rack tb/pp lean boutique (.45) | style | clothes |
| fillSeed | integer 0–2³¹ | `r.int` | — | clothes |
| density (rail fill fraction) | capsule 0.35–0.55; boutique 0.50–0.70; lived 0.70–0.95 | U | clothesMood | clothes |
| sortBy | length (long → short from the left), colour (lightness ramp), none | capsule {colour .6, length .4}; boutique {colour .7, length .3}; lived {none .6, length .4} | clothesMood | clothes |
| hangerKind | wood, black, chrome, white | pick{.40, .25, .20, .15}; colour from the pickers (`pickWood`, `FRAME_COLORS`) | — | clothes |
| garmentColors | 5 hex | `fabricColor(r, { mood })`, mood: capsule `neutral`, boutique `muted`, lived pick{muted .7, bold .3} | clothesMood | clothes |
| accentGarment | hex | `accentColor(r, garmentColors[0])`; used for ≤ 1 garment in 4 | garmentColors | clothes |
| shelfMood (rack shelf, open-bay hat shelf) | boxes, baskets, folded, empty | pick{.35, .25, .25, .15}; `empty` when no shelf | base, fronts | clothes |
| garmentCount / kindsSummary | summary from running `layoutRail` once in `generateParams` (W5) | derived | all above | clothes |

Garment records are never stored. `build` calls `layoutRail(createRng(String(p.fillSeed)), rails(p), opts)` with the
same options; `rails(p)` is a pure wardrobe-local function (like the cabinet's `surfaces`).

## Re-roll groups
| Order | Group | Owns (`fields`) | Reads | Visibly changes |
|---|---|---|---|---|
| 1 | style (`rollStyle`) | style | — | silhouette (box, frame + panels, crowned, open rack); ⟳ cycles the other styles |
| 2 | look (`rollCycle`) | look | style | design language: base, crown, door style, handles; ⟳ cycles the style's other looks |
| 3 | shape | leafCount, unitWidth, width, height, depth, panel, topKind, topThickness, topOverhang, crownHeight, crownProjection, pedimentRise | style, look | size, door count, crown |
| 4 | base | baseKind, legCount, legHeight, legThickness, legSides, legTaper, legSplay, legInsetX, legInsetZ, apronHeight, plinthInset, skirtCut, skirtCutHeight, skirtFoot, bunRadius, rackFrame, rackFoot, rackTube, rackShelf, rackShelfHeight, rackTopShelf | style, look, shape | legs / plinth / skirt / feet; rack frame details |
| 5 | fronts (`appliesTo: hasFronts`) | template, plan, topRow, construction, gap, edge, reveal, frameWidth, frontThickness, frontBevel, doorStyle, insertKind, mirrorDoors, drawerStyle, doorFrameWidth, grainMode, openBay, hatShelf, slideOpen, slidePanel, slideDir, overlap, trackGap, trackKind, paneSplit, paneMaterials, braceKind, interiorVisible, hasFronts | style, look, shape, base | face grid, panels, open niche or slid panel |
| 6 | hardware (`appliesTo: hasFronts`) | doorHandle, drawerHandle, handleY, barLength, barProfile, knobDiameter, ringDiameter, projection, cutoutWidth, cutoutHeight, lipFraction, tabLength, doorInset, vPos | style, look, fronts | handles |
| 7 | palette (`appliesTo`: painted) | paint, accent | — | painted / accent colours |
| 8 | finish | bodyFinish, frontFinish, crownFinish, woodName, grain, leatherName, hardwareFinish, baseFinish, rackFrameFinish, railFinish, rackShelfFinish, mirrorColor, paintSheen, bodyColor, frontColor, crownColor, hardwareColor, baseColor, insertColor, frameColor, railColor, roles | style, look, base, fronts, hardware, palette | wood / paint / metal, mirror, rack metal |
| 9 | clothes (`appliesTo: interiorVisible`) | clothesMood, fillSeed, density, sortBy, hangerKind, hangerColor, garmentColors, accentGarment, shelfMood, garmentCount, kindsSummary | style, shape, base, fronts | the clothes on the rail and the shelf contents |

Notes:
- **`interiorVisible` is decided in `fronts`** (open bay template, `slideOpen`) or by style (rack), never in `clothes`,
  so the clothes group's change rate stays ≈ 100 % where it applies (W5 rule 5). For racks `interiorVisible` is
  `true` from `base` (the fronts group gives it as a neutral-but-true derived field).
- `fronts` stores the plan, not rectangles. Sliding panels are derived in `build` from `width`, `leafCount`,
  `overlap`, `slideOpen` (pure, see `solveSliding`).
- Change rate: shape (height), base (legHeight / rackShelfHeight), fronts (gap), hardware (handleY), palette, finish
  (paintSheen), clothes (fillSeed) all own a continuous field. `look` cycles (100 %).
- Shortcuts: `S` → shape, `C` → palette.
- Hidden fronts on racks and empty racks are impossible: `hasFronts` false hides fronts/hardware ⟳ (R2); a rack always
  has ≥ 35 % rail fill.

## Kit reuse map
Coordinates as the cabinet: centred in x and z, front face of the fronts at `zF = depth/2`, back at `−depth/2`, body from
`legHeight` to `height − topThickness` (cornice: `height − crownHeight`).

| Part | Helper | Notes |
|---|---|---|
| Carcass sides, bottom, back | core `buildCarcass` (C5) | Hinged/armoire as the cabinet. Sliding: `construction: 'inset'`, `depth` = full depth; the side panels run to `zF` and frame the track zone. Slab ends: `sides: false` + promoted base. |
| Face grid (hinged, armoire) | core `solveFronts(p.plan, field, opts)` (C1) | Options above; `R` leaves become `open` cells. |
| Doors, drawers, handles, dividers, backers | core `buildFronts` (C6) | `fullDepth: carcass.innerDepth`, `opening: carcass.opening`. Dividers next to `R` bays are full-depth members (the bay's side walls). |
| Door handles at hand height | core `handleSlots` + new `hw.doorY` (request F1) | Fallback: per item `doorDrop = doorTop − handleY − barLength/2`. |
| Long bar pulls | core `fitBar` via new `hw.barMax` (F1) | Fallback: 0.32 m bars. |
| One mirrored door | core `buildFronts` + per-front material (F2) | Fallback: mirror only as insert panels on every insert door. |
| Flat top / overhang | `puffy(width + 2·overhang, topThickness, depth + overhang, edge, mats.crown, 3)`, `grainAlong(top, 'x')` | As cabinet `buildTop`. |
| Cornice | `extrudeProfile(corniceProfile(…), width + 2·crownProjection, bevel, 'side')` | Profile in (z, y) over the full depth with the moulding on the front edge; ends show the profile. ≈ 150–250 tris. `corniceProfile` is wardrobe-local (L1). |
| Pediment arch | `extrudeProfile(archTopShape(width·0.7–0.9, crownH, rise), 0.025, bevel, 'front')`, standing on the cornice, flush with its front face | Promote `archTopShape` (bed → geometry, F4). |
| Plinth, skirt, bun feet, slab ends, legs, rail-frame legs | the cabinet's base builders, promoted (F3) | Bun feet already core (`buildFeet`); legs via `buildLegs` + `rowAnchors`; skirt via `endPanelShape` + `extrudeProfile`. |
| Sliding panels | new `solveSliding` (F5) → layout-shaped object; panes via `frontPanel` | Handles via `handleSlots` on the whole panel rect (not per pane), `buildHandle`. |
| Tracks | `beam` × 2 (top under the top board, bottom on the bottom board), spanning both track planes | 44 tris each; `metal` or body material. |
| Shoji lattice | `buildFramedPanel({ width, postWidth, postDepth, rails, fill: { kind: 'slats', count: cols − 1 } }, { frame, fill })` + paper pane `frontPanel` slab in `insert` | Lattice rows as extra `rails`. ≈ 9–11 beams per panel. |
| Barn doors | `frontPanel` slab per door (grain y), brace `beam`s (2 rails + 1 diagonal, or X), black flat-bar rail `beam` on the face above, 2 strap hangers (`beam`) per door | Doors overlay the carcass face; rail touches the face. Wardrobe-local `barnDoor` (L2). |
| Rail in a wardrobe bay | `strut(a, b, r 0.0125–0.016, r, 8, mats.hardware)` between the bay walls, 50–70 mm under the bay top or hat shelf, z = interior centre | Touches both walls (`connected`). |
| Hat shelf | `beam` slab (0.018 thick) between the bay walls | 44 tris. |
| Rack `utube` | `tube(points, r, 6, mat, false, 24)` along an inverted U with 2 rounded corners; foot bars `strut` along z (centre at y = r) with `roundedDiscGeometry` end caps; casters: 4 discs (⌀ 0.05, on edge) under the foot bars | Tube ends meet the foot bars inside their radius. |
| Rack `aframe` | 4 slanted `beam` legs (2 per end, apex at rail height), rail `strut` (8 sides) through the apexes, slatted shelf: `beam` slats on 2 cleats | Splay so each end's feet span `depth`. |
| Rack `pipe` | `strut` (8 sides) uprights and rail; fittings: short wider `strut` sleeves (elbows/tees) at joints; floor flanges `roundedDiscGeometry` (⌀ 0.08–0.10); plank base `puffy(…, 2)` on 4 `buildFeet` block feet | Plank base doubles as the shoe shelf. |
| Rack `posts` | `turnedPost({ height, thickness, blocks: [[0.0, 0.08]], finial: 0.05 })` × 2, cross feet `beam` × 2 per post, rail `strut` | Rail between the posts at `height − 0.05`. |
| Rack shelf | `beam` slats (af), a `puffy(…, 2)` board (tb, tn), or the pipe plank | Surface for shelf contents. |
| Garments, hooks, hangers | new `layoutRail` + `buildGarments` (F6), one vertex-colour mesh per rail | `kit.materials.vertexColor()` (W4 decor role). |
| Shelf contents (rack shelf, hat shelf) | core `layoutShelfContents` with a new `closet` mood (F7) + `buildDecor` | `box` (shoe / storage boxes), `bin` (baskets), new `fold` stacks. Fallback: empty shelves. |
| Wood | `kit.materials.wood(swatch, { grain, seed })` | One wood per item. |
| Paint, accent | `kit.materials.solid(hex, paintSheen)` | |
| Metal frames, tracks, rails, hardware | `kit.materials.frame(hex, 'metal' / finish)` | |
| Cane / accent inserts, shoji paper | `kit.materials.pattern({ kind: 'dots', layout: 'grid', … })` / `solid` / `pattern({ kind: 'linen', colors: [paper] })` | Paper = `FRAME_COLORS.white` shaded −0.04, linen micro-texture. |
| Mirror | new `materials.mirror({ color })` (F8) | Fallback: `frame(mirrorColor, 'metal')`. |

### Interior visibility
| Situation | What is built | Not built |
|---|---|---|
| Hinged / armoire, all closed | carcass, fronts, backers | rails, garments (the closed interior is never visible) |
| Hinged `R` bay | bay walls (full-depth members), back panel, rail, optional hat shelf, garments on the bay's rail, hat-shelf contents | rails in closed bays |
| Sliding, `slideOpen > 0` | one rail across the full interior; garments only within the revealed x range ± 0.15 m (seen at an angle) | garments behind closed panels |
| Rack | frame, rail, garments over the full rail, shelf contents | — |

### Garments (F6)
Each garment is a flat outline in its own (u, y) plane (u across the shoulders, y from hem to shoulder top), extruded
along the rail (x) by its thickness with `extrudeProfile(…, 'side')`, so from the front you see a row of coloured
edges (as on a real rail) and from three-quarter views the outlines. A hook (`strut`, 4 sides, r 0.003) runs from the
shoulder top up through the rail.

| Kind | Outline (8 points) | Width (along z) | Length (hem to shoulder) | Thickness | Mood weights (capsule / boutique / lived) |
|---|---|---|---|---|---|
| shirt | sloped shoulders, straight body | 0.40–0.44 | 0.70–0.80 | 0.015–0.025 | .35 / .30 / .30 |
| knit | wider, short, ribbed hem step | 0.42–0.46 | 0.58–0.68 | 0.030–0.045 | .20 / .15 / .20 |
| dress | narrow shoulders, waist, A-line flare at the hem (0.50–0.56 wide) | 0.34–0.38 (shoulders) | 0.95–1.30 | 0.015–0.025 | .15 / .25 / .15 |
| coat | broad shoulders, collar notch, straight | 0.46–0.50 | 0.95–1.15 | 0.045–0.065 | .15 / .15 / .20 |
| trousers | folded over a bar hanger: tapered rectangle + bar (`beam` along z) | 0.30–0.36 | 0.55–0.65 | 0.025–0.035 | .15 / .15 / .15 |

Layout rules (`layoutRail`): garments stay inside `[rail.x0 + 0.03, rail.x1 − 0.03]`; pitch between neighbours
`≥ (tA + tB)/2 + (wA·sin|yawA| + wB·sin|yawB|)/2 + 0.003` (no overlap), yaw ≤ 3°; garment width ≤ `rail.depth −
0.03`; a kind is replaced by a shorter one when `length > rail.y − hookDrop − rail.floor − 0.03`; `sortBy` orders runs;
the accent colour appears on at most one garment in four; every size floored and position rounded to mm; budget cap
like `layoutShelfContents`. Hanger colours and garment colours come from the clothes group's picker colours only.

## New helpers requested
Numbered F (wardrobe). Every core request has a named fallback, so none blocks the generator.

| # | Helper | Signature | Why | Reusable by |
|---|---|---|---|---|
| F1 | `handleSlots` / `normalizeHandle` options `doorY`, `barMax` (core `fronts.js`, `handles.js`, additive) | `hw.doorY` (absolute handle centre height, item space; clamped into each door; doors whose top is below `doorY` keep today's rule, doors entirely above it put the handle near their bottom, at `y0 + doorDrop`); `hw.barMax` (default 0.32) replaces the hard 0.32 clamp in `fitBar` | Today a 1.9 m door gets its handle 7 cm under the top (2 m up) and bars stop at 0.32 m. Default `null` / 0.32 keeps the cabinet and desk identical. | wardrobe, tall chests, future kitchen tall units |
| F2 | `buildFronts(…, { frontMats })` (core, additive) | `frontMats(front, i) → { front, insert } \| null` overrides the materials of one front | One mirrored door among wood doors (hinged `one`, armoire `centre`). Default `null` = today. | cabinet (accent drawer), wardrobe |
| F3 | Promote the cabinet's base builders → core (approved: new `src/core/casework.js`, `buildCaseBase`, V12 / B2; `hairpin` and `metalFrame` stay in the cabinet) | `buildCaseBase(kind, { width, depth, frontZ, legHeight, plinthInset, skirtCut, skirtCutHeight, skirtFoot, bunRadius, legs: { count, thickness, sides, taper, splay, insetX, insetZ }, apronHeight, endThickness, endCut, bodyTop }, mat) → Object3D[]` for `legs`, `frameLegs`, `plinth`, `skirt`, `bun`, `panelEnds` (cabinet keeps `hairpin` / `metalFrame` local or moves them too) | Second user (R7). Copying 120 lines of base code into the wardrobe would fork two sets of base bugs. **Regression gate:** the cabinet has no golden; extend `scripts/geometry-hash.mjs` to cabinet seeds 1–200 before the move (W6-style). | cabinet, wardrobe, later bed storage bases, kitchen units |
| F4 | Promote `archTopShape` (bed → `geometry.js`; approved, V12 / B1) | `archTopShape(width, height, rise, steps = 6) → Shape` (unchanged) | Second user (pediments), as foreseen in the wave-2 R7 table. Bed output must stay identical (W6 hash, bed seeds). | bed, wardrobe, later mirrors and headboards |
| F5 | `solveSliding` (core `fronts.js`; approved, V13 / C3; fallback wardrobe-local) | `solveSliding(field, { count, overlap, trackGap, thickness, open = 0, openIndex, openDir }) → { fronts, open: [], members: [], closed, face, reveal: { x0, x1 } \| null, stats }` | Pure, no THREE. Panels alternate back / front track (2: back-left, front-right; 3: back, front, back), widths `(W + (n − 1)·overlap)/n`, `hinge` set so `handleSlots` puts the pull on each panel's leading edge, `open` slides panel `openIndex` by `open·(pw − overlap − 0.02)` over its neighbour and returns the revealed x range. The cabinet deferred sliding doors to this wave (cabinet open question 7). | wardrobe, cabinet (sliding sideboards, TV units) later |
| F6 | `layoutRail` + `buildGarments` + `GARMENT_TRIS` + `garmentOutline` (wardrobe-local per R7, V13) | `layoutRail(r, rails, { mood, density, sortBy, kinds, colours: 6, budget }) → records[][]`; record `{ k: 'garment', kind, x, z, w, h, t, c, yaw, hook }`; `buildGarments(records, rail, { garments: [hex], hanger: hex }, mat) → Mesh` (one non-indexed vertex-colour mesh per rail, `userData.rail`, record ranges for invariants); `Rail = { id, x0, x1, y, z, radius, depth, floor }` | The rack's whole identity and the open bays. Same pattern as W5 (records regenerated from `fillSeed`). ≈ 100 tris per garment (8-point outline, 2 bevel steps) + 8 per hook, 44 per trouser bar. | coat stands / hall trees, future shop or room mode |
| F7 | `closet` shelf mood + `fold` record (core `fill.js`, approved as Defer, C4) | `SHELF_MOODS.closet = { arrange: { objects: .55, stack: .25, empty: .20 }, objectKinds: ['box'], bins: .4 }`; `{ k: 'fold', x, z?, layers: [{ w, h, d, c, yaw }] }` (folded knits, each layer a rounded `beam`-box, 44 tris) | Rack shelves and hat shelves with shoe boxes, baskets and folded stacks. Fallback: empty shelves. | cabinet open cells, bed storage, shelf |
| F8 | `materials.mirror({ color, roughness = 0.12, metalness = 0.35 })` (core `materials.js`; approved, A7) | Opaque `MeshStandardMaterial`, `userData.role = 'mirror'`, counts as one of the 4 roles (not the glass allowance) | Mirrors are the most recognisable wardrobe detail. Without an environment map a fully metallic surface renders black; a pale, glossy, slightly metallic grey reads as a mirror under the showroom light. Coordinate with the lamp spec's `emissive` / `glass` requests. Fallback: `frame(mirrorColor, 'metal')`. | wardrobe, later dressing tables, bathroom cabinets, mirrors on the wall |
| — | Optional promotions (approved: `handleFromParams` as B3, W3; `materialFromKey` / `foldRoles` in `roles.js` as B4, Defer) | cabinet `handleSpec(p)` → `fronts.js` `handleFromParams(p)`; cabinet `makeMaterial` / `foldRoles` → core `roles.js` (`kind:hex` role keys → materials, fold order) | The wardrobe needs the same W9 param → `hw` mapping and the same role keys and fold logic. | cabinet, desk, wardrobe |

### Generator-local (R7)
| Helper | Lives in | Promote when |
|---|---|---|
| L1 `corniceProfile(depth, height, projection, { kind: 'stepped' \| 'cove', steps }) → Vector2[]` | wardrobe | shelf / bookcase crowns, cabinet tall chests |
| L2 `barnDoor(front, { brace, strap }, mats) → Group` | wardrobe | a barn-door cabinet or TV unit |
| L3 `buildRackFrame(p, mats) → Object3D[]` (utube, aframe, pipe, posts) | wardrobe | coat stand / valet type |
| L4 `rails(p) → Rail[]`, `surfaces(p)` (top, hat shelves, rack shelves, W5 records) | wardrobe | — |

## Failure modes and guards
| Failure | Guard | Test |
|---|---|---|
| Item floats | Every floor part (plinth, skirt, bun, slab ends, legs, rack feet bars, casters, flanges, plank feet, A-frame legs, cross feet) has its bottom at y = 0; rack foot bars centred at y = r; casters touch the bar and the floor | grounded (parts + merged) |
| Floating rail, hooks or garments | Rail ends touch the bay walls / uprights / apexes; hooks run from the garment top through the rail (bbox overlap); `layoutRail` rounds to mm and never leaves a hook short of the rail | connected; new `garmentHung` invariant (hook bbox intersects the rail cylinder) |
| Garments through the floor, shelf contents, side walls, doors or each other | `length ≤ rail.y − hookDrop − rail.floor − 0.03` (`floor` = bay bottom, rack shelf top + content height); x inside the rail span; width ≤ `rail.depth − 0.03`; pitch rule (above); sliding: garments z behind the back-track panels' back face − 0.01 | `garmentInside` invariant (vertices inside the rail's box); unit tests on `layoutRail` |
| Tipping (tall, shallow) | `height / depth ≤ 4.2` (2.25 / 0.55 = 4.1); `legHeight ≤ 0.11 × height`; legs inset ≤ 0.10, splay ≤ 0.15 × legHeight; racks: foot spread = depth ≥ 0.40 and rail height ≤ 1.85 (`rackTopShelf` ≤ 2.15), centre of mass over the feet | stable |
| Handles at 2 m or below the floor of reach | `doorY` 0.95–1.15 (F1); top-row doors (entirely above `doorY`) handle at their bottom | type check: door handles of full-height doors have centre y in [0.9, 1.2] |
| Handles hit a neighbour door, edge pulls overlap on sliders | Sliding handles on each panel's leading edge from `solveSliding` `hinge`; the slid panel's handle stays on its own face; `handleSlots` fit rules | type check: handle bbox ⊆ its front/panel rect |
| Sliding panels intersect | Two track planes `trackGap` apart, panel thickness ≤ 0.024; overlap ≤ 0.06; the slid panel stays inside the opening (`open ≤ pw − overlap − 0.02`) | unit test on `solveSliding`; type check: same-track panels disjoint in x |
| Doors wider than 0.6 m | `unitWidth ≤ 0.55`, solver `maxDoorW` 0.6; H4-3 side bays become pairs | `fronts.test.js` limits |
| Silhouettes blur | hinged: flat top, ≥ 2 door gap lines, door ≤ 0.6 m; sliding: panels ≥ 0.6 m wide, overlap step + tracks, no hinge-side handles; armoire: crown always (cornice ≥ 0.06 m or pediment) and a raised base (bun / skirt / legs ≥ 0.06 m) and ≤ 3 doors; rack: open frame + ≥ 35 % fill | type check per style; snapshot review |
| "Fridge" look (plain pale slab box) | modern gaps ≥ 4 mm, bevel ≥ 3 mm, plinth inset ≥ 35 mm (shadow line), `none` handles only 15 % of `mo`; pale bodies (L > 0.8) never on a pale base | snapshot |
| Fully open pieces read as shelves (cabinet TV4/NS4 issue) | `R` bays always get a rail and garments (density ≥ 0.35); at most one `R` bay per face; no open shelf templates | type check: every `open` cell has a rail |
| Small or lumpy knobs on big doors (cabinet issue) | knob ⌀ 0.032–0.042; modern / barn use long bars; shaker and armoire get rings as an option | snapshot |
| Black-on-black, wood-on-wood or brass-on-cream hardware (cabinet issues) | Contrast rule in finish (ΔL ≥ 0.25 or switch) | param test over 500 seeds |
| Pinstripe or loud grain on 2 m doors (pattern / cabinet issues) | grain {fine .25, plain .65, bold .10}; `grainAlong` doors y (classic) or x (continuous) explicitly; tops `grainAlong(…, 'x')` | snapshot; patterns board |
| Pale pieces fade on the floor (bed issue) | base never white; pale painted bodies get a `shade(body, −0.2)` plinth or wood base | param test |
| Narrow single columns (shelf issue) | ≥ 2 door columns, width ≥ 0.82 (hinged), ≥ 0.9 (armoire) | param range test |
| Z-fighting | cornice sits on the carcass top (no shared face with the sides: carcass sides end at `height − crownHeight`); sliding panels on separate planes; mirror and insert panes set back (`PANEL_SETBACK`); hat shelf between walls | snapshot |
| Pediment overhangs the cell or the cornice | pediment width ≤ cornice width × 0.9, flush with its front face | type check |
| Too many triangles | ≤ 16 fronts; handle budget fallback (2.2k); garments capped by `budget = 5800 − frameTris − contentsTris`; closed bays build nothing inside; sliding garments only in the revealed range | budget report: max ≤ 6k, p95 ≤ 4.5k target |
| Too many draw calls | Role merge to ≤ 4 keys; mirror and decor never together | type check: distinct materials ≤ 4 |
| Loud colours | every colour through the pickers (garments `fabricColor`, hangers `pickWood` / `FRAME_COLORS`, mirror `shade(FRAME_COLORS.metal)`, brass `capSaturation`) | colour-calm incl. vertex colours (K8) |
| Item bigger than its cell | `width ≤ 2.20`, `width + 2·crownProjection ≤ 2.30`; depth + crown + handle ≤ 0.78; height + pediment ≤ 2.25 | fitsCell |
| Off-centre | carcass and rack frame centred in x; asymmetric templates inside ±width/2 | `centredInX` |

Proposed `TYPE_RULES.wardrobe`: `maxSize { width: 2.32, height: 2.26, depth: 0.78 }`; checks `centredInX`,
`frontsInField`, `handlesOnFronts`, `handleHeight`, `slidersDisjoint`, `garmentHung`, `garmentInside`,
`materialsAtMost4`, `baseUnderTop`, `styleWindow`.

### Budget estimate (worst case per style)
| Style | Parts → tris | Total |
|---|---|---|
| hinged (sh, H4-2 + top row, inset framed) | cornice ≈ 250 + carcass 5 × 44 + face frame 8 × 44 + 4 framed doors × 220 + 4 top doors × 220 + 4 framed drawers × 220 + 12 knobs × 140 (budget fallback keeps ≤ 2.2k) + skirt 3 × 120 | ≈ 5.4k (the tightest case; drawers drop to slab above 8 fronts, as the cabinet's `FRAMED_DRAWER_MAX_FRONTS`) |
| hinged (mo, H4-3 + garments) | top 588 + carcass 220 + plinth 300 + 4 slab doors × 44 + members 2 × 44 + 4 bars × 72 + rail 32 + hat shelf 44 + 12 garments × 108 | ≈ 3.0k |
| sliding (sj, 3 panels, slid open) | top 588 + carcass 220 + plinth 300 + tracks 88 + 3 × (lattice 11 × 44 + paper 44) + 3 cut-outs + rail 32 + 10 garments × 108 | ≈ 4.0k |
| armoire (pr, A3-2) | cornice 250 + pediment 150 + carcass 220 + 3 framed doors × 220 + 3 framed drawers × 220 + 6 rings × 128 + skirt 360 | ≈ 3.1k |
| rack (pp, plank + top shelf, lived) | pipes and fittings ≈ 500 + flanges 4 × 40 + plank 300 + feet 4 × 44 + top plank 300 + 26 garments × 108 + shelf contents ≤ 600 | ≈ 4.8k (garment budget cap) |

## describe() rows
| Section (group) | Label | Value format |
|---|---|---|
| style | Style | `Hinged`, `Sliding`, `Armoire`, `Garment rack` |
| look | Look | `Modern`, `Mid-century`, `Shaker`, `Flush`, `Shoji`, `Barn door`, `Classic`, `Provincial`, `Cottage`, `Tube`, `A-frame`, `Pipe`, `Turned` |
| shape | Size | `180 × 60 cm` |
| shape | Height | `210 cm` (`+ 12 cm pediment`) |
| shape | Top | `flush`, `2 cm overhang`, `cornice`, `arched pediment` |
| base | Base | `plinth`, `6 legs · splayed`, `bun feet`, `arched skirt`, `slab ends`, rack: `bar feet`, `casters`, `floor flanges · plank`, `cross feet` (+ `· shoe shelf`) |
| fronts | Layout | `4 doors · 2 drawers · open rail`, `3 sliding panels · one open`, from `stats` |
| fronts | Fronts | `inset · framed`, `slab · mirror`, `shoji lattice`, `barn · Z brace` |
| hardware | Handles | `brass knobs`, `long steel bars`, `edge pulls`, `push to open`, `iron rings` |
| palette | Colours | `{ swatches: [paint, accent] }` when painted |
| finish | Body | `walnut (plain grain)`, `painted sage`, rack: `black steel`, `oak` |
| finish | Fronts | `match`, `accent`, `mirror` |
| clothes | Clothes | `14 garments · lived-in`, `capsule · 7 garments` |
| clothes | Colours | `{ swatches: garmentColors }` |
| — | swatches | `[bodyColor, frontColor if different, hardwareColor, garmentColors[0] if visible]` |

## Grid cell
spacing: **2.6 m, spacingZ: 2.2 m** (W2), gridSize: **7** (49 items), `mixWeight` **0.5** (W8).
- **x driver:** widest piece 2.24 m (4-door hinged at `width ≤ 2.20` + 2 × 0.02 overhang), armoire 1.55 + 2 × 0.06 =
  1.67 m. Fits-cell limit 2.5 m: 0.26 m headroom.
- **z driver:** sliding 0.68 + handle 0.035; armoire 0.62 + cornice 0.06 + knob 0.03 = 0.71; rack feet 0.55. Max 0.78,
  far inside 2.1. spacingZ is set by **height**, not depth: at 2.25 m tall a 1.5 m row pitch (cabinet) would hide most
  of the row behind at the default camera; 2.2 m keeps the top half of the next row visible (the shelf, at 2.1 m, chose
  square 1.8 for the same reason with narrower items). Check in the snapshot; fallback square 2.6.
- **Fewer items:** gridSize 7 instead of 9 (the plan: "large footprint, so its grid needs fewer items"); floor ≈ 18 ×
  15 m.
- **Budget:** median ≈ 3.2k tris × 49 ≈ 0.16M tris, ≤ 4 draws × 49 = 196 draw calls; lighter than the cabinet grid.
- **All view:** `mixWeight` 0.5 like the bed: a 2.2 m tall slab in every eighth slot would dominate the mixed grid.

## Open questions
1. **A cycled `look` group with style-dependent weights.** W1 allows one extra cycled group, but the contract and
   `kinds-distribution.test.js` assume it is called `kind` with fixed weights. The wardrobe's design languages only
   make sense per silhouette (shoji is a sliding look, provincial an armoire look). Options: (a) `rollCycle(g, 'look',
   LOOKS[style])` with a generalised declaration (`definition.cycled = { group: 'look', weights: (style) => … }`) and
   test; (b) a plain `g.roll` pick plus a `CHANGE_RATE_OVERRIDES` entry (≈ 0.6); (c) no look group: looks become a
   pick inside `base`, `fronts` and `hardware` tables (loses coherence: shaker knobs on barn doors). I recommend (a).
2. **Mirror material (F8).** There is no environment map, so a real metallic mirror renders dark. Approve the opaque
   pale-glossy `materials.mirror` role (counts within 4), or wait for a shared `glass` role from the lamp spec?
3. **Garments: core or local?** R7 says local until a second user. They follow the W5 record pattern and belong to the
   fill vocabulary; a coat stand or room mode would be the second user. Local (`src/furniture/wardrobe/garments.js`)
   now, or core `fill.js` now?
4. **Promoting the cabinet's bases (F3).** It is the biggest reuse win but the cabinet has no geometry golden. OK to
   extend the W6 hash script to cabinet (and bed for F4) as the gate?
5. **`solveSliding` in core (F5)?** The cabinet deferred sliding doors to this wave; core now saves a later move.
6. **What shows the inside.** I chose open rail niches, one slid panel and racks, and no ajar hinged doors (the cabinet
   deferred ajar doors: drawer boxes and intersection allow-lists). Is one door ajar on 10 % of hinged wardrobes worth
   that work in this wave?
7. **Garment fidelity.** Flat 8-point outlines with hooks (≈ 108 tris each) read as clothes at item distance and as
   coloured strips at grid distance. Is that the right level, or do you want sleeves (≈ 2× tris, fewer garments)?
8. **Fifth style.** Candidates: a metal `locker` (industrial, vented doors) or a `wall system` (open shelves + rail,
   PAX-style). Both blur with existing styles, so I left them out. Louvred doors (≈ 1k tris per door) are also out.
9. **Grid:** 2.6 × 2.2 m, gridSize 7, `mixWeight` 0.5. OK?
10. **Hanging clothes in the All view.** Racks are the most "alive" items in the catalogue; should the All view weight
    racks within the wardrobe share (e.g. `mixWeight` 0.5 overall but racks not down-weighted)?

## Architect review (wave 3, M5)

**Verdict: approved with edits.** Making the wardrobe its own type on the shared front machinery is right: the
cabinet's windows and cell do not fit 2.25 m pieces, and the W9 vocabulary, solver and handle library carry over
unchanged. Interiors only where they are visible keeps the budget honest. Final names, signatures and order are in
`specs/_kit-additions-wave3.md`.

Changes (applied above):
1. **`look` is the cycled group (V8, open question 1 option a).** Declared as `cycled: { id: 'look', byStyle: LOOKS }`;
   `generateParams` calls `rollCycle(g, 'look', LOOKS[style])` (no `rng.js` change). Core `cycledGroup(def)` (A10) and
   the generalised distribution test (±4 pp per style bucket over 5,000 seeds; cycle within the current style).
   Gate item 9.
2. **Promotions behind a wave-2 hash gate (V12, open question 4).** New `tests/golden/wave2-geometry-hashes.json`
   (shelf, cabinet, desk, bed, seeds 1–200 + re-roll maps), committed from `main` first. Then `archTopShape` →
   `geometry.js` (B1), `handleFromParams` → `fronts.js` (B3), `buildCaseBase(kind, opts, mat)` → new
   `src/core/casework.js` for legs, frameLegs, plinth, skirt, bun, panelEnds (B2), and `materialFromKey` /
   `foldRoles` → `src/core/roles.js` (B4, Defer). Cabinet and bed hashes must not change; chair golden untouched.
3. **F1 `doorY` / `barMax` (C1)**: approved, additive; doors entirely above `doorY` put the handle at `y0 + doorDrop`
   (text corrected). **F2 `frontMats` (C2)** and **F5 `solveSliding` in core (C3, open question 5)** approved.
4. **Mirror (F8, open question 2):** `kit.materials.mirror(…)`, one of the 4 ordinary roles; no `glass` role in wave 3.
5. **Garments local (open question 3)**; `closet` mood + `fold` record in `fill.js` as Defer (empty shelves until then).
6. **No `maxDoorH`** in the wardrobe's solver options.
7. **Grid (V14, open question 9):** 2.6 × 2.2, gridSize 7, `mixWeight` 0.5; `spacingZ` set by height is accepted.
8. **No per-style All-view weights** (open question 10 rejected).

**Human gate:** 6 (ajar doors: recommended no), 7 (flat garment outlines: recommended), 8 (no fifth style:
recommended), 1 (look as the cycled group: recommended yes), 9 / 10 (All-view weight 0.5).

Notes for the generator-engineer:
- Start on params, templates, rack frames, `layoutRail` and `buildGarments` while the casework stream lands; switch to
  `buildCaseBase` and `handleFromParams` when they merge, never copy the cabinet's base code.
- Map W9 params through `handleFromParams(p)` and add `doorY: p.handleY`, `barMax` (0.64 for long bars) on top.
- Role merge: if B4 slips, keep a wardrobe-local role map with the cabinet's key format so the later switch is a
  rename.
- `interiorVisible` for racks is derived (true) inside `fronts`; with `appliesTo: hasFronts` false the ⟳ is hidden and a
  fronts re-roll must change nothing.
