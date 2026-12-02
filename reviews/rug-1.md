# Rug visual review 1

Branch `wave3-integration` (rug at `0dfd710`; the lamp merge `dce6020` landed during the review and does not touch rug files). Contact sheets `snap` (48) and `fresh2` (48) at 320 px, 18 solo close-ups at 900 px, grid overview at desktop (both seeds) and phone (`snap`), All view (`snap`, `fresh2`). No page errors. Report by the visual-reviewer agent.

**Verdict: needs fixes.** No blockers. Most rugs read well: outline plus border ring carry them at grid distance, the medallions are centred and mirrored, and kilim tassels and braided coils look right. Two major issues remain. Shag is a creased tray with no lumps. The 50° rug solo elevation is declared but never applied.

## Scores

| Criterion | Score | Notes |
|---|---|---|
| Recognisable | 4 | Persian, kilim, braided, bound and modern read without labels. Shag reads as a mattress or tray (mitred creases, no lumps). Narrow Persian runners lose their border (snap #46). |
| Proportions | 5 | Sizes, runner aspect and thickness are believable. Fringe and tassel length is fine. |
| Construction | 3 | Shag top has diagonal crease lines and bright seam streaks (snap #19, #29, #36, fresh2 #13). Pattern bands wrap onto rim walls (fresh2 #1, snap #36). No floating or z-fighting seen. |
| Variety | 5 | 6 styles × 4 kinds well spread (snap: persian 11, kilim 9, bound 9, modern 9, shag 6, braided 4; rect 23, round 12, oval 7, runner 6). |
| Colour harmony | 4 | Calm overall. A few pale shags fade into the floor. One loud purple/sage pair (fresh2 #45). |
| Grid read | 4 | Outlines, borders, coils and lattices hold at desktop distance. Pale shag and plain bound rugs are weak. Phone grid is small (known pattern issue). |

## Issues

| # | Item | Problem | Severity | Suggested fix |
|---|---|---|---|---|
| 1 | snap #19, #29, #36; fresh2 #13, #29, #46 | Shag top shows four diagonal mitre creases from the corners to a centre rectangle ("picture frame" or tray look), with thin white specular streaks along the creases. No visible lumps. Seen in every rect/runner shag. | major | `roundRect` rings have vertices only at the corners (`outlineSteps` 4 for small corners), so `ringSlab` jitter can only move corner vertices and the triangles between rings fold along the diagonals. For shag, resample the straight sides of each ring (e.g. at most 6–8 cm vertex spacing) so jitter lands along the sides too. Then raise `pileJitter` toward the top of its range (0.25–0.35 × thickness) so lumps show. Consider smooth normals on the shag field so the creases do not catch the light. |
| 2 | all solo shots | Solo camera is at about 24° elevation, so the rug is a thin parallelogram filling about half the frame. `rug/index.js` declares `view: { soloElevation: 50 }`, but nothing in `src/app` reads it: `frameObject` always uses direction (1.45, 1.1, 1.95). | major | ui-engineer/architect: have `frameObject` (and the `single` branch of the overview setup) take `definition.view.soloElevation` and rebuild the direction at that elevation, keeping the same azimuth. Not a rug-file fix. |
| 3 | snap #46 (fresh2 #34 borderline at 8 cm) | Persian runner 0.63 m wide has `borderWidth` 0, so it shows no dark border ring and no fringe (`serged`). It reads as a generic red runner with three lozenges, not a Persian. | major | The `fieldHz ≥ 0.20` clamp zeroes the border on narrow runners. For runners, drop one guard stripe first and relax the field floor (e.g. `fieldHz ≥ 0.13`) so the border keeps 0.06–0.08 m. Also check that Persian runners get fringe at the spec weight (.85). |
| 4 | snap #17 | Persian rect with corner quarter-medallions: the quarters are large (radius 0.39 × 0.6) and use `motifColor3` `#6d727b`, almost the same as the grey border `#797e89`. The field reads as a clipped red octagon bleeding into the border, with odd light-red slivers at the corners. | minor | Pick `motifColor3` with Δl ≥ 0.12 from `borderColor` (or use `motifColor2` for corners). Cap the corner radius at about 0.45 × medallionRadius when `medallionRadius` > 0.3. |
| 5 | snap #23 (oval); fresh2 #22, snap #1 (round) | Persian ovals get `medallionRepeat` 2 (two lozenges side by side, no centre motif). Round Persians get a plain square or stepped blob. Both read weaker than the rect Persians. | minor | Force `medallionRepeat` = 1 for oval and round kinds (spec: repeat 2–4 is a runner adaptation). Prefer `stepped` or `round` medallion shapes on round kinds. |
| 6 | fresh2 #9, snap #22, snap #37 (braided rect/oval) | Inner coils lose their rounding once the inset passes `corner`, so the middle becomes sharp-cornered rectangles (maze look). Ridges are faint, so coils read as painted stripes. | minor | Keep a minimum inner coil corner of about 0.5 × coilPitch. Raise `coilRidge` slightly, or use smooth normals on the ridge profile so each coil gets a highlight. |
| 7 | fresh2 #45, #32, #36 | Modern rect with `rings`: rings are cut off at the rug edges and corners (fresh2 #45: partial arcs in the corners, no border). A 1 px seam line runs along the long axis of the core band (#45, #32). Small pale wedges in the corners (#32). | minor | When `fieldMotif` = rings on rect, require a border or serged rim and limit the ring count so the outermost ring sits inside the field. Check the core-segment distance in the `ornament` rings motif for a d≈0 discontinuity (seam). |
| 8 | snap #19, #29; fresh2 #13, #29 | Pale shags (lilac-grey `#c6bcbd`, light grey, pale mint) nearly vanish on the `#ece8e1` floor at grid distance. They pass the 0.80 lightness cap but have no border to frame them. | minor | Cap shag field lightness at about 0.70, or add a darker serged rim (`trimColor` Δl ≥ 0.15) on pale shags. |
| 9 | fresh2 #1, snap #36 | Shader pattern (rings, stripes) wraps onto the vertical rim wall as coloured dashes. | minor | Paint rim and bevel faces in the trim or field colour (separate rim group, or a `normal.y < 0.5` branch in `ornament`). |
| 10 | snap #8, fresh2 #10, #14, #18 | Persian `floral` fields are a sparse star sprinkle that fades to flat colour at grid distance, so these Persians read like bound rugs with a dark binding. | minor | Pair `floral` with a centre medallion (floral as ground) or raise its contrast and size, or lower the Persian floral weight from .20 to .10. |
| 11 | fresh2 #45 | Purple field with sage-green rings: a loud near-complement. | minor | Constrain modern `rings` colours to analogous or neutral secondaries, like the bench stripe fix. |

No flicker or z-fighting in the far rows on desktop or phone; fringe and kilims sit cleanly on the floor (the K4 floor layer is active on every rug material). Fringe strands are faint but attached on both ends (snap #17, fresh2 #10). Kilim tassel rows are even and mirrored (snap #21, fresh2 #20). Medallions and lozenges are centred and mirrored on rect and runner kinds (snap #5, #42, fresh2 #25, #34). In the All view the rugs (round rose, Persian rect, braided coils) sit flat among the furniture and do not look broken or out of scale. Phone overview: grid small with empty space above, the known pattern issue, not worse for rugs.

## Coverage

snap: persian 11, kilim 9, bound 9, modern 9, shag 6, braided 4; rect 23, round 12, oval 7, runner 6.
fresh2: persian 14, braided 9, kilim 9, modern 7, bound 5, shag 4; rect 25, round 11, runner 8, oval 4.

## Best 3

fresh2 #20 (kilim, plum stepped lozenges with cream crosses, tassel rows), snap #22 (braided stadium oval, blue/sand/dark-brown coils), fresh2 #25 (Persian rect, oxblood field, grey lozenge medallion, dotted charcoal border, ivory guards).
