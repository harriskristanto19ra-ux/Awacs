# Make a plane from scratch

Give this file to Claude and it builds a plane for the game: a real 3D mesh with realistic paint and parts that move like on the real aircraft, ready for Blender and Unreal. The F-22 in `Models\f22-mesh\` was made this way.

## How to use it

1. Start a new Claude Code session in the folder `C:\Users\<you>\Home gen` (the tools are there). One plane per session. Plug the laptop in: on battery it is many times slower.
2. Paste this and change the name of the plane:

   > Read `C:\Users\<you>\Awacs game project\MAKE-A-PLANE.md` and build an **F-16C** from scratch. Show me pictures at every stop.

3. Add whatever you have: photos, a drawing.

**The mesh is the focus, not the skin.** Shape, moving parts and clean geometry come first. The paint comes last: one simple realistic skin, made new for this mesh. No other skins or camouflage schemes until the user asks for them.

Claude stops three times to show you pictures: the bare shape, the moving parts, the paint. Say what you don't like right there. A change is easy at that moment and slow later.

**What you get**, in `C:\Users\<you>\Awacs game project\Models\<plane>-mesh\`:

| File | For |
| --- | --- |
| `<plane>.blend` | Blender: the plane with sliders for stick, throttle, gear and doors |
| `<plane>-flying.blend` | the plane flying six manoeuvres, press space to play |
| `game/` | `.glb` and `.fbx`, lighter versions, collision blocks, textures, animations, C++ file |
| `README.md`, `preview.jpg`, `pictures/` | how to use it, and what it looks like |

---

# For Claude: the recipe

Do the steps in order. Use simple English with the user. When it is unclear which spot they mean, send a labelled picture (A, B, C) and ask one clear question.

## The rules (the user checks these first)

1. **No lines.** No crease, seam, groove or thin line on the skin. Only faint painted panel lines and the real gaps around moving parts are allowed. Most important: the upper back, and where the wing meets the body.
2. **Smooth surfaces.** No dents, bulges, waves or flat patches. The user looks from low side angles and in black paint, where these show most.
3. **Nothing overlaps.** No part passes through another in any position: flaps at full travel, gear going up and down, doors and bays open.
4. **No holes.** You never see through the plane, or into it, at gaps, doors, slots and nozzles.
5. **Mesh first, skin last.** Work in plain grey until the user has approved the shape and the moving parts. Then make only the realistic paint, matte with little shine. **Never reuse an old skin:** not the F-22's textures, and not the `skin.glsl` files in `Home gen\models\`. They were not made for this mesh and don't fit it.
6. **Our own work only.** Measure drawings and look at photos, but never copy a downloaded mesh or its texture. `models/f22m` is non-commercial: never use it in the game or copy from it.
7. **Ask before** downloading or installing anything. Never change finished models or the folder `work/f22-mesh`.

## 0. Ask once

Send these as one message. If the user has no wish, take the answer in brackets.

- Which version, one or two seats? (the most common one)
- Weapons inside, under the wings, or both? (as on the real plane)
- Markings? (none: the game has made-up nations, so no real national signs. Keep a clean version for the game's own signs)

Don't ask about paints: it is the realistic one only.

## 1. Collect the facts

- **Sizes:** length, wingspan, height on the wheels, from an official source (air force or maker). The model must match within 1 %.
- **A three-view drawing** (top, side, front). Wikimedia Commons usually has one. Measure it in the browser.
- **Photos:** front, side, above, **below**, **behind**, landing gear, open bays, cockpit.
- **Angles of all edges.** Stealth planes use only two or three directions (F-22: 42 and 17 degrees).
- **How it flies:** which surfaces it has, what it uses as an air brake, whether the nozzles steer and which way, flap angle and nose angle for landing. Look for flight test papers and old Flight International articles.
- Write down which numbers are published and which are your estimate. The README must say so.

## 2. Set up the tools

The F-22's scripts are the toolbox: `C:\Users\<you>\Home gen\work\f22-mesh\`. Copy them and change the names (example: F-16, in Git Bash):

```bash
cd "/c/Users/<you>/Home gen/work"
mkdir f16-mesh && cp -r f22-mesh/{geo,webtest,*.sh,*.py} f16-mesh/ && mkdir -p f16-mesh/{tex,out,log,check}
cd f16-mesh && sed -i 's/F-22/F-16/g; s/F22/F16/g; s/f22/f16/g' *.sh *.py geo/*.py webtest/*
```

The folder `tex` starts empty on purpose: it held the F-22's skins, and the scripts make everything in it again for the new mesh.

**Realistic paint only.** The F-22's scripts expect seven paints and stop when one is missing. Change this in the **copy** (never in `f22-mesh`), and keep the number 1 for Realistic, so other paints can be added later:

| File | Change |
| --- | --- |
| `package.sh` | `0,1,2,3,4,5,6` becomes `1` in both `paint.py` calls and in `glb:` |
| `geo/make.py` | plain grey without textures until step 7. Then `skin()` loads only `…_Realistic.jpg`, `…_Realistic_Clean.jpg` and `…_Realistic_ORM.jpg` |
| `geo/rig.py` | the `Paint` slider offers only Realistic |
| `geo/beauty.py`, `geo/finalsheets.py` | every picture uses `Paint=1`; leave out the sheet that compares paints |

`./run.sh script.py` runs a script from `geo/` in Blender without a window. The first line of every script says what it does.

| | Scripts in `geo/` |
| --- | --- |
| **Keep** | `core.py` (mesh building blocks), `uvmap.py`, `bake.py`, `make.py`, `export.py`, `gamecode.py`, `clips.py`, `verify.py`, all check scripts |
| **Write new** | `shape.py` (the surfaces), `plan.py` (cut lines), `airframe.py` (body and intakes), `moving.py` (flaps, tails, fins, nozzles), `bays.py` (weapon bays, wheel wells, doors) |
| **Adapt** | `gear.py`, `cockpit.py`, `gun.py`, `assemble.py` (which part hangs on which bone, limits), `rig.py` (sliders, formulas, height above the floor), `fly.py` (weight, wing area, thrust, drag), `layout.py` (texture layout), `paint.py`, `skinart.py`, `paint_details.py` |

Numbers that depend on the plane's length: `X0` in `core.py` and `layout.py` (half the length), `SIZE` in `layout.py` (metres per texture), `TILT`, `S0` and the wheel height at the top of `rig.py`.

If the toolbox is gone, write it again from this file. The method and the key numbers are all here.

## 3. The shape

Metres. `s` = distance back from the nose tip, `z` = sideways, `y` = height above the nose tip. Build the right half and mirror it.

**The idea that makes it smooth:** the whole upper side (nose, canopy, back, wings) is **one** surface, `top(s, z)` = the height at that place. The whole underside is a second one, `bot(s, z)`. Flaps, doors and canopy are cut out of these two later. Nothing is glued on, so there are no joint lines and nothing sticks out.

1. **Outline from above:** nose edge, intake lips, wing and tail edges, as points and straight lines with the real angles.
2. **Side profile:** height of the centre line, top and bottom, every 20 to 50 cm. The canopy belongs to it.
3. **Cross-sections:** at 10 to 15 places along the body, the height at about 9 points from the middle outwards.
4. **Fit one smooth surface** through all these points (cubic B-spline, class `Sheet` in `shape.py`) with a penalty on bending. Measured points always wobble a little; the penalty takes the wobble out. Strong weight on the outer edges (12), weak on the sections (1 to 3), level across the centre line.
5. **Wing:** real thickness (F-22: 5.9 % at the root, 4.3 % at the tip), sharp leading edge, trailing edge about 6 mm thick.
6. **Wing root:** let the wing's own surface run on into the body as points for the fit. Then body and wing are the same surface and no line can appear. This is the place where most planes go wrong.
7. **Shading:** take the surface directions (normals) from the formula, not from the triangles.
8. **Round bodies** (F-16, MiG-29, most older jets): a height does not work on a round side. Describe the body by angle around its centre and build it with `panel3` in `core.py`, which takes any smooth surface. If the real plane has a clean corner between body and wing, a clean corner is right.

While parts are missing, let `assemble.py` build only what exists. Then look at it in black and with stripes (test colours for finding dents, not skins). A stripe that kinks is a crease, a ring is a dent:

```bash
./run.sh look3.py black backl,backr,rootl,rear,nose,front,belly,over
./run.sh look3.py grey z_backl,z_rootl,z_rear,z_over
```

**STOP 1.** Show the user the bare shape, unpainted, from the side, above, below, front and both three-quarter views, in grey and in black, and the outline over the drawing. Go on only when they are happy.

## 4. Moving parts, gear, bays, cockpit

**Every moving part and its hole share the same cut line.** Then it always fits.

| Place | Size on the F-22 |
| --- | --- |
| Gap around a door | 5.6 mm, with a narrow dark ledge behind it |
| Flap in its hollow | 3.5 mm of air |
| Inner end of a leading-edge flap | 8 mm, cut square to its hinge |
| Inner end of a flaperon, under the rudder | 2 cm |
| Two doors that meet | 0.2 mm; one starts to open a moment earlier |
| Door thickness | 3 cm |

- **Flaps:** the hinge side is a round nose that sits in a hollow of the wing. It turns without touching, and the gap stays thin. Flaps and wing end at the body's side; nothing of them is inside the body.
- **Engines:** hollow and dark, with a fan in front and a glowing disc deep inside. Close every slot next to a moving nozzle with a dark plate behind it (1 cm of air), or the slot glows when the afterburner is on.
- **Landing gear:** build it down, store it up. Doors open first, then the legs move. Pivots sit inside the skin. Folded, every part is fully inside. Down, the wheels touch the floor exactly.
- **Bays and wells:** boxes with ribs and pipes. Door rims and the first 7 cm of the walls are dark, otherwise bright dashes show along the shut doors.
- **Missiles:** each on its own bone.
- **Cockpit:** seat, panel, screens, pilot, smoky glass.

## 5. Skeleton and controls

- Bones: `Root` → `Body` → one bone per moving part. Every point hangs 100 % on one bone. Every bone turns about its own **X axis**.
- **Plus means:** doors open, gear down, leading edge down, trailing edge up, rudder inwards, nozzle up.
- The rest pose is the clean plane: gear up, doors shut, everything straight.
- Attach points: `FX_Exhaust_R/L`, `FX_Wingtip_R/L`, `FX_Muzzle`, `CAM_Pilot`, and `HP_1_R`, `HP_2_R` … for every place that can carry a weapon.

**Keep all names the same for every plane** (bones, sliders, animations, C++ file). Then the game can fly all planes with the same code.

- **Sliders:** Pitch, Roll, Yaw, Throttle (0 idle, 1 full, 2 afterburner), Air brake, Speed, Angle of attack, Flaps, Gear, Canopy, Main bays, Side bays, Gun, Paint (only Realistic for now), Glass, Markings, Pilot, Missiles.
- **Animations:** `Stick_Pitch`, `Stick_Roll`, `Pedals`, `Nozzles_Steer`, `Nozzles_Open`, `Afterburner`, `Flaps_Down`, `Air_Brake_Out`, `Leading_Edge_Down`, `Gear_Down`, `Canopy_Open`, `Main_Bays_Open`, `Side_Bays_Open`, `Gun_Door_Open`, `Wheels_Roll`, `Fans_Turn`, `Controls_Check`, and `Fly_Takeoff`, `Fly_Roll`, `Fly_Hard_Turn`, `Fly_Loop`, `Fly_Air_Brake`, `Fly_Landing`.

**The flight computer** turns stick and throttle into the angle of every part. The user moves the stick, never single flaps. These are the F-22's formulas (`LAW` and `formulas()` in `rig.py`), in degrees and knots. Start from them and change the numbers to the new plane's facts:

```
PA     = max(Flaps, Gear*smoothstep(50,110,Speed)*(1 - smoothstep(250,330,Speed)))     landing flaps
Q      = clamp((290/Speed)^2, .14, 1)                                                  the faster, the smaller the movements
MACH   = smoothstep(560,640,Speed)          HIGH = smoothstep(20,36,Angle)
DROOP  = smoothstep(5,15,Angle)*(1 - HIGH)*(1 - MACH)                                  flaps help to turn
BRAKE  = Air_Brake*clamp((380/Speed)^2, .3, 1)
VECTOR = clamp(Pitch*20*clamp(1 - smoothstep(260,420,Speed) + HIGH, 0, 1) + .12*max(Angle - 20, 0), -20, 20)
OPEN   = 9*(1 - smoothstep(0,.9,Throttle)) + 12*smoothstep(1,1.5,Throttle)             nozzle: wide at idle, narrow at full, wide in afterburner

Leading edge = clamp(max(1.3*max(Angle - 2, 0)*(1 - MACH), 22*PA) - 3*MACH, -3, 33)
Flaperon     = clamp(-35*PA - 13*DROOP - 30*BRAKE*(1 - PA) + side*Roll*16*Q*(1 - .5*HIGH), -35, 30)
Aileron      = clamp(-18*PA -  8*DROOP + 28*BRAKE*(1 - PA) + side*Roll*25*Q*(1 - .6*HIGH)*(1 - .7*MACH), -30, 30)
Tail         = clamp(Pitch*26*max(Q,.2) + .22*max(Angle - 8, 0) + side*Roll*(5 + 8*HIGH)*max(Q,.3), -30, 30)
Rudder       = clamp(-side*(Yaw*28 + Roll*(3 + 15*HIGH))*Q - 28*BRAKE, -30, 30)
Nozzle flaps = VECTOR + OPEN (upper), VECTOR - OPEN (lower)                             side = +1 right, -1 left
```

The same text drives the sliders in Blender, makes the animations and writes the C++ file, so they can never differ. The manoeuvres come from simple physics (`fly.py`: lift, drag, thrust, weight), and the stick is worked out from the movement. Don't set flap angles by hand.

**STOP 2.** Show the user, still in plain grey: gear half way and down, flaps, air brake, all doors open, nozzles at idle, full power and afterburner.

## 6. Check it

Run these after every change of the shape. Add the new plane's parts to the lists in `overlap.py`.

| Command | Finds | Good is |
| --- | --- | --- |
| `./run.sh overlap.py flaps,noz,fan,gear,bay,side,canopy,gun,all,mix,lr,fine,fly` | parts that touch in any position or manoeuvre | only `OK`, no `HIT` |
| `./run.sh limits.py` | how far each surface can turn before it touches | more than its limit |
| `./run.sh signs.py` | which way each surface turns | as in step 5 |
| `./run.sh leaks.py`, `backs.py` | holes and flipped faces | nothing |
| `./run.sh opensee.py`, `slotsee.py`, `gapsee.py` | seeing through bays, nozzle slots and door gaps | close to 0 |
| `./run.sh lodpoke.py` | inside parts that stick out of the lighter versions | close to 0 |
| `./run.sh sliders.py <plane>.blend` | sliders that don't follow the formulas | 0 problems |
| `python geo/glbcheck.py <file>.glb` | mistakes in the game file | no problems |
| `node webtest/engine.mjs …` (usage in its first lines) | how it looks in a real game engine | no holes, no errors |

A game engine does not draw the back of a surface. A slot that looks black in Blender can be a hole there, so look in the engine early.

## 7. Paint: realistic only, and last

Start only after STOP 2 is approved and step 6 is clean. The skin is not the focus: make one good pass, show it, and fix only what the user points out. If something looks wrong because of the shape, fix the mesh, don't hide it with paint.

**Make the skin new for this mesh.** Lay out the textures from the finished mesh (`uvcheck.py`, `bake.py`) and place every panel, vent and light by the new plane's own shape and photos. The places in `skinart.py` are the F-22's: replace them, don't move or stretch them.

Make **one** paint, the realistic one, with and without markings. Don't make Standard, Splinter, Desert, Arctic, Black or Black and gold. The F-22 keeps the seven it has.

Three textures of 4096 pixels: **Upper** (the whole top as one piece, so there is no seam on the back), **Lower**, and **Details** (gear, bays, cockpit, engines). After every change of the shape run all of this again, in this order:

```bash
./run.sh uvcheck.py                                    # places everything on the textures
./run.sh bake.py 4096 1024                             # soft shadows in the corners
python geo/paint_details.py                            # small parts
python geo/paint.py 4096 1 upper orm                   # 1 = Realistic
python geo/paint.py 4096 1 lower orm
```

Rules for the paint:

- Paint only the pattern the real plane wears, in real size. Its edges are soft, unless the real ones are hard (the Su-57's pixels). The left and right side are never the same.
- Keep greys neutral. The sky already adds blue.
- No strong shine. Panel lines and bolts stay faint, above all on the back.
- Paint edges end in a real gap, not in the middle of a surface.
- **Never:** white triangles, gold lines on doors and bays, a line along the wing joint, dark soft spots behind the canopy (from low angles they look like dents).

### The realistic texture, layer by layer

This is what makes the plane look real and not like a toy. It copies the paint of the real aircraft.

**First look:** take 5 to 10 photos of the real plane from above, below, both sides, the nose and the engines. Lay the photo from above over the model's outline and note, in metres, where colour fields, panels, vents, lights and patches sit. Then draw everything yourself. Never paste a photo onto the plane.

**Then paint in this order.** The numbers are the F-22's (colours from 0 to 255). Take the new plane's own colours and places from its photos.

| Layer | What it looks like | On the F-22 |
| --- | --- | --- |
| 1. Base colour | the real greys, neutral | top 144, 144, 142; underside 127, 128, 128 |
| 2. Camouflage | big fields with wide, soft, slightly uneven edges; one in each wing, tail and fin, some on the back | 104, 103, 102; edge 9 cm soft, with a half-tone 127 about 26 cm wide around it |
| 3. Pale edges | front and back edges of wings, tails, fins and intakes; the canopy frame | 161, 164, 161 |
| 4. Nose cone | smoother and a little paler, with a sawtooth joint behind it | 150, 152, 152 |
| 5. Panels and bolts | hairlines and rows of tiny dots, only just visible | line 5 mm, dot 9 mm, one every 5 to 8 cm |
| 6. Repair patches | small sawtooth, six-sided and diamond pieces, a touch lighter or darker, with a slightly different shine | 120 on top, 95 below; 10 to 42 cm long; only about 5 % lighter or darker |
| 7. Vents and slots | bronze meshes, black slots, sensor windows, exactly where they are on the real plane | 98, 84, 68 and 34, 34, 36 |
| 8. Wear | big soft blotches, fine streaks along the airflow, tiny paint chips on the front edges | chips only on the first 7 cm |
| 9. Dirt and soot | starts at joints, doors and vents, is drawn out **backwards** by the air; soot near the engines | 72, 69, 66, never stronger than 30 to 40 % |
| 10. Lights and markings | glow strips, wing-tip lights; markings only slightly lighter than the paint | glow 186, 192, 150 |
| 11. Engines | heat-baked tan, a jagged dark joint, pale tips; inside rust streaks and rows of tiny holes | 148, 125, 102, then 182, 179, 172 |
| 12. Shine | quiet satin that changes a little from patch to patch | roughness 0.46, metal 0.5 |

**Where it goes:** places in `skinart.py`, colours and layers in `real()` in `paint.py`, shine in `orm_real()`, engines in `hot()` in `paint_details.py`. Always save a second version without markings (`…_Clean`).

**It looks fake when:** soft camouflage has hard or wavy edges, left and right are mirrored, panel lines are strong, dirt sits in round spots, the greys are blue, or something is pure black or white.

**Other planes:**

- *Stealth jets (F-35, J-20, Su-57):* few and faint lines, sawtooth patches, pale edges, like the F-22. The Su-57 has two greys in a pixel pattern. The J-20 is an even dark blue-grey with paler front edges.
- *Older jets:* two or three matte greys, more panels and bolts (still faint), more dirt and oil behind the doors, bare metal around the engines.

**Quick look** without building everything (paint 1 is Realistic; the `.blend` must exist already):

```bash
python geo/paint.py 4096 1 upper orm && python geo/paint.py 4096 1 lower orm
./run.sh skinlook.py check/skin top,side,low,back,nose,fin,belly,noz
```

Put each picture next to a real photo from the same angle. Fix the biggest difference first, then compare again.

**STOP 3.** Show the user the realistic paint large, next to a real photo if they want, with the gear up, from a low side angle and from above behind. Don't offer other paints.

## 8. Files for the game

`./package.sh all` builds everything, with one `.glb` (Realistic). `./package.sh files` skips the painting.

The game shows many planes at once, so it needs lighter versions (from `GAME-DESIGN.md`, part 11):

| Version | Triangles | How |
| --- | --- | --- |
| Full zoom | about 170k | everything |
| Close | about 49k | level 2 of `LODS` in `rig.py` (F-22: 51k) |
| 50 % zoom | 10k to 15k | level 3, but only what is visible with all doors shut: no cockpit, pilot, gear, bays or missiles, and a dark solid canopy |
| Far away | about 2k | Blender's Decimate on the version above, without a skeleton |

- The two lightest versions are **not made yet, not even for the F-22** (its lightest has 35k). Smaller numbers in `LODS` don't work: below `(.24, .28)` the scripts stop. Leave parts out instead.
- Friends and enemies that are never seen up close: dark solid canopy, a shallow dark box for the bays, two or three materials (Upper, Lower, Details).
- Weapons under the wings are separate files on the `HP_…` points, because the player changes the loadout.
- Files are in metres (`.glb`) and centimetres (`.fbx`). In Unreal turn the mesh by −90° so that the nose points along X.

## 9. Hand over

- `README.md` in the model's folder: sliders, limits in degrees, how to use it in a game, what is real, what is estimated, what is not tested. Use the F-22's README as the pattern.
- `preview.jpg`, one row in `C:\Users\<you>\Home gen\models\README.md`.
- The tools build into `C:\Users\<you>\Home gen\models\<plane>-mesh\`. When the user is happy, copy that folder to `C:\Users\<you>\Awacs game project\Models\`, next to the F-22.
- A flight video only if the user wants one (`ctlrender.py`, `flyrender.py`, `video.sh`).
- Tell the user in a few lines what was built and where it is. Unreal, Unity and Godot are not installed on this laptop, so say that they are not tested.

---

## When the plane is different from the F-22

| The plane has | Do this |
| --- | --- |
| Round nozzles (almost every other jet) | a tube with a sawtooth end. Front ring on the bone that steers, rear ring on a second bone that grows and shrinks. Two bones instead of 15 petals |
| Nozzles that don't steer (F-35A and C, F-16, J-20) | leave out `VECTOR` |
| Nozzles that steer in all directions (Su-57, Su-35) | two angles per nozzle, each side on its own; they also help to roll and turn |
| Canards (J-20, Typhoon, Gripen) | one bone each, the whole surface turns; they help with pitch and roll |
| LEVCONs (Su-57) | the front part of the body's edge tilts down with the angle of attack |
| Fins that turn as a whole (Su-57, J-20) | one bone per fin; both trailing edges outwards = air brake |
| An air brake panel (F-15, Su-27) | a door with its own bone, opened by `Air_Brake` |
| A delta wing without a tail (Mirage 2000) | the same flaps do pitch and roll |
| Swing wings (F-14, MiG-23) | one bone per wing, angle follows `Speed`; dark seal in the slot |
| Hook, folding wings (carrier jets) | extra sliders `Door Hook`, `Door Wing fold` |
| Weapons under the wings | pylons and `HP_…` points; no weapon bays |
| Four engines and a radar disc (the AWACS itself) | round body, engines in pods, a bone `Radome` that turns slowly |

## Planes planned for the game

These are already measured in `C:\Users\<you>\Home gen\models\`. Take the numbers (outline, profile, hinge lines, gear) from their `.glsl` and README files. They are our own work. Take only the shape: leave their old skins (`skin.glsl`) alone, they don't fit a mesh.

| Plane | Length × span × height | Where |
| --- | --- | --- |
| F-22 | 18.92 × 13.56 × 5.08 m | finished: `f22-mesh/`, also in this project's `Models\` |
| F-35C (carrier version) | 15.7 × 13.1 × 4.48 m | `f35c/`. The F-35A has a smaller wing: ask which one |
| Su-57 | 20.1 × 14.1 × 4.6 m | `su57/` |
| J-20 | 21.2 × 13.01 × 4.69 m | `j20/` |

Older, cheaper jets for the low tiers start at step 1.

## Traps

- **Fix the cause, not the spot.** Smoothing a small patch only moves the dent somewhere else. Find the number that makes it.
- **Fix one thing at a time**, then show a close-up from the user's angle. If they reject a fix, put the last good version back first, then ask.
- **Back up** `geo/` before a big change. `work/` and `models/` are not in git.
- **Half-exact numbers** make steps in fine paint near the tail. Store positions as float32.
- **A spinning wheel can touch its bay** although each part alone is fine. That is why `overlap.py` also tests the manoeuvres.
- **In flight videos** only the plane may throw shadows, or the ground flickers.

## Done when

- [ ] Length, span and height within 1 %
- [ ] No lines and no dents in the black test colour from low angles
- [ ] `overlap.py` shows no `HIT`; no holes in the game engine
- [ ] Every surface moves the right way, like on the real plane
- [ ] The realistic paint holds up next to a real photo from the same angle
- [ ] The realistic paint approved by the user, and no other paints made
- [ ] All versions, textures, animations and the C++ file are in `game/`
- [ ] The README says what is real, what is estimated and what is not tested
