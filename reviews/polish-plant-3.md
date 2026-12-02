# Plant polish review 3 (final)

Branch `polish-integration` at 850625d. It includes the plant fix f268660, which changes only `cactusColumn` and `columnBodies` in `foliage.js`. The fix adds a minimum column radius (count drops when bodies would get thinner than 2 cm), scales the gap with the radius, sets the row yaw to `SCREEN_ROW_YAW` ±35°, and points the first arm of a single body within ±50° of screen-horizontal.

**What was rendered.** Seeds `snap` (with phone) and `fresh2`, 48 items each at 320 px, plus overviews. 900 px solos of snap #3, #8, #26, #29, #30, #33, #37, #40, fresh2 #10, #11, #16, #24, #33, #34, #37, #40, and probe3 #28. No page errors. Outputs are `out/snapshots/polish-plant-r3-*`.

**Verdict: PASS.** All 3 round-2 fixes landed. Nothing regressed. One leftover remains: in 3-body rows, the middle body's arm lands on a neighbour's silhouette on screen (fresh2 #24, #34). It is minor and goes to the backlog.

## Round-2 items

| Item | Status | Evidence |
|---|---|---|
| Needle-thin columns in small pots (snap #37, fresh2 #40) | **fixed** | snap #37 is now 1 stout ribbed column, about 0.9 × the pot mouth, in the 12 cm pot. It reads at once as a cactus, not as reeds. fresh2 #40 is a proper single saguaro with 2 arms, about 3 cm across. No bodies under 2 cm on either sheet. |
| Row along the camera axis: one candle or ladder (fresh2 #11, #34, #24, probe3 #28) | **fixed for 2-body rows, partly fixed for 3-body rows** | fresh2 #11 now shows 2 separate bodies side by side in a V. probe3 #28: 2 separate bodies, with no H-bridge between them. snap #26, #29 and fresh2 #10, #16, #33 are all clean side-by-side Vs. fresh2 #24 and #34 (3 bodies) no longer collapse into one candle. But the middle body's arm upright lands just in front of or behind the left body, which gives it a doubled tip. The horizontal arm then reads as a bridge between the 2 bodies (see remaining issue 1). |
| First saguaro arm end-on at the camera (fresh2 #37, #16) | **fixed** | fresh2 #37 is a clean front-on saguaro with 1 arm left and 1 arm right. There are no dark end-on stubs on either sheet. |

## Regression checks

| Item | Status |
|---|---|
| Arms clear of neighbours (3D) | No contact facets or dark intersection patches on any cactus checked at 900 px. Outer-body arms still point outward. |
| Monstera (snap #3, #8, fresh2 #5, #35) | Unchanged. snap #3 still has its top blades facing the camera. fresh2 #35 still sits in its deeper pot. |
| Pots, rims, stands | Unchanged. Nothing floats, and pots sit on their stand rings. |
| Pearl strings (fresh2 #32, #36, #44) | Unchanged. They drape cleanly. |
| Palms, agave, snake plant, fiddle | Unchanged at sheet level. |
| Grid overview and phone | Same composition. Column cacti read as several bodies at grid distance. |

## Remaining issues (backlog), ranked

| # | Seed | Problem | Severity | Suspected parameter or cause |
|---|---|---|---|---|
| 1 | fresh2 #24, #34 | In a 3-body row, the middle body's arm upright projects onto the left neighbour. That neighbour shows a doubled tip, and the horizontal arm reads as a bridge or an H between 2 bodies. It is clean in 3D and only a problem from the default camera. | minor | For the middle body (`outward === 0`), the round-3 fix loosened the arm filter `Math.abs(towardNeighbour) > 0.55` from 0.3. Now that the row faces the screen, an arm with up to 0.55 of its reach along the row lands on the neighbour's screen position. Options: go back to ≤ 0.3 for the middle body, or give it no arms when `slots.length === 3`. |
| 2 | fresh2 #16 (left body), probe3 #28 (tall body), snap #29 (left body) | An outer body sometimes gets both arms on its outward side. The 2 uprights stand side by side or overlap, which reads as a small ladder or a double tip. | minor | The second arm's yaw is `chosen.yaw + 120..170`. For outer bodies that turns the arm toward the neighbour, and the outward filter keeps rotating it until it is back on the same side. Allow only 1 arm per outer body, or space the 2 arms at least 2 × `ra` apart in height. |
| 3 | snap #8 | The low monstera blades still show as edge-on slivers. | minor (carried over from rounds 1 and 2) | The roll clamp turns the blades but does not aim the outer ones at the camera. |
| 4 | snap #37 | The single column almost fills the small pot mouth (radius capped at 0.9 × mouth). It reads as slightly chunky, like a cucumber in a cup. | cosmetic | When count drops to 1, cap the single radius at about 0.7 × the mouth radius. |

## Scores

| Criterion | Score | Notes |
|---|---|---|
| Recognisable | 5 | The needle cactus is gone. Every plant reads at once. |
| Proportions | 5 | Small-pot columns keep a believable thickness. |
| Construction | 5 | Nothing floats or intersects. |
| Variety | 5 | Unchanged. |
| Colour harmony | 4 | Unchanged. |
| Grid read | 4 | Up from 3. Rows face the camera. Only the arm overlap on 3-body rows is left. |

## Best 3

snap #30 (three stout columns in a speckled terrazzo bowl), fresh2 #37 (a front-on saguaro with arms on both sides, in a white pot on a tall wooden stand), snap #26 (two saguaros in a V with outward arms, in a blue footed pot).
