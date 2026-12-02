# Polish review 3 (final): bench and sofa

Branch `polish-integration` @ 2815fcf (contains fix commit 775e898 and the core wood-shader contrast/ring-fade change). The
scenes are bench `review` and `fresh2` (items 1–48, sheets and overviews), plus 1000 px closeups of the round-2 seeds. No page
errors.

Images (`out/snapshots/`, prefix `polish-bench-sofa-r3-`):
- `bench-review`, `bench-fresh2` (`.png` and `-overview.png`)
- 1000 px: `bench-xreview-{12,29,34}`, `bench-xfresh2-{3,15,22,43}`, `bench-xpat-10`, `sofa-xreview-{13,17,21,38}`

## Round-2 items

| Item | Seeds | Status | Notes |
|---|---|---|---|
| Steep same-direction diagonal hatching on slats (r2 #1) | review #12, fresh2 #3, #22 | **fixed** | review #12: back and seat grain now runs along the boards. Only gentle waves remain, and there is no brush-stroke hatching. fresh2 #22: the chevron is gone, and the seat and back slats are lengthwise and calm. fresh2 #3: no hatching; the wide back boards show only broad, low-contrast sheen bands. |
| Slats read as separate boards, calm grain | review #29, #34; fresh2 #15 | **fixed / no regression** | review #29 is calm grey oak with a soft figure on the seat planks. review #34 is clean and lengthwise. fresh2 #15 platform: every slat is its own board, with some per-board variation. |
| Wide 2-board backs | fresh2 #43, pat #10 | **improved, residual** | fresh2 #43: the wavy contours now run near-lengthwise and read as plausible flat-sawn figure. pat #10: the lower back board still has a fan of ring contours at about 20–30° (lower-left), and the upper board has a soft diagonal band. This is the core ring figure on a wide face, not the tilt. |
| Wood swirl after core shader change | all bench sheets and closeups | **no regression** | No contour-map swirl anywhere. The higher grain contrast floor keeps the plank tops and slats from looking flat. |
| Sofa cushion inset reverted | review #17, #21, #38 | **as round 1 (no new defect)** | The diff cleanly restores `splitSpan(seatLo, seatHi, …)`. The jagged sliver at the right cushion's front corner against the arm is the same as in rounds 1 and 2. |
| Chaise pillow sausage | review #13 | unchanged (not targeted) | It is still a tall striped cob that dips into the cushion. |

## Remaining issues (ranked, for the backlog)

| # | Item | Problem | Severity | Suspected cause |
|---|---|---|---|---|
| 1 | sofa review #17, #21, #38 | A jagged dark sliver at the front corner where the seat cushion meets the arm, also visible on the base rail below it | minor | The arm's front inner bevel or chamfer cutting into the cushion and base, or shadow acne on that face. Cushion width was ruled out in round 2. |
| 2 | sofa chaise review #13, #25; fresh2 #32 | The head pillow reads as a sausage or egg and dips into the cushion on #13 | minor | Pillow proportions on the chaise (too thick for its size), and it is not lifted by the cushion crown |
| 3 | bench wide 2-board backs: pat #10 (mildly fresh2 #3) | Ring-contour fan or diagonal band on the wide back faces | minor | Core `plain` ring scale is too coarse for wide faces. The tilt fix does not reach this. |
| 4 | bench garden pat3 #10 | Slat-end comb visible under the arm | nit | Carried over from round 1 |

## Best items

- review #29 (grey-oak garden bench, clean slat back)
- review #34 (oak park bench with navy scroll legs, calm lengthwise slats)
- fresh2 #15 (oak platform, separate boards)

Verdict: PASS
