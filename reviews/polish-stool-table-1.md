# Polish visual review 1: stool and table

Branch `polish-integration` @ 58024e0 (stool/table generator changes from bfab4cd "Polish G1", core wood shader changes from the K-streams).
Same scenes as the earlier reviews: seeds `review` and `fresh2` (items 1–48 per type), plus seed `pat` (items 1–24) for the wood-shader items from patterns-2.
Images (in `out/snapshots/`): `polish-stool-table-{stool,table}-{review,fresh2}.png` + `-overview.png`, 560 px close-ups `-z{1,9,17,25,33,41}.png` (all 192 items),
`polish-stool-table-{stool,table}-pat.png`, 640/800 px singles `polish-stool-table-stool-pat-{7,13,20,22}.png`, `polish-stool-table-table-pat-{2,3,5,6}.png`,
`polish-stool-table-table-review-{17,44}.png`, `polish-stool-table-table-fresh2-{3,17,19,32}.png`, `polish-stool-table-stool-{fresh2-93,review-242}.png`.
All 36 snapshot runs reported zero page errors. Params were cross-checked with `generateItem` from a scratch script, and a 900-item stool param sweep (seeds review, fresh2, sweep × 300) was run.

## Scores (plan/06 rubric)

| Criterion | Stool (r2 → now) | Table (r2 → now) |
|---|---|---|
| Recognisable | 4 → 5 | 4 → 4 |
| Proportions | 4 → 5 | 4 → 5 |
| Construction | 5 → 5 | 5 → 5 |
| Variety | 5 → 5 | 4 → 4 |
| Colour harmony | 4 → 5 | 4 → 4 |
| Grid read | 4 → 5 | 5 → 5 |

No blockers, no majors, no regressions.

## Stool: requested changes

| Change | Status | Evidence |
|---|---|---|
| Bar stools always have a footrest | **fixed** | Every `bar` item in the 900-item sweep has a footrest. review #10, #11 (triangle ring on 3 black legs), #31, #47 now have rings. The old "plant stand" read is gone. |
| Straight drums always cushioned | **fixed** | Sweep: straight drums 56/56 cushioned. fresh2 #13 (green stripe) and #35 (dotted) are now cushioned. Uncushioned drums are only spool or barrel (review #43, fresh2 #42, pat #3, #5, #22), which read as poufs or garden stools, not bins. |
| Olive drums get neutral bodies | **fixed** | review #29: mustard cushion on a warm-grey body, no longer muddy. pat #9: olive dotted cushion on a grey spool. |
| White frames now light grey (0.80) | **fixed** | fresh2 #3, #4, #7, #11, #30 and pat #19 are a soft grey-white. They read in the overview and no longer vanish into the floor. |
| Spool/drum feet visible (fresh2 #27) | **fixed** | fresh2 #27: the spool now stands on four clearly visible wood feet. review #14 is still well grounded. |
| Dark mahogany calmer (stool #7 = pat #7) | **fixed** | pat #7: fine, even grain, and the "eye" is gone. The seat edge still shows some regular banding, but it is fine at grid size. |
| Less pinstripe grain (stool #13 = pat #13) | **improved** | pat #13: the slab top still shows fairly regular parallel stripes over most of its width. It is calmer than before but still the most "printed-looking" wood in the set. |
| No pinwheel wedges on round wood seats (fresh2 #19, #25, #26, #30, review #23) | **fixed** | All five are plank grain now. review #23 has a single natural knot. No wedges were found on any round or octagonal wood seat in 120 stools (review #1, #5, #15, #45; fresh2 #10, #17–#21; pat #7, #14, #23). |

## Table: requested changes

| Change | Status | Evidence |
|---|---|---|
| Oval/squircle dining aprons visible | **not fixed** | The legs moved out toward the ends (anchors at 0.55 of halfX in `build.js`), but the apron is still hidden under the curved overhang. review #17 (oval, apron 7 cm) shows only a dark sliver. review #44 and fresh2 #3 (squircle) show none at 800 px. fresh2 #17 shows it faintly on one side only. These still read as large coffee tables at grid distance. |
| 4-leg curved coffee shelves smaller than the top | **improved** | Shelves are now visibly inset from the top on review #18, #37 and fresh2 #19, #30, #32, #38, #45, and the drum/pouf read is mostly gone. The shelf outline is still a squircle that reaches the outer faces of the legs, so the legs notch through the shelf edge (fresh2 #32, #19). fresh2 #12 and #22 (oval/squircle) still have shelf ends running past the legs. |
| Thinner round coffee tops (2–4.5 cm) | **fixed** | review #30: 4.5 cm, no longer a pouf. review #18: 2 cm, review #46 and fresh2 #23, #26 slim. |
| Slimmer coffee legs | **fixed** | fresh2 #6: legThickness 0.048 (was 0.059), now an ordinary oval coffee table. |
| Teal-on-pink accents replaced by tonal paint | **fixed** | fresh2 #29: teal top on a pale-teal T-trestle. No complement pairs were found in 96 tables. |
| Café finish reweighting | **fixed (mostly)** | Cafés now vary: sage on a tripod (#4), stone on a cross (#5, #7, #19), wood on a white cross (#42), black on a white disc (#43), walnut on a black disc (#26), and in fresh2 mahogany on a white tripod (#5), wood on a wood disc (#43). review #5 and #7 are still near-twins (travertine round on a cross, black vs grey). |
| Wood grain on wide tops (table #5 = pat #5) | **fixed** | pat #5: natural flowing grain across the whole top, with no pinstripe right half. |
| Grain on dark tops (#2, #3, #6) | **improved** | pat #2: clear figure. pat #3: faint but present. pat #6 (dark round walnut): still almost flat, with only a soft tonal gradient. |

## Regressions

None found. Nothing floats, nothing pokes through, nothing new is broken in 216 items, and no page errors were reported.

## New or remaining issues (ranked)

| # | Item | Problem | Severity | Suspected parameter / code area |
|---|---|---|---|---|
| 1 | table review #17, #44; fresh2 #3, #17 | Curved dining apron still hidden (see above). | minor (the targeted fix did not land) | `buildLegged` in `src/furniture/table/build.js`: the straight apron between leg lines sits about 10 cm inside the curved rim at mid-span. Either follow the top outline (offset ring apron), cap `overhang` at about 0.02 for oval/squircle dining, or raise `apronHeight` to 0.09–0.10 there. |
| 2 | stool diner, about 1.5 % of items (fresh2 #93, review #242; 14 in 900) | Bar-height diner stools (seatHeight 0.73–0.79) with no footrest stand on a tall bare column. The feet would dangle, and they read as unfinished next to the ring diners. | minor | `src/furniture/stool/params.js`, diner footrest roll: force a pedestal ring when seatHeight is at least 0.72, the same rule now applied to `bar`. |
| 3 | table fresh2 #19, #32 (round coffee with apron and shelf) | The straight apron between legs under a round top shows as a dark triangular bracket between the front legs, and the legs notch through the squircle shelf edge. | minor | Round coffee `hasApron` together with `buildShelf` (superellipse with e of at least 4, sized from the leg box). Use a round shelf (e = 2) inset 1–2 cm inside the legs, or drop the apron on round coffee tops. |
| 4 | table fresh2 #12, #22 | Oval/squircle coffee shelf runs past the legs at its ends. | minor | `buildShelf` length for oval/squircle: clamp `sx` to the leg footprint plus the leg thickness. |
| 5 | stool pat #13 | Slab top grain is still a fairly regular pinstripe. | minor | Core wood shader stripe frequency/noise for the slab top UV scale. |
| 6 | table pat #6 | Dark walnut round top is still nearly flat. | minor | Core grain contrast floor for dark woods on round tops. |
| 7 | table review #5 vs #7 | Café near-twins. | minor (carried over) | Café top/base pick. |
| 8 | table review #10 | Light wood top on an olive painted pedestal and cross. Odd, though not loud. | minor (taste) | Café `baseMode` painted under a wood top. |

## Best items

- Stool: **review #24** (red-brown double-ring bar, dusty purple cushion), **fresh2 #27** (pink herringbone spool on wood feet; the round-2 issue item is now a showpiece), **review #30** (honey counter stool, raspberry dotted cushion, box rails).
- Table: **review #12** (honey turned-leg dining with H stretcher), **fresh2 #25** (oak X-trestle), **fresh2 #48** (round oak side table with planked lower shelf).
- Overall best three: stool review #24, table fresh2 #25, stool fresh2 #27.

Verdict: FIX
