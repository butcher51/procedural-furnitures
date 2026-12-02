# Polish visual review 2: stool and table

Branch `polish-integration` @ 7cdf80a. Changes since round 1 (58024e0): c4fac03 "Polish G1 fix 1" (`stool/params.js`, `table/build.js`, `table/params.js`) and the core wood shader change in `src/core/patterns.js` (flame clamp `min(r, 0.1)`, band and zone contrast scaled by figure `uPatP.z`).
Scenes: seeds `review` and `fresh2` (items 1–48 per type), plus 800 px close-ups of every round-1 item and 640 px wood checks on seed `pat`.
Images are in `out/snapshots/`, all with the prefix `polish-stool-table-r2-`: `{stool,table}-{review,fresh2}.png` + `-overview.png`, `table-review-{17,44}`, `table-fresh2-{3,12,17,19,22,32}`, `table-pat-{2,3,5,6}`, `stool-fresh2-93`, `stool-review-242`, `stool-pat-13`.
All snapshot runs exited 0 with no page errors. A param sweep over 900 items per type (seeds review, fresh2 and sweep, 300 each) found 60 diners with seat height at least 0.72, all with `pedestalRing`, and 58 round coffee tables, none with an apron. It also found 86 curved dining tables with aprons.

## Round-1 items

| Item | Status | Evidence |
|---|---|---|
| Oval/squircle dining aprons visible (review #17, #44; fresh2 #3, #17) | **fixed** | All four show a clear apron band under the rim: dark wood on #17, white on #44, sage on fresh2 #3 and black on fresh2 #17. The legs now sit near the rim, so they read as dining tables, not coffee tables. Legs stay inside the top outline and nothing pokes through. |
| Bar-height diners get a ring (fresh2 #93, review #242) | **fixed** | Both now have a pedestal ring with a spoke. The sweep shows 60/60 tall diners with a ring. No RNG drift: the `weightedPick` call is still made before the override. |
| Round coffee tables lose the apron bracket (fresh2 #19, #32) | **fixed** | No dark bracket between the front legs. Only the top, the shelf and the legs remain. The sweep shows 0/58 round coffee tables with an apron. |
| Curved coffee shelves stop overrunning or notching (fresh2 #12, #22, #19, #32) | **fixed** | The shelf is now a fuller squircle (e ≥ 6, pad × 1.4) with the legs passing through it inside the edge on all sides. There is no notching. On #12 and #22 the shelf extends about one leg width past the legs everywhere, which reads as a deliberate legs-through-shelf design, not an overrun. |
| Wood grain on wide tops (table pat #5) | **still good** | Natural flowing grain across the whole top, with no pinstripe and no swirl. |
| Stool slab pinstripe (stool pat #13) | **improved** | The grain is still parallel but less regular, and the darker tone hides it. Fine at grid size. |
| Dark top grain (table pat #2, #3, #6) | **regressed (pat #2)** / not fixed (pat #3, #6) | pat #2 (mahogany trestle) had a clear figure in round 1. It is now a near-flat gradient with soft blotches and reads as painted. pat #3 is still faint. pat #6 is still flat, now with a diagonal light/dark split across the round top. |

## Regressions

| # | Item | Problem | Severity | Suspected parameter |
|---|---|---|---|---|
| R1 | table pat #2 (also flattens pat #3, #6) | Low-figure wood tops lost most of their ring contrast and read as flat paint up close. | minor | `src/core/patterns.js` `patWood`: `contrast = mix(0.6, 1.0, smoothstep(0.2, 0.6, uPatP.z))` scales `band` and `zone` down to 60 % for low-figure woods. Raise the floor to about 0.8, or apply it only above some face size, because the swirl fix was for large faces. Core-owned, not a stool/table generator issue. |

The other wood tops look normal in the sheets: review #12, #17, #22, #36 and fresh2 #4, #7, #12, #22, #25 all still show natural grain. Stool sheets show no change apart from the diner rings. No floating or intersecting parts were found in 192 items.

## New or remaining issues (ranked)

| # | Item | Problem | Severity | Suspected parameter |
|---|---|---|---|---|
| 1 | table pat #2 / #3 / #6 | Dark tops nearly flat (see R1). | minor | Core wood `contrast` floor. |
| 2 | table fresh2 #19, #32 | The round coffee top now sits over a squarish (e = 6) shelf whose corners show at the front. Clean, but the outlines don't match. | minor (taste) | `buildShelf` in `table/build.js`: for `topShape === 'round'` use e = 2 with a radius that clears the legs. |
| 3 | table review #5 vs #7 | Café near-twins (carried over). | minor | Café top/base pick. |
| 4 | table review #10 | Light wood top on an olive painted pedestal (carried over). | minor (taste) | Café `baseMode`. |

## Best items

- Stool: **review #24** (double-ring bar, purple cushion), **fresh2 #27** (pink spool on wood feet), **fresh2 #5** (black bar with green cushion, double ring).
- Table: **fresh2 #3** (dark oval-squircle dining on a sage frame, apron now visible), **fresh2 #25** (oak X-trestle), **review #12** (honey turned-leg dining with H stretcher).
- Overall best three: table fresh2 #3, stool review #24, table fresh2 #25.

All four targeted stool and table fixes landed, with no generator regressions. R1 is a minor core-shader issue to hand to the core owner and does not block stool or table.

Verdict: PASS
