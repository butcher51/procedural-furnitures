# Lamp visual review 2

Branch `wave3-integration` at 1db0229 (lamp fix round 1 merged, backlog 5.10). Seeds `snap` (48) and `fresh2` (48), 400 px solos, 900 px solos of snap #3, #5, #7, #9, #18, #26, #45 and fresh2 #3, #14, #20, #22, #33, #36, #43, a 700 px solo of fresh2 #51, grid overviews at 1440×900 and 390×844 for both seeds, and the All view (`snap`, desktop and phone). No page errors. Task-arm angles were also checked with a 3,000-seed param sweep (n = 489 task lamps) and per item for both grids. Report by the visual-reviewer agent.

**Verdict: pass.** The major task-lamp issue is fixed: every task lamp in both seeds shows a clear elbow and a turned head. Only minor issues remain, and they can be deferred.

## Scores

| Criterion | Score | Notes |
|---|---|---|
| Recognisable | 5 | All task lamps now read as balanced-arm lamps (snap #4, #17, #18, #36, #43, #46; fresh2 #13, #17, #24, #33, #44, #51). |
| Proportions | 4 | Coolie and jar cases are calmer. The arc end has a sharp bend near the shade. |
| Construction | 4 | Nothing floats or pokes through. The arc tube is smooth up to the apex but ends in a straight segment and a kink. |
| Variety | 5 | Unchanged: all styles, forms and bodies. |
| Colour harmony | 5 | The cited pairs are now harmonious. Plinths are pale, and wood plinths are gone. |
| Grid read | 4 | Pale gantries remove the black cage. Plinths recede. Arcs and tall floor lamps now lead the silhouette. |

## Round-1 issues

| Round-1 item | Status | Evidence |
|---|---|---|
| Task arm collapses into a vertical stick (major) | **fixed** | Every task lamp in both grids shows the zig-zag in profile. `armYaw` is now −25…+5°. snap #18 (the round-1 worst case) now reads as an Anglepoise lamp. |
| Arc tube faceted, crease at apex | **partly** | The rise and apex are smooth now. After the apex the tube sags slightly (a mild S) and ends in a straight diagonal into a visible kink at the end stem (snap #5, #9, fresh2 #14, #28). See new issue 1. |
| Thin disc bases look tippy | **fixed** | fresh2 #14, snap #40: the discs are thicker with a bevelled edge and read as heavy. |
| Pendant gantry dominates (black) | **fixed** | Most gantries are putty or cream (snap #6, #12, #22–24, #34, #45; fresh2 #5, #6, #8, #16, #21, #43, #46). A few metal-grey ones remain (snap #27, fresh2 #31) and are fine. fresh2 #43: the bare bulb now reads clearly. |
| Charcoal and wood plinths too heavy | **fixed** | Wood is gone. Tan plinths are speckled stone (fresh2 #27, #33, #36). Charcoal is at 5 % (snap #7 is the only one in 96 items). |
| Task lamp small on a tall plinth | **fixed** (acceptable) | With the arm opened out, the lamp fills the top third of the frame (snap #18, fresh2 #33). |
| snap #26 parasol coolie | **fixed** | The coolie is taller and sits on a tapered gourd body. It now reads as a lamp. |
| fresh2 #36 small jar under large shade | **partly** (acceptable) | The neck now rises into the shade, so the lamp is connected and less top-heavy. The jar is still small for the pleated drum, but it reads as a design choice. |
| Glow clips to flat white | **partly** | Globes and bulbs now show a warm cream tint (snap #9, #24, #30, #38; fresh2 #6, #39, #42, #43). The fresh2 #20 torchiere bowl is tinted. The snap #3 torchiere bowl interior (also #8, #15) is still a flat pure-white ellipse. See new issue 2. |
| Loud colour pairs (fresh2 #3, #22, snap #45) | **fixed** | fresh2 #3: plum body under a blush pleated shade on grey stone, harmonious. fresh2 #22: muted khaki drum on an olive column on a pale plinth, harmonious. snap #45: the red cord is gone. A white cord on a white dome on a pale gantry is quiet but fine. |

## Spec deviations

| Deviation | Judgement |
|---|---|
| Task `upperAngle` rolled 20…40° | **Accept.** The solved value is 20–47° (p50 30°, 7 of 489 above 40° after the fit loop). The elbows look natural. |
| Task `lowerTilt` rolled +5…+25° | **Accept the look, fix the spec or the readout.** The stand-fit loop (`layout.js` lines 138–140) lowers the tilt in 5° steps until the arm fits the plinth. After solving, the tilt is p10 −22°, p50 −6°, p90 +7°, min −35°. 71 % of task lamps end below 0° and 84 % below +5°, so the rolled range is mostly overridden. Visually this is fine: fresh2 #51 (−21°) and snap #18 (−11°) look like a real balanced-arm lamp leaning back. Update the spec to say the lower arm may lean back to about −35° when fitting the stand. The panel readout "lower tilt −1°" (snap #61) is correct. |

## New and remaining issues

| # | Item | Problem | Severity | Suspected cause and fix |
|---|---|---|---|---|
| 1 | snap #5, #9, #10, #28, #47, fresh2 #4, #14, #28 (arc) | After a smooth apex the tube sags slightly, then runs straight into a sharp kink where it meets the end stem. The kink is clearly visible at 900 px and faint in the grid. | minor | The last control point sits too far below the apex line, or the end stem is attached at an angle and not tangent. **Fix:** end the tube on a horizontal or slightly downward tangent at `0.95·reach`, and start the end stem vertical from that point with a small fillet. Alternatively add one more control point so the curve rolls smoothly into the drop. Remove the post-apex dip by keeping the control heights monotonic after the apex. |
| 2 | snap #3, #8, #15 (torchiere) | The bowl interior is still a flat pure-white ellipse in the day theme. fresh2 #20 and #26 show the warm tint. | minor | The intensity cap keeps the brightest channel ≤ 1.0, but a near-white `glowColor` (high K) plus the diffuse lit colour still saturates. **Fix:** for the torchiere inner surface, use an intensity of about 0.7 × cap, or set the inner `color` to a darker warm grey so only the emissive carries the tint. Recheck in the evening theme. |
| 3 | snap #7 | A charcoal plinth under a pale body and a terracotta coolie is the only heavy block in the snap grid. | minor (deferrable) | Charcoal at 0.05 is acceptable. Optionally exclude charcoal when the body is pale, for contrast in the other direction. |
| 4 | Spec (`specs/lamp.md`) | The task `lowerTilt` range no longer matches the generated values (see Spec deviations). | minor (docs) | Document the fit-loop lean-back, or change the loop to shorten `lowerArm` before tilting past 0°. |

Checked and fine: harps, spiders and finials on table and floor shades; task arm hinges, head yokes and bases; tripod hubs; pendant cords, canopies and bulb sockets centred on the crossbar; arc stems enter the socket cap; cross and disc feet sit on the floor. In the All view (snap, desktop and phone), lamps on pale plinths blend in with the furniture and stay inside their cells. The phone grid and bottom sheet ("Lamp 61 · task") render correctly. No regressions were found in table, floor, tripod or pendant styles.

## Coverage

snap: table classic 7, mushroom 1, globe 2; floor pole 2, tripod 7, torchiere 4; task 6; arc 9; pendant 10.
fresh2: table classic 13, mushroom 2, globe 3; floor pole 4, tripod 5, column 3, torchiere 2; task 5; arc 3; pendant 8.

## Best 3

snap #18 (oxblood balanced-arm lamp with a crisp zig-zag, the fix in one picture), fresh2 #40 (ochre mushroom lamp on putty, still a highlight), fresh2 #3 (blush pleated drum on a plum column over speckled stone, the round-1 colour clash turned into one of the best palettes).
