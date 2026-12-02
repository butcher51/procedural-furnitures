# Polish review 2: bed (desk regression check)

Branch `polish-integration` @ 7cdf80a. Changes since round 1: `bed/params.js` (white four-posters keep white, `MAX_DUVET_LIGHTNESS` 0.66, `MAX_UPHOLSTERY_LIGHTNESS` 0.6, louder side of a clashing duvet/upholstery pair gets muted) and `core/patterns.js` (wood flame warp capped, figure-scaled grain contrast). Scenes: bed `review` (48) and `fresh2` (24), 640 px solos of bed fresh2 1-8, 19-24 and review 9-16, 41-48, grid overview, desk `review` (48). Param dump of the flagged seeds and a 2,000-seed sweep of white four-posters. No page errors.

Output: `out/snapshots/polish-desk-bed-r2-*.png`.

**Verdict: PASS**

## Round 1 items

| Item | Status | Seeds / evidence |
|---|---|---|
| White four-posters khaki `#b4b49c` | fixed | fresh2 #6 is `#e9e9e2`, reads clean white with a white headboard. Sweep: 17 white four-posters, 2 hexes (`#e9e9e2`, `#e8e8e1`), same as other white frames, so nothing lost |
| review #42 loud cyan duvet on mauve | fixed | duvet now `#91aaac`, a dusty teal; with `#9b7d97` upholstery it reads as a calm pastel pair |
| All-pale beds fade (fresh2 #22, #9; review #43) | improved | fresh2 #22 duvet `#a1afa9` now separates from the pale-wood plinth and the floor; still a low-contrast bed but acceptable. fresh2 #9 (`#ac948f` duvet on `#a19f91` upholstery) reads as a soft mauve-on-greige bed, fine. review #43 (maple four-poster `#bfb191`, lavender-grey duvet) remains the palest bed in the scene |
| Bunk shadow slab | still fixed | fresh2 #2, #3, #4, #7, #19, #21; review #10, #12, #44. Only the expected lower-pillow silhouette on the wall and the upper-deck band on the lower bedding |
| Four-poster head-post band / canopy stripes | still fixed | fresh2 #5, #6, #20, #24; review #11, #15, #43, #46. Bedding is evenly lit |
| Wood frames after core wood-shader change | fine | fresh2 #1, #5, #21, #24; review #9, #10, #26, #46 show calm, legible grain. No flame swirls or blotches; dark walnut and pale maple both read as wood |
| Desk regression | none | desk review 1-48: tops read as wood with calmer grain, hardware contrast and drawers as in round 1, no floating or clipping |

## New / remaining issues (ranked)

| # | Seed | Problem | Severity | Suspected parameter |
|---|---|---|---|---|
| 1 | bed review #47 | Saturated teal check duvet `#43837b` on dusty-pink upholstery `#a3908f` still makes a loud pair. The clash rule skips it because the upholstery saturation is below 0.1 | minor | `bed/params.js` `clashes`: `a.s > 0.1 && b.s > 0.1` ignores a near-neutral but warm-tinted upholstery. Could test only the louder side |
| 2 | bed review #48 | Pale lime duvet fold on mauve upholstery, a bit sweet | minor | Same pair logic; the secondary/fold colour (`harmoniousSecondary`) is not checked against upholstery |
| 3 | bed review #43 | Pale maple four-poster with lavender-grey duvet still fades at grid distance | minor | Wood frame path is not contrasted against the duvet (`MAX_FRAME_LIGHTNESS` only applies to painted bases) |
| 4 | desk (from round 1) | Drawer-less panel desks read as consoles (review #10, #20, #26); small knobs on mid wood faint | minor (by design) | unchanged, see round 1 |

No blockers or majors. Nothing regressed.

## Best-looking

- Bed: fresh2 #5 (walnut canopy, ticking stripe, sage pillow), fresh2 #6 (white canopy, slate stripe duvet, teal throw), review #46 (turned four-poster, indigo dot duvet).
- Desk: review #7 (cherry pedestal, leather top), review #21 (green double pedestal, cream drawers), review #23 (navy top, riser, light frame).
