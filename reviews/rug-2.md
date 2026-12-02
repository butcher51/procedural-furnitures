# Rug visual review 2

Branch `wave3-integration` at `3a1fa46` (rug fix round 1 merged). Later commits during the review (`de66d7b`, `f396f93`) are review files only and do not touch rug code. Contact sheets `snap` (48) and `fresh2` (48) at 320 px, 21 solo close-ups at 900 px, grid overview at desktop and phone for both seeds, All view for both seeds. No page errors. Report by the visual-reviewer agent. Images: `out/snapshots/rug2-*.png`.

**Verdict: needs fixes.** No blockers. Ten of the eleven round-1 issues are fixed or pending in the app stream. One major issue is left. The shag mitre creases are gone, but every rect and runner shag now has the same starburst of wrinkles. They fan out from two points on the long axis, so the rug looks like a fitted sheet pulled tight, not a pile rug. Round shag is fine. The other findings are minor and can be deferred.

## Scores

| Criterion | Score | Notes |
|---|---|---|
| Recognisable | 4 | Persian runners now have a border and fringe (snap #46, fresh2 #34). Round and oval Persians have one centred medallion. Rect shags still read as a pulled sheet or a mattress pad (snap #19, #29, #36; fresh2 #13, #46). |
| Proportions | 5 | Same as round 1. Corner quarters are now smaller (snap #17). |
| Construction | 4 | Mitre creases, white seam streaks and rim-wall pattern wrap are gone (fresh2 #1, snap #36). The radial wrinkle fan on rect shags is systematic. Serged and bevelled shags show a stepped lip under the pile. No floating parts, no z-fighting. |
| Variety | 4 | Style and kind spread is unchanged. Modern is now 47 % lattice (75 of 161 modern rugs in 1,000 seeds) and only 3 % rings, so modern rugs look alike. |
| Colour harmony | 5 | The purple and sage clash is gone (fresh2 #45 is now a lattice in two purples). Pale shags are capped and framed. Only small nits remain (fresh2 #44). |
| Grid read | 4 | Braided coils, Persian borders and kilim lozenges hold at desktop distance. Fine lattices disappear at grid distance (snap #33 reads as plain green). The phone grid is small, which is the known pattern issue and no worse for rugs. |

## Round-1 issues

| # | Round-1 issue | Status | Evidence |
|---|---|---|---|
| 1 | Shag mitre creases, no lumps | **partly fixed, still major** | The diagonal mitres and white streaks are gone, and round shag looks lumpy and soft (snap #25). Every rect or runner shag now has a radial starburst of creases that meet at two points on the long axis (snap #19, #29, #36; fresh2 #13, #46). See new issue A. |
| 2 | soloElevation not read by the app | **pending app** | The solo camera still sits at about 24°. Tracked in the app stream, so the rug is not failed for it. |
| 3 | Narrow Persian runner loses its border and fringe | fixed | snap #46 has a navy dotted border, an ivory guard and fringe at both ends. fresh2 #34 also has a border and fringe. |
| 4 | Corner quarter-medallions blend into the border | fixed | snap #17: the corners are now small dark wedges that stand apart from the grey dotted border. No light slivers. |
| 5 | Oval and round Persians have repeat 2 or plain blobs | fixed | snap #23 (oval) and fresh2 #22 have one round medallion. fresh2 #44 has a stepped medallion. snap #1 is a lozenge that renders as a square on round rugs (6 of 57 round medallion Persians). See new issue D. |
| 6 | Braided inner corners go sharp, ridges faint | fixed | snap #22, snap #37 and fresh2 #9 keep rounded inner coils down to the centre line, and each coil has a visible ridge highlight. |
| 7 | Rings on rect cut off, seam, wedges | fixed | Rings now appear only on round rugs (fresh2 #1, snap #13, fresh2 #38). Rings on rect became lattice (fresh2 #45, #32), with no seam and no wedges. |
| 8 | Pale shags vanish on the floor | fixed | Shags now top out at mid-tones (snap #19 mauve-grey, snap #29 greige) and mostly have a darker rim. fresh2 #13 (grey, no rim) still shows clearly. |
| 9 | Pattern wraps onto the rim wall | fixed | The fresh2 #1 rim is plain teal trim. The snap #36 stripes stop at the top face. |
| 10 | Persian floral too sparse | fixed | snap #8 has larger flowers on a denser grid, readable up close. At grid distance the field reads as a fine texture, which is acceptable. Floral now makes up 19 of 217 Persians. |
| 11 | Loud modern ring colours | fixed | fresh2 #45 is two purples, fresh2 #32 plum with rose, and fresh2 #1 teal with a dark teal ring. All analogous. |

## New issues

| # | Item | Problem | Severity | Suggested fix |
|---|---|---|---|---|
| A | snap #19, #29, #36; fresh2 #13, #46 (all rect and runner shags) | The top shows a starburst of creases from two foci on the long axis out to the sides and corners. It looks like a fitted sheet or a crumpled duvet, not a pile. Each shag gets the same pattern, so it reads as an artefact rather than texture. The round shag (snap #25) is fine because its rings stay evenly spaced. | major | The 7 cm side resampling (`sideSpacing` in `rugOutline`) fixes the vertex count per side from the outer ring. Inner rings keep that count while the short sides shrink to nothing, so the vertices collapse toward the medial-axis ends and the triangles between rings stretch radially. With per-vertex `pileJitter` this makes radial streaks. Options: (1) take the jitter height from a spatially coherent value noise at world x,z (cell about 8–12 cm) instead of an independent value per ring vertex, so neighbouring rings move together; (2) stop the ring series earlier and fill the `SHAG_CENTRE_MARGIN` plateau with a regular grid; (3) use smooth normals on the shag top so the leftover fold lines do not catch the light. Option 1 alone should remove most of the fan. |
| B | snap #19, #29, #36; fresh2 #46 (shag "stepped rim") | A flat lower ledge 1–2 cm wide runs round the outside, and the pile sits on it as a separate raised pad, like a mattress on a tray. The ledge shows on serged shags (snap #19, #29, fresh2 #46) and also on snap #36, which has edge `none`. fresh2 #13 has no ledge. | minor | On shag, let the pile run to the outer edge at full height (pile overhang), so the serge band sits under the bevel and is not a visible step. Or ramp the jitter and plateau height to zero over the last 3–4 cm instead of stepping. Check the large `edgeRadius` (2.1–2.3 cm on a 3.5–3.9 cm slab) on shags without serging. |
| C | snap #6, #16, #28, #33, #48; fresh2 #15, #32, #36, #41, #45 | Lattice is now 47 % of modern rugs because rings on non-round kinds fall back to lattice. Ten of the 16 modern rugs in these two seeds are thin diagonal grids, which look like cutting mats. Fine lattices vanish at grid distance (snap #33 looks plain green in the contact sheet). | minor | When rings fall back on non-round kinds, re-pick from the other modern motifs by their weights (stripes .3, lattice .3, dots .2) instead of always using lattice. Shag falls back to `none` the same way. Widen lattice lines a little or raise their contrast when the cell is under about 15 cm. |
| D | snap #1 | A lozenge medallion on a round Persian has equal axes, so it renders as a plain tilted square (teal on oxblood). It is the weakest of the round Persians. | minor | On round kinds, drop `lozenge` from the medallion shape pick (round and stepped already make up 51 of 57), or stretch the lozenge to an aspect of about 1.4. |
| E | fresh2 #44 | The stepped medallion mixes pink with olive green (`motifColor2` `#aba56c`) on a terracotta field, a slightly muddy pairing. | minor | Pick the second motif colour for round Persians from the field's analogous or neutral set, as the modern fix did. |

Shag pile now catches light properly on round shag (snap #25). Fringe and tassels are attached at both ends (snap #46, fresh2 #34). In the All view (snap) the rose round rug, the braided oval and the lilac shag sit flat among the furniture at the right scale. In the fresh2 All view the rugs are mostly hidden under furniture, as expected. No flicker in the far rows on desktop or phone.

## Coverage

snap: persian 11, kilim 9, bound 9, modern 9, shag 6, braided 4; rect 23, round 12, oval 7, runner 6.
fresh2: persian 14, braided 9, kilim 9, modern 7, bound 5, shag 4; rect 25, round 11, runner 8, oval 4.
1,000-seed sweep (scene `dist`): modern lattice 75, stripes 45, dots 36, rings 5; shag none 95, stripes 21, rings 5; persian medallion 117, diamond 81, floral 19.

## Best 3

snap #22 (braided stadium oval, blue, sand and dark-brown coils with rounded centre and ridge highlights), snap #46 (Persian runner, oxblood field, four slate lozenges, navy dotted border, ivory guard, fringe), fresh2 #22 (round Persian, oxblood ring, rose medallion with pale halo, cream floral border).
