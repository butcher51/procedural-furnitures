# Polish review 1: bench and sofa

Branch `polish-integration` @ a8913f5. Same scenes as rounds 2 and patterns-2: seeds `review` and `fresh2`, items 1–48 per type,
plus bench `pat` 9–12 and `pat3` 9–12. No page errors in any run. The snapshot script picks its own free port (`freePort()`), so
it does not collide with parallel reviewers.

Images (`out/snapshots/`, prefix `polish-bench-sofa-`):
- `bench-review`, `bench-fresh2`, `sofa-review`, `sofa-fresh2` (`.png` sheets and `-overview.png` grids)
- 560 px close-ups: `bench-z{1,9,17,25,33,41}`, `sofa-z{1,9,17,25,33,41}` (all 48 `review` items), `bench-f{1,17,41}`,
  `sofa-f{29,37,45}`, `bench-pat-9`, `bench-pat3-9`
- 1000 px zooms: `bench-x15`, `bench-x24`, `bench-x29`, `bench-xpat3-10`, `bench-xf3`, `bench-xf8`, `sofa-x13`, `sofa-x17`,
  `sofa-x25`, `sofa-x38`. 2000 px: `bench-xx-pat3-10`.

**Verdict: FIX** (small round). All the targeted sofa fixes landed, and so did most of the bench fixes. No blockers, no broken
geometry, no floating parts. One regression from this pass is worth another round: the stronger slat figure on `bold` grain now
draws contour-map swirls that flow across separate boards. Everything else left is minor.

## Bench: targeted items

| Item | Seeds checked | Status | Notes |
|---|---|---|---|
| Backed upholstered on taller legs | review #2, #35; fresh2 #8, #21; pat #11 | **improved** | `legHeight` is now 0.17 m on every backed upholstered item. At 1000 px fresh2 #8 reads as a dining banquette on tapered legs, not a sofa. At grid size review #2 and fresh2 #8 still look a little like armless loveseats because the back runs the full length at sofa height. Minor; acceptable. |
| Rose/green stripes calmer | review #24 | **cannot confirm / gone** | review #24 is now linen bouclé in dusty rose (`fabricPattern.kind = linen`), not stripes. None of the 4 scenes rolls stripes on a bench any more (kinds seen: linen, gingham, dots, ticking, herringbone). So the loud pairing is gone, but the analogous-stripe path was not exercised. The bench pattern for this seed changed between rounds (allowed for bench). |
| Ochre wood less painted | fresh2 #41; review #21 | **fixed** | Honey/tan with visible figure now. |
| Ochre on review #15 | review #15 | **not fixed (different cause)** | #15 is a painted garden bench (`seatMaterial` and `frameMode` = painted, `paintColor #b7893f`). It is still the most saturated mustard on the sheet. This is a paint colour, not wood. Minor. |
| White frame on light slats → black | fresh2 #6, #9, #16 | **fixed** | Black frames on cream slats. Park reads at once. |
| Slat grain scale 2.2, plank grain 0.6 never bold | review #6, #12, #29, #34; fresh2 #3, #22, #43; pat #10 | **regressed (slats)** / fixed (planks) | Slat grain is visible now, but where `grain = bold` (review #29, fresh2 #3) the figure is a wide contour-map swirl. It also continues across neighbouring boards, so the seat reads as one veneer sheet with drawn-on lines rather than separate slats (`bench-x29`, `bench-xf3`). The same look is milder on review #12, #34, fresh2 #22, #43 and pat #10 back slats. Plank tops (review #9, #17, #44, fresh2 #17, #41, #46) look good: soft fibre and no laminate bands. |
| Dotted seam on white back slats | pat3 #10 | **fixed** | No pink dots at 1000 or 2000 px. |
| Garden back casts no shadow | pat3 #10, review #15, #29, #41 | **fine** | The back shadow would fall behind the bench at this camera angle anyway. Nothing looks missing. |
| Hook-like prongs under the right armrest | pat3 #10 (also review #15, #16, #45) | **real, nit** | At 2000 px these are the right ends of the seat slats, plus their contact shadows, seen through the open panel between the armrest and the side apron. They read as a small comb of teeth. There is also a dark wedge where the front slat stops short of the front arm post. Not floating or broken, but untidy. Suspected cause: garden seat slats run past the inner face of the arm post into the arm opening. Ending them at the post inner face, or closing the arm panel with a seat-height side rail, would hide them. |
| Loud dot/ground pairs muted | pat #11, fresh2 #45, #36 | **improved** | pat #11 is mustard with pale sage dots and fresh2 #45 is brick with dark dashes. Both are still the boldest items on their sheets but no longer garish. Minor at most. |
| Wood fibre streak on long tops | review #9, #44; pat #9; fresh2 #17 | **fixed** | Fine lengthwise fibre with no banding. |

## Sofa: targeted items

| Item | Seeds checked | Status | Notes |
|---|---|---|---|
| L sectional: one pillow at the arm end | review #18, #35, #39, #40, #44, #47; fresh2 #12, #36 | **fixed** | Every L sectional puts its pillow next to an arm, never at the seat/return junction. |
| Chaise pillow less edge-on | review #13, #25, #37; fresh2 #30, #32 | **improved** | review #13 now shows a three-quarter face, but it still reads as a tall, narrow, striped corn cob. Its base still dips slightly into the seat cushion (`sofa-x13`). review #25 and fresh2 #32 show the same narrow-sausage look: #25 is a dark grey floral pillow beside a sage head, and fresh2 #32 is egg-shaped. review #37, where the pillow leans on the back, looks good. Minor. |
| Pillows below low backs | fresh2 #45, #9, #10 | **fixed** | Pillow tops sit clearly below the back top. |
| Armless back frame capped | fresh2 #37, #43; review #11 | **fixed** | The frame now rises only a few cm above the loose cushions. No booth look. |
| Roll arms 12 sides | review #19, #23, #26, #41; fresh2 #39, #48 | **fixed** | Smooth at grid and solo size. Faint facets are only visible at 560 px on the big #41 arms. Fine. |
| Loveseat #38 less boxy | review #38 | **improved** | The back now sits a little above the slope-arm tops, but the arms are still nearly at back height and the piece stays a chunky tuxedo loveseat. Minor and acceptable as a style. |

## Regressions and new issues (ranked)

| # | Item | Problem | Severity | Suspected cause |
|---|---|---|---|---|
| 1 | bench review #29, fresh2 #3 (milder on review #12, #34; fresh2 #22, #43; pat #10) | Bold slat figure renders as wide contour-map swirls that flow across neighbouring slats, so the seat reads as one veneer sheet. This is new in this pass. | minor (regression; worth a fix) | Slat grain at scale 2.2 with `grain: bold` amplitude/ring frequency. Lower the figure contrast for slats, or cap slats at `fine`, and offset or rotate the UV per slat (for example a per-board random offset in the slat UVs) so the figure does not line up across boards. |
| 2 | sofa review #17, #21, #38 | On track and slope arms, the front corner of the right seat cushion shows a small sawtooth notch against the arm inner face, which looks like cushion puff clipping into the arm (`sofa-x17`). Not listed in round 2; may be pre-existing. | minor | Seat cushion width plus `cushionPuff` reaches the arm inner plane. Inset the outer cushions by the puff amount. |
| 3 | sofa review #13, #25; fresh2 #32 | Chaise head pillow still reads as a narrow sausage or egg, and on #13 its base dips into the cushion. | minor | Chaise pillow yaw/thickness, and the pivot ignoring cushion crown (unchanged from round 2). |
| 4 | bench pat3 #10, review #15, #16, #45 | Seat slat ends visible as a comb under the right armrest, with a dark wedge at the front arm post. | nit | Garden seat slats extend into the arm opening. |
| 5 | bench review #2, fresh2 #8 | Backed upholstered still looks a little like an armless loveseat at grid size. | nit | Full-length back at sofa height. A lower `backHeight` or a shorter back (`backWidth` less than `seatLength`) would help. |
| 6 | bench review #15 | Saturated mustard paint. | nit | Bench `paintColor` palette entry near #b7893f. Trim saturation. |

No floating parts, poke-through legs or ungrounded items in 192 renders. Overviews for both types read as calm, clear fields.

## Best items

- Bench: review #26 (grey cast-iron scroll park, walnut slats), fresh2 #7 (black scroll frame and arms, mahogany slats),
  fresh2 #42 (dark mahogany garden bench with slats back).
- Sofa: review #46 (sage loveseat, terracotta pillows), review #3 (terracotta midcentury, tapered legs), fresh2 #42 (pale
  frame, teal cushions, splayed wood legs).

Verdict: FIX
