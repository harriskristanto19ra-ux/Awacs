# Last Light 3D

Browser prototype of the AWACS commander game, version 10. Open `index.html` in Chrome or Edge, with a mouse. No install needed.

## Files

| File | What it is |
|---|---|
| `index.html` | The finished game in one file. Made by `build.py`, so don't edit it by hand |
| `src/game-2d.html` | The rules and the screens. Works alone as a flat 2D version. The numbers to change are in `TUNE` and `SKILL`, near the top |
| `src/view.js`, `src/models.js` | The 3D world and the jets (three.js) |
| `src/overlay.js` | Names, frames and lines drawn over the 3D world |
| `build.py` | Puts it all together |
| `tests/` | Play hundreds of battles without a screen, to check the balance |

## Change something and rebuild

```
npm install
python build.py
```

## Check the balance

```
node tests/pilot-levels.js index.html 200    # guns only, level against level
node tests/battles.js index.html 100         # full battles
node tests/battles-end.js index.html         # does every battle end?
node tests/formation.js index.html           # when do they break formation, does anybody change places?
node tests/formation-places.js index.html    # how far is each wingman from his place?
node tests/gun-runs.js index.html            # enemies who use the gun on the AWACS
node tests/turns.js index.html               # how wide and how long is a turn?
```

Set the environment variable `MSL=1` to give the pilots in `pilot-levels.js` their missiles.

## Player notes

```
START
Double-click "index.html". Use Chrome or Edge, with a mouse.
No install and no internet needed.

LOAD YOUR OWN F-22
On the start screen click "Load my F-22 (.glb)" and pick
  Awacs game project\Models\f22-mesh\game\F-22_Realistic.glb
(or any other F-22_<paint>.glb). The browser remembers it.
If the nozzles, flaps and tails move the wrong way, tell Claude.

CONTROLS
Left-click            select a squad, a jet or the AWACS
Left-drag             box select
Right-click           move there / attack an enemy / cover a parachute or
                      one of your own jets
Right-drag or WASD    move the map
Mouse wheel           zoom, all the way in to one jet
Middle-drag           turn and tilt the camera
Double-click a jet    zoom in and follow it
V                     fly along with a jet, V again to go back
                      (mouse wheel changes the distance there)
G                     show or hide the radar and missile ranges
Space                 pause (you can still give orders)
1 2 3 4               weapons hold, weapons tight, weapons free, all-out
C                     cover: the nearest parachute, or click the jet to protect

IF IT IS SLOW
Click "Graphics: high" to switch to low. The game also does this by itself.

NEW IN VERSION 10
- Much sharper turns. A squad's U-turn was 11 km wide and took 34 seconds.
  Now it is about 3.5 km and 15 seconds. A single jet needs 3 km and 12 seconds
- For a big turn on your orders they slow down and pull hard. In a chase they
  pull just as hard but keep more speed
- In a hard turn the formation tilts with the leader: the inner jets go low,
  the outer jets go high, like real formations
- Dogfight turns are a bit tighter too
- Formations are closer together: 140, 200 or 270 m between jets

FROM VERSION 9
- Once a squad has split up for a fight, it stays split while there is still
  an enemy on the radar of one of its jets (20 km, 9 km on weapons hold).
  When the radar is clean they form up again
- Zoomed out, a formation is one jet. Zoom in and it opens up. Clicking the
  one jet selects the whole squad. Enemy pairs too: "Bandit 1 + 2"
- 30% more fuel for every jet, theirs too
- Nobody holds a shot because a friend is in the way any more
- The normal enemy level is 8 again

FROM VERSION 8
- Every pilot has his own place in the formation and keeps it for good, at
  every zoom level, in turns, and after a split
- They fly to the enemy in formation and break when the fight starts: an enemy
  within 13 km (5 km on weapons hold), a missile, or a dogfight.
- The leader slows down for whoever is behind
- Enemies use the gun on the AWACS. When their Fox 3s are gone they come in
  close. One good pass costs about one of its three hits. A jet that attacks
  them can pull them away
- The AWACS has 4 bursts of flares, it was 2
- All jets carry 2 Fox 3 and 2 Fox 2

FROM VERSION 7
- Pilot levels 1 to 10 are real now. Set the level of the enemies and of each
  of your pilots on the start screen. The browser remembers them
- What a level changes: how hard he turns, how fast and how far ahead he
  thinks, how well he saves speed, his aim, how early he sees a missile, how
  cleanly he notches, when he drops flares, how well he judges a shot, and how
  long he needs to take it
- Pilots learn moves and tricks on the way up:
    1-2 Rookie    turns and shoots, wastes missiles
    3-4 Wingman   brakes, goes high and low, cranks
    5-6 Regular   counts flares, saves missiles for guns, loops, checks his six
    7-8 Veteran   rolls out of trouble, notches cleanly, fights with height
    9   Ace       10 Legend
- 1 against 1, a pilot one level higher wins about 6 out of 10
- Enemy level also changes the attack on the AWACS. Rookies fly in closer
  before they fire and need longer between shots
- Every jet has 4 bursts of flares, it was 2
- Good pilots pull the engine back when a Fox 2 comes: less heat to follow
- The levels are in the .html file, near the top, in the part called SKILL

FROM VERSION 6
- Two kinds of missiles. Every jet carries 2 Fox 3 (radar, 15 km) and
  2 Fox 2 (heat, 5.5 km, very agile). 
- A Fox 3 needs the AWACS or its own jet to guide it until it is 5.5 km from
  the target. Then it is "pitbull" and finds the way by itself. Pilots crank
  (turn away) while they guide it. The enemy escapes by notching: flying
  across its path and dropping chaff
- A Fox 2 gives the target no radar warning. Flares beat it, best from ahead
- Before every shot the pilot works out if the missile would really get there,
  and counts the flares the target has left.
  No good shot, no missile. One early Fox 3 from far away is allowed, to put
  the enemy on the defensive
- On the enemy's six they switch to guns and keep their missiles
- Weapons hold now allows self-defense up close
- Real radio words: Fox 2, Fox 3, pitbull, spiked, defending, merged, splash,
  trashed, skosh, winchester, joker, bingo. Press Help for what they mean
- Winchester (no missiles, no bullets): the pilot comes back to the AWACS

FROM VERSION 5
- Squads fly in formation behind the best pilot. Tight on weapons hold,
  wider on weapons tight, spread out on weapons free. Enemy pairs do it too. Zoomed out, the
  jets are drawn a bit further apart so you can see all of them
- A missile no longer ends a dogfight. The pilot stays in it, drops flares,
  bends his moves around the missile, and only the last second is a pure dodge
- Cover: they fly there, stay close, and take on anyone within 9 km, with the
  gun if they have no missiles. More than 11 km away they break off and go back
- Every jet, ours and theirs, has the same radar: a full circle, 20 km.
  The AWACS sees 42 km
- Every jet has the same Fox 3 lock range: 15 km, 50 degrees to each side
  of the nose, against any target. The enemy's cone is drawn in red
- Weapons hold turns your radar off. You see only 9 km, but they must also come
  that close to see you
- G or the "Ranges" button hides all these circles and cones
- Enemies shoot smarter too, and stick to the AWACS once they are close.
  4 jets is easy, 6 is a real fight, 8 is brutal

FROM VERSION 4
- Jets really fly in 3D now: gravity, lift, drag and engine power. A jet
  has to roll before it can pull, climbing costs speed, diving gives it back
- In a dogfight each pilot tries about eleven moves in his head a few times
  a second, looks three seconds ahead and flies the best one. Loops, dives
  and scissors are not scripted
- Close and allowed to shoot: they shoot, from the front or from behind.
  A jet coming at you is a small, very fast target, so that rarely kills
- Missiles and bullets fly in 3D too. A missile must pass within 20 m
- Your jets have their own radar. What one of them sees, everybody sees
- V also shows the height, and the camera looks up and down

FROM VERSION 3
- Enemy jets: 2, 4, 6 or 8 on the start screen
- The AWACS has flares

The numbers are near the top of the .html file, in the part called TUNE.
"src/game-2d.html" has the same new rules without the 3D.

Uses three.js (MIT licence, threejs.org).
```
