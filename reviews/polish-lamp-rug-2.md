# Polish review 2: lamp and rug

Branch `polish-integration` at ce29c30 (G5 fix round 1, 5cb8922). Same seeds, cameras and measurement method as `reviews/polish-lamp-rug-1.md`: 900 px solos with the panel hidden, day and `theme=evening`, plus the round-1 skill camera (`--size 900`) for rug solos. Pure-white % is the share of exact 255/255/255 pixels inside the bowl box, which is taken from the round-1 evening shot of the same item, so old and new numbers cover the same pixels.

Captures are in `out/snapshots/polish-lamp-rug-r2-*`: lamp and rug contact sheets for `snap` and `fresh2`, the desktop and phone grids, the lamp evening grid, the evening All view, headers, and crops of fresh2 #45. There were no page errors.

Tests: 596 of 601 pass. The 5 failures are the stool, table, bench, sofa and bed digest tests, whose baselines are pending (expected). `rug-dot-fit` and the chair golden test pass. The invariant sweeps pass: lamp 200/200, rug 200/200.

**Verdict: PASS.** All three round-1 leftovers are fixed, and nothing regressed. The two new notes are cosmetic and do not need another round.

## Items

| Item | Status | Evidence |
|---|---|---|
| Lamp: evening torchiere bowls no longer clip to white | **fixed** | Pure white in the bowl box, round 1 → now: snap #3 79.3 % → 0 %, snap #8 58.8 % → 0 %, snap #15 76.2 % → 0 %, fresh2 #26 79.7 % → 0 %. Whole-frame pure white is 0 px in all four (it was 1.6k to 3.4k). The interior is now warm cream (snap #3 centre 255/237/199) with a soft rim falloff. In the evening grid the torchieres read as lit discs, not white chips. |
| Lamp: torchiere bowl in day | **fixed, slightly peach** | The bowl is not dark. It is a light, flat apricot (centre: snap #3 255/219/186, #8 255/215/178, #15 255/219/184, snap #2 at 2350 K 255/208/163, fresh2 #26 249/211/178). Round 1 was 255/255/237. It reads fine at contact-sheet size and suits a warm lamp. It is a little more saturated in day than in evening (see new issue 1). |
| Lamp: the real PointLight sits above the bowl, and the evening pool still looks right | **yes** | `lightSources` uses `lampLayout(p).light`, which is now rim + 0.35 m, so the app light moved too. Floor pool patch (snap #3, #8, #15, fresh2 #26): about 4 levels dimmer (for example 92/81/73 → 88/78/71), with the same soft shape around the base. Back wall and mid floor are unchanged. The pool still reads as lamp light. The bowl's outer shell picks up a faint warm sheen (fresh2 #26 brass), which is plausible. |
| Rug: dot grids end on whole dots on all four edges (fresh2 #45) | **fixed** | At 3× crops, every edge dot on fresh2 #45 is whole on both short and long edges (`polish-lamp-rug-r2-crop-fresh2-45-right.png`, `-backleft.png`). Param sweep with the round-1 clearance formula over every dot rug in snap 1–48, fresh2 1–48, dist/a/b 1–400 (47 rugs: rect 9, rect+border 8, runner+border 7, oval 7, oval+border 5, round 7, round+border 4): **0 with negative clearance** (round 1: 4 of 17). The minimum dot radius is 0.185, so the radius-shrink fallback never fired. snap #9 (round) and snap #2 (bordered oval) look as they did in round 1 (see note 3). |
| Rug: shag fan gone at solo size | **fixed** | fresh2 #13 at the round-1 900 px camera: the radial fan toward both short ends is gone. Only a faint diagonal sheen remains in the left quarter, and you have to look for it. The streaks are gone on snap #19, #29 and fresh2 #46 too. The pile is a fine, even mottle, not lumpy blobs. snap #19 and #29 still clearly read as shag. Plain fresh2 #13 reads more like plush or velvet (see note 2). |
| Lamp: arc tube | **not regressed** | snap #10 and #47, fresh2 #14: one smooth curve into the socket. |
| Lamp: plinths under pale bodies | **not regressed** | snap #7 has a tan plinth under the ginger jar. fresh2 #27 and #36 have tan plinths. |
| Rug: serged band | **not regressed** | snap #19, #29 and fresh2 #46 have a soft rolled hem in a close shade. |
| Rug: lattices | **not regressed** | snap #16, #28, #33, #48 and fresh2 #15, #32, #36, #41 are crisp, and the far lattices still read in the grid. |
| App: evening plinth tops | **not regressed** | Byte-identical stats to round 1: snap #1 plinth box 2.4 % white, mean 127/110/108. snap #4 frame 383 px. |
| App: header | **not regressed** | Desktop and phone headers for lamp, rug, plant, sofa and bed. The phone shows "Sofa 41 · sectional (chaise left)" on one line. The mixed case is still open (round-1 issue 4). |

## New and remaining issues, ranked

| # | Item | Problem | Severity | Suspected cause |
|---|---|---|---|---|
| 1 | Torchiere bowls in day (snap #2, #3, #8, #15; fresh2 #20, #26) | The interior is a flat apricot with no shading, and it is more saturated in day than in evening (cream). Slightly "painted" next to the cream globes. | minor (cosmetic) | With `BOWL_COLOUR_SCALE` 0.08 the day look is almost pure emissive `glowColor`. A small desaturation toward white for the bowl emissive (or a colour scale of about 0.15 with the lifted light) would match the evening tone. Optional. |
| 2 | Plain shag without serging (fresh2 #13, fresh2 #29) | The calmer noise (`pileNoise` 0.85 at cell 0.16 plus `spreadAt` fade) leaves very little pile relief, so it reads closer to velvet or felt than to shag at solo size. It is fine on the sheet. | minor (taste) | `pileNoise` amplitude and cell size. Fine-scale amplitude could come back a little away from the ring ends now that `spreadAt` handles the fan. |
| 3 | Curved dot rugs (snap #2 oval with a border, snap #9 round) | The curved outline cuts dots. On snap #2 the dot colour equals the border colour, so the cut dots fuse into the border as scallops. This is unchanged from round 1, which judged it acceptable. | minor (pre-existing) | The fit only checks the axis extremes. A circular clip mask (drop dots whose centre is within r of the field outline) would fix it. |
| 4 | fresh2 #45 | The edge margins are uneven: front-right dots sit about 0.045 cell from the edge, back-left about 0.2 cell. They are whole, but tight on one side. | minor (cosmetic) | `fitDots` accepts any clearance ≥ 0. A small target (for example ≥ 0.05) or centring the phase would balance it. |
| 5 | Drum top disc (snap #10) | Pure white top disc, deferred since u1-2. | minor (deferred) | Unchanged. |

Note: `fitDots` can now replace the drawn `patternSeed` (and in theory the dot radius), so dot rugs on existing links can show a different dot phase than before this commit. Colours, size and style are unchanged. This is fine for a polish pass, but it belongs in the rug digest regeneration notes.

## Best 3

lamp fresh2 #26 (brass torchiere whose evening bowl is now a warm cream glow), rug fresh2 #45 (plum field with whole lilac dots on every edge), lamp snap #10 (mauve drum on a black arc that flows into the socket).
