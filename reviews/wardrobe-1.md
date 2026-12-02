# Wardrobe visual review 1

Branch `wave3-integration` (backlog 5.10), seeds `snap` (48) and `fresh2` (48) at 320 px, the same 96 items again at 600 px, 1000 px solos of snap #2, #8, #15, #19, #20, #21 and fresh2 #4, #17, a ⟳ Look sheet (snap #3, #9, #15, #19, #20, #22, #36, #47 at look 0/1/2 via `r=N.lookK`), the wardrobe grid at 1440×900 and 390×844, and the All view (`snap`, wardrobes at items 21, 34, 35, 40, 43, 91, 114) at 1440×900 and 390×844. No page errors. Invariant sweep `--count 300`: 300/300. Report by the visual-reviewer agent.

**Verdict: needs fixes.** No blockers. Three major issues, two of which bring back deferred cabinet issues the spec was meant to avoid: black-on-black and dark-on-dark fronts lose all detail, bold grain swirls across 2 m doors, and mirrors render as flat mid-grey paint. A fourth major issue is a stub that sticks out under the cornice ends on most crowned pieces. Everything else is polish: silhouettes, handle height, sliding overlap, the barn rail and the garments work.

## Scores

| Criterion | Score | Notes |
|---|---|---|
| Recognisable | 5 | All four silhouettes read at once. Racks read as clothes rails, open niches and slid-aside panels read as wardrobes, not shelves (the deferred "open pieces read as shelves" issue does not come back). |
| Proportions | 4 | Heights, widths and door columns look right. Handles sit at hand height (0.95–1.15 m) on every tall door. Long bars on modern doors (snap #9, fresh2 #6) look right. Pediments are low humps (snap #19, #38). |
| Construction | 4 | Nothing floats or pokes through. Sliding panels overlap with a visible step (snap #2, #5), barn straps hang from the rail, hooks meet the rail. Cornice ends leave a stray stub (see the cornice issue). |
| Variety | 5 | Every style and all 13 looks appear across the two seeds. ⟳ Look cycles each style's other looks and keeps the clothes. |
| Colour harmony | 4 | Mostly calm wood, sage, cream, terracotta and navy. Dark accent fronts on dark paint and black barn fronts are the exceptions, plus one loud pairing (fresh2 #10). |
| Grid read | 4 | A dense field of tall boxes, with racks and crowned armoires as accents. Sliding and hinged pieces look alike at grid distance, which is acceptable. In the All view, wardrobes are the tallest items but stay inside their cells. |

## Issues

| Item | Problem | Severity | Suspected cause and fix |
|---|---|---|---|
| fresh2 #4, snap #36 look 2 (barn); snap #18, fresh2 #17, #38 (hinged accent) | **Black-on-black is back.** Barn panels with `frontFinish: metal` become `#2a2a2c`: the planks, the X/Z brace and the straps vanish into one black slab (25 % of barn seeds, 29/118 in a 2,000-seed sweep). Hinged `accent` fronts on dark paint are darker still (snap #18 `#1f263d` on `#232b45`, fresh2 #17 `#203a3c` on `#3c6c6f`, fresh2 #38 `#45462d` on `#7c7e51`). The framed-door edges and groove pulls disappear, and only white knobs remain. | **major** | `finish`: for `bn`, map `frontFinish: metal` to a painted mid tone (charcoal-grey L ≥ 0.40, barn red, sage), or keep it and build the brace and straps in the body wood so they contrast. For `accent` fronts, require `L(front) ≥ 0.35` and `abs(L(front) − L(body)) ≥ 0.08`, or lighten the accent when the paint is already dark (L < 0.45). |
| snap #8 (walnut), snap #24 (barn walnut), snap #20 (oak, milder) | **Bold grain on big faces is back.** Large high-contrast swirls run over two 1.8 m doors and the sides. At 320 px snap #8 reads as marbled plastic. Bold is still 8 % of wood seeds (75/894 in a 2,000-seed sweep). | **major** | `grain` pick `{fine .25, plain .65, bold .10}`. **Fix:** drop `bold` for the wardrobe (`{fine .3, plain .7}`), or map bold → plain for any face over about 0.5 m². Walnut is the worst. |
| snap #6, #11, #15, #26, #36, #39; fresh2 #46 | **Mirror reads as grey paint.** The params colour is a pale `#c0c3c7`–`#c8cbce`, but it renders as a flat mid grey (about `#8f9092`), darker than the cream and oak around it and with no sheen, so it looks like a grey panel or frosted glass. It is not dark, but it is not a mirror yet. | **major** | `materials.mirror` uses `metalness 0.35` with no environment map, so it loses about a third of its diffuse light. **Fix:** set `metalness` to 0–0.05 and `roughness` to about 0.2, and raise `mirrorColor` to `shade(metal, +0.25)` (target render L about 0.80, a little cooler than the body). Optionally add a faint diagonal highlight band (a two-stop `pattern` or a second pale strip) to sell the reflection. Recheck in the evening theme. |
| snap #8, #15, #16, #17, #23, #44; fresh2 #2, #33, #39, #42 (every `stepped` and most `cove` cornices) | **A stub sticks out below the cornice ends.** At the right end of the cornice, a short ledge pokes out past the side panel. It reads as a stray cleat even at 320 px. The profile is extruded straight across `width + 2·crownProjection` with its steps only on the front, so the ends are sawn off and the lower step overhangs the side as a short ledge. | **major** | `crown.js` `buildCornice`. **Fix:** add mitred side returns (extrude the same profile along z for each end, `depth` long, with the moulding facing outward), or build the cornice as three pieces (front plus two returns). The cheap version is to extrude only over `p.width`, cap the ends flush with the sides and keep the projection on the front only. |
| fresh2 #10 | A loud pairing: mauve accent inserts in a bottle-green frame on a green body, with tiny wood knobs. | minor | `co` insert `accent` uses `accentColor(paint)` with no hue limit. **Fix:** for insert accents, draw from `harmoniousSecondary(paint)` or a muted neutral (cane, linen, cream). |
| snap #34, fresh2 #26, snap #47 look 2 (midcentury) | The grain runs **horizontally** across tall doors, so the doors read as stacked planks or bands. | minor | `grainMode: continuous` seems to lay one x-grain map across the whole face. **Fix:** for wardrobes, run continuous grain along y (one tall board split by the door gaps), or use `classic` for door faces taller than 1.2 m. |
| snap #33, fresh2 #22, #29, #47 (modern, `doorHandle: none`); snap #37, fresh2 #7 (tiny cut-outs) | Plain slab wardrobes with no visible pull read as blank boxes (fresh2 #47 is a pink rectangle). They are acceptable as "push to open" but dead at grid distance. | minor | `mo` handles `none .15`. **Fix:** lower `none` to about 0.05, or give `none` doors a visible 4 mm shadow gap or a top-edge finger groove. Make sliding cut-outs at least 0.14 × 0.035. |
| snap #41 (mc cane), fresh2 #13 (flush mirror) | The look promises an insert that never shows. snap #41 has `insertKind: cane`, but the insert role folds into the pink front because `decor` (garments) takes the fourth slot. fresh2 #13 rolls `insertKind: mirror` with `paneSplit [1]`, so `paneMaterials ["front"]` and the panels are plain birch. The panel label still reports cane or mirror. | minor | **Fix:** when `interiorVisible`, drop the insert to `none` in `fronts` (so params, label and render agree). For `fl` with a mirror and one pane, force the single pane to `insert`, or reroll `paneSplit` to 2–3 panes. |
| fresh2 #17, #24, snap #3 (hinged `R` bays) | The open niche holds 3–5 short garments in its top third, so most of the bay is an empty box. In fresh2 #17 the dark accent doors make the bay the only lit area. | minor | Short kinds plus capsule density. **Fix:** in `R` bays, bias kinds toward coats and dresses (length ≥ 0.95) or add a floor item (shoe box or basket) when the clear height under the hems is over 0.6 m. |
| snap #6 | The mirror is on the pair's inner leaf, next to the drawer column, not on the outermost single door as the spec says. | minor | `mirrorIndex` for H3-2 picks the leaf next to the drawer column. **Fix:** when the drawer column is on the right, use the leftmost door. |
| snap #24, #23, fresh2 #20 | Steel rings and knobs on walnut, maroon or plum are tiny and low-contrast (snap #24's rings almost vanish). This is the deferred "hardware contrast" family, in a milder form. | minor | The contrast rule passes because L differs, but the parts are only about 4 cm. **Fix:** for `ring`, raise `ringDiameter` to 0.050–0.065 on doors taller than 1.5 m; prefer black or brass over steel on mid-dark woods. |
| snap #19, #23, #38, fresh2 #32 (pediment) | The arched pediment is a low smooth hump (rise 0.06–0.15 over 0.8 of the width) and reads as a loaf or bread-bin lid. | minor | `pedimentRise` range. **Fix:** narrow it to 0.6–0.7 of the width and raise the rise to 0.10–0.18, or add a thin 0.015 moulding strip along the arch edge so it reads as a crest. |

Checked and fine:
- **Handles.** Door handles sit at 0.95–1.15 m on every full-height door. Top-row doors put the handle at their bottom (snap #31, fresh2 #18). Long bars look right on modern doors.
- **Knobs.** Knobs are 32–42 mm, so the deferred "lumpy knobs" issue does not come back.
- **Sliding.** Panels overlap with a visible step. The slid panel reveals a strip of garments (snap #2, #14, #30, fresh2 #8, #9, #34, #44).
- **Barn.** The rail sits on the face above the doors, with two straps per door. Z and X braces work (snap #20, #29, #48).
- **Armoires.** Cornices, bun feet, notched and arched skirts all work. The mirrored centre door on 3-door armoires works (snap #15, fresh2 #46).
- **Racks.** Tube (bar feet and casters), A-frame with a slatted shelf, pipe (plank and flanges, with a shelf) and turned posts with finials and cross feet all work.
- **Garments.** They read as clothes on hangers: shoulder and collar steps, hooks into the rail, muted tonal colours and folded stacks or boxes on the shelves.
- **Bases.** Pale bases do not fade (snap #12 birch bracket feet under cream).
- **Phone view.** The phone grid and bottom sheet are fine.
- **Look ⟳.** It cycles within the style and keeps the clothes and the rail.

## Coverage

snap: hinged 17 (mo 6, mc 5, sh 6; H2-3/H3-3/H4-3 bays 6, top row 1), sliding 12 (fl 6 incl. 1 open and 2 mirror panes, sj 2 both open, bn 4), armoire 14 (cl 8, pr 4, co 2; 1 centre mirror), rack 5 (tb 2, af 2, pp 1).
fresh2: hinged 14, sliding 8 (fl 5, sj 2, bn 1), armoire 15 (cl 7, pr 3, co 5; 1 centre mirror), rack 11 (tb 3, af 2, pp 3, tn 3).

## Best 3

snap #25 (black pipe rack on a walnut plank, boutique rail with boxes on the shelf), fresh2 #9 (honey shoji with one panel slid aside over a strip of clothes), snap #13 (cherry mid-century wardrobe with cane doors on splayed legs).
