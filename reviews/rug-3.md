# Rug visual review 3

Branch `wave3-integration` at `fbea3d7` (rug fix round 2 merged). Contact sheets `snap` (48) and `fresh2` (48) at 320 px, 17 solo close-ups at 900 px, grid overview at desktop and phone for both seeds, All view for both seeds. No page errors. 1,000-seed param sweep (item seeds `dist-N`). Report by the visual-reviewer agent. Images: `out/snapshots/rug3-*.png`.

**Verdict: pass.** No blockers or majors are left. The shag starburst (issue A) is gone at grid and contact-sheet size. At 900 px a faint fan is still visible near the two long-axis foci on the palest shags, so it is now minor. B to E are fixed or reduced to minor. Issue 2 from round 1 (soloElevation) is still pending in the app stream. No regressions.

## Scores

| Criterion | Score | Notes |
|---|---|---|
| Recognisable | 5 | Rect and runner shags now read as soft pile rugs, not as a sheet pulled tight (fresh2 #13, #46, #29). Persian, kilim, braided and modern rugs are unchanged and clear. |
| Proportions | 5 | Same as round 2. |
| Construction | 4 | The radial crease fan is replaced by soft, coherent lumps. A faint residual fan shows on snap #19 and #29 at solo size only. The serged shag edge is now a dark band over the bevel, with no flat ledge, but it still reads a little like a pad on a tray (snap #19, fresh2 #46). No floating parts and no z-fighting. |
| Variety | 5 | Modern motifs are now lattice 39 %, stripes 33 %, dots 24 %, rings 4 % (64 / 53 / 39 / 7 of 163 modern rugs in 1,000 seeds), down from 47 % lattice. Round Persian medallions are round 10 and stepped 15, with no lozenge. |
| Colour harmony | 5 | The second motif colours are analogous (fresh2 #44: ochre and blush rings on terracotta, cream floral border). No clashes in either seed. |
| Grid read | 5 | Thicker lattice lines now hold at grid distance (snap #33 reads as a green lattice in the contact sheet and the desktop grid; snap #48, fresh2 #32). Shags read as plain soft pads on desktop and phone, with no streaks. |

## Round-2 issues

| # | Round-2 issue | Status | Evidence |
|---|---|---|---|
| A | Rect and runner shag starburst | **fixed (minor residue)** | fresh2 #13 and #46 show soft, irregular lumps with no fan. fresh2 #29 (runner) is smooth. snap #36 (striped shag) has no creases. At 900 px, snap #19 (mauve) and snap #29 (greige) still have faint streaks that radiate from the two foci on the long axis. They are much weaker than in round 2 (compare `rug2-snap-19.png` with `rug3-snap-19.png`) and cannot be seen at 320 px or in the grid. Round shags (snap #25, #47; fresh2 #23) are still good. See new issue F. |
| B | Shag rim ledge, pad on a tray | **fixed (minor residue)** | The flat lower ledge is gone. The serge band now covers the bevel and the pile ramps down into it. On serged shags (snap #19, #29; fresh2 #46) the darker band and the bright lip at the top of the bevel still look a little like a pad sitting in a tray at solo size. Shags without serging (fresh2 #13, snap #36) have a clean rounded edge. Deferred as minor; see G. |
| C | Lattice dominates modern; fine lattice vanishes | fixed | The rings fallback now re-picks: snap and fresh2 modern rugs include dots (snap #2, #9; fresh2 #45), stripes (fresh2 #48) and lattice. The lattice lines are thicker and survive at grid distance (snap #33, #48; fresh2 #15, #32). |
| D | Lozenge on round Persian renders as a square | fixed | snap #1 is now a stepped medallion (peach with a pale mauve stepped outline on oxblood, slate border). The sweep has no lozenge on round Persians. |
| E | Muddy second motif colour on round Persian | fixed | fresh2 #44 is now a round medallion drawn as rings in ochre, blush and cream on terracotta: analogous and warm. fresh2 #22 keeps a rose halo with a copper centre on oxblood. |
| 2 (r1) | soloElevation not read by the app | **pending app** | The solo camera is unchanged. Still tracked in the app stream. |

## New issues

| # | Item | Problem | Severity | Suggested fix |
|---|---|---|---|---|
| F | snap #19, #29 (pale rect shags) | A faint radial fan is still visible near the long-axis foci at solo size. The vertices still collapse toward the medial-axis ends of the inset rings, so the coherent noise is sampled on long thin triangles there. It cannot be seen at grid or contact-sheet distance. | minor (defer) | Lower the noise amplitude near the medial-axis ends, or stop the inner ring series earlier and fill the centre plateau with a regular grid (round-2 option 2). Smooth normals on the shag top would also hide it. |
| G | snap #19, #29; fresh2 #46 (serged shags) | The dark serge band over the bevel, with a bright lip above it, reads slightly as a pad inside a tray at solo size. Not visible in the grid. | minor (defer) | Make the serge colour closer to the pile on shag (a darker shade of the field rather than the trim colour), or extend the pile ramp so the band is thinner on the top face. |
| H | fresh2 #45 (modern dots, no border) | The dot grid is cut by the rug edge, leaving half-dots along all four sides. | minor (defer) | Fit the dot grid to the field with a half-cell margin, or centre it so that whole dots end inside the edge. |

Design note: the motif re-picks change the design behind some existing rug item seeds (snap #1 lozenge to stepped, fresh2 #44 stepped to rings, fresh2 #45 lattice to dots). This is expected. Only chair seeds are frozen.

In the All view (snap) the purple braided oval, the rose round rug and the lilac rug under the beds sit flat among the furniture at the right scale. In fresh2 the rugs are mostly under furniture, as expected. No flicker or z-fighting in the far rows on desktop or phone. The phone grid is still small in the viewport, which is the known app framing issue and is not specific to rugs.

## Coverage

snap: 48 items, all six styles and four kinds. fresh2: 48 items, same.
1,000-seed sweep: modern lattice 64, stripes 53, dots 39, rings 7; shag none 109, stripes 29, rings 5; persian medallion 140 (round kinds: round 10, stepped 15), diamond 65, floral 23; kilim diamond 94, stripes 62, medallion 31; bound none 106, stripes 44; braided 129.

## Best 3

snap #22 (braided stadium oval, blue, sand and dark-brown coils, rounded centre with ridge highlights), fresh2 #22 (round Persian, oxblood ring, blush halo around a copper medallion, cream floral border), snap #46 (Persian runner, oxblood field, slate lozenges, navy dotted border, fringe).
