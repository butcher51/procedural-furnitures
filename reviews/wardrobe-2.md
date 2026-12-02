# Wardrobe visual review 2

Branch `wave3-integration` at 3dbfcdf (fix round 1 merged), backlog 5.10. Seeds `snap` (48) and `fresh2` (48) at 320 px. 1000 px solos of snap #6, #8, #11, #15, #17, #18, #19, #23, #24, #29, #36, #41, #48 and fresh2 #4, #10, #13, #17, #20, #24, #38, #46, #47. A ⟳ Look sheet at look 0/1/2 (`r=N.lookK`) for snap #3, #9, #15, #19, #20, #22, #24, #29, #36, #47 and fresh2 #4, #10, #13, #17, #38, #47. The wardrobe grid at 1440×900 and 390×844 for both seeds, and the All view (`snap`, wardrobes at items 21, 34, 35, 40, 43, 91, 114) at 1440×900 and 390×844. No page errors. Invariant sweep `--count 300`: 300/300. Files: `out/snapshots/wardrobe2-*`.

**Verdict: pass.** All four round-1 majors are fixed. Barn and accent fronts are legible, mirrors read as pale glass, the cornice stub is gone and the grain is calmer. Neither the grey barns nor the lighter accents look washed out. What remains is minor and can be deferred: walnut still shows strong figure in `plain` grain, the barn "charcoal" is really a light cool grey, and a few dark painted pieces with matching fronts stay low in detail.

## Scores

| Criterion | Score | Notes |
|---|---|---|
| Recognisable | 5 | Unchanged. All four styles read at once, and the open bays read as wardrobes. |
| Proportions | 5 | Pediments are now narrower and taller crests (snap #19, #38, fresh2 #32). Handles stay at hand height. |
| Construction | 5 | Cornices end flush with the sides (snap #8, #15, #16, fresh2 #2, #10). Barn braces sit on the panels and nothing floats. |
| Variety | 5 | Every style and look still appears. ⟳ Look cycles within the style and keeps the clothes. |
| Colour harmony | 4 | Accent fronts and inserts are now tonal (fresh2 #10, #17, #38, snap #18). Walnut figure and the cool grey barns are the only off notes. |
| Grid read | 5 | Grey barns, pale mirrors and lighter accents give the grid more mid tones. Wardrobes stay inside their cells in the All view. |

## Round-1 issues

| Round-1 issue | Status | Evidence |
|---|---|---|
| Black-on-black barn and dark accent fronts (major) | **fixed** | Barn `metal` fronts now render as a mid grey (`#89898f`), with planks visible and braces in the body wood: snap #48 (Z brace in oak on grey), fresh2 #4 (X brace in greige on grey) and snap #36 look 2. Accents are lifted: snap #18 `#4d5981` on `#232b45` keeps its framed edges and knobs. fresh2 #17 `#509195` on `#3c6c6f` keeps its groove pulls. fresh2 #38 `#a3a574` on `#7c7e51` shows its frames and cut-outs. None look washed out. |
| Bold grain on big faces (major) | **mostly fixed, demoted to minor** | `bold` is gone (snap #20 and fresh2 #21 oak read calm). Walnut in `plain` mode still shows big cathedral swirls on 1.8 m doors (snap #8, #34, fresh2 #32, fresh2 #47 look 1/2), and on snap #24 the barn brace is lost in it. It now reads as figured walnut, not marbled plastic. See new issue 1. |
| Mirror reads as grey paint (major) | **fixed** | Mirrors render as pale cool grey (about `#c4c5c7`), lighter than oak and cream: snap #6, #11, #15, #26, #36, #39, fresh2 #13, #46. With no sheen they read as satin glass, which is fine at grid distance. An optional highlight is listed under new issue 5. |
| Stub under the cornice ends (major) | **fixed** | The cornice is extruded over the body width and ends flush, with no ledge: snap #8, #15, #16, #17, #44, fresh2 #2, #10, #39. |
| Loud mauve inserts, fresh2 #10 (minor) | **fixed** | The inserts are now an analogous teal (`#679a8c`) in a green frame. fresh2 #20 (plum and rose) and All #40 (navy and lavender) are also calm. |
| Horizontal continuous grain on mid-century doors (minor) | **fixed** | `grainMode` is always `classic`. On snap #34 and fresh2 #26 the grain runs vertically. |
| Blank modern slabs and tiny cut-outs (minor) | **fixed** | In 96 items, no modern door has `none`. Cut-outs read clearly (fresh2 #38, #47, snap #46). |
| Insert promised but not shown (minor) | **fixed** | snap #41 now has `insertKind: none` and a plain pink door, and the label agrees. fresh2 #13 shows all three panes as mirror. |
| Short garments in open niches (minor) | **mostly fixed** | snap #41 and fresh2 #24 now hang long coats and dresses that fill the bay. The narrow centre bay of fresh2 #17 still holds short shirts in its top half (new issue 4). |
| Mirror on the inner leaf, snap #6 (minor) | **fixed** | The mirror is now on the outer left door, away from the drawer column. |
| Small, low-contrast steel hardware on dark wood (minor) | **improved, still minor** | The rings are larger, so snap #24 and fresh2 #46 now read. snap #23 still has steel knobs on maroon, and fresh2 #47 look 1 has steel rings on walnut. Both are small and grey on dark (new issue 3). |
| Low-hump pediment (minor) | **fixed** | The pediment spans 0.68 of the width with a 0.10–0.18 rise and reads as a crest (snap #19, #38, fresh2 #32). |

## New and remaining issues

| # | Item | Problem | Severity | Suspected cause and fix |
|---|---|---|---|---|
| 1 | snap #8, #34, fresh2 #32, fresh2 #47 look 1/2 (walnut); snap #24 (barn walnut) | Walnut in `plain` grain still shows large, high-contrast cathedral swirls on 1.8 m doors and sides. On snap #24 the same-wood Z brace almost disappears into the figure. | minor | Grain contrast scales with dark woods. **Fix:** for wardrobes with L(wood) below 0.45, force `fine` or lower the grain amplitude. For barn fronts with `match` finish, darken or lighten the brace by about 0.08 L. |
| 2 | snap #29, #48, fresh2 #4, snap #36 look 2 (barn `metal`) | The label says "charcoal", but the panel renders as a light cool grey (`#89898f`, about L 0.62). It is legible and not washed out. Next to warm oak it reads a little like grey MDF, and the plank-only barn (snap #29, no brace) is a flat grey slab apart from faint plank lines. | minor | `barnFront = shade(black, 0.38)`. **Fix:** use about `+0.28` (L about 0.50) and warm it slightly (a hue near the body wood, chroma about 0.01), or rename it "slate grey". |
| 3 | snap #23 (maroon provincial), snap #29 look 1 (maroon flush), snap #17 (navy cottage body) | Dark paint with `match` fronts: the framed-door edges and cut-outs are faint, and the steel knobs on snap #23 are small grey dots. The accent fix does not apply because the fronts match the body. | minor | **Fix:** when L(paint) is below 0.35 and `frontFinish` is `match`, lift the front 0.05–0.08 L above the body (the same `legible` helper), and prefer brass or white hardware over steel. |
| 4 | fresh2 #17 (H4-3, narrow centre `R` bay) | Short shirts hang in the top half of a 2 m open bay, so the lower half is an empty teal box. | minor | The `TALL_RAIL` bias triples coats and dresses, but shirts still win in narrow bays. **Fix:** for open bays with a clear height of 1.2 m or more, drop kinds shorter than 0.9, or add a floor basket or shoe box when the gap under the hems is over 0.6 m. |
| 5 | fresh2 #13, snap #36, #39 (large mirror panes) | Full-height mirror panes are a flat, even pale grey. They pass as mirrors, but a big three-pane front (fresh2 #13) reads a bit like a whiteboard. | minor | Optional: add a faint diagonal highlight band or a two-stop vertical gradient on mirror panes. |

## Coverage

snap: hinged 17 (mo 6, mc 5, sh 6), sliding 12 (fl 6 incl. 2 with mirror panes, sj 2, bn 4 incl. 2 grey), armoire 14 (cl 8, pr 4, co 2; 1 centre mirror), rack 5.
fresh2: hinged 14, sliding 8 (fl 5 incl. 1 all-mirror, sj 2, bn 1 grey), armoire 15 (1 centre mirror), rack 11.
Accent fronts: snap #4, #9, #18, #33, #38, #46; fresh2 #1, #10, #17, #20, #29, #38, #47. All are legible.

## Best 3

snap #17 (navy cottage armoire with cane panels, brass bars and an arched skirt), fresh2 #10 (green cottage armoire with tonal teal inserts and a cove cornice), snap #48 (grey plank barn wardrobe with an oak Z brace under a black rail).
