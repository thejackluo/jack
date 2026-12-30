# Into Space 4

[Play on jack-luo.com](https://jack-luo.com/is4) · [Design notes](DESIGN.md) · [Development and release guide](AGENTS.md) · [Release log](CHANGELOG.md) · [Source](../public/is4/)

The survey ship Courier disappeared thirty years ago. Last night, a receiver at Cape Sol picked up its call sign. Your first job is to carry a receiver high enough to trace the signal. Start with a two-stage rocket, a compass and no credits. Launch in free flight as often as you like. Optional flight tests pay for careful handling, and an eight-part expedition follows the signal out to Neptune.

This is an unofficial single-player arcade game. The opening runs for 15 seconds on your first visit. Choose **Skip intro** or replay it from **Settings → Replay intro**.

## Your first trip to the Moon

1. Climb normally from Cape Sol. Above 300 km, let go of the steering keys. The nose turns east. Keep burning until both readings reach 400 km and 4.0 km/s sideways. The short camera pullback can be skipped.
2. Your ship circles Earth safely. Tap **Dock at Sky Harbor** or press **E**. The dock saves the ship immediately. **Save & return to pad** leaves it there. Use **Fleet → Resume** to board that same ship for free.
3. For an optional first delivery, fly a Skylark or Albatross, or deploy Peregrine in orbit. At Sky Harbor choose **Freight → Load Habitat seals**. The contract pays 1,400 credits when you dock at Tranquility. Cargo increases the fuel bill. Ordinary ships can take the same trip without freight.
4. Choose **Plan transfer → Moon → Depart**. Press **T** or tap **Time** to cycle 1×, 2×, 4×, 8× and 16×. The pilot brakes at normal speed for the last 12 seconds. Dock again to save, collect freight pay and service the ship. The Moon has no runway. Land with powered descent or a Cricket.

| Site | Turn starts | Orbit | Sideways speed | Standard launch fee |
| --- | ---: | ---: | ---: | ---: |
| Cape Sol, Earth | 300 km | 400 km | 4.0 km/s | 350 cr |
| Lunar base | 60 km | 80 km | 1.4 km/s | 140 cr |
| Red Mesa, Mars | 187.5 km | 250 km | 2.8 km/s | 240 cr |
| Ore Exchange, asteroid belt | 30 km | 40 km | 0.85 km/s | 80 cr |
| Gale platform, Jupiter | 330 km | 440 km | 4.4 km/s | 410 cr |

These are game targets. The government pays for launches through your first orbit. After that, you pay at liftoff. The subsidy covers any shortfall to protect your last 100 credits. Training and canceled countdowns stay free.

Each port starts with two berths. Expand to five in **Build**. The ship keeps its own hardware, damage, fuel, reserve, middle stage, mission, cargo, fitted drive and payload when you switch ships or close the game. A departure, manual undock or landing releases the berth. **Dock before quitting.** A flight in progress cannot be restored. Saves live in the current browser and career slot.

## Reading the orbit

The cyan curve follows your predicted coast around the nearest world. The dial fits the path to the screen. **Pe** is the lowest altitude, **Ap** the highest. A gold marker shows where the arc crosses the approach boundary. Aim with the arrow keys while parked, then burn to leave. Tap Space and release to drop the low point. **Flow** shows local fuel per second. There is no speed ceiling in manual spaceflight. High-speed burns and braking eat fuel. A long coast costs very little.

**Standard** preserves landing fuel. **Express** trades more fuel for a faster guided cruise. The planner quotes both before you commit. Once underway press **T** to speed up time. Pressing **Dock** in a stable orbit completes the Sky Harbor story objective without another docking exercise.

For a low pass cross 100 km above Earth, 50 km over the Moon or 150 km at Mars. **Hold ↑ to climb out**, Space to brake, or ↓ to descend faster. Only Earth and Mars slow you with air. A freight load, an active story, a missing Mars spaceplane, an unavailable berth or insufficient capture Δv will send you back to a safe orbit. On an approach with a return-capable carrier, use **Regain orbit** or **E** while high enough and with enough fuel. Final approach still requires a safe landing.

## A second launch for Mars

The planner shows three numbers. **Ship Δv** is propulsion available on board. **Depot** is propellant stored at this port for any ship. **Required** includes cargo, drive efficiency and the positions of both worlds. The separate fuel gauge supplies local engines, braking and landing. A basic port refuel replenishes that gauge only. Usable Stage II fuel travels with Stage III and burns first.

| Empty ship from Earth, best window | Chemical Δv | Typical launches |
| --- | ---: | ---: |
| Moon | 1.20 km/s | 1 |
| Mars | 5.40 km/s | 2 |
| Jupiter | 8.40 km/s | 3 |

Choose **Advance to window** to skip ahead to a cheaper alignment at no real-time cost. Leaving early can cost up to 48% more. Outer ports require a suitable departure angle.

When short, choose **Prepare tanker** at an unlocked launch site with a free berth. This parks the first ship and selects the local pad. Launch a second ship, dock at the same port and open **Build → Retire ship → Retire and deposit**. Retirement permanently removes the tanker and saves its remaining Δv. Resume the first ship. Departure automatically draws only the difference from the depot.

A fuel plant can produce repeated batches of 3 km/s at that port. Try the Moon’s Ice works before sending the elevator to Mars. At Gale Station, build a floating launch platform for 8,400 credits. Its 440 km climb rewards a tuned rocket. The platform is above the clouds.

## Build a colony

From a dock at Tranquility, Red Mesa, Ore Exchange or Gale Station, open **Colony**. The first extractor costs 1,600 credits. A 320-credit shift yields four units of lunar ice, five of Martian iron, seven of belt nickel or six of Jovian hydrogen at the respective ports. Each freight delivery to these stations also adds four local units. Stock is shared by the ships at that port.

| Order | Materials | Credits | What changes |
| --- | ---: | ---: | --- |
| Habitat | 4 | 2,300 | Houses 12 settlers and halves service costs. The belt habitat opens a launch rail. |
| Lift | 8 | 4,600 | A space elevator on Mars, a rail, sling or balloon lift elsewhere. Reduces outbound Δv by 20% and halves launch fees. |
| Orbital shipyard | 12 | 6,200 | Unlocks construction in orbit above the colony. |
| Assemble a ship | 8 | 1,800 | Places your current Workshop design in an empty berth with a full tank and 3.35 km/s of Δv. Return to the pad and choose Fleet to board. |

**Build** still handles fuel plants, depot stock, berths and the Gale launch platform. **Research → Field research** offers fleet-wide improvements. Deliver cargo or scan the Moon for closed-cycle thrusters. Climb out of entry for skip guidance. Open a habitat or scan the belt for optical sorting. Survey two worlds or open three extractors to widen the outer transfer window.

## Research and refits

Earn RP by flying, surveying and carrying freight. Research a design once, then buy a refit on each ship that needs it. Your lifetime research still counts toward workshop qualifications. A better drive covers more distance with the same propellant. Lifting body can be combined with any drive.

| Project | License | Refit | Benefit |
| --- | ---: | ---: | --- |
| Cryogenic feed | 600 RP + 5,200 cr | 1,150 cr | Hydrolox, 1.16× Δv efficiency and 1.20× guided cruise speed |
| Ion drive | 1,250 RP + 10,500 cr | 2,400 cr | Xenon, 1.52× efficiency and 1.55× speed. Visit Tranquility and research cryogenics first. Opens Uranus and Neptune. |
| Nuclear thermal | 2,100 RP + 17,600 cr | 4,200 cr | Hydrogen, 1.82× efficiency and 2.05× speed. Visit Gale Station and research ion propulsion first. Opens Pluto. |
| Lifting body | 800 RP + 6,400 cr | 1,700 cr | Spaceplanes gain 25% tank capacity, lower cruise consumption and a 7 m/s touchdown allowance. |

## Moving a saved game

1. **On your first device**, dock and choose **Save & return to pad** if you are in orbit. From the pad open **New game / Saves** (the disk button on small screens). The active slot is highlighted. Choose **Export JSON** to download it. For a different career, use **Export** on that slot’s row without switching.
2. Save the dated file in Downloads or Files. Send it to your other device using your usual file transfer method. **Share file** appears on browsers that can send JSON through a native share sheet.
3. **On your second device**, open [the game](https://jack-luo.com/is4/) in the browser or installed app that you plan to use. Choose **Saves → Import JSON**. Check the credits, altitude, medals, research and docked ships, select an empty slot and press **Import**. The game switches to that career. Open **Fleet** to resume a docked ship.

Each JSON file is a snapshot of one career. Progress continues locally on each device. Export again to move subsequent progress. A flight in progress, recordings chosen from your device and other slots stay behind. If the destination is full, make a backup before freeing another slot. A transfer never replaces a populated slot.

In an older v14 or v15 copy, export through **Settings → Offline play → Export slot**. The current game accepts those files. In v16 and later, **Settings → Offline play** also provides the new transfer buttons.

## Taking the game offline

On a computer, choose **Settings → Offline play → Prepare offline → Download game file**. Save the single HTML edition, keep it in one place, then open it with a browser. The file contains the artwork, fonts, recordings and code. A content security policy disallows network connections.

On a phone, install from the browser first. On iPhone use Safari’s Share menu, choose **Add to Home Screen** and enable **Open as Web App**. Open the Home Screen icon while online and use **Settings → Offline play → Prepare offline**. Wait for the verified size, then test a cold launch in airplane mode. A green light beside the disk marks the self-contained edition.

The installer verifies the complete game before replacing the cached copy. The Home Screen shortcut prefers that copy. The [regular game URL](https://jack-luo.com/is4/) loads the live release while online. The worker stores the game separately from saves, sign-in responses and personal recordings.

**Updating an installed game.** From an older copy, open **Settings → Offline play → Open online version** while connected, then choose **Settings → Offline play → Prepare offline**. If you see **Refresh copy**, use that instead. Wait for **Ready offline · v17** before disconnecting. From v14 on, the installed game checks a small version file when connected and can show an update button on the pad. It never interrupts a flight to install an update. A downloaded desktop HTML file stays at the edition you downloaded. Export your career before moving to a new file.

Browser profiles, Home Screen installations and desktop files can each have separate storage. Use **Saves → Export JSON** and keep the file somewhere safe. Clearing browser data or running out of storage can remove offline files and local saves.

## Piloting

| Phase | Controls | What to watch |
| --- | --- | --- |
| Pad | Launch or Space | Esc cancels the three-second countdown. Fast launch becomes available after three flights. |
| Climb | A/D or left/right to turn, W/up to boost, S/down to coast | Release the key to hold your pitch. Countersteer to straighten up. Holding a turn can roll the ship upside down. Auxiliary motors add a limited boost. |
| Separation | Space or the bolt | Empty stages detach automatically. Separate early below 20% if needed. Toggle **Auto stage** in Settings on the pad. The Third bell test always uses manual staging. |
| Stage III | Q or tap Payload | Open the release checklist in the final stage of free flight. A gold Deploy button means the release conditions are met. |
| Guided transfer | T or Time | Cycle warp up to 16×. Wait for automatic braking, then dock. |
| Runway | Left to slow, right for power, up to flare, down to dive | Keep 58 to 98 m/s and flare near 32 m above the strip. |
| Manual transfer | Left/right to rotate, up for thrust, down for reverse | Coast to save propellant. The gold arrow tracks a world. White shows velocity. Cyan dots predict the coast path. |
| Docking | N for the chart, Tab cycles targets, Space brakes, E docks | Use the dashed ring and brake below 82 km/s relative speed. Parking orbit gives automatic clearance. |
| Station missions | Arrows or WASD thrust in the chosen direction, Space brakes | Stay below 70 m/s in the station ring for just over half a second. Follow the pointer back to the next target. |
| Descent | Left/right to steer, up or Space to brake, down to descend | Keep drift and descent speed low. Control heat and pitch. Use the pad direction and distance when the landing zone leaves the screen. |
| General | R transfers reserve fuel, H repairs, Esc or P pauses, M mutes, X opens self-destruct | Tap the small red switch above Hull and confirm to end a flight. The wrench appears beside it with a kit packed. |

On a phone, start anywhere in the sky. Slide sideways to steer. Hold up for boost with side motors fitted or down to cut thrust. Diagonal drags combine turning and thrust. Lift your finger to stop steering. Tap the bolt to stage or brake.

**Reserve** is a sealed bottle. Fit one in **Workshop → Lower stage → Feed system** after reaching 15 km. Check the room in the active tank before tapping **Reserve** or pressing R. A full tank leaves the bottle sealed. A successful transfer spends the entire bottle, even when only part of it fits. Excess vents. Neither a pickup nor a port refills it before the next launch.

**Repair kit** costs 160 credits in the Workshop. Carry one at a time. Tap the wrench or press H to restore up to 40 hull points and repair steering and thrust. A healthy rocket keeps its kit. A disabled rocket cannot use one. The kit stays packed between flights until used. A repaired ship still has damage on its flight record.

There is no horizontal boundary. The camera follows the ship across the launch range and through local encounters and landing approaches. Travel away from any port in two dimensions, even past Neptune. Every launch and retry rolls a fresh course. Wind, clouds, aircraft, supplies, rocks and orbital caches vary. Terrain and resources stay consistent within each flight. Returning to a region leaves collected caches empty.

Crossrange measures your greatest horizontal displacement from the launch pad. In **Return bearing**, go 5 km out and come back within 250 m of the tower's longitude. Reach 55 km on that flight. Turning further costs vertical lift. Bumping a balloon, satellite or rock changes both bodies' velocities, and off-center impacts turn the rocket.

## Career

The 12 yellow checkpoints on Earth sit at **5, 15, 32, 51, 72, 95, 121, 152, 192, 244, 312 and 400 km**. Each crossing banks its reward plus pickup money since the previous line. A pristine rocket earns another 50% for Ace. Cape Sol free flight pays 14, 20, 28, 40, 56, 78, 110, 156, 218, 308, 434 and 614 credits before Ace. The red stripe in the sky and red flag on the right altimeter mark the previous peak for this pad. Your first flight sets the moving record. All launches start on the ground.

Above Earth, countersteer through alternating wind currents from 50 to 100 km. Watch the streamers and the direction readout. A strong storm may flash once low in the climb. Thin air and a lighter rocket let the engine accelerate toward almost twice its rated speed by 400 km. Watch for large satellites and mint-colored UFO contacts. Dodge scouts during ordinary flights. Only the two hunt contracts arm a cannon.

A dry rocket slows down and falls back. You can separate late, collect a fuel cell or draw on a reserve on the way down. Upper-stage cutoff blends in extra downward acceleration. The same physical clock runs through the peak and descent. Impact or a confirmed **Self-destruct** brings up a flight recap with the altitude trace, record, earnings and remaining distance to the next checkpoint. Passing a flight test secures the fee and lets you keep flying. Each pad requires both the altitude and the sideways speed in the table above. Missing a test or the First Light ring costs the objective while the flight continues. For Sky Harbor, brake and dock at Earth to begin station assembly.

| Ascent altitude | Cash | Fuel |
| --- | --- | --- |
| Below 15 km | Bill · 6 | Jerrycan · 2 |
| 15 to 58 km | Bundle · 18 | Barrel · 4 |
| 58 to 145 km | Money bag · 65 | Pressure cylinder · 6 |
| From 145 km | Suitcase · 192 | Twin tanks · 8 |

Cells are scarce. They fill only the active tank. Unused fuel remains in the cell for another pass, even after leaving the area. A cell counts once when it first adds fuel. Pause to check tank levels and the cell count. In free space, a cash cache pays 192 credits and a full cell supplies up to 8 units.

**Moving time pays progressively.** The first 60 moving seconds earn 60 credits, the next 60 earn 120 and the next 60 earn 180. After three minutes the total is 360 credits. Transfer time earns 80% of the normal rate up to 8 credits per real second. Time warp never multiplies income. Stable orbit pays nothing. Coasting and falling count while you have control. Pauses, docking, training, sitting still and a disabled fall do not earn time pay.

Flight-test fees rose by 25% in v15, rounded to the nearest credit. A mission gate pays 3 credits for a pass or 7 for a gold center, multiplied by the altitude tier from one to four. Skills pay even when a test fails. Medal rewards pay once per career. The flight recap shows each source of income.

Fifteen of the eighteen Earth tests use ordered gates. Line up the center of the rocket as it crosses the blue opening. The gold band counts as a precision hit. Switchback opens at 10 km and requires five gates with two gold centers. Saucer patrol opens at 15 km and Night raid at 58 km. In the UFO patrol row, line up below each UFO and hold the nose near vertical until the automatic cannon fires. The first hunt needs three of four kills and pays 15 per hit. The second needs five of six and pays 35 per hit.

A successful precision flight can permanently improve all rockets on that save. Weather desk grants 30% faster turn cutoff, Cutoff drill cuts burn by 6%, Radio rescue adds 35 m of pickup range, Third bell cuts stage delay by 35%, Plasma trail raises rated climb speed by 7% and Beacon drop raises transfer speed by 10%. The briefing lists the precision requirement. Replay a previously cleared test to earn any missed reward. Each upgrade applies once.

**Tanker run** opens at 15 km. The four moving gates are at 2.7, 7.3, 13.3 and 21.1 km. Hold Down or drag down when COAST appears. The hose turns green after half a second. Keep coasting through the gate for up to four units of fuel. All four gates, at least three hookups and a 22 km climb complete the test. A full tank still permits a hookup. Hoses supply fuel separately from collectible cells.

| Test | Extra challenge | Permanent reward |
| --- | --- | --- |
| Switchback | Three gold centers and finish within 43 s | Hot start adds two seconds of boost to fitted side motors |
| Saucer patrol | Destroy all four UFOs | Scout plating adds 12 hull points |
| Tanker run | Get three green hookups on the gold stripe | Reserve collars add four units to any fitted spare tank |
| Night raid | Destroy all six UFOs | Ceramic skin reduces incoming heat by 16% |

Each Earth test keeps a separate fastest clear per save. The clock stops at the pass, even if the flight continues. Green splits are ahead of or level with the best run. An escaped UFO has no split. Beat the previous best by at least 1.00 s for an extra 30% of the original fee, rounded to the nearest credit. The regular replay fee still applies. Older records only saved time through impact, so the first timed replay sets a baseline.

Switchback II needs four centers. Switchback III needs five against drifting gates. Eclipse patrol needs seven of eight locks. Clock drift requires four radio gates and an undamaged clock over 171 km.

Other objectives include a quiet instrument scan, a precision mail drop, radio recovery, storm flying, paired stage separations, a long-range turn, a hot speed run and two fuel challenges. A failed test leaves you free to continue the flight. Earlier results and completed contract IDs remain in your records.

- New careers show one 5 km goal. The first contracts open at 5 km. Earned medals and new assignments appear on the right with separate sound cues. The lunar and Martian landing simulator opens at 32 km. Training leaves career data alone.
- **Missions** contains 18 Earth tests in six rows, eight story missions, 74 achievements, four ground facilities, flight records and 11 cargo routes. Hover, focus or tap an illustration to check its objective, reward and unlock conditions. Select an available assignment to open its briefing. Use the arrow keys to explore the grid. The story is optional.
- **Missions → Records** shows the last 50 ascents. Toggle the plot between altitude and crossrange, then select a flight to compare equipment changes, speed, distance and pay with the preceding launch.
- **Workshop** contains five departments with 15 equipment categories. Each has two options in each of five tiers, including the default hardware. Initially only the engine, tank, fins and paint categories are visible. Milestones reveal new categories and research opens higher tiers. Paint is cosmetic. Preview the actual fitted assembly and changes to the instruments before buying.
- At 5 km, **Workshop → Tuning** opens seven permanent upgrades with five ranks each. Higher ranks open at 15, 32, 95 and 211 km. Fuel tanks adds 5% capacity per rank. Aerodynamics cuts drag by 8% and adds 2.5% rated speed. Pickup magnet adds 24 m of reach. Weight reduction saves 30 kg. Hull plating adds 14 hull points and 4% impact protection. Booster fuel adds two seconds of boost and 4% boost power. Middle tank adds 6% per rank to a fitted Kick interstage, on top of Fuel tanks.
- **Workshop → Flight computer** lets you swap programs for free. Avionics supply one to three sockets and two to six watts. Compare changes before fitting. Eight programs unlock through the 95 km medal. Overdrive requires side boosters.
- Choose **Lower stage → Interstage** to compare Kick S, M, L and XL. The preview shows the fuel in stages I, II and III. A matched high-tier build can carry roughly 91, 80 and 88 units. An upper-stage spaceplane carries freight and builds bases. Heavy freight needs an Albatross or cargo cradle. Scan a moving blue ring for 1.8 seconds with a suitable instrument to earn research.
- Build the recovery shed, tracking dish, payload lab and orbital depot to change salvage, research income, contract fees and servicing costs.

The ten ports share a moving solar map. Open space has no traffic to hit. Manual pilots still need to manage gravity, planetary impacts, solar heat, radiation near Jupiter and magnetic deflection near Uranus. The Moon circles Earth at 82,200 map km. The map uses compressed distances. Use the same drive and departure window as a planned trip to meet capture requirements. Warp cancels on manual thrust, steering or final approach.

**Landing** starts 50 km over the Moon. Refuel before committing and aim for at least 70 units. A spaceplane at Earth or Mars starts the final approach 750 m above the ground. Keep the wheels over the runway at touchdown, hold 58 to 98 m/s and limit sink to 5 m/s or 7 with the lifting body. Try the Mars simulator with a spaceplane fitted. A Cricket or conventional rocket keeps the powered approach.

## Career milestones

After your first flight, open **Missions → Medals → Milestones**. Each row groups all ranks in a skill. Select one to open a list of goals, earned medals and credit payouts. The Collection tab holds the illustrated medals. Each medal pays once per save.

| Category | Targets | Payouts in credits |
| --- | --- | --- |
| Altitude in km | 5, 10, 15, 32, 58, 95, 145, 200, 211, 295, 400 | 15, 25, 35, 70, 120, 200, 280, 180, 350, 500, 800 |
| Ace checkpoints | 3, 5, 8, 11, 12 | 55, 170, 370, 750, 1,200 |
| Different tests | 4, 8, 12, 14 | 160, 480, 950, 2,200 |
| Freight routes | 1, 3, 6, 11 | 700, 620, 1,100, 2,700 |
| Parked ships | 2, 4, 8 | 400, 920, 1,800 |
| Propellant plants | 1, 3, 6 | 350, 900, 1,900 |
| Runway landings | 1, 3, 10 | 480, 900, 2,100 |
| Ports discovered | 5, 7, 9, 10 | 2,600, 1,300, 2,000, 4,000 |
| Research designs | 2, 4 | 440, 1,350 |
| Longest flight | 90 s, 3 min, 5 min | 55, 140, 350 |
| Career airtime | 30 min, 2 h | 150, 650 |
| Ascent record | 400, 750, 1,000, 1,300 m/s | 60, 130, 275, 650 |
| Cumulative fuel cells | 10, 50, 200 | 50, 160, 600 |
| Fuel cells in one flight | 8 | 220 |
| Lifetime spending | 1,000, 10,000, 40,000 credits | 75, 450, 1,750 |
| Fully tuned categories | 1, 3, 6 | 150, 550, 2,000 |

Flight time and fuel collection continue into orbit and landing. Training, pauses and time in port are excluded. Peak speed counts ascent only. Parts, tuning, construction, paid servicing and paint count toward spending. Swapping owned gear is free.

Old saves use their retained flight reports (up to 50), top speed, inventory, tuning ranks and buildings to credit earlier work. Unrecorded service costs and flights beyond the log cannot be recovered. The new counters survive report rotation.

## Stage III

Choose a Kick interstage in the Lower stage rack. After reaching 32 km on Earth, look in **Workshop → Stage III**. The rail takes one reusable payload per free flight. A two-stage stack keeps the purchase in storage. Select Empty bay to recover the extra lifting capacity.

| Payload | Unlock | Mass | Cost | Flight plan |
| --- | ---: | ---: | ---: | --- |
| Kite relay | 32 km | 16 kg | 360 | Ascend above 145 km within 22° of vertical. In orbit, match within 110 km/s and approach within 950 km, or dock. Each world supports one permanent relay for 600 credits, 120 RP and a 25% local service discount. |
| Cricket lander | 95 km | 38 kg | 1,150 | Dock at Earth, Moon or Mars with 20 or more units. Fly down with at most 82 fuel and no reserve. The landing legs tolerate 25% more speed. A safe touchdown opens a launch pad and returns you to the carrier. |
| Peregrine spaceplane | 145 km | 46 kg | 1,780 | Transfer control in orbit or in port. Trade 15% of main tank capacity for 20% lower cruise consumption, 25% stronger braking, surface flight and freight up to 150 kg. |

Deliver cargo and cool the hull to 65% or lower before release. Simulator and story loadouts keep their original specifications.

## Saves and sound

Choose **New game / Saves** on the launchpad (the disk icon on phones). Slots A, B, C and D save independently in this browser on this site. Existing A and B careers keep their progress. Slot A also accepts the original legacy save. Select **New game** on an empty slot to start fresh or **Continue** to change careers. **Reset** asks for confirmation before clearing only the named slot. Clearing browser data removes local saves.

Audio starts with a user interaction. Menu Music plays on the pad and Shop Music in the Workshop. **Game Music starts from the beginning with each countdown**, including fast launch and Retry. It loops through Twilight, transfers and landing. Pausing resumes from the same point. Preview it in **Settings → Soundtrack**. A personal menu replacement stays in your browser.

Ignition opens a continuous engine rumble that follows the flame. Cutting thrust plays the cutoff. The side boosters have a separate startup cue. Lightning, impacts and explosions have distinct sounds. **Settings → Sound effects** previews 30 clips, including the complete countdown and the old boost sound. The old boost is preview only. Medals use New Item and assignments use New Mission.

## Reproducing the balance tests

From `website/is4/`, serve the site with `python3 -m http.server 8000 --bind 127.0.0.1 --directory ../public` and visit [the local game](http://localhost:8000/is4/). With Node 22, run `node --test tests/*.mjs`. After a runtime change, regenerate the offline kit with `node tools/standalone.mjs --kit-only` before running the suite. The [development guide](AGENTS.md) covers publishing and verification.

Run `node tools/playtest.mjs 90` for tab-separated telemetry. The scripted pilot makes steering decisions every tenth of a second against the production 120 Hz simulation. It spends earned credits, respects research and ownership checks, attempts three early contracts, uses stock tuning and no extra computer programs, and stops on first orbit. Column order is launch, new part, contract, result, altitude in km, top speed in m/s, seconds, crossrange in metres, damaging contacts, earnings, balance, research, elapsed minutes, total contacts, peak climb rate, fuel used, final stage and reason. A falling flight continues to ground impact, even after passing its test.

Use `node tools/playtest.mjs 90 pilot 42` to replay the second series below. The automated pilot uses a different, reproducible course on each launch. In the game the launch seed comes from the browser.

| Series | First peak | Launch reaching orbit | Successful ascent | Flight minutes |
| --- | ---: | ---: | ---: | ---: |
| 0 | 10.12 km | 35 | 287 s | 112.3 |
| 42 | 10.78 km | 33 | 286 s | 107.2 |
| 100 | 10.80 km | 34 | 286 s | 110.3 |
| 1024 | 9.95 km | 34 | 290 s | 110.5 |

Times exclude menus and countdowns. Different pilots, routes and equipment will change these figures.

## Source

| Files | Responsibilities |
| --- | --- |
| flight.js, career.js | Vehicles, air, terrain encounters, damage, flight contracts, research, prices, unlocks and migration |
| orbital.js, ports.js, orbital.css | Transfer windows, guided paths, fleet, depot, construction, lab, glide approach and port controls |
| voyage.js, navigation.js, interface.js | Moving worlds, transfer physics, trajectories, ports, services and freight |
| vehicle.js, climb.js, worlds.js, gauges.js, art.js | Modular ship, range, planetary scenes, instruments and rendering |
| payloads.js, expansion.css | Release rules, extra vehicles, supplies chart and mobile controls |
| offline.js, airplane-worker.js, flight-kit.json, release.json, site.webmanifest | Offline installer, verified cached document, launch settings and save transfer |
| game.js, control.js, bench.js, progress.js, sound.js | Input clock, local saves, reports, workshop, menus, soundtrack and audio mixing |
| index.html, style.css, discovery.css, bench.css, progress.css, art/, audio/ | Controls, responsive layout and assets |

Nunito and Montserrat are distributed under the SIL Open Font License. See the [Nunito](../public/is4/OFL.txt) and [Montserrat](../public/is4/Montserrat-license.txt) license files.
