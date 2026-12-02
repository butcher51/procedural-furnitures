# Polish review 1: lamp, rug, app evening and header

Branch `polish-integration` at a8913f5. Lamp, rug and app sources are unchanged up to b5663a2 (commits that landed during the review touch only bed, wardrobe, wood grain and other reviews). Same seeds and scenes as `reviews/lamp-2.md`, `reviews/rug-3.md` and `reviews/u1-2.md`.

What I captured, all in `out/snapshots/polish-lamp-rug-*`:

- Contact sheets at 320 px, plus the desktop and phone grid, for lamp `snap`, lamp `fresh2`, rug `snap` and rug `fresh2`.
- Lamp solos at 900 px, day and evening: snap #1–#5, #7–#10, #12, #15, #28, #47 and fresh2 #4, #14, #20, #26, #28.
- The evening All view, lamp 2.
- Rug solos at 900 px with the panel hidden: snap #2, #9, #19, #27, #29, #33, #36, #48 and fresh2 #13, #15, #23, #29, #32, #45, #46, #48.
- Desktop (1440×900) and phone (390×844 @2x) headers for lamp, plant, rug, chair, sofa, table and bed.

For comparison I rendered the same shots from a `main` worktree (`polish-lamp-rug-base-*`, same app camera). I measured pixels in fixed patches. There were no page errors.

Tests: 599 of 600 pass. The one failure is `bed params and merged geometry match the wave-2 hashes`: 266 bed items changed. It comes from bed commits 9ece96f and 2ca29d5, which landed after the digest regeneration, so it is not a lamp, rug or app problem. The bed stream must regenerate the digest. The invariant sweeps pass: lamp 200/200, rug 200/200.

**Verdict: FIX.** The arc, the pale-body plinths, the serged band, the lattices, the evening plinth light and the header are fixed with no regressions. Two of the targeted items still fail:
- In the evening theme, warm-white torchiere bowls are still pure white.
- fresh2 #45 still cuts dots at the rug edge, because the spacing-only fit cannot work in general.

The shag fan is weaker but still visible on fresh2 #13 at solo size. A short lamp and rug round should close all three.

## Items

| Item | Status | Evidence |
|---|---|---|
| Lamp: the arc tube is one curve into the socket with no kink | **fixed** | snap #5, #9, #10, #47 and fresh2 #14: the tube now rolls smoothly from the apex into a vertical drop into the socket cap. The straight segment and the kink are gone (compare `polish-lamp-rug-base-lamp-snap-5.png`). A very faint shallow S remains just after the apex (snap #47, fresh2 #14), but it reads as a natural sag. |
| Lamp: the torchiere bowl interior is cream, not flat white (day) | **fixed** | snap #3 bowl patch: pure-white pixels fell from 86 % to 2 %, mean 247/246/229 (warm cream). snap #2 is 0 % white (252/251/195). snap #8 and #15 are cream too. |
| Lamp: the torchiere bowl interior in evening | **not fixed** | The snap #3 evening bowl patch is 92.6 % pure white, the same as on main. snap #8 is 46 %, snap #15 is 74 % (0 % in day), and fresh2 #26 (2850 K) is also white. Only the candle-temperature snap #2 (2350 K) stays cream in evening (0 %, was 92 % on main). In the evening grid the torchieres read as white discs. See issue 1. |
| Lamp: pale bodies no longer stand on charcoal plinths | **fixed** | snap #7: the pale ginger jar now stands on a tan speckled-stone plinth under the terracotta coolie. It is harmonious and no longer a heavy block. There are no charcoal plinths under pale bodies in either seed. |
| Rug: shag fan at solo size | **improved, not fixed** | At the same camera as main, the streaks near the long-axis foci are weaker on snap #19, snap #29 and fresh2 #46. fresh2 #13 (plain grey shag, no serging) still shows a clear radial fan toward both short ends at 900 px (`polish-lamp-rug-rug-fresh2-13-solo.png` against `polish-lamp-rug-base-rug-fresh2-13-solo.png`). Note that rug-3 called #13 clean only because the old solo camera was lower. The fan is invisible in the contact sheet and the grid. See issue 3. |
| Rug: the serged shag band looks like a tray | **fixed** | The serge band is now a shade close to the pile (trim −0.1). On snap #19, #29 and fresh2 #46 the edge reads as a soft rolled hem, not a pad in a darker tray (compare the base shots). |
| Rug: dot grids end on whole dots (fresh2 #45) | **partly** | The long edges of fresh2 #45 now end on whole dots, but both short edges still cut every dot: about one third of each edge dot is missing on the front-right edge, with slivers along the back-left edge (`polish-lamp-rug-crop-fresh2-45-right.png`, `-edge.png`). A param check over 17 dot rugs (snap, fresh2 and `dist-1…400`) found 4 with negative edge clearance after the fit, including fresh2-45 (x clearance −0.089 cell). snap #9 (round) and snap #2 (oval with a border) are fine. See issue 2. |
| Rug: lattices are coarser and hold at grid distance | **fixed** | In the far rows of the desktop grid, the tan lattice that read as plain on main now shows its lattice (`polish-lamp-rug-crop-rug-snap-far-new.png` against `-old.png`). The nearer lattices (snap #16, #28, #33, #48; fresh2 #15, #32, #36, #41) are crisp and not busy. |
| App: evening plinth tops behind table lamps no longer clip to white | **fixed** | snap #1 in evening: in the plinth-top region (230×90), pure white fell from 57 % to 8.6 %, and the 31×31 back-corner patch from 49 % to 0.7 %. On snap #4, whole-frame pure white fell from 5,465 px to 384 px. The plinth top is now a warm cream gradient. What remains is a small bright ring at the column foot, which reads as lamp light. |
| App: lamps still glow in evening | **yes** | Globes (snap #9, #12, #24, #30, #38) are cream dots, drums glow from inside, and the light pools are still visible in the evening grid (`polish-lamp-rug-lamp-snap-grid-eve.png`). |
| App: header subtitle shows the style label | **fixed** | Desktop and phone show "Lamp 1 · Table lamp", "Lamp 3 · Floor lamp", "Plant 6 · Snake plant" and "Plant 3 · Monstera". The long labels "Sofa 4 · sectional (chaise right)" and "Bed 39 · bunk (ladder right)" fit on one line on the phone in grid and solo views. |

## New and remaining issues, ranked

| # | Item | Problem | Severity | Suspected cause and fix |
|---|---|---|---|---|
| 1 | Lamp snap #3, #8, #15; fresh2 #26 (evening torchieres at about 2600 K and above) | The bowl interior clips to pure white in evening. Day is fixed. | minor (targeted item) | The torchiere `lightSources` point sits inside the bowl (`layout.light = [0, origin + shadeHeight/2, 0]`), so the evening `lampCandela` 2.4 lights the inner surface from a few centimetres away. `BOWL_COLOUR_SCALE` 0.25 is not enough at that range, while the emissive alone is capped at 0.9. **Fix:** for the bowl shade, move the light point above the rim (for example rim + 0.15 m, which also suits an uplighter), or make the bowl interior colour black so that only the emissive tints it. |
| 2 | Rug fresh2 #45 and about 1 in 4 dot rugs (`dist` sample) | Dots are still cut along one axis. | minor (targeted item) | `fitDotSpacing` only varies the spacing (plus or minus 15 %) with the phase fixed by `patternSeed`. Both edges can only clear when `2·half/s` is close to an integer and the phase also lines up, which a spacing search alone often cannot reach for large dots (r = 0.295 of the cell on #45). **Fix:** fit the phase as well. Either pass an origin offset to the dots pattern, or choose `s = 2·half / round(2·half/s0)` per axis and offset the pattern so that a cell boundary sits on the edge. Otherwise shrink `size` when the best clearance is still negative. Add a unit check that dot rugs without a border have clearance of at least 0. |
| 3 | Rug fresh2 #13 (also faint on snap #19, #29 and fresh2 #46) | A radial fan of streaks toward the short ends at solo size. It is weaker than on main but still clear on the plain grey shag. | minor | `FOCUS_FADE` 0.75 fades the noise amplitude, but the streaks come from long thin triangles where the inset rings collapse toward the medial-axis ends. Lower the amplitude more there (fade to about 0 near the inner ring ends) or stop the ring series earlier and fill the centre plateau with a regular grid (rug-3 option F). Smooth normals on the shag top would also hide it. |
| 4 | Header subtitles across types | The case is mixed: "Table lamp", "Snake plant", "Shaker" and "Sliding" are capitalised, while "curvy", "bound", "café (bar)" and "sectional (chaise left)" are lower case. | minor (cosmetic) | The subtitle now takes the first Style row from `describe`, and the types label it differently. Either capitalise the first letter in `panel.js`, or align the `describe` style labels in the generator streams. |
| 5 | Lamp snap #10, All lamp 2 | The top disc of the drum shade is pure white (deferred since u1-2, unchanged). | minor (deferred) | Same remedy as issue 1 for the drum top disc. |

No regressions were found in table, task, pendant, tripod or pole lamps, or in Persian, kilim, braided, bound or modern rugs. The desktop and phone grids for both types are unchanged apart from the intended fixes.

## Best 3

lamp snap #10 (mauve drum on a black arc that now flows into the socket in one curve), lamp snap #7 (terracotta coolie over a pale ginger jar on tan stone, the old charcoal-plinth case), rug snap #22 (braided stadium oval in blue, sand and dark brown).
