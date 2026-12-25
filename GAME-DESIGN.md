# AWACS Commander Game: Design Document

**Status: work in progress.** Concept only, nothing built yet. No title yet. Last updated 2026-12-25.

How to read the labels:
- **[Decided]** you chose it or agreed to it
- **[Proposed]** suggested in our talks, not confirmed yet
- **[Open]** still needs an answer

---

## 1. The idea

You are the commander aboard an AWACS plane. You lead jets in real time, as squads or one by one, through a story campaign. **[Decided]**

**Core theme:** jets are equipment, pilots are people. A lost jet costs money. A lost pilot is gone.

The villain's version of the same idea: *"A jet takes months to replace. A pilot takes years."* **[Decided]**

**Setting:** fictional nations flying real jet types. **[Decided]**

---

## 2. Camera and zoom

A 3D diorama of the whole mission area, with smooth, adjustable zoom. The view changes when the zoom passes set percentages. **[Decided]**

| Zoom | What you see | What you do |
| --- | --- | --- |
| Zoomed out (whole map) | Squad icons and labels | Command squads |
| About 50% | Low-detail (LOD) jets, drawn bigger than real size | Command individual jets |
| Fully zoomed in | One full-detail jet at real size | Mostly watch |

The first two rows are decided. Full zoom-in is **[Proposed]**.

**[Proposed]**
- Icons show squad name and jets left ("VIPER 3/4"), type by shape, side by colour, and small warnings (low fuel, no missiles, under attack).
- Icons fade into jets, with no sudden pop. Each jet keeps a small name tag at 50% zoom.
- A thin line from each jet to the ground shows its height.
- Fog of war: undetected enemies are hidden, and lost contacts leave a fading ghost.
- Clouds thin out when you zoom out.
- Clicking an alert moves the camera to it.

### Map edges
The terrain **fades to the horizon**. No cut block. **[Decided]**

**[Proposed]**
- The mission area (about 100 km across) is detailed. Around it is a wide low-detail ring of sea or simple land, then haze.
- A thin border line on the map shows where the mission area ends. It is only visible when zoomed out.
- Jets that cross it leave the battle. Enemies can arrive from any side.

**[Open]**
- The exact zoom percentages

---

## 3. Commanding

**You decide who fights, when and how hard. The pilots do the flying.** **[Decided]**

### Squad stances [Decided]

| Stance | Behaviour |
| --- | --- |
| Hold fire | Stay quiet and hidden |
| Defend | Only fire if threatened |
| Engage | Take good shots, avoid bad ones |
| All-out | Fire early and chase |

You can override a stance by choosing a jet, a target and a weapon.

### Stages of a fight [Proposed]

1. **Detect:** find and identify contacts, avoid them or set an ambush
2. **Missile range:** fire early, or get closer for a better shot
3. **Dogfight:** pilot skill matters most
4. **Exit:** chase, regroup or go home

### Missiles [Proposed]

- Real objects flying across the map, not hidden dice rolls.
- Shot quality shows as poor, fair or good, based on distance, angle, speed and stealth.
- Targets dodge using reactions, G-limit and flares.
- A miss still helps, because dodging costs the enemy position, speed and flares.

### Stealth shots

While a squad is undetected, **you approve the shot**. **[Decided]**

Details **[Proposed]**:
- The game slows down and offers Fire, Hold or Get closer.
- Firing can reveal the squad.
- With no answer, they keep holding.
- Once detected, they follow their stance.

### Dogfights

They resolve by themselves. **[Decided]**

Details **[Proposed]**:
- The AI really flies the fight, usually for 30-90 seconds. No timer or hidden dice.
- Fuel, missiles and pilot fatigue stop fights from going on forever.
- You can send help, change the stance or order a breakaway (risky without cover).
- An advantage bar shows who is winning.

### Game speed

Speed can be toggled. **[Decided]**

Details **[Proposed]**: pause, 0.5x, 1x, 2x and 4x. Auto-slow can be set per event (missile fired at you, stealth shot ready, dogfight, ejection). Fast-forward drops to 1x when something important happens.

### The deputy officer

Your deputy, callsign **Flint**, sits beside you and speaks to the squads, for example: *"Gamma is gone. You're the last one, Alpha."* **[Decided]**

**[Proposed]**
- **Informs squads:** losses, new threats, who is coming to help, and when to go home.
- **Warns you:** low fuel, an unguarded AWACS, a squad losing its fight, a parachute.
- **Runs squads:** hand over any squad and take it back whenever you want.
- Never spends an important decision for you: stealth shots and abandoning a pilot are always yours.
- You choose how much they talk.
- In the story, they are the one voice still beside you after Lighthouse disappears.

### Command size

The number of slots, flights and squadrons can be upgraded. **[Decided]**

You can command several squads in one mission. Each squad has **2 to 8 pilots**. **[Decided]**

Squads can **split and rejoin** during a mission. The parts are marked with **Greek letters**: Last Light α, β, γ, δ. **[Decided]**

The real limit on firepower is **how many jets and pilots you have**, not a rule. **[Decided]**

**[Proposed]**
- Four letters are enough, because a full squad of 8 makes four pairs.
- α always has the squad leader. Each other part is led by its most experienced pilot.
- If a leader is shot down, the next most experienced pilot takes over after a short moment of confusion.
- On the map each part shows its letter and count, such as "LAST LIGHT β 2/2". On the radio it is spoken: "Last Light Beta, engaging."
- Enemy forces are set by the mission and the front line. They never grow just because you brought more jets.
- Big forces have natural costs: more money at risk, more fuel and missiles, easier to detect, and more tired pilots for the next mission.
- Bigger battles can add allied squads that command themselves.
- After the Fall you only have Last Light. You name and give an emblem to each new squad.
- If a squad is down to one pilot during a mission, that pilot can join another squad.
- Pilots who fly together often get a small teamwork bonus.

**[Proposed]** Commander rank unlocks an upgrade and money pays for it. High-level pilots can become flight leads.

---

## 4. Pilots

**[Decided]**
- Unique people who cost money to hire
- Levels, stats and a G-limit
- Semi-active and passive skills, all triggered by the pilot
- Titles that give buffs
- Personalities that decide how they behave, including when they retreat
- No respawns

### Personalities [Decided as an idea, list is Proposed]

| Type | Strength | Weakness |
| --- | --- | --- |
| Careful | Retreats in time, saves the jet | Leaves fights that could be won |
| Reckless | Strong in dogfights | Chases too far, may ignore a retreat order |
| Loyal | Never leaves a wingman, covers parachutes | Stays when they should run |
| Calm | Patient, great for stealth shots | Slow to join a messy fight |
| Nervous | Spots threats early | Wastes flares, panics alone |

You always know the personality before a mission. Ignoring an order is rare and announced on the radio. You can force the order, but it lowers trust. Personalities can change over time.

### Skills

**[Decided]**
- Two types: **semi-active** and **passive**. The pilot triggers all of them, so there is nothing to click.
- Semi-active skills (PSM, High-G break and so on) have a **cooldown**. The higher the pilot's level, the better they get.
- Some skills can be **trained**.

The lists and numbers are **[Proposed]**.

**Semi-active** (the pilot uses them when the moment is right, then they cool down)

| Skill | What the pilot does |
| --- | --- |
| PSM | Whips around when chased. Needs a thrust-vectoring jet, and leaves it slow |
| High-G break | Dodges missiles with very hard turns, limited by G-limit |
| Notch | Turns side-on to slip off enemy radar |
| Low run | Uses terrain to hide |
| Drag | Lures a chaser toward friendly jets. Drones stop falling for it |
| Double shot | Can fire at two targets at once |
| Snap shot | Fires quickly when a target appears suddenly |
| Jammer | Uses an ECM jet far better |
| Shield | Draws enemies off a wingman or parachute |
| Rally | Steadies the squad's morale as its leader |

**Passive** (always on)

| Skill | What it does |
| --- | --- |
| Cold blood | Better stealth shots |
| Sharp eyes | Spots stealth jets and missiles sooner |
| Iron body | Higher G-limit, recovers faster |
| Fuel saver | Stays in the air longer |
| Wingman | Stronger beside a regular partner |
| Natural leader | Whole group reacts faster |
| Storm flyer | No penalty at night or in bad weather |
| Specialist | Great on one jet type, worse on others |
| Gentle hands | Jet needs fewer repairs |
| Survivor's instinct | Better at ejecting, hiding and being rescued |

**[Proposed]**
- Levels 1 to 10. A pilot starts with one skill and picks one of two at levels 3, 5 and 7. Level 10 gives a signature, a unique upgrade to one of their skills.
- Stances steer skills: on Hold fire nobody jams or shoots, on All-out they use everything.
- Personality and level decide how wisely a move is used. A reckless pilot uses PSM too early, a veteran waits.
- Level improves semi-active skills in three ways: shorter cooldown, better timing and a stronger result. First guess for PSM: about 90 seconds at level 1, about 40 at level 10.
- Hard moves also tire the pilot in the background. You only see a tiredness marker.
- A small radio line or icon shows when a skill saves someone, so you notice its value.

### Training [Proposed]

| Can be trained | Natural talent only |
| --- | --- |
| PSM, High-G break, Notch, Low run, Drag, Double shot, Snap shot, Jammer | Shield, Rally |
| Iron body, Fuel saver, Storm flyer, Specialist, Gentle hands | Cold blood, Sharp eyes, Wingman, Natural leader, Survivor's instinct |

- Training costs money and the pilot misses one mission.
- A pilot can hold up to six skills, so you can't teach everyone everything.
- A pilot who already has a skill can teach it, which makes it cheaper. An injured ace who can't fly can still teach.
- Natural talents are what make a pilot worth hiring.

### Titles [Proposed examples]

| Title | Earned by | Buff |
| --- | --- | --- |
| Ace | 5 kills | Better missile accuracy |
| Ghost | Staying undetected over several missions | Harder to detect |
| Guardian | Protecting the AWACS | Bonus when escorting |
| Survivor | Ejecting and coming back | Better odds when ejecting again |

### Ejection

- On Hard and Realistic, the enemy shoots parachutes. **[Decided]**
- **[Proposed]** Over friendly ground the pilot is recovered, maybe injured. Over enemy ground they can be captured. Rescues happen inside normal missions.
- **[Proposed]** You get a warning and a short window to cover the parachute.

### Recruitment [Proposed]

- Three to five candidates after each mission, showing level, G-limit, personality and skills.
- Rookies have a potential rating, so a cheap one can become an ace.
- Aces are rare, and some only join through the story.
- Tired or injured pilots sit out, so you need more pilots than jets.

---

## 5. Jets

**[Decided]**
- You pick jets and pilots before each mission.
- Jets cost money and can be replaced. Price rises with quality and technology.
- Tiers are based on **combat capability**. Stealth, ECM and similar features are separate traits, and some jets have none.
- Experimental jets exist.
- Jet upgrades come later.

**[Proposed]**

| Tier | Example traits |
| --- | --- |
| 1-2 | None, or an old ECM jet: weak in a fight, great support |
| 3 | PSM, heavy missile load, strong radar |
| 4 | Usually two or three traits, such as stealth and PSM |
| Experimental | A tag on any tier: one of a kind, with a serious flaw, never sold |

- PSM needs a thrust-vectoring jet, such as the F-22 or Su-57.
- Pilots improve with hours on the same jet type.
- A weak pilot can't use everything a high-G jet offers.

### Weapons
Loadouts are **presets you can edit**. **[Decided]**

**[Proposed]**

| Preset | Carries | Best for |
| --- | --- | --- |
| Long-range | Mostly long-range missiles | Intercepts, first strike |
| Dogfight | Short-range missiles, extra flares | Close fights, escorts |
| Strike | Ground weapons, a few missiles for defence | Strike missions |
| Stealth | Internal bays only, fewer missiles | Ambushes, hunting the enemy AWACS |
| Low-cost | Few missiles and the gun | When you're broke |

- Stealth jets can carry extra weapons outside, but they lose their stealth until those are used or dropped.
- Heavier loads cost more, use more fuel and turn worse.
- Presets can be applied to a whole squad, and your own can be saved.

**Planned jets so far:** F-22, F-35, Su-57, J-20. Older and cheaper jets are needed for the low tiers; you will model those later.

---

## 6. Money

**[Proposed]** All numbers are first guesses. An average mission pays about **100**.

| Jet | Price | | Pilot | Hiring fee |
| --- | --- | --- | --- | --- |
| Old worn-out jet | 30-40 | | Rookie | 15 |
| Solid multirole | 100 | | Regular | 40 |
| Top non-stealth | 180 | | Veteran | 100 |
| F-35, J-20, Su-57 | 300 | | Ace | 250+ |
| F-22 | 450 | | | |

Repairs, fuel and missiles also cost money. Long-range missiles cost about three times as much as short-range ones.

**Being broke:** you carry on with ragged jets and low ammunition. **[Decided]**
- Half-repaired jets are slower, turn worse and lose some stealth. **[Proposed]**
- Basic fuel and gun ammo are always free, and cheap jets, rookies and small jobs are always available, so you are never completely stuck. **[Proposed]**

---

## 7. Missions

### From map to sortie [Decided]
1. **Big map:** choose a mission by tapping it.
2. **Briefing:** the mission opens as a briefing.
3. **Preparation:** choose squads, pilots and jets, and check everything.
4. **Sortie:** tap Sortie to start.

**[Proposed]**
- The briefing shows the goal, win condition, pay, weather, time of day and known enemies, with how reliable that intel is.
- Preparation covers squads, pilot and jet pairs, weapons, starting stances and the AWACS position.
- A final check warns about problems (tired pilot, half-repaired jet, no AWACS guard) but never blocks you.
- The cost of the sortie shows next to the pay, before you commit.
- Afterwards, a debrief shows losses, money, pilot levels, titles, who got away and how the front line moved.

**Types [Decided]**

| Mission | Goal | Tension [Proposed] |
| --- | --- | --- |
| Strike | Destroy a target and get out | Air defences going in, enemy jets coming out |
| Air superiority / airspace defence | Control the airspace | Waves drain fuel and missiles, so squads must rotate |
| Intercept | Stop attackers before they arrive | A race, with the risk of leaving gaps |
| Escort | Keep friendly aircraft alive | Decoys pull your fighters away |

**Clearing the area:** in some missions, you win when every enemy is destroyed or has retreated. **[Decided]**

**[Proposed]**
- Each enemy squad has morale. Losses, empty missiles, low fuel and losing their AWACS push them to retreat.
- When only a few are left they usually run, so you never have to hunt down the last jet.
- An enemy that crosses the border line counts as retreated. Chasing it is your choice.
- Elite aces rarely retreat. Drones never do.

**Enemies that retreat return in later missions.** **[Decided]**

**[Proposed]**
- They come back repaired and a little more experienced. Aces remember you and may call you out on the radio.
- In normal missions they take the place of other enemies, so letting some go never makes a mission impossible.
- In The Second Fall, everyone who escaped joins as extra forces.
- The mission report lists who got away.

**Enemy AWACS:** destroying it weakens the whole enemy force. **[Decided]**

**[Proposed]** Without their AWACS, enemies:
- only see what their own radars detect
- stop sharing targets and working together, so each squad fights alone
- react more slowly and lose morale

It flies far back with guards and runs when threatened, so going after it is a real gamble. In normal missions this weakens the enemy but doesn't end the battle.

**Side missions** are part of Acts 2 and 3. **[Decided]** The ideas are **[Proposed]**:

| Side mission | The twist | Reward |
| --- | --- | --- |
| Ghost Flight | A contact keeps flying the patrol route of a squad lost in the Fall. Find out who it is | A lost pilot, or a first look at a drone |
| Boneyard | Guard cargo planes loading scrapped jets. Stay longer for more jets, but more enemies come | Cheap old jets |
| Dead Air | Heavy jamming kills your radar. You command only from what pilots tell you | ECM jet or gear |
| The Auction | Guard a black-market sale where nobody will say who they are | First pick of a rare jet |
| Lost Airliner | A passenger plane drifts into a war zone. Guide it out without firing first | Reputation, a new client |
| The Defector | An enemy pilot is escaping in an experimental jet. Get them out alive | The jet, the pilot, or both |
| Bounty | Hunt a famous mercenary ace, or make them a better offer | Money, or the ace joins you |
| Rookie Run | Only rookies may fly | Fast levels for new pilots |
| Bait | Your own AWACS is the lure to draw out a hunter squad | High pay, lower threat |
| Storm Run | Escort medicine through a thunderstorm, low on fuel | Allies for Act 3 |
| Personal missions | One for each important pilot, about their past | A title or a new skill |

**[Proposed]** Build six first: Ghost Flight, Boneyard, Dead Air, The Defector, Bounty and Rookie Run. Save the other five for later.

**Client missions** are extra side missions from your clients that can be **replayed**. **[Decided]**

**[Proposed]**
- They use the four mission types, with the area, weather, time of day and enemies changing each time.
- Each client has a trust level. Higher trust unlocks better pay, harder jobs and a special reward.
- Repeating the same client's jobs in a row pays less each time, so you rotate between clients.
- Replaying the mystery client's jobs pays best, but teaches the drones more.

**The commander rule [Decided]**
- If the AWACS is in the area, it must be protected, because you are on it.
- If the commander dies, in the AWACS or on the ground, it is game over.
- Any other failure continues the campaign with consequences: dead pilots, lost jets and so on.

**[Proposed]**
- You choose where the AWACS flies: closer means better radar but more danger. It can run away.
- Ground bunkers are tough but can't move. On ground missions you only see what your jets detect.
- You never die to a hit you had no way of seeing coming.

---

## 8. Difficulty

Easy, Medium and Hard share the same rules. Realistic is where the enemy is brutal. **[Decided]**

| | Easy | Medium | Hard | Realistic |
| --- | --- | --- | --- | --- |
| Shoots parachutes [Decided] | No | No | Yes | Yes |
| Commander dies | Restart, pilots return [Decided] | Restart, pilots return [Decided] | Restart, pilots return [Decided] | Campaign over [Proposed] |
| Enemy skill [Proposed] | Low | Normal | High | High, works as a team |
| Enemy numbers [Proposed] | Fewer | Normal | More | More |
| Money [Proposed] | Generous | Normal | Tight | Tight |
| Hunts the commander [Proposed] | Rarely | Sometimes | Often | Relentlessly |

**The game is unforgiving by nature [Decided as a concern].** Ways to keep it fair **[Proposed]**:
- **Being shot down is usually not death.** First-guess survival odds: Easy 95%, Medium 80%, Hard 65%, Realistic 50%. Hard and Realistic then add the danger to the parachute.
- **The deputy officer** takes work off your hands (see section 3).
- **Pressure rises slowly:** one squad and few systems at first, with a new problem every mission or two.
- **Recovery is always possible** through client jobs, cheap jets and rookies.
- **Easy forgives mistakes, Medium charges for them, Hard punishes them, Realistic doesn't care.**

**[Proposed]** Brutal means smart, not cheating. The enemy follows the same radar, fuel and missile rules as you.

---

## 9. Story

The story combines three angles: your fallen nation, the mentor, and a company arming both sides. The goal is **winning your country back**. **[Decided]** The acts are still loose.

### Campaign structure
- 14 or more main missions, never above 20, plus side missions. **[Decided]**
- **Act 1** is mandatory, with missions in a fixed order. **[Decided]**
- **Act 2** opens up: contracts and money begin, and you move between areas and choose main or side missions freely. **[Decided]**
- **Act 3** keeps that freedom, but with a concentrated enemy presence. **[Decided]**
- **The capital is not the final battle.** Something comes after it. **[Decided]**

**One big map:** the campaign takes place on a single large map, with coast, islands, mountains, desert and the occupied homeland as biomes in it. **[Decided]**

**[Proposed]**
- The big map is where you plan: bases, clients, missions and enemy presence. Each mission zooms into one part of it, about 100 km across.
- The whole map is low detail, and only the mission area loads in high detail.
- Missions can sit where two biomes meet, such as mountains dropping into the coast.

**The front line moves** as you win or lose. **[Decided]**

**[Proposed]** The map is split into regions held by you, the enemy or nobody. Main missions win or lose regions, and small jobs only shift the pressure. Story missions always stay reachable, however badly the war is going.

**[Proposed] Moving between areas** Your squadron is based in one at a time, and moving costs money.
- Each area has its own weather, terrain, clients, jets for sale and pilots for hire.
- One-time side missions expire, so you can't do them all. Client missions can be replayed, and main missions wait for you.
- Pilot fatigue limits how many missions you can do in a row, which stops endless money farming.

**[Proposed] Act 3 enemy presence**
- Each area has a threat level that rises the longer you stay and the more noise you make.
- At high threat, hunter squads interrupt missions, prices rise and your base can be attacked.
- Side missions can lower the threat, for example by destroying a radar station.

### The mentor
- The mentor was **bought by the enemy**, not a planted spy. Their care for you was real, and they still sold you out. **[Decided]**
- They did it **to end the war**: they believed it was lost and wanted fewer deaths. **[Decided]**
- **[Proposed]** They sold the defence codes in exchange for a promise that surrendering pilots would be spared. The enemy broke it, and shooting parachutes is the proof.
- **[Proposed]** They keep fighting you because they believe beating you quickly is the only way left to stop the killing. Admitting they were wrong would mean the Fall was for nothing.
- **[Proposed]** The deal happens during Act 1, so early Act 1 is honest and the late part holds small clues: a cancelled patrol, a changed code, an odd goodbye.
- **[Proposed]** In Act 2 the clues point to someone who knows how you command, not just where you are.

### Flint
- A **fellow trainee** who learned under Lighthouse with you. **[Decided]**

**[Proposed]**
- Came second when Lighthouse picked you to command.
- Careful and by the book, where you are allowed to be bold. Speaks up when they disagree, then carries out the order.
- After the ambush, someone clearly leaked your plans. For a while the clues could point at Flint. They are innocent and stay loyal.
- Lighthouse betrayed Flint too. Flint argues for execution, and remembers what you choose.

### Act 1: Training
- Before the fall, you train as a commander under the mentor. **[Decided]**
- Act 1 ends with the Fall, a mission you can't win. How many pilots and jets you save sets up Act 2. **[Proposed]**

### Act 2: The Search
- The mentor is missing. You take contracts, follow leads and gather intel. **[Decided]**
- A distress signal from the mentor lures you to a site. It's an ambush, and the mentor speaks on the enemy's radio. **[Decided]**
- Clues build up beforehand, some leads bring back pilots from Act 1, and the signal uses a code only you two know. **[Proposed]**

**Clients:** several different clients hire you. **[Decided]** The list is **[Proposed]**:

| Client | Pays | The catch |
| --- | --- | --- |
| Worried neighbour nation | Average | Fears being invaded next, may join you in Act 3 |
| Resistance at home | Almost nothing | Gives leads on the mentor and lost pilots |
| Shipping company | Well | Safe, dull escort work |
| Mystery client | Very well | Odd missions with strange conditions |

- **[Proposed]** The mystery client is secretly the company. Its missions record how you command, and that feeds the drones.
- **[Proposed]** More company jobs means smarter drones. More help for the neighbour and resistance means more allies in Act 3.

### Act 3: Parabellum
- Outnumbered, outgunned, hunted and harassed, with the mentor on the enemy side. **[Decided]**
- People you helped in Act 2 return to fight beside you. **[Proposed]**

### The mentor's fate
The mentor is shot down and can be rescued. You then choose **prisoner or execution**. **[Decided]**

Consequences **[Proposed]**:

| Choice | Gain | Cost |
| --- | --- | --- |
| Prisoner | Enemy defence plans, proof against the company | Pilots who lost friends lose trust |
| Execute | Loyalty from pilots who wanted revenge | Others lose respect, evidence is gone |
| Don't rescue | Nobody is risked | The company kills them, and you never learn why |

- The company tries to silence the mentor, so you must protect the parachute of the person who betrayed you.
- This happens just before the capital mission and changes how hard it is.

### After the capital: The Second Fall
The final battle is **The Second Fall**. The enemy returns with everything to retake the capital. It is the same map and same attack as the Fall in Act 1, but this time you can win. **[Decided]**

**To win:** every enemy must be neutralised or retreating. **[Decided]**

**[Proposed]**
- Every pilot you have flies, in waves, landing to rearm between them.
- The enemy's best squads are led by mercenary aces chasing a bounty on you, while clients you helped arrive to support you.
- If you spared the mentor, they help you beat the plan their codes made possible.
- The enemy commander is in their own AWACS. Destroying it doesn't win the battle, but it causes a huge morale drop: regular squads start to run, and bounty hunters leave because nobody is left to pay them.
- Drones never retreat, so they must all be destroyed.

### Drones
Drones are **enemy-only** and appear in Act 2, Act 3 and later. Act 1 has none. **[Decided]**

**[Proposed]** They are the company's real goal: a war that doesn't need pilots. They grow through the story:

| When | How they appear |
| --- | --- |
| Act 2 | Rare, unidentified test units. No radio chatter, impossible turns, no parachute |
| Act 3 | Full squads led by a control aircraft |
| Final missions | They counter the stances and tactics you use most |

**[Proposed]** Strengths: no G-limit, no fear, and losses don't matter to the enemy.

**[Proposed]** Weaknesses: they rely on a data link. ECM weakens them, and destroying the control aircraft leaves nearby drones confused. They follow the same radar, fuel and missile rules as everyone else.

**[Proposed]** They learned from **your commands**, passed on by the mentor. Avoid drones trained on ace pilots' data, which is close to Ace Combat 7.

### The two nations

| | Your nation | The enemy nation | Status |
| --- | --- | --- | --- |
| **Size** | Medium, with small islands off the coast | Large | Yours decided, enemy proposed |
| **Air force** | Fewer jets, better-trained pilots | Many jets and more pilots. Bigger numbers also mean more good pilots | Decided |
| **Jets** | Mixed, because it stayed neutral and bought from everyone | Mass-produced, all the same style | Proposed |

**Look [Decided]**
- **Your nation:** warm white and gold, with the sun rising over water.
- **The enemy (Rostavian Union):** near-black and crimson, with stars and a rose.
- **[Proposed]** Rostavian flag: a crimson rose in the middle of a near-black field, circled by a star for each member state, with one star only an outline.
- **[Proposed]** The rose is on pins, medals and elite squad markings. Lighthouse keeps an old rose pin from before the split, a quiet clue in Act 1.
- **[Proposed]** Draw the sun as a plain half disc without rays, since rays recall a wartime flag that is sensitive in parts of Asia. Avoid a single red star, so the enemy doesn't read as one real country.

**Backstory [Decided]**
- Each star on the enemy's emblem is a member state. One is an empty outline: your nation, which left the union years ago and became an armed neutral democracy. They call the invasion bringing you home.
- The enemy's trade depends on your strait. A mysterious attack sinks its ships there, it blames you, and it invades.
- Late in the story you learn that the company staged the attack to sell to both sides.

**How it fits together [Proposed]**
- Losing you, and the strait with you, is the old grievance. The attack is the excuse. The enemy's leaders wanted a reason and didn't look closely, so they share the blame with the company.
- Lighthouse is old enough to have served when both nations were one. They trained with people who are now enemy commanders, which is how the deal was made and why they wanted the war to end quickly.

**What people believe.** Government and ordinary people are **[Decided]**. Pilots are **[Proposed]**.

| Who | Your nation | The enemy |
| --- | --- | --- |
| **The government** | "We're neutral. Our strait is open to everyone." | "They were always part of us. They can't even keep the strait safe." |
| **Ordinary people** | "We left, we did fine, leave us alone." Some older people miss the union | "Everything got expensive after they left. My cousin still lives there." |
| **Pilots** | "We don't have the numbers, so we'd better be good." | "I go where they send me. I just want to finish my tour and go home." |

After the Fall, Last Light paints over its national markings and keeps one ember-orange stripe. The old markings return for the capital mission.

**How the two names are used [Proposed]**
- Primoria is the land and its people. The Free Coasts is the official state name, chosen when it left the Union. TFC is the military short form.
- The Union never says "Free Coasts". It only says "Primoria", as if it were still a province.
- After the ambush, Lighthouse stops saying TFC and says Primoria.

**Making your nation feel real [Proposed]**
- It left the union about 30 years ago by a vote, not a war. The vote was close, and some families are still split over it.
- It lives from the strait: ports, shipping, fishing and passage fees. It raised those fees sharply, so the Union has a fair complaint.
- The coast is rich and modern. The mountains and small islands feel forgotten.
- Everyone serves a year in defence, but the government ignored warnings and cut the air force before the war.
- During the occupation some people resist, some leave and some cooperate, which gives the resistance missions their tension.

**To keep the enemy human:** many of its pilots believe they are defending their country, which is why some retreat, defect or hesitate. Shooting parachutes began as a recommendation in a company report, and not every enemy pilot obeys it.

**On the big map:** your homeland holds the coast, its small islands, the strait and the mountains behind it. The outer islands are the last part still free, and are where you escape to after the Fall. The desert lies between the two nations and the worried neighbour.

### Westview Dynamics [Proposed details]
- Logo: W and V joined into one line of three V shapes, like three jets in formation.
- Colours: cool white and steel grey, belonging to neither nation.
- The logo appears on crates, missiles, manuals and drones on both sides from the first mission, long before anyone asks why.
- Primoria's flag shows a sunrise. Westview looks west, toward the sunset.
- It speaks in polite business language: wars are "regional demand" and parachute shooting is "pilot recovery denial".

### Names

| Who | Name | Status |
| --- | --- | --- |
| The mentor's callsign | Lighthouse, from the start | Decided |
| Your callsign | Ember, from the start: a rookie officer | Decided |
| Your deputy's callsign | Flint | Decided |
| Your starting squad after the Fall | Last Light | Decided |
| Your nation | Primoria (Primorians), also The Free Coasts, or TFC in briefings and radio talk | Decided |
| Enemy nation | The Rostavian Union (Rostavians, or just "the Union") | Decided |
| The company | Westview Dynamics, with a WV logo | Decided |

None of these have been checked against existing games or companies.

### Open story questions
- None for now

---

## 10. Parked ideas

**Flying a jet yourself [Open]:** concept only, for after the command game works.
- Third-person view, no cockpit interiors.
- Your squads would follow simple orders while you fly.
- Have the AI use the same flight controls a player would, so this can be added without a rebuild.
- The HUD and style should be our own.

---

## 11. Technical plan

**Engine:** Unreal Engine 5 (working choice).
**Look:** realistic, with a small download. Rough target 3-8 GB.

**Jets**
- **There is no fixed limit on the number of jets.** About 50, friendly and hostile combined, was the example used for the estimate: at about 49k triangles each, that is about 2.5 million triangles, which Unreal can handle. Testing decides the real maximum.
- Suggested LODs: 49k close, 10-15k at 50% zoom, about 2k far away or just the icon.
- Allies and enemies use a dark solid canopy and a shallow dark box for the weapon bays.
- Keep to 2-3 materials per jet.
- The `f22m` mesh has a non-commercial licence, so don't use it in a game you might sell.

**Estimated PC specs at 1080p (untested)**

| | Minimum | Recommended |
| --- | --- | --- |
| GPU | GTX 1660 Super / RTX 2060 | RTX 3060 Ti / RTX 4060 |
| CPU | 6 cores, Ryzen 5 3600 class | Ryzen 5 5600 / Core i5-12400 class |
| RAM | 16 GB | 16 GB |

For making the game: 32 GB of RAM, a GPU with 8 GB or more of VRAM, and about 100 GB free.

**Likely slowdowns:** volumetric clouds, smoke and explosions, real-time lighting.

---

## 12. First prototype [Proposed]

The aim is to prove that **commanding a 5-minute battle is fun** before building anything else.

- A simple 3D map with smooth zoom, from icons to jets
- Placeholder jets: 4 friendly, 4 enemy and your AWACS
- Move, attack, hold and return orders, plus the four stances
- Fuel, missiles, detection and one pilot skill stat
- Pause and game speed
- One mission: protect the AWACS

A separate stress test with trails and clouds: 50 jets, then 100 and more, to find the real maximum.

---

## 13. Next things to decide

1. Pilot skills: confirm the list
2. Which side missions to keep
