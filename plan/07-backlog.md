# 07 — Backlog

Each task is sized for one agent run and can become a GitHub issue for `claude-orchestrator`
(label `agent:ready`). The **Agent** column names the `.claude/agents` role to put in the issue body.

## Status (2026-12-02)

- M5 done. ★ Wave 3 approved (PR #15, merged 2026-12-02). Before merge, CI on Node 22 caught wave-1 digest mismatches: three's extrude UV generator flipped projection on 45° outline segments between Node 22 and 24; `extrudeUp`/`extrudeProfile` now use `stableUVGenerator` (1 µm tie band) and the wave-1/2 baselines were regenerated (UV-only changes on some stools, tables, sofas, beds; Node 22 and 24 digests identical).
- Registered types: chair, stool, table, bench, sofa, shelf, cabinet, desk, bed, lamp, plant, rug, wardrobe (+ All view).
- Next (not started): M6 ensembles, M7 immersive showroom, or a polish pass over the deferred issues.
- M5 wave 3 on `wave3-integration`: lamp, plant, rug, wardrobe registered (Shift+1–4 keys); kit K1–K4, T1 tests and U1 app (shared lamp PointLight, `view.soloElevation`, evening theme `theme=evening`) merged; 591 tests green; invariants 6500/6500 over 13 types; wave-1 and wave-2 geometry digests (now Node-version independent) unchanged. Visual review passed: lamp r2, rug r3, plant r3, wardrobe r2, U1 r2. /code-review findings addressed (hash-digest strength and shared `hash01` left open).

## Status (2026-11-18)

- M0–M4 done. ★ Wave 1 approved (PR #8, merged). M3.5 (shader patterns, All view, smaller grids) merged (PR #9). ★ Wave 2 approved (PR #11, `wave2-integration` → main; includes PR #10 specs) — merge PR #11 if not yet merged.
- Registered types: chair, stool, table, bench, sofa, shelf, cabinet, desk, bed (+ All view). 359 tests; invariants 500/500 per type; W6 wave-1 geometry hashes unchanged; 60 fps full grids (RTX 3070).
- Decisions: chair keeps its original (louder) palette for link stability; minor visual issues deferred (list below); sofa keeps its pillows until a separate PR adopts core `pillow`.
- Next (not started): choose between M5 wave 3 (lamps, plants & pots, rugs, wardrobe), M6 ensembles, or a polish pass over the deferred issues.
- Process that worked: designers (parallel) → architect review + rulings → ★ gate → architect kit (parallel streams in worktrees) → generator engineers (parallel worktrees) → orchestrator merges + verify → visual-reviewer loop (≤ 3 rounds) → /code-review → ★ gate.

## M3.5 — Shader patterns & mixed showroom

| # | Task | Agent | Depends |
|---|---|---|---|
| 3.5.1 | Shader-based procedural patterns in core: wood grain, dots, floral (+ variations), item-space/triplanar so they need no UVs; materials API + budgets; swatch/pattern board | architect | M3 |
| 3.5.2 | Adopt shader patterns in stool, table, bench, sofa (wood parts get grain; fabrics gain dots/floral); colour-calm and visual check | generator-engineer | 3.5.1 |
| 3.5.3 | "All" chip: mixed showroom with every type in one grid, dense packed layout, panel/re-roll per item, URL `type=all` | ui-engineer | M3 |
| 3.5.4 | Smaller grids: reduce `cell.gridSize` per type (and for All) | ui-engineer | M3 |
| 3.5.5 | Visual review of patterns + All view (round 2 passed) | visual-reviewer | 3.5.2–3.5.4 |

## Deferred minor issues (wave 1, from `reviews/*-2.md`)

- **Stool:** spindly bar stools without a footrest (#10, #11, #31, #47); plain straight drums read as bins; olive-on-olive drum body; white/cream bar frames vanish on the floor at grid distance; spool flare hides short feet; pinwheel shading on round wood seats.
- **Table:** aprons hidden on oval/squircle dining tops (legs on the inscribed rectangle); shelf disc as large as the top makes round coffee tables read as drums; thick round coffee tops look squat; stubby thick coffee legs; near-identical cafés; teal-on-pink accent complement (fresh2 #29).
- **Bench:** upholstered with back on a tall base reads as a small sofa; rose/green complementary stripes; plank grain as 2–3 broad bands; ochre wood looks painted; slat grain invisible; white frame + light slats lack contrast.
- **Sofa:** pillow on L sectionals placed at the seat/return junction; chaise pillow edge-on and sinking into the cushion; pillows taller than a low back; bare back frame towering on armless pieces; faceted roll arms; boxy loveseat #38.
- **Chair:** original palette is louder than the other types (kept on purpose for link stability).
- **Patterns (from `reviews/patterns-2.md`):** speckle fades over the far half of long bench tops; pinstripe-like wood remains on some wide tops (table #5 right half, stool #13); a few dark tops still show little grain; very high-contrast dark mahogany (stool #7); faint dotted seam on white bench slats; loud dot/ground pairs (bench #11, All Stool 9); phone overview grid small with empty space above.
- **Shelf (wave 2, `reviews/shelf-2.md`):** loud painted-frame accent backs (#32, fresh2 #9, #24); all-ochre tonal books (#35); sparse bays with tiny orbs; narrow 1-bay bookcases without a back read as columns; bold grain on leaning crate bases; pale narrow leaning units fade.
- **Cabinet (wave 2, `reviews/cabinet-2.md`):** knobs still look lumpy; centred knob on short nightstand doors reads low; lip/brass on cream (#19); black-on-black fronts lose detail; wood-on-wood hardware invisible; fully open TV4/NS4 read as shelves; bold grain on thick industrial tops; thick painted tops on low TVs read as benches.
- **Desk (wave 2, `reviews/desk-2.md`):** dark near-match ring pulls faint on dark wood; inlay can still read as a runner beside a riser (fresh2 #17); drawer-less panel desks read as tables/benches.
- **Bed (wave 2, `reviews/bed-2.md`):** upper bunk casts a hard shadow slab on the backdrop; four-poster head-post shadow band across bedding; all-pale beds fade on the floor; busy duvet/upholstery hue pairs; some pale four-posters remain.
- **Lamp (wave 3, `reviews/lamp-2.md`):** arc tube still kinks into the shade drop; torchiere bowl insides flat white in the day theme (recheck with the evening theme); charcoal plinth under a pale body (snap #7); `specs/lamp.md` should note the lower arm may lean back to about −35° when fitting the plinth.
- **Rug (wave 3, `reviews/rug-3.md`):** faint shag fan at solo size (snap #19, #29); serged shag band reads slightly as a tray; dot grid cut into half-dots at the field edge (fresh2 #45); fine lattices fade in far rows.
- **Plant (wave 3, `reviews/plant-3.md`):** saguaro arm through a neighbouring body (fresh2 #24); two touching parallel cactus columns (fresh2 #11, #37); monstera `open` still upright with edge-on leaves; tall fiddle/monstera in shallow bowls top-heavy; small notches inside rolled rims; pearl mounds use heart leaves; light `fresh` greens slightly dusty; palm build time ≈ 5 ms p50 in Node (over the 4 ms median budget, browser timing pending); app header shows the raw style id ("sword").
- **Wardrobe (wave 3, `reviews/wardrobe-2.md`):** dark walnut `plain` grain still swirls on 1.8 m doors (force `fine` or lower contrast on dark wood); barn "charcoal" renders as a light cool grey; faint door detail and small grey knobs on very dark matching paint (snap #23); tall narrow open bays half empty (fresh2 #17); large mirror panes flat pale grey (optional highlight band).
- **App (wave 3, `reviews/u1-2.md`):** small pure-white patch on plinth tops behind table lamps in evening (lower evening `lampCandela` to ~2.4, faster decay, or evening-only tone mapping); hash digests compare per-attribute sums with tolerance (could add more weighted sums); `hash01` duplicated in core soft.js, rug and plant (promote to core rng); unused exports `PATTERN_KIND_CAP`, `RESERVED_PATTERN_KINDS`, `FOLIAGE_FAMILIES`, `stage.theme`; same engine-dependent UV tie-break still in `rug/build.js` (direct `ExtrudeGeometry`, pass `stableUVGenerator`) and `boxProjectUVs` (bench cushions, exact `>=` on face normals).

## M0 — Bootstrap

| # | Task | Agent | Depends |
|---|---|---|---|
| 0.1 | Copy procedural-chairs into the repo and commit the baseline | orchestrator | – |
| 0.2 | package.json scripts + devDeps (three, @playwright/test), `.gitignore` | orchestrator | 0.1 |
| 0.3 | Create `.claude/agents/*` from plan/04 | orchestrator | 0.1 |
| 0.4 | Create skills: `furniture-kit`, `furniture-spec`, `new-furniture` | orchestrator | 0.1 |
| 0.5 | `snapshot` skill + `scripts/snapshot.mjs` (needs `view=single&anim=0` in the app) | ui-engineer | 0.2 |
| 0.6 | `verify-furniture` skill | test-engineer | 0.5 |
| 0.7 | CLAUDE.md + baseline metrics recorded | orchestrator | 0.2 |

## M1 — Plugin architecture

| # | Task | Agent | Depends |
|---|---|---|---|
| 1.1 | Golden capture: chair params + triangle counts for 200 seeds | test-engineer | 0.2 |
| 1.2 | Extract `src/core/*` (rng, color, materials w/ textureFactory, geometry, supports, merge) | architect | 1.1 |
| 1.3 | `src/furniture/chair/` + registry; app consumes the registry | architect | 1.2 |
| 1.4 | `createGroupedRng` (modern + legacy modes); wrap chair draws in groups style → shape → palette → pattern → finish; golden still passes | architect | 1.3 |
| 1.5 | Split main.js into `src/app/*`; generic sectioned panel via `describe()`; `?type=` URL | ui-engineer | 1.4 |
| 1.6 | Sweep helper + invariant suite + re-roll tests, applied to chair (fix or record any existing bad seeds) | test-engineer | 1.4 |
| 1.7 | Texture cache keyed by pattern+colours | architect | 1.2 |
| 1.8 | Re-roll UI: ⟳ per section, counters, shift+click back, reset, in-place rebuild + pop, `&r=` URL, marker dot | ui-engineer | 1.5 |

## M2 — Planning wave 1

| # | Task | Agent | Depends |
|---|---|---|---|
| 2.1 | Spec: stool | furniture-designer | M1 |
| 2.2 | Spec: table | furniture-designer | M1 |
| 2.3 | Spec: bench | furniture-designer | M1 |
| 2.4 | Spec: sofa (grows out of chair `cozy`) | furniture-designer | M1 |
| 2.5 | UI spec + mockup | ux-designer | M1 |
| 2.6 | Spec review + `_kit-additions.md` | architect | 2.1–2.4 |
| 2.7 | ★ Human approval | you | 2.5, 2.6 |
| 2.8 | Implement kit additions (apron, stretchers, trestle, footrest ring, cushion splitter) | architect | 2.7 |

## M3 — Build & verify wave 1

| # | Task | Agent | Depends |
|---|---|---|---|
| 3.1 | App shell: type switcher, per-type grid cells, view controls, keyboard, phone layout | ui-engineer | 2.7 |
| 3.2 | Stool generator | generator-engineer | 2.8 |
| 3.3 | Table generator | generator-engineer | 2.8 |
| 3.4 | Bench generator | generator-engineer | 2.8 |
| 3.5 | Sofa generator | generator-engineer | 2.8 |
| 3.6 | Visual review loop per type (≤ 3 iterations) | visual-reviewer ↔ generator-engineer | 3.2–3.5 |
| 3.7 | Perf test + CI workflow | test-engineer | 3.1 |
| 3.8 | ★ Human approval of wave 1 | you | 3.6, 3.7 |

## M4 — Wave 2 (shelf, cabinet family, desk, bed)

Same shape as M2 + M3. These kit additions come first and are architect-led:
- `fronts.js`: drawer/door layout solver, handle and knob library
- shelf filler: procedural books, boxes and small objects (instanced or merged; decide via budget)
- soft goods: mattress, pillows, duvet

## M5 — Wave 3 (lamps, plants & pots, rugs, wardrobe)

- Emissive material role. Real light only for the selected item.
- Lathe helpers for shades and pots.
- Optional dark "evening" theme.

Specs: `specs/{lamp,plant,rug,wardrobe}.md`, rulings V1–V14 in `specs/_kit-additions-wave3.md`.
★ Specs approved 2026-12-02 with every gate recommendation (display stands, keep `task` lamps, no green allowance,
point light in both themes, evening theme as a default-off toggle, All weights lamp 1 / plant 1 / rug 0.3 /
wardrobe 0.5, rug caps 2.00 × 2.80 / ⌀ 2.20, scope trims as listed, wardrobe `look` cycled).

| # | Task | Agent | Depends |
|---|---|---|---|
| 5.1 | Specs (lamp, plant, rug, wardrobe) + architect review | furniture-designer, architect | M4 |
| 5.2 | ★ Human approval of specs | you | 5.1 |
| 5.3 | T1: wave-2 hash baseline (B0), generalised cycled-group test, emissive calm scan, `balance` in `stable`, `TYPE_RULES` | test-engineer | 5.2 |
| 5.4 | K1 lathe (A1–A2) | architect | 5.2 |
| 5.5 | K2 colour & materials (A3–A8, A10) | architect | 5.2 |
| 5.6 | K3 `ornament` shader (A9) | architect | 5.2 |
| 5.7 | K4 casework & fronts (B1–B4, C1–C4) | architect | 5.3 |
| 5.8 | U1 app: shared PointLight + `lightSources`, `soloElevation`, evening theme toggle | ui-engineer | 5.2 |
| 5.9 | Generators: lamp, plant, rug, wardrobe | generator-engineer | 5.4–5.7 |
| 5.10 | Visual review loop per type (≤ 3 rounds) | visual-reviewer ↔ generator-engineer | 5.9 |
| 5.11 | ★ Human approval of wave 3 (approved, PR #15) | you | 5.10 |

## M6 — Ensembles

| # | Task | Agent |
|---|---|---|
| 6.1 | `core/dna.js`: style DNA from seed; generators consume `dna` | architect |
| 6.2 | Set compositions: dining, living, bedroom (placement rules) | furniture-designer → generator-engineer |
| 6.3 | Ensemble view in UI | ux-designer → ui-engineer |
| 6.4 | Room mode (stretch) | – |

## M7 — Immersive showroom (WebXR VR + first-person walk)

| # | Task | Agent | Depends |
|---|---|---|---|
| 7.1 | UX spec: icon-only VR button top right (hidden or disabled when `navigator.xr` lacks `immersive-vr`), FPV toggle, controls hint, phone behaviour; extend `specs/ui.md` + mockup | ux-designer | M3 |
| 7.2 | WebXR VR: `renderer.xr.enabled`, `setAnimationLoop`, session start/end from the icon button, showroom at real-world scale with floor at y = 0, controller teleport/snap-turn | ui-engineer | 7.1 |
| 7.3 | FPV mode: walk the showroom like a store (WASD/arrows + pointer-lock mouse look on desktop, touch joystick on phone), eye height ~1.6 m, collision with item footprints, URL `view=walk` | ui-engineer | 7.1 |
| 7.4 | Perf pass for VR/FPV (stereo 72–90 fps budget, LOD or reduced grid if needed) + Playwright smoke test that FPV loads and the VR button degrades gracefully without XR | test-engineer | 7.2, 7.3 |
| 7.5 | ★ Human approval (test on a headset) | you | 7.4 |

## Nice-to-haves (unscheduled)

- Export the selected item as GLB (`GLTFExporter`)
- PNG screenshot button
- Mixed showroom: a weighted mix of all types in one grid (the default stays one type at a time)
- Re-roll history filmstrip
- Turntable "solo" view with a soft studio background
- Favourites list stored in localStorage, shareable as a seed list
