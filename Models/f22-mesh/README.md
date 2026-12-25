# F-22A mesh: for Blender and game engines

An F-22A built from scratch as a real mesh (2026-12-25), with a realistic skin and controls that move like the real jet in flight. All of it is our own work, so it may be used in videos and games. Nothing comes from bohmerang's Sketchfab mesh (`models/f22m`).

| File | What it is for |
| --- | --- |
| `F-22.blend` | Blender 5.2: the jet with sliders and a small studio. Press F12 for a picture. Textures are inside the file. |
| `F-22-flying.blend` | The same jet flying: take-off, roll, hard turn, slow loop, air brake, landing. Press the space bar to play. To render it quickly, set Render Engine to EEVEE. |
| `game/F-22_<paint>.glb` | Game engines, one file per paint: mesh, textures, skeleton and 23 animations in one file. The easiest one to use. |
| `game/F-22.fbx` + `game/textures/` | The same jet as FBX (centimetres), for Unreal and Unity. |
| `game/F22FlightComputer.h` | C++ for a game: stick, throttle, speed and angle of attack in, the angle of every moving part out. |
| `game/F-22_LOD1.fbx` … `LOD3.fbx` | Lighter versions for when the jet is far away. |
| `game/F-22_Collision.fbx` | 9 simple blocks for collisions (Unreal names, `UCX_…`). |
| `pictures/` | Skin before and after, paints, flight, details, and the bare mesh at all four levels. |
| `Videos/F-22-mesh-flight.mp4` (in the project folder) | 90 seconds: every control close up, then the whole flight. |

**Size:** 18.91 m long, 13.56 m span, 5.10 m tall on its wheels (published: 18.92 × 13.56 × 5.08). Metres; the wheels stand on the floor, nose towards −Y in Blender.

## In Blender

1. Open `F-22.blend`. The skeleton `F22_Rig` is already selected.
2. Press **N** in the 3D view → tab **Item** → open **Properties**. Those are the sliders.
3. To animate, hover over a slider and press **I** to set a keyframe.

You move the stick and the throttle, the jet's "flight computer" moves the surfaces:

| Slider | Range | What moves |
| --- | --- | --- |
| `Fly 1 Pitch` | −1 push … 1 pull | both tails; when slow, both nozzles steer up or down with them |
| `Fly 2 Roll` | −1 left … 1 right | ailerons and flaps in opposite pairs, a little tail and rudder; at high angles mostly tail and rudder |
| `Fly 3 Yaw` | −1 left … 1 right | both rudders |
| `Fly 4 Throttle` | 0 idle … 1 full … 2 afterburner | nozzles: wide open at idle, narrow at full power, wide open again with the flame |
| `Fly 5 Air brake` | 0 … 1 | rudders spread, ailerons up, flaps down; with the gear down only the rudders |
| `Fly 6 Speed` | knots | the faster, the smaller all movements |
| `Fly 7 Angle of attack` | degrees | the wing's front edges droop, the flaps help |
| `Fly 8 Flaps` | 0 … 1 | landing flaps by hand; with the gear down they come by themselves above 50 knots |
| `Door Gear`, `Canopy`, `Main bays`, `Side bays`, `Gun` | 0 shut / up … 1 open / down | the gear opens its doors first |
| `Look Paint`, `Glass`, `Markings`, `Pilot`, `Missiles` | lists and ticks | `Markings` = star, tail code and number on the realistic paint |
| `Turn Wheels`, `Turn Fans` | turns | + is forwards |

Use it in another Blender file: File → Append → `F-22.blend` → Collection → `F-22`.

## In a game engine

- **Unreal 5, Godot 4, web (three.js):** import a `.glb`; materials, skeleton and animations come with it. **Unity:** the free *glTFast* package reads the `.glb`, or use the FBX.
- The start pose is the clean jet: gear up, doors shut, flames off. Every part hangs 100% on one bone and turns about that bone's own **X axis**.

**Three ways to move it:**

1. **Play a clip.** `Fly_Takeoff`, `Fly_Roll`, `Fly_Hard_Turn`, `Fly_Loop`, `Fly_Air_Brake`, `Fly_Landing` turn the whole jet and all surfaces together. The jet stays in place, so your game moves it forward. `Controls_Check` is the pilot's test before take-off.
2. **Mix clips** (good for Unreal's Animation Blueprint). Each of these moves only its own parts, so they can run at once. Set the clip's position instead of playing it:

   | Clip | Position |
   | --- | --- |
   | `Stick_Pitch`, `Stick_Roll`, `Pedals`, `Nozzles_Steer` | start = full one way, **middle = neutral**, end = full the other way (pull, right, right, up) |
   | `Flaps_Down`, `Air_Brake_Out`, `Leading_Edge_Down`, `Nozzles_Open`, `Afterburner` | start = none, end = full |
   | `Gear_Down`, `Canopy_Open`, `Main_Bays_Open`, `Side_Bays_Open`, `Gun_Door_Open` | start = shut, end = open; play backwards to close |
   | `Wheels_Roll`, `Fans_Turn` | one full turn, as a loop |

3. **Use the flight computer** `F22FlightComputer.h`. It gives exactly the angles that the Blender sliders give. Fill in `F22::Controls`, call `F22::Compute`, and set each bone. In Unreal's bone space the turning direction may be mirrored: if parts move the wrong way, pass `-1` as the second argument.

**Limits in degrees** (plus means: front edge down, trailing edge up, rudder inwards, nozzle flap up): `LEF` −3…33, `Flaperon` −35…30, `Aileron` ±30, `Stab` ±30, `Rudder` ±30, nozzles steer ±20 and open 0…12 on top. Nothing touches anything inside these limits (tested). Doors that meet have just a hairline between them, so if you turn them by code start `SideDoorUp` a moment before `SideDoorLo`, and `LegDoor` a moment before `MainDoor` (clips, sliders and the C++ file already do).

- **Attach points (bones):** `FX_Exhaust_R/L` (they steer with the nozzles), `FX_Wingtip_R/L`, `FX_Muzzle`, `CAM_Pilot`.
- **Flames** are in the `.glb` files only (mesh `F22_Flames`). Grow them with the clip `Afterburner` or by the size of the bones `Flame_R/L` (0.001 = off, 1 = full). The FBX has none: use your engine's own particles there.
- **Triangles:** LOD0 173k (plus 4k flames), LOD1 90k, LOD2 51k, LOD3 35k. To save more, hide the meshes you don't see: `F22_Gear`, `F22_Missiles`, `F22_Pilot`, `F22_Cockpit`.
- **Direction:** the nose points to +Z in glTF and Unity. In Unreal turn the mesh −90° so that the nose points along X; in Godot turn it 180°.

| Material | Textures (4096 px unless noted) |
| --- | --- |
| `F22_Upper`, `F22_Lower` | colour `F22_Upper_<paint>.jpg`; `F22_Upper_ORM.jpg` (red = shading, green = roughness, blue = metal). Realistic and Black and gold have their own ORM. `F22_Upper_Realistic_Clean.jpg` = no star, tail code or number |
| `F22_Details` | gear, bays, cockpit, pilot, engines, missiles: `F22_Details.jpg` (`_Dark` for the two black paints), `F22_Details_ORM.jpg` |
| `F22_Lights` | cockpit screens and landing lights: use `F22_Lights.jpg` (1024 px) as emission |
| `F22_Burner` | engine disc. Afterburner on = give it `F22_Burner_Glow.jpg` as emission |
| `F22_Flame` | flame: `F22_Flame.png`, see-through and glowing |
| `F22_Glass`, `F22_HUD` | see-through, no texture. Gold canopy: colour (0.18, 0.12, 0.04) |

**Another paint on the FBX:** swap the colour textures (and the ORM, see above) of `F22_Upper` and `F22_Lower`.

## How the real jet does it

- **No separate air brake panel:** it spreads the rudders, lifts the ailerons and lowers the flaps; with the gear down only the rudders are used ([F-22 flight test paper](https://man.fas.org/dod-101/sys/ac/docs/f-22-emd-paper.htm)). The same paper gives 35° landing flaps and about 12° nose angle on approach.
- **The nozzles steer only up and down, by up to 20 degrees, always both together,** mostly when slow or with the nose high, so that the tails are free for rolling; they also help to lift the nose at take-off ([Flight International 1997](https://www.flightglobal.com/balancing-act/382.article)).
- No numbers are published for the other maximum angles and for how the surfaces are mixed. Those are sensible estimates.

## Tested

- **Nothing overlaps:** 671 poses (every part alone, parts mixed, all six manoeuvres), no contact.
- **No holes:** nozzles checked in 28 positions, bays, gear wells and canopy open; you can't look into the engine past the flaps.
- **Sliders:** 120 random settings give exactly the angles of the formulas.
- **Files:** `.glb` and `.fbx` loaded back into Blender: all 23 animations agree with the original to 0.03 mm.
- **Game engine:** loads, shows and plays in Babylon.js (a web engine). Unreal, Unity and Godot are not installed on this laptop, so they are **not tested**.
- **C++ file:** compiles without warnings as C++14, 17 and 20 and gives the same angles as Blender.

## Changing it

The jet is made by scripts in `work/f22-mesh/geo/` (laptop only). `shape.py` = surfaces, `plan.py` = cut lines, `paint.py` / `skinart.py` / `paint_details.py` = paints (tail code and number: first lines of `skinart.py`), `rig.py` = skeleton and flight formulas, `fly.py` = manoeuvres. After a change run `work/f22-mesh/package.sh`: it rebuilds everything in this folder (about 20 minutes plugged in, much longer on battery; `package.sh files` skips the paints, about 5 minutes).
