# Polish casework visual review 1 (shelf, cabinet, wardrobe)

Branch `polish-integration` @ a8913f5. These are the same seeds and scenes as round 2. Shelf: `review` (48 + overview), `fresh2` (24), `fresh` (24). Cabinet: `review` (48 + overview), `fresh2` (24), `fresh` (24). Wardrobe: `snap` (48 + overview), `fresh2` (48 + overview). I also took 40 close-ups at 640 px. I compared against the round-2 sheets in `out/snapshots/wardrobe2-*`. No round-2 shelf or cabinet sheets are left on disk, so for those I compared against the written reviews only. No page errors. Files: `out/snapshots/polish-casework-*`. The snapshot script picks a free port itself and ignores `PORT`, so it cannot collide with other reviewers.

**Verdict: FIX.** There are no blockers and nothing is broken. Shelf passes cleanly. Three of the targeted fixes did not land, though, and one core change made the wood grain worse across types. Both are worth one more short round.

## Shelf

| Item | Status | Evidence |
|---|---|---|
| Loud painted-frame accent backs (#32, fresh2 #9, #24) | fixed | Backs are now tonal with the frame: pink on pink (#32), teal on teal (fresh2 #9), plum on plum (fresh2 #24). fresh2 #2 has a dusty-mauve back in a white frame, which works with the pink books. |
| Ochre books (#35) | fixed | Covers are now cream, khaki and tan on maroon. This is calm, maybe a little monotone. |
| Sparse bays with tiny orbs | fixed | Sparse units (#3, #10, fresh #12) hold vases, bowls, boxes and frames, with no orb clusters. |
| Narrow bookcases always backed | fixed | #22, fresh2 #2, fresh #3 and fresh #12 all have backs. None of them reads as a column. |
| Pale narrow leaning units darker frames | not confirmed | #13, fresh2 #19 and fresh2 #22 still have cream or birch frames. They may be outside the "narrow" threshold. They read fine, just pale. |
| Crate base grain (#27) | fixed | The crate is plain dark brown with no bold figure. |

## Cabinet

| Item | Status | Evidence |
|---|---|---|
| 16-sided mushroom knobs (#41) | fixed | Round, smooth mushroom knobs (#41, #2, fresh #20). |
| Knob on short nightstand doors sits higher (#2, fresh #20) | fixed | Door knobs now sit in the upper third. |
| Brass on cream → black (#19) | fixed | Black bar pulls on cream fronts. Crisp. |
| Black-on-black → brass hardware (#47) | **not fixed** | #47 is still a black block. Its pulls are cut-outs, so the brass rule never applies. fresh #13 has the same problem. |
| Wood hardware contrasts with wood fronts | fixed | #12 has dark wood pulls on teak. |
| TV4 now has drawers | fixed | #48 has two drawers on each side of an open centre. |
| NS4 rarer / open units reading as shelves | fixed | None seen in 96 items. |
| No bold grain on industrial tops | fixed on tops | The tops on #29 and #40 are calm. On #29 the walnut **drawer fronts** now carry bold cathedral swirls (see N1). |
| Thinner low-TV tops | fixed | #15, #48, fresh2 #23 |
| More than ~9 knobs → one knob per drawer | looks fine | #23 (9 drawers, one recessed pull each) and fresh #11 (12 drawers, one brass bar each) both look intentional. |

## Wardrobe

| Item | Status | Evidence |
|---|---|---|
| Dark woods always fine grain (snap #8, #24, #34) | partly | #8 and #34 are calmer, with long soft stripes. **#24 still shows a big eye-and-cathedral figure, and the same-wood Z brace is lost in it.** |
| Barn charcoal → mid-dark slate (#29, #48) | fixed | Slate grey with visible planks. The oak brace on #48 stands out well. |
| Dark matching paint lifted + brass knobs (#23) | **partly** | Fronts are a touch lighter than the body, but the knobs are still small **steel-grey** dots on maroon. They look the same as in round 2. |
| Long garments in tall narrow open bays (fresh2 #17) | improved | Garments are now mid-length and fill about two thirds of the bay instead of half. The bottom third is still empty teal. Acceptable. |
| Mirror sheen (fresh2 #13, snap #36, #11) | good | Two faint diagonal bands per pane. It reads as glass and is not distracting at grid or close-up distance. The bands sit in the same place on every pane of fresh2 #13, which is slightly repetitive but fine. |

## New and remaining issues (ranked)

| # | Seeds | Problem | Severity | Suspected cause |
|---|---|---|---|---|
| N1 | wardrobe snap #20, fresh2 #2, #21, #42, snap #15; cabinet review #29 fronts, #21, #31 | **Regression:** wood grain on mid-tone and dark woods now shows larger, higher-contrast flame and cathedral figure than in round 2. On snap #20 (oak barn) the Z braces blend into the swirl, and fresh2 #21 and #42 have big eye figures on 1.8 m doors. Compare with `wardrobe2-snap.png` / `wardrobe2-fresh2.png`. | major (cross-type) | Core grain shader in 24fd62f (`src/core/patterns.js`, `patWood`). The new `r += r * flame * (0.25 + 0.35 * uPatP.z)` term grows with the distance from the ring centre, so large faces get the biggest distortion. `lateWood` also darkens the late wood more for mid tones. Scale the flame term down, or clamp it, on faces wider than about 0.4 m. |
| N2 | wardrobe snap #24 | Walnut barn with `fine` grain still shows a big figure, and the brace is invisible. | minor | Same shader issue (N1). `fine` only changes the ring spacing, not the flame or sweep amplitude. A match-finish brace also needs about ±0.08 L of separation. |
| N3 | wardrobe snap #23 | Steel knobs on dark maroon. The brass rule did not apply. | minor | Wardrobe `params.js`: the `first === 'metal'` → brass override checks the lifted `frontKey` L, which may sit above `DARK_PAINT`. Or `chooseHardware` overrides `first`. |
| N4 | cabinet review #47, fresh #13 | Black-on-black with cut-out pulls is still a featureless black block. | minor | The black-on-black → brass rule skips `cutout` handles. Lift the black fronts by about 0.06 L, or swap cut-outs for brass bars when front L < 0.2. |
| N5 | cabinet fresh #8 | Sage 3-door sideboard has no visible hardware, and the centre door looks recessed behind the outer doors, almost like a missing door. | minor | Push-to-open or groove handles combined with an inset centre front. Check `templates.js` for an inset vs overlay mismatch. |
| N6 | shelf fresh #12 | Green-on-green tonal objects in a green bookcase nearly vanish. | minor | The object palette is not contrasted against a painted frame. |

## Best 3

- Cabinet review #2: navy and cane nightstand with an oak top and brass mushroom knobs.
- Shelf review #32: dusty-pink bookcase with a tonal back, navy and ochre books and teal bowls.
- Wardrobe snap #48: slate plank barn with an oak Z brace under a white rail.
