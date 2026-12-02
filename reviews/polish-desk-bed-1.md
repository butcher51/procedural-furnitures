# Polish review 1: desk and bed

Branch `polish-integration` @ a8913f5 (G4 desk/bed polish b75f04d, K2 core knobs 0f36569). Same scenes as `desk-2.md` / `bed-2.md`: seeds `review` (48) and `fresh2` (24) per type, 640 px shadowed solo close-ups (bed review 9-16, 21-28, 39-46, fresh2 1-8, 15-22; desk review 1-8, 33-48, fresh2 9-24), 1100 px solos of bed fresh2 15-17, grid overviews, and a 2,000-seed param sweep. Solo view renders with the PCF soft shadow map, so shadow checks are on real shadowed renders. No page errors.

Output: `out/snapshots/polish-desk-bed-*.png`.

**Verdict: PASS**

## Desk items

| Item | Status | Seeds |
|---|---|---|
| Near-match hardware: brass on dark, black on light | fixed | brass rings/bars/knobs now read on dark wood and black: review #2, #6, #11, #33, #34, #36, #37, #40; fresh2 #1, #3, #12, #24. Black on pale: review #38, #43; fresh2 #10, #17 |
| No inlay with a riser (fresh2 #17) | fixed | fresh2 #17 now plain top, riser + cup clean. Sweep: 0 / 2,000 riser desks with inlay |
| Panel desks get drawers 70 % | fixed (63 % effective) | 2,000-seed sweep: 187 / 295 panel desks have a pedestal box; the rest fail the knee-room limit. With drawers: review #14, #43; fresh2 #16, #18. These two scenes were unlucky (4 / 12) |
| Core knobs rounder, short-door knobs higher | fine, no regression | review #3, #4, #45; fresh2 #10, #17. Knobs read as round mushrooms; nothing clips the drawer edge |

## Bed items

| Item | Status | Seeds |
|---|---|---|
| Upper bunk casts no shadow slab on the backdrop | fixed | review #10, #12, #25, #30, #39, #44; fresh2 #2, #3, #4, #7, #15, #17, #19, #21. Remaining shadows are the expected ones (upper deck band on the lower bedding, lower pillow silhouette on the wall). Bunks still sit firmly on the floor |
| Four-poster head-post band and canopy stripes | fixed | review #5, #7, #11, #15, #21, #24, #46; fresh2 #5, #16, #20, #24. Bedding is evenly lit. The head posts have no ground shadow, but they stand behind the headboard and still look anchored |
| All-pale beds fade (fresh2 #22, #9, review #43) | improved, not fixed | fresh2 #22 duvet `#b2bdb9` sits at the 0.72 cap on pale-wood `#bfad91` and still fades. fresh2 #9 upholstery `#afaea1` is barely darker. review #43 maple frame capped to `#bfb191` and reads a bit firmer |
| Busy duvet/upholstery pairs (review #42, #14) | improved | #14 upholstery is now a quiet grey-mauve `#796d7d`, fine. #42 upholstery is muted to `#9b7d97`, but the saturated cyan duvet `#7cbbc1` still makes a loud pair |
| White four-posters turn grey | mild regression | fresh2 #6 now `#b4b49c`, which reads khaki/sage, not grey or white. Sweep: 16 of 17 white four-posters get this exact hex, so the jitter is lost and every one is identical |

## New / remaining issues (ranked)

| # | Seed | Problem | Severity | Suspected parameter |
|---|---|---|---|---|
| 1 | bed fresh2 #6 (any white four-poster, ~6 % of four-posters) | White frame darkened to a khaki `#b4b49c`. Reads as a muddy sage paint, not "grey". All white four-posters are identical | minor | `bed/params.js` `finishParams`: `noPaler(swatch(FRAME_COLORS.white jittered), MAX_FRAME_LIGHTNESS)`. Shading the warm off-white keeps its yellow saturation at lower lightness, and the jitter is lost. Use a neutral warm-grey or keep white |
| 2 | bed fresh2 #22, #9; review #43 | All-pale beds still fade on the floor | minor | `MAX_DUVET_LIGHTNESS` 0.72 / `MAX_UPHOLSTERY_LIGHTNESS` 0.66 barely bite. Pale wood/plinth (`frameColor` wood path) is not contrasted against the duvet |
| 3 | bed review #42 | Saturated cyan duvet against mauve upholstery | minor | `quietBeside` mutes only the upholstery. Duvet `#7cbbc1` from the `muted` mood is still high-chroma |
| 4 | desk review #10, #20, #26; fresh2 #5, #9, #19, #23 | Drawer-less panel desks read as tables or consoles | minor (by design) | `panelBase` `u.layout >= 0.7 \|\| room < 0.3` |
| 5 | desk fresh2 #21, #15; review #36, #37 | Small metal or brass knobs on mid/dark wood are dot-sized at grid distance. Metal `#a7abb0` on `#6b4a37` passes the 0.2 lightness test but is faint | minor | `generateFinish` hardware contrast threshold. Knob size in core handles |

No blockers or majors. No regression in the floor shadows, construction or silhouettes.

## Best-looking

- Desk: fresh2 #14 (white double pedestal, cognac leather inlay, brass bars), review #7 (cherry pedestal, leather top, pen cup), fresh2 #16 (green panel with riser and brass drawer).
- Bed: review #23 (dark upholstered wingback, olive polka duvet), fresh2 #5 (walnut canopy, ticking stripe, sage accent pillow), review #46 (turned four-poster, indigo dot duvet).
