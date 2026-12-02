# Plant visual review 3

Branch `wave3-integration` at 4826809 (fix round 2 merged, backlog 5.10; plant and core sources are unchanged at ab9e81f). Seeds `snap` (48) and `fresh2` (48), 320 px solos. 900 px solos of snap #3, #7, #8, #11, #13, #30, #33, #40, #47 and fresh2 #2, #5, #7, #8, #11, #12, #22, #24, #27, #28, #29, #35, #37. 3× zoom crops of the leg stands on snap #3, #13, #40 and fresh2 #2, #27, #37, plus the pot rim on fresh2 #28 and the arms on fresh2 #24. Grid overviews at 1440×900 and 390×844 for both seeds, and 2× All views for both seeds. No page errors. A 2,000-seed params sweep (items 1 to 2000 of seed `sweep`) backs the numbers below. Outputs are in `out/snapshots/plant3-*`. Report by the visual-reviewer agent.

**Verdict: pass.** No blockers, no majors. Both round-2 majors are fixed. The leg-stand ring is now a true circle that runs outside the pot wall on every stand checked, including 3-leg stands and square planters. Cactus clusters and rosettes now fill or overflow their pots. No regressions. Only minors remain, and they may be deferred: the monstera `open` silhouette, near-coaxial 2-body columns, saguaro arm stubs, shallow bowls under tall foliage, and the fiddle `standard` reaching about 83 % of its nominal height.

## Scores

| Criterion | Score | Notes |
|---|---|---|
| Recognisable | 4 | Palms, fiddles, snake plants, agaves and pothos read at once. Cactus clusters now read as potted cacti, not stubs in a bucket (snap #30, #33). Monstera `open` still reads more like an alocasia (snap #3, #8, fresh2 #5, #35). |
| Proportions | 4 | Cactus cluster above-rim/`potHeight` p50 1.47 (p10 1.28), up from 0.44. Rosette p50 1.11 (p10 0.94), up from 0.75. Rosette and cluster `potD` max 0.28. Palm pots are deeper (fresh2 #7: a tapered pot, no longer a shallow dish). A few tall plants still sit in shallow bowls (fresh2 #29, #35; minor). |
| Construction | 4 | The stand rings are clean circles outside the wall on all 6 cited items and on snap #40 (square bowl). Nothing floats. Low-pot trailing vines now follow the wall with several leaves (snap #47). Residues: a saguaro elbow passes through a neighbouring body and a short orphan arm stub on fresh2 #24 (minor). |
| Variety | 5 | All 6 styles, every sub-form, all pot forms and all 3 stands appear. Zig-zag saguaros (fresh2 #24, #33, #34, #40) add a new silhouette. |
| Colour harmony | 4 | No teal pots under teal leaves. fresh2 #46 is now pale blue. Blue-teal cactus bodies on rose or terracotta pots look good (fresh2 #24, #34). Dusty `fresh` greens are unchanged (deferred). |
| Grid read | 4 | Unchanged and good. Plants are pleasant fillers in the All view and do not crowd their neighbours. Small succulents are still specks on the phone. |

## Round-2 issues

| Round-2 issue | Status | Evidence |
|---|---|---|
| Leg-stand ring through the pot wall (major) | **fixed** | Crops `plant3-fresh2-2-zoom.png`, `plant3-fresh2-27-zoom.png`, `plant3-fresh2-37-zoom.png`, `plant3-snap-3-zoom.png`, `plant3-snap-13-zoom.png`, `plant3-snap-40-zoom.png`: one continuous circle that passes in front of the pot face and outside its silhouette between the legs. No stubs or pegs. On square planters (fresh2 #2, #37) and the square bowl (snap #40), the chamfered corners clear the ring just barely, without contact. fresh2 #5 (grey ring on a black pot) is also clean. |
| Cactus cluster and rosette pots (major) | **fixed** | snap #33: 3 columns rise about 2× above the urn rim, and the pot no longer dominates. fresh2 #28: the agave now overflows its pot (round 2: a 0.30 m aloe lost in a black bucket). snap #30 and #40 and fresh2 #8 and #12 all read as plant-first. Sweep: cluster bodies realise 1.05× `plantHeight` (p50). The rosette realised height is still 0.70× but the pot cap compensates. |
| Low-pot trailing vines kink at the rim (minor) | **fixed** | snap #47: strands leave the rim in a short arc, follow the wall and carry 3–5 leaves each. There is a slight elbow on the leftmost strand only. |
| Monstera `open` upright bundle (minor) | **partly fixed, minor** | Outer leaves are lower and wider (snap #8 vs round 2), but snap #3, #8, fresh2 #5 and #35 are still taller than wide, and 2–3 blades per plant still show edge-on. |
| Palm fountain fronds stiff (minor) | **fixed** | snap #11, fresh2 #20: the outer fronds arch and droop at the tip. |
| Palm canes in a bowl, top-heavy (minor) | **fixed** | fresh2 #7: the pot is now a deeper tapered pot. |
| Fiddle `standard` flat cap (minor) | **mostly fixed** | fresh2 #22 and #29 crowns are roughly round. Realised height is still 0.83× `plantHeight` (p50, p10 0.75). Deferred. |
| 2-body cactus column coaxial (minor) | **not fixed, minor** | fresh2 #11 and #37: the second body stands touching and parallel to the first, so the plant still reads as one thick candle. |
| Teal pots under teal leaves (minor) | **fixed** | No teal pots on either seed. fresh2 #46 is pale blue. |
| Pearl mound is heart leaves; dusty `fresh` greens | **deferred, unchanged** | No regression. |
| Raw style id in header subtitle | **for the app** | Still "monstera" or "sword" under "Plant 61". This is an app-shell issue. |

## New and remaining issues

| Item | Problem | Severity | Suspected cause and fix |
|---|---|---|---|
| fresh2 #24 (zig-zag saguaro, crop `plant3-fresh2-24-zoom.png`) | The left arm's horizontal elbow passes through the small neighbouring body. A short horizontal stub low between two bodies has no upright segment, so it reads as a peg. | minor | Arm slots are tested against their own body only. **Fix:** reject arm azimuths whose elbow segment comes within (arm radius + body radius) of another body axis, and drop arms whose upright length is < 2× the arm radius. |
| fresh2 #11, #37 (cactus `column`, 2 bodies) | The bodies stand touching and parallel and read as one candle. | minor | Carried over from round 2. **Fix:** minimum slot distance ≥ 1.6 × the larger radius, or give the second body a 6–12° outward lean. |
| snap #3, #8, fresh2 #5, #35 (monstera `open`) | Still an upright bundle with edge-on blades. | minor | Carried over. **Fix:** bias the blade roll toward the camera-facing normal (±30°) and put only about 1/3 of the leaves in the inner high band. |
| fresh2 #29 (fiddle `standard`), fresh2 #35 (monstera) | 1.0–1.3 m of foliage in a shallow bowl reads as top-heavy, the same issue the palm fix solved. | minor | **Fix:** apply the palm rule `potHeight ≥ 0.18 × plantHeight` to the fiddle `standard` and the monstera too, or skip bowls for those forms. |
| fresh2 #28, #37 and others (pot rim) | The inside face of rolled or flared rims shows small stepped notches at a few segments, visible only at 900 px. This predates round 3 (it is visible in `plant2-fresh2-28-close.png`). | minor | The rim profile's inner return probably steps where the lip and wall rings meet. **Fix:** check `potProfile` for a non-monotonic inner radius at the rim return. |

Checked and fine: nothing floats. Pots sit on saucers, pedestal caps and rings. Soil and gravel sit inside the mouth. Cactus bodies start in the soil, and flowers sit on the body tips (snap #33). Trailing strands on stands and pedestals clear legs, rings and bases (fresh2 #2, #27, snap #7). No foliage passes through a pot wall in any closeup. Plants fit their cells in both seeds and in the All view.

## Coverage

snap: monstera open and pole, fiddle column and bush, sword fan and clumps, palm fountain and canes, cactus column, cluster and rosette, trailing. Stands: saucer, legs, pedestal.
fresh2: the same styles plus fiddle `standard`, zig-zag saguaro columns, and pothos and pearl plants on stands. Stands: saucer, legs, pedestal.

## Best 3

snap #17 (blue-green agave splayed over a pale blue bowl), snap #30 (three cactus columns in a speckled terrazzo bowl), fresh2 #27 (pothos cascading from an oak-stave planter on a black ring stand).
