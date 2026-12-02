# Polish review 2: bench and sofa

Branch `polish-integration` @ 7cdf80a (fix commit 158ac62). Same scenes as round 1: seeds `review` and `fresh2`, items 1–48
per type, plus bench `pat` #10 and `pat3` #10. No page errors in any run.

Images (`out/snapshots/`, prefix `polish-bench-sofa-r2-`):
- Sheets and overviews: `bench-review`, `bench-fresh2`, `sofa-review`, `sofa-fresh2` (`.png` and `-overview.png`)
- 1000 px: `bench-xreview-{12,29,34}`, `bench-xfresh2-{3,15,22,43}`, `bench-xpat-10`, `bench-xpat3-10`,
  `sofa-xreview-{13,17,21,25,38}`, `sofa-xfresh2-32`. 2000 px: `sofa-xx-review-17`.

**Verdict: FIX** (small final round). The contour-map swirl on slats is gone and the platform tops look right. But the new
per-slat grain tilt is too strong: park and garden slats and back boards now show steep diagonal hatching. All boards tilt the
same way, so the lines still line up across the boards. The two sofa items barely changed and still show.

## Round-1 items

| Item | Seeds checked | Status | Notes |
|---|---|---|---|
| Slat grain swirl (#1) | review #29, fresh2 #3 | **fixed (swirl) / new issue (tilt)** | review #29 seat planks: soft, calm figure, no rings. fresh2 #3: no swirl, but the two wide back boards show parallel diagonal streaks at about 25–30°, running the same way on both boards. |
| Grain lines up across boards | review #12, #34; fresh2 #22, #43; pat #10 | **not fixed** | review #12, the worst case: back and seat slats all show steep diagonal grain in one shared direction, like brush strokes. fresh2 #22: the seat slats form a chevron/feather pattern mid-seat, and the back slats are diagonal. fresh2 #43: wavy diagonal contours flow from the upper back board into the lower one. pat #10: the wide back boards still show bold ring contours (lower-left of the lower board), and the seat slats are mildly swirly. review #34 is mild: faint diagonal sheen bands on the back. |
| Platform slats | fresh2 #15; review #8, #14, #23, #32, #46 | **fixed** | Each slat reads as its own board. Grain mostly runs lengthwise, with some per-board variation. Good. |
| Plank tops | review #9, #17, #44; fresh2 #17, #41, #46 | **no regression** | Soft lengthwise fibre. |
| Chaise pillow sausage (#3) | review #13, #25; fresh2 #32 | **not fixed** | The 38° to 40° yaw change is too small to see. #13 is still a tall striped corn cob and still dips into the cushion. #25 is a dark floral sausage. fresh2 #32 is an egg. review #37 (pillow against the back) is still fine. |
| Cushion notch at arm (#2) | review #17, #21, #38 | **not fixed** | At 2000 px (#17), the front corner of the right cushion still shows a jagged dark sliver against the arm inner face, and the base rail below it shows the same jagged edge. It is still visible at 1000 px on #21 and #38. The 6 mm inset made no difference, so the cause is probably not cushion width. More likely it is the arm's front inner bevel/chamfer cutting into the cushion and base, or shadow acne on that face. |
| Garden slat comb under arm (#4) | pat3 #10 | **not fixed (nit, not targeted)** | The slat ends and their teeth shadows are still visible in the right arm opening. |
| Backed upholstered looks like loveseat (#5) | review #2, #35; fresh2 #8, #21 | unchanged (nit) | |
| Mustard paint (#6) | review #15 | unchanged (nit) | |
| Black frames on light slats | fresh2 #6, #9, #16 | **no regression** | |
| Ochre wood | fresh2 #41, review #21 | **no regression** | |
| L sectional pillow at arm end | review #35, #39, #40, #47; fresh2 #12, #36 | **no regression** | |
| Pillows below low backs | fresh2 #9, #10, #45 | **no regression** | |
| Armless back cap | fresh2 #37, #43; review #11 | **no regression** | |
| Roll arms 12 sides | review #19, #23, #26, #41; fresh2 #7, #39 | **no regression** | |

## New issues (ranked)

| # | Item | Problem | Severity | Suspected cause |
|---|---|---|---|---|
| 1 | bench park/garden slats and back boards: review #12, fresh2 #3, #22, #43, pat #10 | The grain axis is tilted far off the board length. This draws steep diagonal hatching that runs the same way on every board, or a chevron where the tilts alternate. Real slat grain runs within a few degrees of the length. | minor (worth a fix) | `offsetGrain` in `src/furniture/bench/build.js` uses `±0.35` on the off-axis components, about ±19° per axis and up to ~26° combined. Drop it to about ±0.04–0.06. To stop the figure lining up across boards, offset the grain field's origin or phase per board, not just its axis: a tilted axis samples the same 3D field and keeps the bands continuous. Wide 2-bar backs (fresh2 #3, #43, pat #10) still show `plain`/core ring figure and may need a smaller ring scale. |
| 2 | sofa review #17, #21, #38 | The notch at the cushion/arm front corner is still there (see above). | minor | Probably the track/slope arm front bevel or chamfer, not cushion width. Check whether the arm's inner-front chamfer intersects the seat cushion and base rail. A larger test inset (for example 2 cm) would show whether the cushion is the cause. |
| 3 | sofa chaise review #13, #25; fresh2 #32 | Head pillow still reads as a sausage or egg. | minor | The yaw is not the lever. Use a flatter, wider pillow on the chaise (thickness/size ratio) or lean it on the back like review #37. Fix the base dip on #13 by lifting it by the cushion crown. |

No floating parts, poke-through legs or ungrounded items in 200+ renders. Both overviews read as calm, varied fields.

## Best items

- Bench: review #29 (calm grey-oak garden bench, clean slat back), fresh2 #7 (black scroll arms, mahogany slats),
  fresh2 #15 (oak platform, separate boards).
- Sofa: review #46 (sage loveseat, terracotta pillows), fresh2 #42 (pale frame, teal cushions, splayed legs), review #3
  (terracotta midcentury, tapered legs).

Verdict: FIX
