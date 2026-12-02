# Polish casework visual review 2 (shelf, cabinet, wardrobe)

Branch `polish-integration` @ cd28b58. It includes e78603a (wood flame warp capped at 0.1 m, figure-scaled ring and zone contrast) and bf8dfe0 (wardrobe hardware moves off steel on dark fronts). The scenes match round 1: shelf `review` (48), cabinet `review` (48), wardrobe `snap` (48) and `fresh2` (48). I also took 18 close-ups at 640 px and compared them with the round-1 close-ups `polish-casework-cu-*`. There were no page errors. Files are in `out/snapshots/polish-casework-r2-*`.

**Verdict: PASS.** The grain regression is fixed where it mattered, on large faces, and the wood still reads as wood. The snap #23 knobs are no longer steel. I found no regressions. The leftovers are minor and were not targeted this round.

## Round-1 items

| Item | Status | Evidence |
|---|---|---|
| N1 large-face swirl, wardrobe snap #20 | fixed | The oak barn now shows long, soft vertical stripes. All three Z braces read cleanly. In round 1 they were lost in the cathedral figure. |
| N1 wardrobe fresh2 #2, #21, #42 | fixed | The 1.8 m doors show gentle, straight-ish grain with faint flame. The big eye figures are gone. There is still enough variation to read as wood rather than flat paint. |
| N1 wardrobe snap #15 | fixed (mostly) | Much calmer. The right door and side still show one broad, soft flame tongue, which reads as natural figure. |
| N1 cabinet review #21, #31 | fixed | The teak and oak nightstands show fine, even grain with no swirls. |
| N1 cabinet review #29 drawer fronts | not fixed (acceptable) | It looks the same as round 1: a bold cathedral on the walnut fronts. The cap saturates at 0.1 m, and a roughly 0.4 m drawer front sits at that scale, so small faces with `bold` figure are unchanged by design. A cathedral on a drawer front looks like real flat-sawn walnut, so I would leave it. |
| N2 wardrobe snap #24 walnut barn | fixed | The grain is fine and calm. The Z braces are visible as low-contrast shaded bars. That is subtle but readable. |
| N3 wardrobe snap #23 knobs | fixed | The knobs are now ivory or porcelain on maroon, not steel-grey. They are legible and suit the traditional style. They are not brass, but they work. |
| N4 cabinet review #47 black-on-black | not fixed (not targeted) | The close-up is byte-identical to round 1 and is still a featureless black block. |
| N5 / N6 (cabinet fresh #8, shelf fresh #12) | not re-checked | These were not in scope for this round's fixes. |

## Regression check (passed in round 1)

| Item | Status |
|---|---|
| Cabinet knobs: mushroom knobs on #2 and #41, brass on navy and cane #2, black bars on cream #19, wood pulls on #12 | no regression |
| Mirror sheen on wardrobe fresh2 #13, snap #36, snap #11 | no regression. Two faint bands per pane. The snap #36 close-up is identical to round 1. |
| Barns: slate planks with oak brace on snap #48, slate on #29 | no regression. The brace is crisper now that the side grain is calmer. |
| Shelf backs and tonal backs: #32 (identical to round 1), #22, painted frames | no regression. Narrow units are still backed, and the sheet matches round 1. |
| Cabinet TV and drawer layouts (#48, #23, #15) | no regression |

## New issues (ranked)

| # | Seeds | Problem | Severity | Suspected cause |
|---|---|---|---|---|
| R1 | wardrobe snap #24 | The barn rail and ring pulls are now near-white on dark walnut. In round 1 they were grey. They are a bit bright against the dark body, but still plausible. | minor | Wardrobe `params.js` steel-avoidance in bf8dfe0 picks the white or light metal for the rail too. Try a dark bronze or black rail when the body L is below about 0.25. |
| R2 | cabinet review #29 (and any small `bold` walnut face) | A cathedral figure remains on small fronts (see N1 above). | minor, optional | `patWood`, `min(r, 0.1)`. A lower cap, for example 0.06, would calm drawer fronts too, at some cost to character. |
| R3 | cabinet review #47 | The black-on-black cut-out block from round 1 (N4) is still there. | minor | The cut-out handles skip the brass rule (see round 1). |

## Best 3

- Wardrobe snap #20: an oak barn with long, calm grain, crisp Z braces and a black rail.
- Cabinet review #2: a navy and cane nightstand with brass mushroom knobs and an oak top.
- Wardrobe snap #48: a slate plank barn with an oak Z brace.

Verdict: PASS
