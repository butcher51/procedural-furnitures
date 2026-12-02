# Lamp spec

## Summary
A lamp is a light source on a support: a lathe-turned shade over a bulb, held up by a ceramic body, a pole, a
tripod, a balanced arm, a steel arc or a cord from above. It is the first type whose job is **light**, so it brings two
new kit layers that later types reuse: a thin-walled **lathe shell** (shades now, plant pots in the sibling spec) and an
**emissive** material role (bulbs, glowing shade interiors, opal globes), plus an optional real point light that only
the selected item gets. It is fun to generate because the silhouettes are very different at grid distance: a squat
ginger-jar lamp on a plinth, a slim 1.6 m pole with a drum, a wooden tripod, an Anglepoise elbow, a 2 m steel arc
over a marble block, a dome hanging from a display gantry. Seeds differ first in **silhouette** (style, form, shade
profile, height), then in **body language** (jar, gourd, column, candlestick, stacked spheres, tripod legs, arm pose),
then in **materials and colour** (fabric, paper, painted metal, brass, opal glass, marble, wood), and last in **light**
(warmth and brightness of the glow).

Conventions for this type:
- y up, standing on y = 0. Rotationally symmetric lamps stand on the item axis (x = z = 0).
- The arc lamp's arc lies in the x–y plane (base at −x, shade at +x) so the default camera sees its profile; the item
  is centred on its bbox in x. The task lamp's arm plane is yawed toward the camera (see `armYaw`).
- Small lamps (table, task) and pendants are shown on a **display stand** that is part of the item: a plinth (table,
  task) or a gantry (pendant). See "Display stands" below; the wave-4 ensembles switch it off.

## Real-world references and dimensions
Inch values converted. "Used" is what the generator rolls; where it differs from the sources the reason is in brackets.

| Dimension | Real range | Used | Source |
|---|---|---|---|
| Table lamp overall height | 24–34 in (0.61–0.86 m); bedside 24–27 in (0.61–0.69 m) | 0.46–0.78 [lower end for small bedside and mushroom lamps; top capped so plinth + lamp ≤ 1.45 m] | [Lamps Plus], [Wayfair table lamp height] |
| Table lamp shade height | ≤ ⅓ of the lamp height, or ≈ ⅔ of the base height | 0.30–0.42 × height | [Wayfair table lamp height], [Lamps Plus] |
| Table + lamp to shade top | 58–64 in (1.47–1.63 m) from the floor | plinth 0.52–0.66 + lamp → 1.0–1.45 m [display, not a reading set-up] | [Wayfair table lamp height] |
| Shade bottom vs eye level | Shade bottom at or below seated eye level, so the bulb is hidden | bulb fully inside every fabric/paper shade (guard) | [Wayfair table lamp height], [Lamps Plus] |
| Floor lamp height | 58–64 in (1.47–1.63 m) standard | pole/tripod/column 1.40–1.75; torchiere 1.65–1.85 | [Target / Rooms To Go listings] |
| Arc lamp reach | 45–62 in (1.14–1.57 m) for common arc lamps; Flos Arco ≈ 2.0 m | 1.00–1.45 [fits a 2.1 m cell] | [Wayfair arc listings], [Flos Arco] |
| Arc lamp height / clearance under shade | Arco 2.4 m tall, 1.51–1.85 m under the shade | apex 1.90–2.25; shade bottom ≥ 1.40 | [Flos Arco], [Finnish Design Shop Arco] |
| Arc lamp base | Arco: Carrara marble block, 60 kg | marble block 0.30–0.42 × 0.22–0.32 × 0.20–0.36, or cast disc ⌀ 0.36–0.44 | [Flos Arco], [DWR Arco] |
| Balanced-arm task lamp | Anglepoise Type 75: base ⌀ 0.196, shade ⌀ 0.145, shade h 0.19, max reach 0.71, max vertical 0.90 | base ⌀ 0.16–0.22 (square 0.14–0.18), arms 0.26–0.34 each, cone ⌀ 0.13–0.17 × 0.15–0.20 | [Anglepoise Type 75 data sheet] |
| Pendant hang height | Bottom 30–36 in (0.76–0.91 m) above the table | shade bottom 0.75–1.30 above the floor on the gantry [display height, seen from the elevated grid camera] | [Crate & Barrel], [Lowe's pendant guide] |
| Pendant diameter | Table width − 12 in (≈ 0.3 m) maximum; 0.25–0.6 m typical | dome ⌀ 0.30–0.54, globe ⌀ 0.24–0.40, drum ⌀ 0.36–0.54, cone ⌀ 0.20–0.36 | [Crate & Barrel], [Lowe's pendant guide] |
| Ceiling height | 8 ft (2.44 m) typical | gantry crossbar 1.85–2.05 [stands in for the ceiling] | [Crate & Barrel] |
| Lamp cord / pole / harp | Cord ⌀ 6–8 mm; poles ⌀ 19–32 mm; harps 7–12 in | cord r 0.004 (min, for aliasing), pole r 0.010–0.016, harp = socket → shade top | Designer estimate from product listings |

Sources:
- [Lamps Plus] [How to buy a table lamp](https://www.lampsplus.com/ideas-and-advice/how-to-buy-a-table-lamp/)
- [Wayfair table lamp height] [How tall should table lamps be](https://www.wayfair.ca/sca/ideas-and-advice/guides/how-tall-should-table-lamps-be-how-to-choose-the-right-one-for-your-space-T23709), [Ask an editor: nightstand lamps](https://www.wayfair.com/sca/ideas-and-advice/guides/ask-an-editor-how-tall-should-nightstand-lamps-be-T23817)
- [Target / Rooms To Go listings] [Target standing lamp dimensions](https://www.target.com/s/standing+lamp+dimensions?Nao=600), [Rooms To Go floor lamp](https://www.roomstogo.com/furniture/product/yorkshire-island-black-floor-lamp/90283955)
- [Wayfair arc listings] [Westwick 58" arched floor lamp](https://www.wayfair.ca/lighting/pdp/joss-main-westwick-58-arched-floor-lamp-ae11015.html), [Roxy arched floor lamp](https://www.wayfair.com/lighting/pdp/frederick-cooper-roxy-58-archedarc-floor-lamp-vdb1562.html)
- [Flos Arco] [Flos Arco product page](https://flos.com/en/us/arco-steel-incandescent-arco/FU030000.html); [Finnish Design Shop Arco](https://www.finnishdesignshop.com/product/arco-floor-lamp); [DWR Arco](https://www.dwr.com/lighting-floor/arco-floor-lamp/158343.html)
- [Anglepoise Type 75 data sheet] [Type 75 desk lamp technical data](https://cdn11.bigcommerce.com/s-kvxianwgwu/content/product-files/type-75-desk-lamp.pdf)
- [Crate & Barrel] [How to hang pendant lighting](https://www.crateandbarrel.com/ideas-and-advice/how-to-hang-lighting)
- [Lowe's pendant guide] [Pendant lighting buying guide](https://www.lowes.com/projects/decorate-and-entertain/pendant-lighting-buying-guide/project)

## Styles
Style weights sum to 1.00. The style is the **silhouette family**; the `form` (shape group) refines it. Every style
reads by outline alone: height band, where the mass sits, and how the light is held.

### table (weight 0.28)
- Silhouette: a compact lamp, a turned body with a fabric or paper shade above it, standing on a display plinth (a
  side-table-height block). Three forms: `classic` (body + harp + drum/empire/bell/coolie shade, optionally pleated),
  `mushroom` (trumpet stem under a wide dome, Panthella-like), `globe` (opal glass ball on a short column or stacked
  spheres).
- Parts: plinth; body (`jar`, `gourd`, `column`, `candlestick`, `stack`, `trumpet`, `block`); neck tube; socket; bulb;
  harp + finial + spider (classic); shade shell (outside + glowing inside) or opal globe.

### floor (weight 0.22)
- Silhouette: tall and slim, 1.4–1.85 m. Forms: `pole` (thin pole on a disc / cross / low tripod foot, drum or empire
  shade at the top), `tripod` (three splayed wooden legs meeting at a hub, short pole, drum shade), `column` (turned
  wooden column on a disc), `torchiere` (pole with an up-facing bowl; the glow faces the camera from above).
- Parts: base (`buildPedestal` disc / cross / tripod foot, or 3 legs), pole or turned column, socket, bulb, harp +
  spider + finial, shade shell; torchiere: bowl shell instead of the harp and shade.

### task (weight 0.16)
- Silhouette: a balanced-arm desk lamp: heavy round or square foot, a lower arm and an upper arm meeting at an elbow,
  a tilted metal cone head. Unmistakable zig-zag. Stands on a desk-height display plinth.
- Parts: plinth; foot (disc or block); shoulder knuckle; lower arm (twin rods); elbow knuckle; upper arm (twin rods);
  head knuckle; cone shade shell (painted outside, glowing inside); socket; bulb.

### arc (weight 0.14)
- Silhouette: a heavy block on the floor, a thin steel arc rising 1.9–2.25 m and curving out 1.0–1.45 m, a dome
  hanging at its end. The widest item, the only strongly asymmetric one.
- Parts: base (marble block or cast disc); arc tube; end stem; dome / globe / drum shade; socket; bulb.

### pendant (weight 0.20)
- Silhouette: a shade hanging on a cord or rod from a ceiling rose, shown under a thin display gantry (two posts, a
  crossbar, T-feet) so it stands on the floor. Shades: dome, cone, bell, globe, drum, or a bare decorative bulb.
- Parts: gantry (2 posts, crossbar, 2 feet); canopy (ceiling rose) under the crossbar; cord or rod; socket cap; shade
  shell or opal globe or bare bulb.

Deferred (see Open questions): wall sconce (needs a wall), chandelier / multi-pendant cluster, banker's lamp
(horizontal glass shade, not a lathe), paper lantern with horizontal ribs (Akari), tiffany, swing-arm reading lamp,
springs on the task arm.

### Display stands (how small and hanging lamps are shown)
| Style | Stand | Why |
|---|---|---|
| table, task | `plinth`: a `puffy` block, side-table / desk height, lamp centred (table) or set back (task) | A 0.5 m lamp on the floor is a speck at 45 m and reads as "fell off the table". The plinth gives table and task lamps the height they are designed for and lets the task head reach over a surface. The plinth is the floor contact, so `stable` holds for any arm pose. |
| pendant | `gantry`: two thin posts + crossbar + T-feet, canopy under the crossbar centre | Options weighed: (a) floating shade with a cord going up out of frame: fails `grounded` and `connected`; (b) an app-provided ceiling: couples the app to one type and breaks the All view; (c) a single-post boom stand: fails `stable` (it cantilevers like the arc); (d) a gantry: grounded, symmetric (stable), reads as a showroom display rig, cheap (5 beams). Chosen: (d). |
| floor, arc | `none` | They stand on the floor. |

The stand is built by the lamp (the app never says "lamp"). Its parts carry `userData.display = true` (for a later
ensemble or a "hide stands" toggle) and use their own `stand` material role. Wave 4 sets `stand: 'none'` through
`dna` when a lamp is placed on a nightstand or over a table (see Open question 3).

## Parameters
Units in meters, angles in degrees. "U(a, b)" = uniform; "pick{…}" = `weightedPick`. Every field exists on every seed;
fields that do not apply have neutral values (`0`, `false`, `null`, `'none'`), so the field set is fixed (R2).

**Draw rule (as in the table and cabinet specs):** each group draws all its values in a fixed order, unconditionally,
then maps them through the style / form tables and clamps. Re-rolling `base` keeps the shade; re-rolling `shape` keeps
the body language; re-rolling `style` keeps the relative proportions (u-values) and the colourway.

Style codes: ta = table, fl = floor, tk = task, ar = arc, pe = pendant.

### style
| Name | Range / set | Distribution | Depends on | Group |
|---|---|---|---|---|
| style | table, floor, task, arc, pendant | `rollStyle(g, styles)`: pick{.28, .22, .16, .14, .20} at re-roll 0 (R1) | — | style |

### shape (reads style)
Draws, in order: uForm, uShadeKind, uHeight, uShadeR, uShadeH, uTopRatio, uPleat, uPleatCount, uReach, uArmA, uArmB,
uDrop, uStandH, uStandW, uStandD (15 draws).

| Name | Range / set | Distribution | Depends on | Group |
|---|---|---|---|---|
| form | ta: classic, mushroom, globe · fl: pole, tripod, column, torchiere · tk: balanced · ar: arc · pe: hanging | ta pick{.65, .15, .20}; fl {.40, .25, .15, .20}; tk, ar, pe fixed | style | shape |
| shadeKind | drum, empire, bell, coolie, dome, cone, globe, bowl, bare | ta classic pick{drum .32, empire .30, bell .22, coolie .16}; ta mushroom → dome; ta globe → globe; fl pole/tripod/column pick{drum .45, empire .35, bell .20}; fl torchiere → bowl; tk → cone; ar pick{dome .55, globe .20, drum .25}; pe pick{dome .28, cone .15, bell .14, globe .15, drum .13, bare .15} | style, form | shape |
| height (stand top → lamp top; arc: floor → apex; pendant: floor → crossbar top) | ta classic 0.50–0.78, mushroom 0.40–0.55, globe 0.40–0.62; fl 1.40–1.75 (torchiere 1.65–1.85); tk: derived from the pose (0.40–0.70); ar 1.90–2.25; pe 1.85–2.05 | U (uHeight) | style, form | shape |
| shadeBottomR (largest radius of the shade) | ta classic: 0.5 × U(0.80, 1.25) × bodyHeightEst, clamp 0.13–0.24 (bodyHeightEst = height × 0.55); mushroom 0.17–0.24; globe 0.11–0.17; fl 0.17–0.25 (bowl 0.17–0.23); tk 0.065–0.085; ar dome 0.15–0.24, globe 0.13–0.19, drum 0.18–0.24; pe dome 0.15–0.27, cone 0.10–0.18, bell 0.13–0.22, globe 0.12–0.20, drum 0.18–0.27, bare 0 | U then clamp | style, form, shadeKind, height | shape |
| shadeHeight | ta classic: height × U(0.30, 0.42), clamp ≥ 0.6 × shadeBottomR (coolie 0.45–0.6 × R); mushroom 0.55–0.80 × R; globe = 1.9 × R (ball, slightly flattened); fl 0.26–0.38 (bowl 0.30–0.45 × R); tk 0.15–0.20; ar dome 0.55–0.85 × R, globe 1.9 × R, drum 0.22–0.30; pe dome 0.55–0.85 × R, cone 0.9–1.4 × R, bell 0.8–1.2 × R, globe 1.9 × R, drum 0.20–0.30, bare 0 | U then clamp / derived | shadeKind, shadeBottomR, height | shape |
| shadeTopRatio (top radius ÷ bottom radius) | drum 0.88–1.0; empire 0.50–0.65; bell 0.45–0.60; coolie 0.18–0.30; cone 0.15–0.25; dome / globe / bowl: socket fit (derived, see Kit reuse); bare 0 | U | shadeKind | shape |
| pleated | ta classic drum/empire: chance 0.22; fl drum/empire: 0.10; else false | chance (uPleat) | style, form, shadeKind | shape |
| pleatCount | 12–18 when pleated, else 0 | int (uPleatCount) | pleated | shape |
| reach | ar: 1.00–1.45 horizontal base axis → shade axis, clamped so x extent ≤ 1.95 (see Grid cell); else 0 | U then clamp | style, shadeBottomR | shape |
| lowerArm / upperArm | tk: 0.26–0.34 each (uArmA, uArmB); else 0 | U | style | shape |
| drop (canopy bottom → shade top) | pe: 0.30–0.75, clamped so the shade bottom ≥ 0.75 and shade top ≤ crossbar − 0.20; else 0 | U then clamp | style, height, shadeHeight | shape |
| stand | plinth (ta, tk), gantry (pe), none (fl, ar) | derived | style | shape |
| standHeight | plinth ta 0.52–0.66, tk 0.70–0.75; gantry = height; else 0 | U / derived | stand | shape |
| standWidth (x) | plinth ta: clamp(2·shadeBottomR + U(0.04, 0.12), 0.36, 0.62); tk: 0.48–0.62; gantry: clamp(2·max(shadeBottomR, 0.12) + U(0.36, 0.60), 0.80, 1.30); else 0 | U then clamp | stand, shadeBottomR | shape |
| standDepth (z) | plinth ta = standWidth; tk: clamp(0.7·(lowerArm + upperArm) + 0.12, 0.42, 0.60); gantry feet 0.42–0.52; else 0 | derived / U | stand, arms | shape |

### base (reads style, shape)
Draws, in order: uKind, uBodyR, uFoot, uNeck, uBulge, uSides, uStem, uBaseR, uBaseH, uLegSplay, uLegT, uHub, uBlockW,
uBlockD, uBlockH, uLower, uUpper, uHead, uYaw, uSuspension, uCanopy, uFitter (22 draws).

| Name | Range / set | Distribution | Depends on | Group |
|---|---|---|---|---|
| baseKind | ta classic: jar, gourd, column, candlestick, stack · ta mushroom: trumpet · ta globe: column, stack, block · fl pole: disc, cross, tripodFoot · fl tripod: legs · fl column: turned · fl torchiere: disc, tripodFoot · tk: disc, block · ar: block, disc · pe: cord, rod | ta classic pick{jar .28, gourd .15, column .25, candlestick .16, stack .16}; ta globe {column .5, stack .3, block .2}; fl pole {disc .6, cross .2, tripodFoot .2}; fl torchiere {disc .7, tripodFoot .3}; tk {disc .6, block .4}; ar {block .65, disc .35}; pe {cord .7, rod .3}; else fixed | style, form | base |
| bodyHeight (table: stand top → neck top) | ta: derived = shadeBottomY − neckGap, where neckGap = U(−0.03, 0.04) (negative: the body tucks up into the shade); globe: height − shadeHeight; else 0 | derived | shape | base |
| bodyRadius (max body radius) | ta jar/gourd 0.07–0.14, column 0.04–0.08 (block: half-side 0.05–0.08), candlestick 0.025–0.040 (foot ⌀ 2.2–2.8×), stack 0.05–0.10, trumpet foot 0.08–0.12; clamp ≤ shadeBottomR − 0.03 (classic) and ≤ 0.5·bodyHeight (jar) | U then clamp | baseKind, shadeBottomR, bodyHeight | base |
| footRatio / neckRatio | foot r ÷ bodyRadius 0.50–0.80; neck r ÷ bodyRadius 0.25–0.45 (jar, gourd, trumpet) | U | baseKind | base |
| bulge (profile morph 0…1: shoulder height of the jar, waist depth of the gourd, flare of the trumpet) | 0–1 | U | baseKind | base |
| bodySides | jar / gourd / stack / trumpet 12–14; column pick{4 .35 (square), 10 .65}; candlestick 8 | int / pick | baseKind | base |
| stemRadius (neck tube, pole, arc tube, rod) | ta neck 0.008–0.012; fl pole 0.010–0.016; ar tube 0.011–0.016; pe rod 0.006–0.009 (cord: 0.004 fixed); tk rod 0.005–0.006 | U | style, baseKind | base |
| baseRadius | fl disc 0.13–0.18, cross/tripodFoot arm 0.16–0.22; ar disc 0.18–0.22; tk disc 0.08–0.11; else 0. Clamp floor lamps: baseRadius ≥ 0.6 × shadeBottomR | U then clamp | baseKind, shadeBottomR | base |
| baseHeight | fl disc 0.020–0.035; ar disc 0.04–0.06; tk disc 0.018–0.030 (block: = blockHeight); else 0 | U | baseKind | base |
| legCount, legHeight, legThickness, legSides, legTaper, legSplay (R6) | fl tripod: 3; hub height 0.95–1.20 (`legHeight`); thickness 0.024–0.034; sides 6; taper 0.65–0.85; splay 0.24–0.34, clamp ≤ 0.35 × legHeight (19°); others: 0 / neutral | U then clamp | form | base |
| blockWidth / blockDepth / blockHeight | ar block: 0.30–0.42 / 0.22–0.32 / 0.20–0.36; tk block: 0.14–0.18 square, h 0.03–0.05; ta block: side 2·bodyRadius, h = bodyHeight; else 0 | U | baseKind | base |
| lowerTilt (from vertical, + = toward the head) | tk: −18…+22; else 0 | U | style | base |
| upperAngle (from horizontal, + = up) | tk: −25…+30; else 0 | U | style | base |
| headTilt (shade axis below horizontal) | tk: 35–75; else 0 | U | style | base |
| armYaw (arm plane, from +x toward +z) | tk: 20–55 (3/4 view from the default camera); else 0 | U | style | base |
| armPose | tk: derived by the pose solver (below): shoulder, elbow, head points in item space, foot offset on the plinth; else null | derived | arms, angles, stand | base |
| canopyRadius | pe 0.045–0.070 (canopy height 0.025); else 0 | U | style | base |
| fitter | ta classic, fl pole/tripod/column, ar drum: `harp` (2 rods socket → finial) + 3-arm spider · globe, mushroom, dome, cone, bell, bowl: `neck` (the shell's top opening sits on the socket cap) · bare: `none` | derived from shadeKind | shadeKind | base |
| finialKind | orb, cap, none (harp fitters only, else `'none'`) | pick{.5, .3, .2} (uFitter) | fitter | base |

**Task-lamp pose solver (pure; params and build agree).** Shoulder S at the foot top. Elbow E = S + lowerArm ·
(sin lowerTilt, cos lowerTilt) in the arm plane; head joint H = E + upperArm · (cos upperAngle, sin upperAngle). Then
clamp, in this order, until all hold: (1) H.y − (shade length) ≥ foot top + 0.10 (head never on the plinth): raise
upperAngle in 5° steps; (2) the cone rim stays inside the plinth's top rectangle shrunk by 0.03 in plan (head reaches
over the plinth, not past it): pull lowerTilt back in 5° steps, so the lower arm may lean back to about −35° when
fitting the plinth (71 % of generated task lamps end below 0°); (3) H.y ≤ 0.72 above the foot. The foot is then placed
on the plinth at the rear, opposite the head direction: foot centre = −0.5 × (head plan offset), clamped inside the
plinth top minus the foot radius. `armPose` stores the solved points (mm-rounded) for build and the lamp's own
balance check.

### palette (`appliesTo: p.usesPalette`)
Draws, in order: uMood, fabricColor (3), paintColor (3), accentColor (3) (10 draws, all unconditional).

| Name | Range / set | Distribution | Depends on | Group |
|---|---|---|---|---|
| fabricMood | neutral, muted, bold | pick{.55, .35, .10} | — | palette |
| shadeFabric | hex | `fabricColor(r, { mood })` | fabricMood | palette |
| paint | hex | `paintColor(r)` (ceramic glazes, painted metal shades, task lamps, mushroom lamps) | — | palette |
| accent | hex | `accentColor(r, swatch(paint))` (fabric cords, ceramic accent glaze, pattern secondary) | paint | palette |

As on the cabinet and table: `appliesTo` reads a finish field (`usesPalette`: something is fabric, paper, painted or
glazed with these colours). The palette stays drawn on every seed.

### finish (reads style, shape, base, palette)
Draws, in order: uShadeFinish, uPattern, uPatternScale, uBody, wood (3 via `pickWood`), uGrain, stone (2: pick, l), uHw,
uBrassS, uBrassL, uCord, uStand, uGlaze (16 draws).

| Name | Range / set | Distribution | Depends on | Group |
|---|---|---|---|---|
| shadeFinish | fabric, paper, metal, opal, none | drum/empire/bell/coolie: pick{fabric .75, paper .25}; pleated → fabric; dome/cone/bell (pe, ar, tk, mushroom): metal; ar drum, pe drum: fabric; globe: opal; bowl: metal; bare: none | shadeKind, style | finish |
| shadeMetal | painted, black, white, brass, chrome (metal shades only, else `'none'`) | tk pick{painted .55, black .2, white .15, chrome .1}; mushroom {painted .6, white .2, brass .2}; ar {chrome .5, brass .25, black .25}; pe {painted .4, black .2, brass .2, white .1, chrome .1}; bowl {brass .4, black .4, white .2} | style, shadeFinish | finish |
| shadePattern | none, or `{ kind, … }`: linen, ticking (vertical), gingham, dots | fabric only, not pleated: pick{none .62, linen .18, ticking .10, gingham .05, dots .05}; spacing from uPatternScale within the kind's lamp range (ticking 0.012–0.025, gingham 0.008–0.015, dots 0.02–0.04); secondary `harmoniousSecondary(shadeFabric, 'light' \| 'dark')` or `accent`; else `'none'` | shadeFinish, pleated | finish |
| bodyFinish | ceramic, wood, brass, black, chrome, white, painted, stone, match, none | ta jar/gourd/stack {ceramic .7, stone .15, wood .15}; column {wood .35, ceramic .25, brass .2, stone .2}; candlestick {wood .5, brass .35, black .15}; block {wood .6, stone .4}; trumpet → match (shade metal); fl pole/torchiere {black .4, brass .3, chrome .2, white .1}; fl tripod / column → wood; tk → match (shade metal); ar → match (the tube takes the shade metal), base separately; pe → none (no body; canopy is hardware) | style, form, baseKind, shadeMetal | finish |
| glaze | paint, accent, cream (ceramic only, else `'none'`) | pick{paint .6, accent .2, cream .2}; cream = `shade(swatch(FRAME_COLORS.white), −0.06)` | bodyFinish | finish |
| woodName | `WOODS` name, always drawn | `pickWood(r, { weights: { oak .3, walnut .25, honey .2, birch .15, cherry .1 } })` | — | finish |
| grain | fine, plain (lamp parts are small: no bold) | pick{.5, .5} | — | finish |
| stoneName | `STONE_TONES` name, always drawn | ar block {white marble .5, black marble .25, travertine .25}; ta and plinths {white marble .4, travertine .35, grey terrazzo .25}; + l ± 0.03 | style | finish |
| baseFinish (ar base, fl disc/cross/tripodFoot, tk foot) | stone, iron, match, none | ar block → stone; ar disc → iron (`FRAME_COLORS.black`); fl → match (body); tk → match; others none | style, baseKind | finish |
| hardwareFinish (harp, finial, socket, neck, knuckles, canopy, rod) | brass, black, chrome, white, match | ta {brass .5, chrome .2, black .3}; fl → match when the body is metal, else {brass .5, black .5}; tk → match; ar → match; pe {match (shade metal) .4, brass .2, black .3, white .1} | style, bodyFinish | finish |
| brass | hex | `capSaturation(0.11, 0.42 ± 0.04, 0.50 ± 0.03)` (as the cabinet), always drawn | — | finish |
| cordColor (pe cord) | black, white, fabric, none | cord: pick{black .5, white .2, fabric .3}, fabric = accent; rod and non-pendants → none | baseKind | finish |
| standFinish | putty, cream, charcoal, wood, stone, black, metal, none | plinth pick{putty .35, cream .2, charcoal .15, wood .2, stone .1}; gantry {black .7, metal .3}; no stand → none | stand | finish |
| standColor | hex or null | putty = `shade(swatch(FRAME_COLORS.white), −0.18, 0.8)`, cream = `shade(swatch(FRAME_COLORS.white), −0.06)`, charcoal = `shade(swatch(FRAME_COLORS.black), 0.08)`; wood = the item's wood if birch or oak, else putty; stone = stoneName; black / metal = `FRAME_COLORS` | standFinish | finish |
| shadeColor / bodyColor / baseColor / hardwareColor / cordHex | hex or null | derived from the fields above and the palette (all through pickers) | all above | finish |
| usesPalette | bool | derived: fabric/paper shade, painted metal, ceramic glaze paint/accent, fabric cord | all above | finish |
| roles | `{ shade, body, base, hardware, stand }` → role key | derived by the role merge below | colours | finish |

**Role merge (≤ 4 non-emissive materials + 1 emissive; R5 plus the emissive allowance).** Collect distinct
(colour, finish kind, pattern) keys in order shade, body, hardware, base; parts with the same key share one
material instance. The stand is always its own material (`userData.display = true`, never folded, never shared). If
more than 4 remain, fold base → body, then hardware → body. The glow material is always its own
role (`emissive`). So: **≤ 5 draw calls per lamp**, inside the plan's ≤ 6 for emissive items.

### light (type-specific; reads style, shape)
Draws, in order: uKelvinA, uKelvinB, uGlow, uTranslucency, uBulb (5 draws).

| Name | Range / set | Distribution | Depends on | Group |
|---|---|---|---|---|
| kelvin | 2200–3300 | triangular, mode ≈ 2700 (mean of two U, shifted), rounded to 50 K | — | light |
| glow (emissive intensity of the glow role) | 0.9–1.5 | U | — | light |
| translucency (self-glow strength of fabric/paper shades) | 0.5–1.0 | U. Build multiplies it by a finish factor (fabric 0.25, paper 0.40, metal / opal / none 0) and uses `translucency × factor` with the shade colour as the shade material's `glow`, so this group never reads `finish` | — | light |
| bulbKind | standard (hidden), globe, tube, pear | pe bare: pick{globe .4, tube .3, pear .3}; else standard | shadeKind (shape) | light |
| glowColor | hex | `warmWhite(kelvin)` (new palette helper), derived | kelvin | light |

## Re-roll groups
| Order | Group | Owns (`fields`) | Reads | Visibly changes |
|---|---|---|---|---|
| 1 | style (`rollStyle`) | style | — | the silhouette family; ⟳ cycles the other styles |
| 2 | shape | form, shadeKind, height, shadeBottomR, shadeHeight, shadeTopRatio, pleated, pleatCount, reach, lowerArm, upperArm, drop, stand, standHeight, standWidth, standDepth | style | form, shade profile and size, overall height, arc reach, pendant drop, stand size |
| 3 | base | baseKind, bodyHeight, bodyRadius, footRatio, neckRatio, bulge, bodySides, stemRadius, baseRadius, baseHeight, legCount, legHeight, legThickness, legSides, legTaper, legSplay, blockWidth, blockDepth, blockHeight, lowerTilt, upperAngle, headTilt, armYaw, armPose, canopyRadius, fitter, finialKind | style, shape | body language, pole / legs / block, arm pose, cord vs rod |
| 4 | palette (`appliesTo: usesPalette`) | fabricMood, shadeFabric, paint, accent | — | fabric, glaze and paint colours |
| 5 | finish | shadeFinish, shadeMetal, shadePattern, bodyFinish, glaze, woodName, grain, stoneName, baseFinish, hardwareFinish, brass, cordColor, standFinish, standColor, shadeColor, bodyColor, baseColor, hardwareColor, cordHex, usesPalette, roles | style, shape, base, palette | fabric vs paper vs metal, brass vs chrome, marble, wood, plinth tone |
| 6 | light | kelvin, glow, translucency, bulbKind, glowColor | style, shape | warmth and brightness of the glow; bare-bulb shape |

Notes:
- Groups only read earlier groups. `light` is last so a light re-roll changes no geometry except the bare bulb.
- Change rate: every rerollable group owns a continuous field on every seed (height; bodyRadius / baseRadius /
  blockWidth / lowerTilt / canopyRadius per style; shadeFabric and paint; brass; kelvin), so ≈ 100 %. No
  `CHANGE_RATE_OVERRIDES` entry.
- `armPose` is a derived structure stored in params (5 points, mm-rounded, ≈ 120 bytes). Alternative: derive it in build
  from the angles; storing it keeps build trivial and lets the invariant test read the head position.
- Shortcuts: `S` → `shape`, `C` → `palette`.
- Distribution tests: `styles` as usual, plus `form` within table and floor (±4 pp, 2,000 seeds).

## Kit reuse map
Coordinates: stand top `y0` (= `standHeight` for plinths, 0 otherwise). Lamp axis at x = z = 0 except the task foot
(solved offset) and the arc (base at `xBase = −extent/2 + blockHalf`, shade axis at `xBase + reach`).

| Part | Helper | Notes |
|---|---|---|
| Fabric / paper / metal shade (drum, empire, bell, coolie, dome, cone, bowl) | **new** core `latheShell(profile, { sides, thickness, ripple })` → `{ outside, inside }` (`src/core/lathe.js`, V1) | `outside` (+ rounded lips) takes the shade material, `inside` the glow material. Profile from the generator-local `shadeProfile(kind, R, H, topRatio)` through **new** core `latheProfile` (bell S-curve, dome quarter-ellipse). Thickness: fabric/paper 0.004, metal 0.003 (≥ 0.003 against z-fighting at grid distance). Sides: 16 (⌀ ≥ 0.30), 12 below (R3a); pleated: `ripple: { count: pleatCount, depth: 0.06, kind: 'pleat' }` (sides = 2·count). Torchiere bowl: the same profile, `bottom: 'closed'`, open at the top. |
| Opal globe (table globe, arc globe, pendant globe) | `latheShell(latheProfile(globeKnots), { sides: 12, thickness: 0, bottom: 'closed', top: 'closed' }).outside` | One closed solid in the glow material; small neck at the top meets the socket cap. ≈ 260 tris. |
| Bare bulb, hidden bulb | `latheSolid` with generator-local `BULB_PROFILES` (standard, globe, tube, pear; 6–8 points, 8–10 sides) | Glow material. The hidden bulb is still built (seen from below and through the shade bottom). |
| Socket, socket cap | `strut` (8 sides) | Hardware. |
| Table body (jar, gourd, trumpet, round column) | `latheSolid(latheProfile(bodyKnots(kind, bodyRadius, bodyHeight, footRatio, neckRatio, bulge)), bodySides)` | Knot tables per kind (generator-local `bodyProfile`). Square column: `latheSolid` with 4 sides (45° phase). Block: `puffy` (2 segments). |
| Stacked spheres | 2–3 × `latheSolid` of `DECOR.orb` scaled | Each sphere sits on the one below (2 mm overlap). |
| Candlestick body; floor `column` | core `turnedPost({ height, thickness, profiles: ['simple'], sides: 8 })` on a foot `roundedDiscGeometry` | Wood grain y (turnedPost sets it). |
| Neck tube, harp rods | `strut` (6 sides) | Harp: 2 rods from the socket sides to the finial washer. `userData.noShadow` on harp rods and spider arms (thin-rail shadow stripes). |
| Spider (shade top ring → finial washer) | 3 × `strut` (4 sides, r 0.0025) | Makes the shade visibly carried, not floating. |
| Finial | `latheSolid` of `DECOR.orb` (orb) or a 4-point cap profile | ⌀ 0.022–0.032. |
| Floor pole + disc / cross / tripod foot (pole, torchiere) | core `buildPedestal({ top: socketY, base: 'disc' \| 'cross' \| 'tripod', baseRadius, baseHeight, columnRadius: stemRadius, columnSides: 8 })` | The café-table pedestal vocabulary; arms lie on the floor. |
| Tripod floor lamp legs | core `buildLegs(legObject, mats, fp)` with `fp.anchors` = 3 points on a 0.03 m circle at 120° (one toward −z), `fp.top = legHeight`, explicit leg object (R6) | `legLines` + `pointOnLeg` give the hub; a short `strut` pole from the hub to the socket; hub = `roundedDiscGeometry` (8 sides). |
| Arc tube | `tube(points, stemRadius, 6, mat, false, 20)` through 5 control points: base top, vertical rise to 0.55·apex, apex at 0.35·reach, 0.8·reach at apex − 0.12, end above the shade axis | The last span is vertical (the end stem is a `strut` down to the shade's socket cap). Tube ends are open: the start is buried 0.02 in the base, the end in the socket cap. |
| Arc marble block | `puffy(blockWidth, blockHeight, blockDepth, 0.012, mats.base, 3)` | Stone material as the table's stone tops (`STONE_TONES`, `terrazzo` for grey terrazzo). |
| Arc / task disc foot | `roundedDiscGeometry(baseRadius, baseHeight, 0.4·baseHeight, 16 / 12)` | 16 sides for ⌀ ≥ 0.30 (see Open question 6). |
| Task knuckles | `strut` (8 sides) short cylinders across the arm plane, r 0.012–0.016 | Shoulder, elbow, head. |
| Task twin arm rods | 2 × `strut` (6 sides) per arm, 0.012 apart across the arm plane | Rods end inside the knuckles. |
| Pendant cord / rod | `strut` (4 sides, r 0.004; rod 6 sides, r = stemRadius) | Cord `userData.noShadow`. |
| Pendant canopy | `roundedDiscGeometry(canopyRadius, 0.025, 0.008, 10)` | Its top touches the crossbar's bottom face. |
| Gantry | 5 × `beam` (2 posts 0.03 square, crossbar 0.03 × 0.04, 2 feet along z 0.04 × 0.025) | ≈ 220 tris. |
| Plinth | `puffy(standWidth, standHeight, standDepth, 0.01, mats.stand, 2)` | Bottom at y = 0; `grainAlong(…, 'y')` if wood. The stand material is its own instance with `userData.display = true` (V3), never shared with lamp parts. |
| Wood | `kit.materials.wood(swatch, { grain, seed: p.seed })` | Tripod legs, columns, candlesticks, blocks, wood plinths. |
| Ceramic glaze | `kit.materials.solid(hex, 0.4)` | Glossier than paint. |
| Fabric / paper shade | `kit.materials.solid(hex, 0.85)` or `kit.materials.pattern(spec)`, wrapped in the **new** `withGlow(material, shadeColor, translucency × factor)` (V2) | Patterns use existing kinds only (no new shader program). |
| Metal shade, hardware, poles, arc tube | `kit.materials.frame(hex, 'metal')` (brass, chrome) / `frame(hex)` (black, white, painted) | |
| Glow (bulbs, shade insides, opal globes, torchiere bowl inside) | **new** `kit.materials.emissive(glowColor, { intensity: glow })` | One per item. |

Already covered and **not** requested: `DECOR.orb` (finials, stacked spheres), `turnedPost` (candlesticks, columns),
`buildPedestal` (floor bases), `buildLegs` / `legLines` (tripod), `STONE_TONES` + the table's stone pattern,
`capSaturation` brass, `beam` (gantry), `puffy` (plinth, block). The cabinet spec lists lamps as a later user of
`buildHandle` knobs; lamps do not need it (finials are lathe orbs).

## New helpers requested
| Helper | Signature | Why | Reusable by |
|---|---|---|---|
| `latheProfile` (core `lathe.js`, approved as V1 / A1) | `latheProfile(knots, { steps = 2 } = {}) → [[r, y], …]`: centripetal Catmull–Rom through the knots in (r, y), `steps` samples per span, knots kept exactly, r clamped ≥ 0, y forced non-decreasing (a dip is flattened), every value mm-rounded | Shades (bell, dome), lamp bodies (jar, gourd, trumpet) and plant pots all want "a few knots → a smooth low-poly profile" instead of hand-written point lists. Same knots → same points on every platform. | plant (pots), lamp, `DECOR` presets later, turned parts |
| `latheShell` (core `lathe.js`, merged with the plant's L1 as V1 / A2; final signature `latheShell(profile, { sides = 12, phase = 0, exponent = 2, ripple = null, thickness = 0, floor = null, bottom = 'open', top = 'open' })`; the text below is the original request) | `latheShell(profile, sides, { thickness, rim = 'round', closed = 'none' \| 'bottom', ripple = null, phase = 0 }) → { outside, inside }`: two non-indexed geometries with flat normals and meter UVs (u around, v along the profile). `outside`: the outer wall along `profile` plus a rounded rim (2 facets, R3) at every open end. `inside`: the inner wall, the profile offset inward by `thickness` along its 2D normal (clamped so r ≥ 0.002 and the walls never cross). `closed: 'bottom'`: `outside` gets a bottom disc and `inside` a floor at `y0 + thickness` (pots). `ripple: { count, depth, kind: 'pleat' \| 'flute' }` modulates r around the axis, inward only (the bbox radius stays max r): pleat = triangle wave, sides = 2·count; flute = rounded scallops, sides = 4·count. Tris: walls 2·sides·(P − 1) each, rims 4·sides per open end, bottom 2·sides. | Every shade is an open thin shell seen from inside (the glow) and outside; `latheSolid` is closed and would show a lid. Two geometries so the caller puts the inside on another material (glow for lamps, a soil-dark or same material for pots). Pots need the closed bottom and fluted / ribbed walls; pleated shades need the same ripple. | plant (pots, planters, fluted pots), lamp (shades, torchiere bowl), later vases / bowls in `DECOR` |
| `materials.emissive` + `glow` option (materials.js; approved as A6, the `glow` option becomes `withGlow(material, color, intensity)`) | `emissive(hex, { intensity = 1 }) → MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: intensity, roughness: 0.9, flatShading })`, `userData.role = 'emissive'`, `userData.glow = intensity`. Plus an optional `glow: { color, intensity }` on `solid`, `pattern` and `frame` (sets `emissive` / `emissiveIntensity` and `userData.glow`) for translucent shades. Contract: at most one `emissive` role per item; an item with one may use 5 draw calls (≤ 6 per `plan/02`). | The plan's emissive role. The app's evening theme scales every material's `emissiveIntensity` by a global factor through `userData.glow` (one traversal, no rebuild). | lamp; later candles, TV screens, wardrobe interior strips, clock faces |
| `warmWhite` (palette.js; approved A5) | `warmWhite(kelvin) → hex`: blackbody approximation (Tanner Helland fit), mixed 55 % toward white, then `capSaturation` so it passes `colourIsCalm`; pure | Glow colour and the point light's colour from one number. Keeps the calm rule without hand-picked hexes. | lamp, candles, any emissive |
| Contract: `lightSources(params)` (plan/02, item contract; approved V3, reshaped) | Optional, pure: `[{ x, y, z, color, strength, range }]` in item space (the bulb centre; `color` = `glowColor`, `strength` 0–1, `range` m) | The app (ui-engineer) keeps **one** shared `PointLight` (castShadow false) in the scene from boot with intensity 0 and moves it to the selected item's first source (item matrix × local), intensity per theme. Never add or remove lights at runtime: three.js recompiles every material when the light count changes (a visible hitch with 100+ items). Build adds no lights, so the kit rule "don't add per-item lights" holds. | lamp; candles, fireplaces later |
| Contract: `balance(params)` (invariants, plan/02; approved V3) | Optional, pure: `{ x, z }`, the item's analytic centre of mass in item space. `stable` uses it instead of the bbox centre when present (test-engineer, `tests/helpers/invariants.js`). | An arc lamp's bbox centre is 0.5–0.7 m outside its base, yet a real Arco does not tip (60 kg of marble vs ≈ 5 kg of arc and shade). The lamp computes it from a small mass table (marble 2,700 kg/m³ × block volume, cast disc 7,200 × volume, steel tube 1.2 kg/m, shade 0.4–1.5 kg, ceramic body 2,000 × lathe volume; a plinth is the floor contact, so with a plinth the plinth centre is used). | lamp (arc; task without a plinth in wave 4), later coat stands, leaning mirrors, the leaning shelf |

**Fallback if `balance` is refused:** arc lamps get a `cross` base (`buildPedestal`, arms 0.40–0.45) and reach ≤ 3 ×
armLength − shadeBottomR (≤ 1.15 m). It passes the bbox-centre `stable`, but the marble-block Arco silhouette is lost.

### Generator-local (stay local, R7)
| Helper | Lives in | Promote when |
|---|---|---|
| `shadeProfile(kind, R, H, topRatio)`, `bodyProfile(kind, …)` (knot tables) | lamp | a vase / urn type wants the body knots, or the plant spec wants the same families: then a shared `LATHE_FAMILIES` table in `fill.js` |
| `BULB_PROFILES`, `buildBulb` | lamp | `DECOR.bulb` if decor ever needs it |
| `buildFitter` (harp, spider, finial, socket) | lamp | — |
| `solveArmPose` (task) | lamp | a second articulated item (easel, swing-arm wall lamp) |
| `arcPoints(reach, apex, …)` | lamp | — |
| `buildPlinth`, `buildGantry` (display stands) | lamp | another type needs a stand (plants on plinths, wall items on a display wall): then a core `display.js` |
| `lampBalance(p)` (mass table) | lamp | — |

## Failure modes and guards
| Failure | Guard | Test |
|---|---|---|
| Item floats | Every floor part (plinth, gantry feet, pedestal base, tripod feet, arc block / disc) starts at y = 0; tripod splay ≤ 0.35 × legHeight (sink ≤ 9 mm, R6); no tube reaches the floor (the arc tube starts inside the base) | grounded (parts + merged) |
| Lamp floats above its plinth | The lamp is built at y0 = `standHeight` exactly; table body / task foot bottom = y0 | connected; type check: lamp min y = standHeight ± 1 mm |
| Shade floats | Classic: harp + spider meet the shade's top ring and the finial; neck-fit shades: the shell's top opening radius = socket cap radius, 3 mm overlap; arc: end stem enters the socket cap; pendant: cord from the canopy into the socket cap. (The shade's bbox encloses the bulb, so `connected` alone would not catch a missing fitter.) | connected; type check: shade top ring within 2 mm of a spider / socket part |
| Shade intersects the body | `bodyRadius ≤ shadeBottomR − 0.03`; where the body reaches above the shade bottom (`neckGap < 0`), the body radius at that height ≤ the shade's inner radius − 0.01 (checked on the two profiles) | type check `shadeClearsBody` |
| Bulb pokes out of a fabric / paper / metal shade | bulb y-range inside [shade bottom + 0.01, shade top − 0.02] and bulb radius ≤ 0.6 × shade inner radius at that height; bare and globe kinds exempt | type check `bulbInsideShade` |
| Shade too big or too small for the body | ta classic: 2·shadeBottomR in [0.8, 1.25] × bodyHeight (rule: shade ⌀ ≈ base height), shadeHeight ≤ 0.42 × height | param range test |
| Arc tips over | `balance(params)` inside the base footprint minus 0.02 m (mass table); else clamp reach down | `stable` with `balance` |
| Arc shade too low / hits the floor or the tube | apex − hang − shadeHeight ≥ 1.40 (raise apex, then shorten shadeHeight); the last arc span is vertical over the shade axis; control points monotone in x | type check `arcClearance` |
| Arc self-intersects or kinks | control points are fixed fractions of reach / apex; tube segments 20 | snapshot |
| Task head on / through the plinth, or past its edge | pose solver clamps (head ≥ 0.10 above the foot top, cone rim inside the plinth top − 0.03) | type check: head bbox inside the plinth's plan rect, above y0 |
| Task arms do not meet | E and H shared by both arms (rods end inside the knuckles, overlap ≥ 3 mm) | connected |
| Task lamp would tip on its own (wave 4, no plinth) | `lampBalance` of the lamp alone inside the foot hull; else pull lowerTilt back | type check `balanceInsideBase` |
| Pendant shade hits the gantry | `standWidth/2 − 0.015 ≥ shadeBottomR + 0.12`; shade top ≤ crossbar − 0.20; shade bottom ≥ 0.75 | type check |
| Gantry tips | Symmetric in x; feet 0.42–0.52 deep in z under each post | stable |
| Inside and outside walls z-fight at distance | shell thickness ≥ 0.003; glow and shade are different materials anyway | snapshot at grid distance |
| Glow reads as flat white blobs | `warmWhite` caps chroma but keeps a warm tint; glow ≤ 1.5; the emissive role only on insides, bulbs and opal | snapshot, evening theme review |
| Loud colours | Every colour through the pickers (`fabricColor`, `paintColor`, `accentColor`, `harmoniousSecondary`, `shade`, `capSaturation`, `STONE_TONES`, `FRAME_COLORS`, `pickWood`, `warmWhite`) | colour-calm (500 seeds); test-engineer adds `material.emissive` (when non-black) to the calm scan |
| Thin parts shimmer or cast stripe shadows | cord r ≥ 0.004; harp / spider / cord `userData.noShadow` | snapshot |
| Silhouettes blur (table vs floor, floor vs arc) | Height bands: table lamp tops ≤ 1.45 (with plinth), floor ≥ 1.40 with a single pole / tripod on the axis, arc always reaches ≥ 1.0 m sideways; torchiere has no hanging shade | type check: height window per style; snapshot per style |
| Point light causes a hitch | one permanent light, moved, never added / removed; castShadow false | browser perf check (backlog 3.7) |
| Too many triangles | lathe sides 12–16 (pleats ≤ 36 sides), arc tube 20 × 6, no springs | budget report: p95 ≤ 2.5k, max ≤ 6k |
| Too many draw calls | role merge to ≤ 4 + 1 emissive | type check `materialsAtMost5` |
| Item bigger than its cell | arc: `blockHalf + reach + shadeBottomR ≤ 1.95` (clamp reach); gantry ≤ 1.30; plinths ≤ 0.62; tripod foot ⌀ ≤ 0.80 | fitsCell |
| Grain flips on wood blocks / plinths | `grainAlong(…, 'y')` on blocks and plinths; turned parts set their own | snapshot |

Proposed `TYPE_RULES.lamp`: `maxSize { width: 2.0, height: 2.35, depth: 0.85 }`; checks `shadeClearsBody`,
`bulbInsideShade`, `arcClearance`, `balanceInsideBase`, `materialsAtMost5`, `styleHeightWindow`.

### Budget estimate (worst case per style)
| Style | Parts → tris | Total |
|---|---|---|
| table (classic, pleated empire 18 pleats, stacked spheres, plinth) | plinth 300 + 3 spheres ≈ 600 + neck 24 + socket 32 + bulb 112 + harp 48 + spider 48 + finial 72 + pleated shell (36 sides, 2 points: walls 144, rims 288) 432 | ≈ 1.7k |
| table (bell shade 16 sides × 8 points, jar 14 × 10 points) | plinth 300 + shell 4·16·7 + 128 = 576 + jar ≈ 310 + fitter ≈ 340 | ≈ 1.5k |
| floor (tripod, bell) | 3 legs ≈ 120 + hub 144 + pole 32 + fitter 340 + shell 576 | ≈ 1.2k |
| task (block foot, plinth) | plinth 300 + foot 300 + 3 knuckles 96 + 4 rods 96 + cone shell (12 × 5) 288 + socket + bulb 144 | ≈ 1.2k |
| arc (marble block, dome 16 × 7) | block 588 + tube 240 + stem 24 + dome shell 512 + socket + bulb 144 | ≈ 1.5k |
| pendant (gantry, dome) | gantry 220 + canopy ≈ 180 + cord 16 + dome shell 512 + socket + bulb 144 | ≈ 1.1k |

Every lamp stays under 2k: lamps are the cheap type, which leaves frame budget for the evening theme and the point
light. Draw calls: ≤ 5. Build time: ≈ 1 ms (Node), mostly lathe generation.

## describe() rows
| Section (group) | Label | Value format |
|---|---|---|
| style | Style | `Table lamp`, `Floor lamp`, `Task lamp`, `Arc lamp`, `Pendant` |
| shape | Form | `classic`, `mushroom`, `globe`, `pole`, `tripod`, `column`, `torchiere` (hidden for task, arc, pendant) |
| shape | Shade | `drum ⌀ 38 cm`, `pleated empire ⌀ 34 cm`, `dome ⌀ 45 cm`, `bare bulb` |
| shape | Height | `64 cm` (table, task: lamp only) / `1.62 m`; arc: `2.10 m · reach 1.30 m`; pendant: `drop 55 cm` |
| shape | Display | `on a plinth (60 cm)`, `on a display gantry`, — |
| base | Base | `ginger jar`, `gourd`, `column`, `candlestick`, `stacked spheres`, `trumpet`, `disc`, `cross foot`, `tripod foot`, `wooden tripod`, `turned column`, `marble block`, `cast disc`, `cord` / `rod` |
| base | Arm | task only: `elbow 110° · head 55°` |
| palette | Colours | `{ swatches: [shadeFabric, paint, accent] }` (when the group applies) |
| finish | Shade | `linen fabric`, `paper`, `painted metal`, `brass`, `opal glass`, `ticking fabric` |
| finish | Body | `glazed ceramic`, `oak`, `brass`, `white marble`, `black` |
| finish | Hardware | `brass`, `chrome`, `black` |
| light | Light | `2700 K · warm` / `3200 K · soft white` / `2200 K · candle`; bare bulb shape |
| — | swatches | `[shadeColor, bodyColor, hardwareColor, glowColor]` |

## Grid cell
spacing: **2.1 m**, spacingZ: **1.5 m** (W2, opt-in), gridSize: **11** (121 items), `mixWeight` 1.

- **Driver (x):** the arc lamp, clamped to `blockHalf (≤ 0.21) + reach (≤ 1.45) + shadeBottomR (≤ 0.24) ≤ 1.95`. The
  fits-cell limit is 2.0, so 0.05 m of headroom. Next widest: the gantry (≤ 1.30).
- **Depth (z):** at most 0.80 (tripod foot ⌀); plinths ≤ 0.62, gantry feet ≤ 0.52, arc block ≤ 0.32. `spacingZ` 1.5
  leaves 0.6 m headroom. Lamps are thin silhouettes; a 2.2 m arc hides little of the row behind (unlike a tall chest).
  Fallback: square 2.1 cells (everything fits).
- **Small items:** a table lamp on its plinth is ≈ 0.5 × 0.5 × 1.2 m in a 2.1 × 1.5 cell, comparable to cabinet
  nightstands. Accepted.
- **Budget:** ≈ 1.3k tris median × 121 ≈ 0.16M tris; ≤ 5 draws × 121 ≈ 600 draws (the cabinet grid is ≈ 320). If the
  browser perf check shows draws as the limit, the glow could fold into the shade for unselected items, but that is
  not proposed now.

## Open questions
1. **Pendant presentation.** I show pendants under a thin display gantry (two posts, crossbar, T-feet, ceiling rose
   under the bar). Alternatives: an app-wide "ceiling" for pendant grids (couples the app to one type), or a floating
   pendant with an exemption from `grounded` / `connected`. OK with the gantry?
2. **Plinths for table and task lamps.** Table and task lamps stand on a display plinth (side-table / desk height) that is
   part of the item, in its own `stand` role. Without it they are 0.5 m specks on the floor. Keep the plinth, or show
   them on the floor?
3. **Stands in ensembles (wave 4).** Proposal: `generateParams` sets `stand: 'none'` when `dna` says the lamp sits on a
   host (nightstand, desk, over a dining table), and the ensemble places it on the host's `surfaces(p)` top. Agree that
   this is a `dna` input and not a new param group?
4. **`balance(params)` for `stable`.** The arc lamp needs a centre-of-mass point instead of the bbox centre (a real Arco
   is stable thanks to 60 kg of marble). Approve the optional contract member, or take the fallback (cross base, reach
   ≤ 1.15 m, no marble block)?
5. **Point light.** One permanent shared `PointLight`, moved to the selected lamp, intensity 0 otherwise, no shadows, via
   an optional `lightSources(params)`. Should it be on in the day theme too, or only in the evening theme? (My
   recommendation: both, subtle in the day theme.)
6. **Lathe sides.** R3 allows 16 sides only for discs ⌀ > 0.8 m. Shades are the hero part: I ask for 16 sides on shades
   and discs ⌀ ≥ 0.30 (12 below) and 2 × pleatCount (≤ 36) on pleated shades. Approve the exception for lathe shells?
7. **Emissive draw-call allowance.** Lamps use ≤ 4 normal roles + 1 emissive = 5 draws (the plan allows ≤ 6). Confirm
   the emissive role always counts as its own draw and may not be folded into another role.
8. **Evening theme.** The backlog lists an optional dark theme. Should it ship with wave 3 (it is where lamps shine), and
   does it scale every `userData.glow` material, or only lamps?
9. **Style set.** Plan: floor, table, pendant, arc. I added **task** (balanced-arm desk lamp) as a fifth style: a very
   different zig-zag silhouette and a natural partner for the desk. Keep it? Deferred: wall sconce, chandelier /
   multi-pendant cluster, banker's lamp, paper lantern, task-arm springs.
10. **Lathe helper shape with the plant spec.** `latheShell` returns `{ outside, inside }` (two geometries) and
    `latheProfile` smooths knots. If the plant designer asks for a different signature (for example one geometry with a
    soil cap), the architect should merge both into one helper in `_kit-additions-wave3.md`.
11. **Colour-calm for emissive.** The calm test reads `material.color` only. Should the test-engineer add
    `material.emissive` (when non-black) to the scan? `warmWhite` is built to pass.

## Architect review (wave 3, M5)

**Verdict: approved with edits.** A strong first "light" type: silhouettes are separated by height band and mass, the
draw rule keeps re-rolls smooth, the pose solver and arc clearance are pure and testable, and every lamp stays under
2k tris. Final names, signatures and order are in `specs/_kit-additions-wave3.md`.

Changes (applied above):
1. **Lathe API merged with the plant (V1).** Core `src/core/lathe.js`: `latheProfile`, `radiusAt`, `latheShell(profile,
   { sides, phase, exponent, ripple, thickness, floor, bottom, top }) → { outside, inside }`, `latheShellTris`. Lips are
   always rounded (2 facets); `closed: 'bottom'` became `bottom: 'closed'`; opal globes use `latheShell` with
   `thickness: 0` and both ends closed. `shadeProfile`, `bodyProfile`, `BULB_PROFILES` stay lamp-local.
2. **Emissive (V2).** `kit.materials.emissive(glowColor, { intensity: glow })`, one per item, never folded: ≤ 4 roles + 1
   emissive = **5 draws**. Translucent shades use `withGlow(material, color, intensity)` instead of a new `glow` option
   on the factories.
3. **`lightSources` reshaped (V3):** `[{ x, y, z, color, strength, range }]`; the app keeps one shared `PointLight`
   (no shadows), moved to the selected lamp's first source.
4. **`balance(params)` approved (V3)**; the lamp's unit test must show `balance` moving toward a heavier base. The marble
   block stays; the cross-base fallback is not needed.
5. **Stands (V3, V10):** the stand material is its own instance with `userData.display = true` (survives the merge),
   never shared or folded; the role merge text is updated.
6. **R3a (V7):** 16 sides for shades and discs ⌀ ≥ 0.30, 12 below, pleats `2·count` ≤ 36.
7. **Colour-calm scans `material.emissive`** (test-engineer); `warmWhite` is core (A5).
8. **Grid (V14):** 2.1 × 1.5, gridSize 11, `mixWeight` 1 (gate item 6).

Open questions: 3 (dna stand-off) approved in principle for M6; 4 approved; 6 approved (R3a); 7 confirmed (the
emissive role is always its own draw); 10 done (V1); 11 yes. **Human gate:** 1 and 2 (display stands, recommended
yes), 5 (point light on in both themes, recommended), 8 (evening theme as a default-off toggle, recommended), 9 (keep
`task`, recommended).

Notes for the generator-engineer:
- `latheShellTris` gives exact shade costs; use it in the budget test instead of hand formulas.
- Use `radiusAt` on the shade and body profiles for `shadeClearsBody` and `bulbInsideShade`.
- `cordColor` "fabric = accent": the accent is drawn in `palette` on every seed, so no extra draw is needed.
- The torchiere bowl's inside faces the camera from above: check it at grid distance with the glow ≤ 1.5.
