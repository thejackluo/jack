# Into Space 4

[Play on jack-luo.com](https://jack-luo.com/is4) · [Development and release guide](AGENTS.md) · [Release log](CHANGELOG.md) · [Source](../public/is4/)

An unofficial single-player arcade expedition. Start on the pad at Cape Sol with a two-stage rocket, a compass and no credits. Launch in free flight as often as you like. Optional flight tests pay for careful handling, and an eight-part story follows a signal from a survey vessel called the Courier.

## Moving a saved game

Open the previous edition in the browser that holds your progress. From the pad, select **Settings → Offline play → Export slot**. On the [new site](https://jack-luo.com/is4), use **Settings → Offline play → Import save**. Pick your JSON file, check the credits and altitude, then confirm a vacant slot. A Home Screen app may use separate storage. Import from the app if you plan to play there.

## Taking the game offline

On a computer, choose **Settings → Offline play → Prepare offline → Download game file**. Save the single HTML edition, keep it in one place, then open it with a browser. The file contains the artwork, fonts, recordings and code. A content security policy disallows network connections.

On a phone, install from the browser first. On iPhone use Safari’s Share menu, choose **Add to Home Screen** and enable **Open as Web App**. Open the Home Screen icon while online and use **Settings → Offline play → Prepare offline**. Wait for the verified size, then test a cold launch in airplane mode. A green light beside the disk marks the self-contained edition.

The installer verifies the pack before replacing the cached copy. The installed shortcut prefers that copy. Opening the regular game URL online still loads the current release. To update, use **Open online version** and then **Refresh copy** or **Prepare offline**. The worker only responds to game navigation. It never caches a sign-in response, a personal track or a save.

The four local slots share the existing save keys on the same origin. Browser profiles, Home Screen installations and desktop files can each have separate storage. Use **Export slot** at the pad and keep the JSON file somewhere safe. **Import save** asks for confirmation before switching to a vacant slot and never replaces an occupied one. Backups contain career progress. Finish a flight before switching devices. Browser cleanup or storage eviction can remove offline files and local saves.

## Piloting

| Phase | Controls | What to watch |
| --- | --- | --- |
| Pad | Launch or Space | Esc cancels the three-second countdown. Fast launch becomes available after three flights. |
| Climb | A/D or left/right to turn, W/up to boost, S/down to coast | Release the key to hold your pitch. Countersteer to straighten up. Holding a turn can roll the ship upside down. Auxiliary motors add a limited boost. |
| Separation | Space or the bolt | Below 20% fuel, discard the stage or wait until the tank runs dry. Empty tanks stay attached until released. Tier III avionics can automate separation. |
| Stage III | Q or tap Payload | Open the release checklist in the final stage of free flight. A gold Deploy button means the release conditions are met. |
| Transfers | Left/right to rotate, up for thrust, down for reverse | Coast to save propellant. The gold arrow tracks a world. White shows velocity. Cyan dots predict the coast path. |
| Docking | N for the chart, Tab cycles targets, Space brakes, E docks | Approach within 315 km of the surface at less than 82 km/s relative speed. Use the dashed ring to avoid impacts. |
| Station missions | Arrows or WASD thrust in the chosen direction, Space brakes | Stay below 70 m/s in the station ring for just over half a second. Follow the pointer back to the next target. |
| Descent | Left/right to steer, up or Space to brake, down to descend | Keep drift and descent speed low. Control heat and pitch. Use the pad direction and distance when the landing zone leaves the screen. |
| General | R transfers reserve fuel, Esc or P pauses, M mutes, X opens self-destruct | On touch screens the lightning bolt takes the role of Space. |

On a phone, start anywhere in the sky. Slide sideways to steer. Hold up for boost with side motors fitted or down to cut thrust. Diagonal drags combine turning and thrust. Lift your finger to stop steering. Tap the bolt to release a spent stage. Keep steering with one thumb and use the other to tap **Reserve**. Install a spare tank in **Workshop → Lower stage → Feed system** first. A transfer fills only the space available in the active tank. When you collect a fuel cell, excess propellant goes into the reserve if fitted. There is no limit on cells per flight.

There is no horizontal boundary. The camera follows the ship across the launch range and through local encounters and landing approaches. Travel away from any port in two dimensions, even past Neptune. Every launch and retry rolls a fresh course. Wind, clouds, aircraft, supplies, rocks and orbital caches vary. Terrain and resources stay consistent within each flight. Returning to a region leaves collected caches empty.

Crossrange measures your greatest horizontal displacement from the launch pad. In **Return bearing**, go 5 km out and come back within 250 m of the tower's longitude. Reach 55 km on that flight. Turning further costs vertical lift. Bumping a balloon, satellite or rock changes both bodies' velocities, and off-center impacts turn the rocket.

## Career

The nine yellow lines are at 5, 15, 32, 58, 95, 145, 211, 295 and 400 km. Each crossing banks its reward plus collected credits since the last gate. The red stripe across the sky and the red flag on the right altimeter mark your previous peak at the current launch site. On your first flight the flag follows your current peak. Beat it to hear the record cue. Each surface pad keeps its own best altitude. Flights still start on the ground.

A dry rocket slows down and falls back. You can separate late, collect a fuel cell or draw on a reserve on the way down. Upper-stage cutoff blends in extra downward acceleration. The same physical clock runs through the peak and descent. Impact or a confirmed **Self-destruct** brings up a flight recap with the altitude trace, record, earnings and remaining distance to the next checkpoint. Passing a flight test secures the fee and lets you keep flying. At 400 km, a successful test ends and a free flight continues into orbit.

| Ascent altitude | Cash | Fuel |
| --- | --- | --- |
| Below 15 km | Bill · 6 | Jerrycan · 2 |
| 15 to 58 km | Bundle · 13 | Barrel · 4 |
| 58 to 145 km | Money bag · 28 | Pressure cylinder · 7 |
| From 145 km | Suitcase · 60 | Twin tanks · 12 |

Each cell fills the active tank first, then the spare tank. Excess fuel stays in the cell with an updated amount. You can fly back to it after staging or draining fuel, even if you left the area. A cell counts once when it first adds fuel. Pause to check both tanks and your cell count for this flight. Earn one credit per five seconds of ascent, including coasting. Pauses, training, disabled flight and falling back pay no time bonus. Crossing a checkpoint with an undamaged rocket banks a 50% Ace bonus. Free flight checkpoints on Earth pay 14, 20, 28, 40, 58, 84, 122, 178 and 258 credits before Ace. Each mission gate pays 3 credits for a pass or 7 for a gold center, multiplied by the altitude tier from one to four. Skills pay even when a test fails. Medal rewards pay once per career. The flight recap shows each source of income.

Twelve of the fourteen Earth tests use ordered gates. Line up the center of the rocket as it crosses the blue opening. The gold band counts as a precision hit. Switchback opens at 10 km and requires five gates with two gold centers. Saucer patrol opens at 15 km and Night raid at 58 km. In these two hunts, line up below each UFO and hold the nose near vertical until the automatic cannon fires. The first hunt needs three of four kills and pays 15 per hit. The second needs five of six and pays 35 per hit.

A successful precision flight can permanently improve all rockets on that save. Weather desk grants 30% faster turn cutoff, Cutoff drill cuts burn by 6%, Radio rescue adds 35 m of pickup range, Third bell cuts stage delay by 35%, Plasma trail raises rated climb speed by 7% and Beacon drop raises transfer speed by 10%. The briefing lists the precision requirement. Replay a previously cleared test to earn any missed reward. Each upgrade applies once.

**Tanker run** opens at 15 km. The four moving gates are at 2.7, 7.3, 13.3 and 21.1 km. Hold Down or drag down when COAST appears. The hose turns green after half a second. Keep coasting through the gate for up to four units of fuel. All four gates, at least three hookups and a 22 km climb complete the test. A full tank still permits a hookup. Hoses supply fuel separately from collectible cells.

| Test | Extra challenge | Permanent reward |
| --- | --- | --- |
| Switchback | Three gold centers and finish within 43 s | Hot start adds two seconds of boost to fitted side motors |
| Saucer patrol | Destroy all four UFOs | Scout plating adds 12 hull points |
| Tanker run | Get three green hookups on the gold stripe | Reserve collars add four units to any fitted spare tank |
| Night raid | Destroy all six UFOs | Ceramic skin reduces incoming heat by 16% |

Each Earth test keeps a separate fastest clear per save. The clock stops at the pass, even if the flight continues. Green splits are ahead of or level with the best run. An escaped UFO has no split. Beat the previous best by at least 1.00 s for an extra 30% of the original fee, rounded to the nearest credit. The regular replay fee still applies. Older records only saved time through impact, so the first timed replay sets a baseline.

Other objectives include a quiet instrument scan, a precision mail drop, radio recovery, storm flying, paired stage separations, a long-range turn, a hot speed run and two fuel challenges. A failed test leaves you free to continue the flight. Earlier results and completed contract IDs remain in your records.

- New careers show one 5 km goal. The first contracts open at 5 km. Earned medals and new assignments appear on the right with separate sound cues. The flight simulator opens at 32 km. Training leaves career data alone.
- **Missions** contains 14 Earth tests, eight story missions, 49 achievements, four facilities, flight records and 11 cargo routes. Hover, focus or tap an illustration to check its objective, reward and unlock conditions. Select an available assignment to open its briefing. Use the arrow keys to explore the grid. The story is optional.
- **Missions → Records** shows the last 50 ascents. Toggle the plot between altitude and crossrange, then select a flight to compare equipment changes, speed, distance and pay with the preceding launch.
- **Workshop** contains five departments with 15 equipment categories. Each has two options in each of five tiers, including the default hardware. Initially only the engine, tank, fins and paint categories are visible. Milestones reveal new categories and research opens higher tiers. Paint is cosmetic. Preview the actual fitted assembly and changes to the instruments before buying.
- At 5 km, **Workshop → Tuning** opens six permanent upgrades. Fuel tanks, aerodynamics, pickup magnet, weight reduction, hull plating and booster fuel each have five ranks. Higher ranks open at 15, 32, 95 and 211 km. Each rank adds 5% tank capacity, cuts drag by 8% and adds 2.5% rated speed, extends collection by 24 m, saves 30 kg, adds 14 hull points and 4% impact protection, or adds two seconds of boost and 4% boost power, depending on the selected upgrade.
- **Workshop → Flight computer** lets you swap programs for free. Avionics supply one to three sockets and two to six watts. Compare changes before fitting. Eight programs unlock through the 95 km medal. Overdrive requires side boosters.
- Kick interstages provide a third burn. An upper-stage spaceplane carries freight and builds bases. Heavy freight needs an Albatross or cargo cradle. Scan a moving blue ring for 1.8 seconds with a suitable instrument to earn research.
- Build the recovery shed, tracking dish, payload lab and orbital depot to change salvage, research income, contract fees and servicing costs.

Reach 400 km for the interconnected solar system. Earth, the Moon and Mars have surface pads. The asteroid belt, Jupiter, the Sun, Saturn, Uranus and Neptune have service ports. The Moon follows Earth and other worlds move around the Sun. The orbital plane uses compressed distances and arcade gravity. Fly to a different world regardless of the tracked target. Solar heat, debris, radiation, magnetic deflection and the amount of fuel left for descent all matter.

## Career milestones

After your first flight, open **Missions → Medals → Milestones**. Each gauge opens a list of goals, earned medals and credit payouts. The Collection tab holds the illustrated medals. Each medal pays once per save.

| Category | Targets | Payouts in credits |
| --- | --- | --- |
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
| Peregrine spaceplane | 145 km | 46 kg | 1,780 | Transfer control at 400 km or in port. Trade 15% of main tank capacity for 20% lower cruise consumption, 25% stronger braking, surface flight and freight up to 150 kg. |

Deliver cargo and cool the hull to 65% or lower before release. Simulator and story loadouts keep their original specifications.

## Saves and sound

Choose **New game / Saves** on the launchpad (the disk icon on phones). Slots A, B, C and D save independently in this browser on this site. Existing A and B careers keep their progress. Slot A also accepts the original legacy save. Select **New game** on an empty slot to start fresh or **Continue** to change careers. **Reset** asks for confirmation before clearing only the named slot. Clearing browser data removes local saves.

Audio starts with a user interaction. The supplied Menu Music, Shop Music and Game Music play on the pad, in the workshop and from the first countdown cue until Twilight. Each launch starts the Game Music track at the beginning, including fast launch and Retry. Pausing resumes from the same point. The booster and engine loop recordings are silent during gameplay. Medals use the New Item recording. Mission announcements use New Mission. Skyward takes over at the 95 km Twilight checkpoint. Preview the full orchestral loop in **Settings → Soundtrack → Preview Skyward**. Apogee plays in orbit. Survey plays during landings. **Settings → Soundtrack** accepts a local menu recording and can restore the supplied Menu Music. The personal recording stays in the browser. **Settings → Sound effects** previews all 26 uploaded clips, including the uncut countdown. In flight, its four spoken cues follow the launch clock.

## Reproducing the balance tests

From `website/is4/`, serve the site with `python3 -m http.server 8000 --bind 127.0.0.1 --directory ../public` and visit [the local game](http://localhost:8000/is4/). With Node 22, run `node --test tests/*.mjs`. After a runtime change, regenerate the offline kit with `node tools/standalone.mjs --kit-only` before running the suite. The [development guide](AGENTS.md) covers publishing and verification.

Run `node tools/playtest.mjs 90` for tab-separated telemetry. The scripted pilot makes steering decisions every tenth of a second against the production 120 Hz simulation. It spends earned credits, respects research and ownership checks, attempts three early contracts, uses stock tuning and no extra computer programs, and stops on first orbit. Column order is launch, new part, contract, result, altitude in km, top speed in m/s, seconds, crossrange in metres, damaging contacts, earnings, balance, research, elapsed minutes, total contacts, peak climb rate, fuel used, final stage and reason. A falling flight continues to ground impact, even after passing its test.

Use `node tools/playtest.mjs 90 pilot 42` to replay the second series below. The automated pilot uses a different, reproducible course on each launch. In the game the launch seed comes from the browser.

| Series | First peak | Launch reaching orbit | Successful ascent | Flight minutes |
| --- | ---: | ---: | ---: | ---: |
| 0 | 10.29 km | 38 | 365 s | 123.0 |
| 42 | 10.29 km | 37 | 365 s | 120.8 |
| 100 | 10.26 km | 37 | 365 s | 122.3 |
| 1024 | 10.03 km | 38 | 377 s | 122.7 |

Times exclude menus and countdowns. Different pilots, routes and equipment will change these figures.

## Source

| Files | Responsibilities |
| --- | --- |
| flight.js, career.js | Vehicles, air, terrain encounters, damage, flight contracts, research, prices, unlocks and migration |
| voyage.js, navigation.js, interface.js | Moving worlds, transfer physics, trajectories, ports, services and freight |
| vehicle.js, climb.js, worlds.js, gauges.js, art.js | Modular ship, range, planetary scenes, instruments and rendering |
| payloads.js, expansion.css | Release rules, extra vehicles, supplies chart and mobile controls |
| offline.js, airplane-worker.js, flight-kit.json, site.webmanifest | Offline installer, verified cached document, launch settings and save transfer |
| game.js, control.js, bench.js, progress.js, sound.js | Input clock, local saves, reports, workshop, menus, soundtrack and audio mixing |
| index.html, style.css, discovery.css, bench.css, progress.css, art/, audio/ | Controls, responsive layout and assets |

Nunito and Montserrat are distributed under the SIL Open Font License. See the [Nunito](../public/is4/OFL.txt) and [Montserrat](../public/is4/Montserrat-license.txt) license files.
