# Plant polish review 1

Branch `polish-integration` at a8913f5 (plant polish fb7f6cf, core polish K 24fd62f and K2 0f36569). The same scenes as `reviews/plant-3.md`: seeds `snap` (48) and `fresh2` (48), 320 px solos, and grid overviews at 1440×900 and 390×844 for both seeds. 900 px solos of snap #3, #8, #11, #17, #29, #30, #33, #38, #47 and fresh2 #5, #7, #11, #16, #24, #28, #29, #32, #34, #35, #37. 2000 px solos of fresh2 #24 and #28. No page errors. Outputs are in `out/snapshots/polish-plant-*`. Each image was compared side by side with its `plant3-*` counterpart.

**Verdict: FIX.** One issue is worth another round. The saguaro arm still runs into neighbouring bodies, and the outward lean makes it no better. It shows on 3 of the 6 multi-body saguaros checked (fresh2 #16, #24, #34). Everything else in the polish list landed, or is a known partial that may stay as is. No regressions.

## Polish items

| Item | Status | Evidence |
|---|---|---|
| Saguaro arm through a neighbouring body (fresh2 #24) | **not fixed** | `polish-plant-fresh2-24-big.png`: the bodies are now spread apart, but the centre body's right arm runs into the upper part of the right body, which now leans outward into the arm's path. Where they meet there is a dark, ragged contact facet. The left elbow still crosses the small body, and the short low peg between the small and centre bodies is still there. The same fault shows on fresh2 #16 (the right body's arm turns up inside the tall left body) and on fresh2 #34 (an arm bridges the small and centre bodies, with a dark notch and a low peg). snap #29 and #38 are clean. |
| Parallel cactus columns spread and lean outward (fresh2 #11, #37; known partial) | **partly fixed** | snap #37 is much better: it now has 3 bodies, clearly separated, where round 3 showed one candle. snap #29 and fresh2 #24 lean visibly. fresh2 #11 and #37 still read as one candle: the second body is touching and parallel, with no visible lean. On fresh2 #37, the shorter body has a dark ragged patch at mid-height where it meets the main body. |
| Monstera `open` blades pitched, fewer edge-on | **mostly fixed** | fresh2 #5 is clearly better: both top blades now face the camera, and the plant is about as wide as tall. snap #3 now shows 4 to 5 face-on blades, against 2 to 3 before. fresh2 #35 reads as a monstera. snap #8 is still upright, and its 2 low left blades read as slivers (minor). |
| Tall monstera and fiddle get deeper pots (fresh2 #29) | **fixed for #29** | fresh2 #29 now stands in a tapered stone pot, no longer a shallow bowl, and is no longer top-heavy. fresh2 #35 (monstera, about 1 m) is still in a shallow white bowl, presumably under the height threshold (minor). |
| Rolled-rim notches (fresh2 #28) | **fixed at review sizes** | At 900 px the inner rim is clean. At 2000 px, two faint vertical light strips remain on the inner rim return (left and right back segments). They are much smaller than the round-3 crenellations in `plant3-fresh2-28-zoom.png` and cannot be seen at any normal zoom. |
| Pearl mounds use bead strings (fresh2 #32) | **fixed** | fresh2 #32, #36 and #44: real strings of pearls, a beaded mound in the pot and 5 to 7 beaded strands over the rim. They clear the pedestal cap and column. This reads at once as string-of-pearls. |
| Palm unchanged (speed-up only) | **confirmed** | snap #9, #11, #19, #21, #24, #25, #36, #43 and fresh2 #7, #9, #14, #20, #41, #46 match round 3 at 320 px. fresh2 #7 and snap #11 at 900 px have the same frond layout, arching and leaflets. |
| Plant colours in complement mode | **no visible change** | Pots and greens on both seeds match round 3 at sheet level. Nothing is garish, and there are still no teal pots under teal leaves. |
| Raw style id in the panel subtitle (round-3 app note) | **fixed** | The panel now reads "Snake plant" and "Monstera". |

## Regressions

None found. Nothing floats. Pots sit on their stands. Soil sits inside the mouth. Trailing strands clear legs and pedestals (snap #7, #44, fresh2 #2, #27, #32). No foliage passes through a pot wall. Stand rings are still clean (fresh2 #5, #24, #34, #37).

## Issues, ranked

| Seed | Problem | Severity | Suspected parameter or cause |
|---|---|---|---|
| fresh2 #24, #16, #34 | A saguaro arm's elbow or upright passes into a neighbouring body. A dark ragged contact facet shows where they meet. | major (intersecting parts; the claimed fix did not land) | The arm-clearance test seems to use the neighbour's upright axis at its base slot. It ignores the new outward lean (and maybe the arm's upright segment). Test the arm's elbow and upright against each neighbour's leaned axis at the arm height. Otherwise, choose arm azimuths that point away from neighbours. |
| fresh2 #24, #34 | A short horizontal arm peg low between two bodies, with no upright. | minor | Arm upright length can still be near zero. Drop arms whose upright is shorter than about 2× the arm radius (carried over from round 3). |
| fresh2 #11, #37 | The 2-body column still reads as one candle. The second body is touching and parallel. fresh2 #37 shows a dark patch where they meet. | minor (known partial) | Spread and lean seem to apply only when there are 3 or more bodies, or the lean is too small at 2 bodies. Use a minimum spacing of 1.6× the larger radius, or a 6 to 12° lean for the 2-body case. |
| snap #8 | Monstera `open`: still taller than wide, and 2 low blades show as slivers. | minor | The low outer blades still get a roll near edge-on. Clamp the roll toward the camera-facing normal for the outer ring as well. |
| fresh2 #35 | A monstera of about 1 m in a shallow bowl. | minor | The deep-pot rule's height threshold excludes it, or bowls are not skipped for monstera. |
| fresh2 #28 | Faint residue on the inner rim at 2000 px only. | minor (cosmetic, ignorable) | Rim return ring. |

## Scores

| Criterion | Score | Notes |
|---|---|---|
| Recognisable | 5 | Pearl strings and the better monstera close the last two recognition gaps. |
| Proportions | 4 | Deeper pots fix fresh2 #29. One monstera in a shallow bowl remains (fresh2 #35). |
| Construction | 3 | The saguaro arm and neighbour intersections recur (3 of 6 multi-body saguaros checked). |
| Variety | 5 | Unchanged. snap #37 adds a spread 3-body column. |
| Colour harmony | 4 | Unchanged. |
| Grid read | 4 | Unchanged. Plants fill cells well. Succulents are still small on the phone. |

## Best 3

snap #17 (a blue-green agave splayed over a pale blue bowl), snap #30 (three cactus columns in a speckled terrazzo bowl), fresh2 #32 (new string-of-pearls cascading from a rose pot on a black pedestal).
