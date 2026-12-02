# Plant polish review 2

Branch `polish-integration` at cd28b58. It includes the plant fix dcefe04, which changes `foliage.js`: 3D arm clearance, arms pointed away from neighbours, a wider column gap and a wider monstera `open` roll. It also changes `params.js`: monstera and fiddle pots are now at least 0.28 × the plant height.

**What was rendered.** Seeds `snap` and `fresh2`, 48 items each at 320 px, with grid overviews at 1440×900 and 390×844. A third seed, `probe3` (48 items), to check how often issues occur. 900 px solos of fresh2 #5, #10, #11, #16, #24, #28, #34, #35, #37, #40, snap #3, #8, #29, #30, #33, #37, #38, and probe3 #28, #32.

**Orbit shots.** Cactus arms in the default camera view do not show whether parts really touch in 3D. So I also took orbit shots of fresh2 #11, #16, #24, #34, #37, snap #37 and probe3 #28: the app loaded with its panel open, then dragged with OrbitControls to +220, +440 and −220 px.

No page errors. Outputs are `out/snapshots/polish-plant-r2-*`.

**Verdict: FIX.** The 3D arm fix landed. One regression is worth a final round: the new fixed column gap shrinks the column cacti in small pots to needle-thin sticks (snap #37). A second issue is cheap to fix in the same pass. When the row of columns lies along the camera axis, arms that are clear in 3D still cross the neighbouring body on screen. Seen from the default camera, they read as a ladder or a bridge.

## Round-1 items

| Item | Status | Evidence |
|---|---|---|
| Saguaro arm passes through a neighbouring body (fresh2 #24, #16, #34) | **fixed in 3D** | In orbit shots b, c and d of all 3, every arm stands free of the neighbouring bodies. The arms point outward or sideways to the row, never at a neighbour. The dark, ragged contact facets are gone. The floor shadows show clear gaps. From the default camera they still overlap on screen (see new issue 2). |
| Horizontal arm peg with no upright | **fixed** | There are no bare pegs on any cactus in the 3 sheets. Every arm has an upright at least about 2× its radius tall. |
| 2-body columns spread apart (fresh2 #11, #37) | **fixed in 3D, still one candle from the default camera** | fresh2 #11 orbit b: two bodies, clearly apart, leaning out into a V. From the default camera, the row runs almost along the view direction, so the two bodies overlap into one candle. fresh2 #37 is not a 2-body column: the panel says "5 bodies", which is 1 body with 2 arms. The dark patch at mid-height is an arm stub seen end-on, because the arm points at the camera. In orbit b it is a clean saguaro. snap #29 is now a wide V of 2 bodies and looks good. |
| Deeper pot for the ~1 m monstera (fresh2 #35) | **fixed** | It now sits in a tapered pot about 0.28 × the plant height, not a shallow bowl, and is no longer top-heavy. fresh2 #29 is still good. |
| snap #8 monstera blades | **not fixed (marginal change)** | Next to the round-1 close-up, the 2 low left blades turn only a few degrees more. They still read as slivers. Widening the roll range to ±40° did not reach this seed. |

## Regression checks (round-1 passes)

| Item | Status |
|---|---|
| Monstera `open` (snap #3, fresh2 #5) | No regression. Almost pixel-identical to round 1. Both top blades still face the camera. |
| Rolled rims (fresh2 #28) | Clean at 900 px. |
| Pearl strings (fresh2 #32, #36, #44) | Unchanged. They still drape cleanly over the rim and clear the pedestal. |
| Palms (snap #9, #11, #19, #21, #24, #25, #36, #43; fresh2 #7, #9, #14, #20, #41, #46) | Unchanged at sheet level. |
| Panel subtitle | Reads "Snake plant", "Cactus" and "Monstera" in both the desktop panel and the phone sheet. |
| Floating or intersecting parts, stands, soil | Nothing floats. Pots sit on their stand rings. Trailing strands clear the stand legs. |

## New issues, ranked

| Seed | Problem | Severity | Suspected parameter or cause |
|---|---|---|---|
| snap #37 (0.5 m tall, pot ⌀ 12 cm, 2 bodies); fresh2 #40 slimmer than before | A column cactus in a small pot has shrunk to needle-thin sticks about 5 mm across. It reads as reeds or skewers, not a cactus. In round 1 the bodies were clearly thicker. | **major** (regression; recognisable) | In `columnBodies`, the gap is now `0.03 + 0.6 * min(r)`. The `reach > limit` loop scales only the radii, so the fixed 0.03 never shrinks. When the pot mouth is small, the radii are driven toward zero. Fix: scale the gap together with the radii, or floor the radius (for example ≥ 0.025 m, or ≥ 0.6 × the unshrunk value) and drop a body (count − 1) instead of shrinking further. |
| fresh2 #34, #24, #11, probe3 #28 | From the default camera (single and grid), the row of columns runs along the view direction. Arms sideways to the row then cross the projected neighbour, which reads as a ladder or an H-bridge (probe3 #28, fresh2 #34). Or the bodies stack into one candle (fresh2 #11). All of these are clean in 3D. | minor to major (silhouette at grid distance) | The row direction is `dirOf(ctx.off + 90)`, where `ctx.off` is a uniform random 0 to 360°. For `form === 'columns'`, limit the row yaw to within about ±35° of the screen horizontal for the showroom's fixed camera azimuth. This needs no new randomness: fold `off` into that range. |
| fresh2 #37, #16 (right body) | When a single body's arm points straight at the camera or away from it, it shows as a dark end-on stub, or as stubby arms foreshortened behind the body. | minor | Arm yaw is `ctx.off + 360 * u[1]` with no limit. Bias the first arm's yaw to within about ±50° of the screen-horizontal direction. |
| snap #8 | The low monstera blades still show as edge-on slivers. | minor (carried over) | The roll clamp needs to turn the outer blades toward the camera, not just widen the random roll. |

## Scores

| Criterion | Score | Notes |
|---|---|---|
| Recognisable | 4 | Down from 5 because of the needle cactus (snap #37). Everything else reads at once. |
| Proportions | 4 | The deeper monstera pot fixes fresh2 #35. Thin bodies in small pots count against. |
| Construction | 5 | No intersections in 3D on any cactus checked by orbit (7 plants). |
| Variety | 5 | Unchanged. |
| Colour harmony | 4 | Unchanged. |
| Grid read | 3 | Ladder and one-candle readings on column cacti from the fixed camera. |

## Best 3

snap #30 (three stout columns in a speckled terrazzo bowl), fresh2 #10 (two saguaros in a wide V with outward arms, in a white urn), snap #17 (a blue-green agave splayed over a pale blue bowl).
