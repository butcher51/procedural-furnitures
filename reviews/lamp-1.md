# Lamp visual review 1

Branch `wave3-integration` (backlog 5.10), seeds `snap` (48, the snapshot default) and `fresh2` (48), 400 px solos, 1100 px solos of snap #3, #6, #9, #18, #40 and fresh2 #43, grid overviews at 1440×900 and 390×844 for both seeds, 2× crops of the lamp grid and the All view (`snap`, lamps at items 23, 32, 35, 38, 43, 48, 51, 54, 66, 83, 87, 98, 100). No page errors. The evening theme and the shared point light are not on this branch, so glow was judged in the day theme only. Report by the visual-reviewer agent.

**Verdict: needs fixes.** No blockers. One major issue: the zig-zag of the task lamp collapses into a vertical stick in most seeds, so the task style often fails "recognisable". Grid read is the weakest score, because the display stands outweigh the lamps.

## Scores

| Criterion | Score | Notes |
|---|---|---|
| Recognisable | 4 | Table, floor, arc and pendant read at once. Task lamps read as a cone on a pole in about 70 % of seeds (snap #4, #17, #18, #46, fresh2 #17). |
| Proportions | 4 | Table shade/body ratios are good. A few cases are off: a tall body under a flat coolie (snap #26), a small jar under a big pleated shade (fresh2 #36). Disc-based arcs look tippy. |
| Construction | 4 | Nothing floats. Harps, spiders, finials, neck fits, cords and canopies all connect. The arc tube is visibly kinked. |
| Variety | 5 | All 5 styles and 10 forms, 7 body kinds, pleats, patterns, bare bulbs. |
| Colour harmony | 4 | Mostly calm. A few loud pairings: navy body under a blush shade (fresh2 #3), chartreuse drum with a slate column on a charcoal plinth (fresh2 #22), red cord under a white dome (snap #45). |
| Grid read | 3 | Pendant gantries form a dense black cage. Charcoal and wood plinths are heavy blocks. Task lamps and bare bulbs are specks. |

## Issues

| Item | Problem | Severity | Suspected cause and fix |
|---|---|---|---|
| snap #18, #46, #4, #17, fresh2 #17 (task) | No elbow is visible. The lower and upper arm line up as one vertical rod with the cone on top, so it reads as a candlestick lamp. snap #18 has upperAngle 41° and lowerTilt −1°, but it still looks straight. | **major** | Two causes. (1) `armYaw` U(20, 55)° points the arm plane almost straight at the camera (the camera bearing from `scene.js` (1.45, 1.1, 1.95) is 53.4°), so the profile is foreshortened. In 63 % of task seeds the yaw is within 20° of the view direction (3,000-seed sweep, n = 479). **Fix:** pick yaw so the arm plane is 50–75° off the view direction, e.g. `armYaw` U(−25, +5)°, which keeps the head turned toward the viewer. (2) The `solveArmPose` first loop raises `upperAngle` in 5° steps until the head reaches the rolled `height`. That gives a 25 % share ≥ 65° and p90 = 86°. The spec says task height is *derived* from the pose. **Fix:** drop the height-target loop, or cap `upperAngle` at about 40°, and derive `height` from the solved pose. Prefer a forward-leaning lower arm (`lowerTilt` +5…+25; at present 62 % lean back). |
| snap #9, #40, #5, fresh2 #14, #28 (arc) | The arc tube is a visibly faceted polyline with a sharp crease near the apex, a straight diagonal into the end stem, and a lighter facet at the last bend. It reads as bent wire, not a drawn steel arc. | minor | `tube(points, …, 20)` uses 20 segments over about 3.5 m (≈ 17 cm each). Control points `[r, apex−0.13] → [r, apex−0.18]` force a tight hook. **Fix:** use 48–64 segments. Replace the last two control points with one point at `[0.95·reach, apex−0.10]` and let the end stem take the drop. |
| snap #33, #40, fresh2 #14 (arc, cast disc) | A 2.1 m arc with 1.4 m reach on a thin ⌀ 0.38–0.42 × 0.04–0.06 disc looks like it would tip over, even if the balance check passes. | minor | Disc too thin for the visual mass. **Fix:** make the disc height 0.07–0.10 with a bevelled edge, or lower the disc share from 0.35 to about 0.2. Marble blocks (snap #5, #9, #41) read well. |
| fresh2 #43, snap #12, #24, #34 (pendant) | The display gantry (1.85–2.05 m, black 70 %) is the dominant shape. Small shades and the bare bulb (fresh2 #43) vanish inside it at grid distance, and the overview reads as rows of door frames. | minor (★ human-gated stand design) | Gantry colour and weight. **Fix:** give the gantry the same pale gallery tones as the plinths (putty, warm grey) instead of `black .7 / metal .3`. Keep the posts at 0.03 or thinner. Optionally scale the bare-bulb drop or bulb size up so it reads. |
| fresh2 #22, #36, #38, #48, snap #21 (charcoal plinths); snap #1, #7, #38, fresh2 #3, #33 (wood plinths) | Charcoal plinths are the heaviest blocks in the grid. Wood plinths read as a side table (furniture) rather than a stand, and in snap #38 the wood block body merges with a matching wood plinth. | minor | `standFinish` weights `putty .35, cream .2, charcoal .15, wood .2, stone .1`. **Fix:** drop `wood`, or exclude it when the body is wood. Lower `charcoal` to about 0.05 so stands recede. |
| snap #4, #17, #18, #43, #46, fresh2 #44 (task) | The lamp is small on a 0.70–0.75 m plinth. About two thirds of the silhouette is box. | minor | Plinth height plus the steep pose. Most of this goes away with the pose fix. Optionally lower the task plinth to 0.60–0.68 or make it narrower (`standWidth` 0.40–0.52). |
| snap #26 | A tall pink column under a very flat, wide coolie reads as a parasol or mushroom. | minor | Coolie `shadeHeight` 0.45–0.6 × R combined with a tall column body. **Fix:** for coolie, clamp `bodyHeight ≤ 1.6 × shadeHeight`, or raise the coolie height floor to 0.55 × R. |
| fresh2 #36 | A small white jar under a much larger pleated shade looks top-heavy. | minor | Low `neckGap`/body height against a large `shadeBottomR`. **Fix:** clamp `shadeBottomR ≤ 2.2 × bodyRadius + 0.06` for jar and gourd bodies. |
| snap #3, #8, #30, #38, fresh2 #39, #42 | Torchiere bowl insides and opal globes render as flat pure-white discs and balls in the day theme. The warm tint is lost, which the spec lists as a failure mode ("glow reads as flat white blobs"). | minor | `glowColor × glow` (up to 1.5) clips per channel. **Fix:** scale emissive so the brightest channel ≤ 1.0 in the day theme (e.g. `emissiveIntensity = min(glow, 1 / max(r, g, b))`), or keep `color` darker than `emissive`. Recheck once the evening theme lands. |
| fresh2 #3, #22, snap #45 | Loud pairings: navy body with blush shade, chartreuse with slate, red cord against a white dome. | minor | Body colour is not constrained relative to the shade hue. The cord colour is an independent accent. **Fix:** draw the body from `harmoniousSecondary(shade)` or neutrals when the shade is a pale tint. Draw the cord from black/white/shade-match only. |

Checked and fine: harps, spiders and finials on every classic table, floor and arc-drum shade; neck fits on dome, cone, bell and globe shades; tripod hubs and splay; cross and tripod feet; pendant cords, rods and canopies centred under the crossbar; the arc end stem enters the socket cap; nothing floats or pokes through; the shade interior glow is visible on drums and cones. In the All view, lamps on pale plinths sit well among the furniture. Arcs and gantries are the tallest items there but stay inside their cells. The phone layout shows the grid and bottom sheet correctly.

## Coverage

snap: table classic 7, mushroom 1, globe 2; floor pole 2, tripod 7, torchiere 4; task 6; arc 9; pendant 10.
fresh2: table classic 13, mushroom 2, globe 3; floor pole 4, tripod 5, column 3, torchiere 2; task 5; arc 3; pendant 8.

## Best 3

fresh2 #13 (black balanced-arm lamp with a clear zig-zag; what every task lamp should look like), fresh2 #12 (slate-blue jar under a lavender bell on a putty plinth), fresh2 #40 (ochre mushroom lamp, Panthella-like).
