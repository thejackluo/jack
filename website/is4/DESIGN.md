# Into Space 4 design notes

Updated December 30, 2026 for v17. [Flight paths and settlements](FRONTIER.md) · [Original v15 design brief](ORBIT.md) · [Play](https://jack-luo.com/is4/) · [Player guide](README.md) · [Code and release guide](AGENTS.md) · [Change history](CHANGELOG.md)

## The experience to preserve

The first reachable goal at Cape Sol is a yellow line at 5 km. Even a failed flight should bring home enough money to make a useful change and try again. A new rocket has two stages. Its first good flight should reach about 10 to 15 km. The visible red mark is the pilot’s previous best at this launch site.

Free flight is the heart of the game. A pilot who just wants to beat a record never needs to select a mission. Tests put a price on a skill such as coasting through a moving tanker gate. A precision reward changes the next rocket. The expedition gives those skills a purpose. A survey ship called the Courier went silent thirty years ago. A faint three-note call sign leads from a weather-beaten dish on Earth to the final encounter at Neptune.

Keep the industrial, hand-drawn look. A fin, booster or payload belongs to one attachment on the ship. Keep the red fins, dark outlines, mechanical dials and strong silhouettes legible on a phone. Keep the rocket’s apparent size stable as the sky changes. One thumb can steer and cut thrust. A hard turn can take the vehicle all the way upside down. Releasing the controls damps rotation and leaves the pilot responsible for the angle.

## Local flight and settlement model

Manual acceleration in vacuum uses the component of velocity along thrust. The burn coefficient is 5.3 plus 3.4 times the positive projected speed divided by the drive rating. Braking costs 5.8. The earlier full-power coefficient was 3.1. Only radiation and solar exposure heat a hull in space. Standard and express plans now quote separate fixed local fuel totals. They consume 80% in the departure and capture intervals and 20% during cruise.

The cyan orbit uses a two-body conic in the frame of the closest world. It is an instantaneous prediction. Thrust, perturbations or flying into another gravity well change the outcome. The simulation integrates all moving bodies. The capture ring expands above a high parking orbit. An approaching segment is intersected with the moving entry sphere before checking for ground contact. The controlled approach blends orbital and local units. A flyby never receives arrival, landing or delivery rewards. Direct capture pays the quoted Δv once when the landing succeeds.

The colony ledger is per port. It tracks completed projects and local stock. A shift or delivery adds units. Construction and ship orders debit them after checking capacity and cost. The four fleet studies use existing RP accounting and permanent, validated IDs. Old careers start with empty ledgers. Test a new ship across JSON export and import with a full berth alongside it.

## Portable saves since v16

Use the disk button on the pad to move one career between independent browsers, preview and live sites, or the web and offline editions. An exported file carries the same format 1 envelope and schema 5 career as before. The edition and UTC export time are optional metadata. This lets v14 and v15 backups pass through the same parser. The native share action appears only when the browser supports sharing JSON files.

The active slot exports its current in-memory career. Other slots export a read-only copy. Imports run the existing structural, inventory and fleet checks, show a preview and list empty slots excluding the active one. If another tab takes the selected slot before confirmation, the import stops. A failed or canceled read never activates a different career. Never put personal test saves in Git.

## Why keep the first ship?

The next objective after Cape Sol is a dock with a ship in it. A player can stop for the evening, earn money on a different contract, and return to the same freighter. The first trip has no window penalty, no research prerequisite and generous propellant margin. Loading seals for the Moon adds one step to that same trip. The first Mars attempt should expose a useful shortage and offer **Prepare tanker**. It should never require staring at an empty sky for five minutes.

### What the flight director does

The local profile is the single source of truth for the pad, checkpoint scale, gauges, flight director and release check. Above the last quarter of the climb the pitch command is a quadratic ease toward horizontal, plus up to 20° of pilot trim. Horizontal thrust accumulates speed. Cutting the engine removes that acceleration. Arrival needs both height and velocity. Until then the recorded altitude is capped one metre short, so a failed vertical coast cannot buy a medal. The 3.8 s pullback suspends physics. Skip ends it immediately and reduced motion bypasses it.

The five arcade targets are in the [launch table](README.md#your-first-trip-to-the-moon). Gale floats above the densest Jovian atmosphere. A straight pilot with the advanced test stack and rank II tuning cleared all five sites on seed 250805. The same untuned stack fell short at Jupiter on that seed. Unused middle-stage fuel travels with the upper stage and burns first. Releasing a separate Peregrine leaves the stack behind.

### The two fuel readings

Δv is an integer budget in m/s. A launch supplies 3,000 plus up to 350 from upper-stage reserves and 8 per unit of retained Stage II fuel. The local tank handles maneuvering, cruise consumption and descent. A fuel service alone cannot refill mission Δv. This keeps the second launch meaningful. Tankers and synthesized stock share a local depot. A guided departure takes only the shortage and leaves the rest there. A manual pilot must carry the capture cost on board.

At best alignment an unladen chemical ship from Earth needs 1,200 m/s for Tranquility, 5,400 for Red Mesa and 8,400 for Gale. The other route costs use differences in a tuned radial table, with a minimum leg cost. Multiply by cargo load, divide by drive efficiency and round up to 10 m/s. A higher drive rating also shortens the guided coast. The player guide lists prices and per-ship refits.

The ideal phase angle comes from the half-period of a transfer ellipse at the mean radius. The departure phase penalty varies smoothly between 1 and 1.48. The Moon uses Earth's heliocentric path. Solar and local Earth–Moon transfers skip the phase check. Saturn, Uranus, Neptune and Pluto require a phase error at most 0.36 rad, or 0.72 rad with Solar navigation. The wait action advances the map clock only. The guided flight interpolates a bowed arc to a predicted moving endpoint, with 12-second burns at both ends. It is an arcade approximation. The manual path still integrates the gravity field. Arrival speed and port limits apply to manual captures. A planned capture has already paid for insertion.

Warp repeats the 120 Hz step up to sixteen times per input slice. Guided braking, manual control and a nearby manual approach return the game to normal speed. The travel tape estimates real time left including automatic braking. Steering while held lets the player aim without falling. A thrust or brake input resumes local physics.

### Dock and save invariants

- Each berth holds one serialized manifest in one browser career slot. The manifest includes the original rig and parts, never executable behavior, derived ship stats or payout flags from an imported simulation. A shared clock prevents one parked ship from winding back another ship’s map.
- Dock, delivery, servicing, cargo loading, fitting and construction refresh that manifest. Resuming starts a new receipt without a launch charge. Every departure consumes the berth entry. A lost or interrupted flight is not resumable until the next successful dock. A successful runway approach or Courier encounter returns the carrier to port.
- The career schema stays at 5. The old Earth tape remains at schema 6. The local tape flag converts historic Moon and Mars heights once, preserving the prior record. Existing IDs stay stable. The 200 km award is appended, then sorted into the original altitude row. Test backups with duplicate ship numbers, invalid fittings and a full port before shipping.
- Credits buy access to technology and equipment. Committed RP is separate from career RP, preserving earned parts. A launch fee applies on liftoff only after the first insertion and cannot take the last 100 credits. Endgame cash also buys berths, local production, individual ships’ refits and the Gale platform.

## Follow one launch through the source

1. `game.js` runs the opening, pad, countdown and input queue. The three five-second shots draw through `introScene` in `climb.js`. Skip is immediate. The separate `cape-sol:courier-intro` flag is per browser storage area. Replay in Settings. Reduced motion holds each illustration still.
2. `flight.js` builds one ship from the equipped parts and tuning. `tick` advances at 120 Hz. Ascent and descent use metres and seconds. Positive vertical speed means up on ascent and down during landing. Space uses map kilometres and seconds. Only the flight clock advances flight pay. Pausing releases held inputs.
3. `career.js` handles qualification, contracts and single-flight accounting. `signal` banks a checkpoint delta. `logAscent` closes the climb exactly once. `recordFlight` follows the same `sortie` object through every subsequent phase and settles only the additional moving-time credits.
4. After meeting its pad’s height and speed targets, a functioning rocket returns `space`. `game.js` calls `fly('space')` and `interface.js` creates the moving map through `startOrbit`. A missed objective leaves the pilot in control. First Light requires a gold signal ring for story credit. Sky Harbor starts near Earth’s ring, where the pilot must dock to begin the station encounter.
5. `voyage.js` owns the moving bodies, local gravity and port approaches. `interface.js` handles handoffs. `orbital.js` handles orbital guidance, flight plans, manifests and runway physics. `ports.js` handles fleet operations and the dock. Docking requires 315 km or closer to the surface and at most 82 km/s relative speed, outside the body. The separate station exercise uses 70 m/s. `beginLanding` carries the voyage, receipt and consumables into a descent. On a safe landing, the pilot can leave the serviced port or return to the pad.
6. `gauges.js` draws instruments. `navigation.js` draws the transfer display. `game.js` and `expansion.css` align the small destructive switch and the wrench above Hull. Keep the 44 px hit areas even though the switches look smaller. Self-destruct requires confirmation. When the hull fails on ascent, let the wreck fall to the ground.

## Numbers worth changing together

| Mechanic | v17 setting | Where to test an adjustment |
| --- | --- | --- |
| Earth ascent | Rated speed holds through 52 km, then rises linearly to 1.94 times the base rating at 400 km. High-altitude thrust gains up to 22%. | `climbRating`, `vLimit` and the thrust regulator in `tick`. Check the analog gauge and the overspeed warning together. |
| Crosswind | Seeded alternating currents from 50 to 100 km above Earth. They act on lateral velocity. Ordinary lower-air wind remains. | `shearAt` and `climb.js` streamers. Fly the same seed twice and check drift without a pitch change. |
| Traffic | Earth aircraft below 89 km. Scout patrols and 1.5× satellites higher up. Center-lane rocks begin at 156 km or above. Traffic tapers between 80% and 100% of each turn height. No collidable traffic in the turn or open space. | `ascentTraffic`, `extendSky`, `localTraffic` and `seedSectors`. Verify drawing scale and contact radius together. Mission scouts have separate cannon rules. |
| Checkpoints | 5, 15, 32, 51, 72, 95, 121, 152, 192, 244, 312, 400 km on Earth. Scale these heights to the launch site. Each payout is the local multiplier times the nearest whole number to 7 × 1.41 raised to the zero-based gate index. Ace adds half for a damage-free crossing. | `gateKm`, `stamps` and `gateWeights` must stay aligned. Never derive existing medal IDs or supply thresholds from the checkpoint index. |
| Fuel and cash | One gas draw per shuffled group of six before cash clusters. Cans hold 2, 4, 6 or 8. Cash pays 6, 18, 65 or 192. Tiers change at 15, 58 and 145 km. | `pickupTier`, `supplyValues`, `catchCell` and `supplyGuide`. Record remaining fuel per object when leaving a sector. A partial cell counts once. |
| Stage II | Kick S, M, L and XL provide 30, 44, 68 and 103 nominal units. All three tanks use the 0.78 stack factor. Fuel tanks gives 5% per rank. Middle tank multiplies its capacity again by 1 + 0.06 × rank. | `stats`, `stageBurns`, `tuningOffer` and `benchValues`. Two-stage ships ignore the middle rank. A fitted Kick is required to buy it. Auto stage defaults on. Third bell requires manual timing. |
| Consumables | One successful reserve transfer per launch. Overflow vents. A full active tank preserves the bottle. Port fuel and pickups cannot reload it. One 160-credit kit repairs up to 40 hull points and restores damaged controls. | `transferFuel`, `service` and `usePatch`. Check the parent ship after a landing. A repair keeps the damage counter for Ace. |
| Transfer | Map scale 60. Chemical guided cruise ratings of 289, 404, 536, 710 and 850 km/s before perks and refits. Earth to Moon is 82,200 map km center to center. Earth to Mars starts near 244,300 km and changes with orbital phase. | `bodies` and `ephemeris`. The earlier map already exceeded 1,000 and 3,000 km. The meaningful constraint is travel time after the climb. Test coast consumption, approach speed and the ability to reach the next service port. |
| Entry | Moon begins at 50 km and 650 m/s. Winged approaches on Mars and Earth begin 5,600 m short of the runway at 750 m with 80 m/s airspeed and 10 m/s sink. Powered Mars descent starts at 150 km and 1,260 m/s. Arrival mismatch can add speed. Earth’s powered return remains 2.67 km. | `descent`, `entryLimit`, `thermal` and `limits`. Keep approach advice separate from final drift, angle and touchdown tests. Verify the Cricket’s 82-unit tank. |

### How to audit a payout

Measure motion with `movingPay`. Count whole moving seconds at a speed of at least one local unit per second, including controlled coasting and falling. Near a port, use speed relative to the body. A stationary, held, docked, disabled, paused or simulator ship earns no moving-time credits.

With `m` completed minutes and `s` additional whole seconds, pay `30 × m × (m + 1) + s × (m + 1)`. Check 60, 61, 120 and 121 moving seconds for 60, 62, 180 and 183 credits. In space, divide simulated time by the warp factor and pay 80% of the marginal rate up to 8 credits per real second. Carry tenths to avoid rounding each step. A 60-second climb, 60 real seconds in transit and 1 in descent earn 60 + 96 + 3 credits.

`loot` includes unbanked pickups. `banked` marks the protected portion and `paid` tracks the amount already deposited. The moving-time receipt is independent. A test fee, an achievement and a checkpoint can all arrive on one tick. Repeated HUD draws, opening the recap and returning to the pad must leave the balance unchanged.

## Sound and offline ownership

The countdown starts `audio/game-v5.mp3` at sample zero on every real launch, including a retry. The same source loops through 95 km, 400 km, ports and landing. Pause resumes the playhead. The menu and shop retain their own recordings. The old high-altitude tracks are absent from the mixer and offline pack.

In `sound.js`, `audio.update` follows thrust and reverse burn. The ignition cue starts the existing, crossfaded engine loop. The per-frame update changes gain and playback rate. A cutoff stops the loop and triggers the shutdown sample. Keep the old hiss out of live play. The December 28 uploads supply `engineon`, `engineoff`, `boosteron`, `lightning` and `explosion`. The cutoff already matched the existing audio. The booster cue fires once at the start of a boost. A single distant flash accompanies storm audio. A normal bump uses the collision sound. Destruction uses the explosion.

Keep media references literal for the packer. `tools/standalone.mjs --kit-only` generates both `flight-kit.json` and `release.json`. A worker controls only game navigations. The installed shortcut prefers the verified HTML document. An online worker can answer a version query without letting the document fetch arbitrary assets. A later version gets a pad reminder. It must remain possible to fly without a connection, an update or a new login. Downloaded files remain self-contained snapshots.

Saves remain at version 5. `gateSchema: 6` records the checkpoint layout independently. Old records use the original nine heights. Convert by physical height once, preserve the higher exact pad peak, and leave historical flight reports intact. The seventh tuning rank and kit default to zero and unpacked. Keep the original six-category Fully loaded milestone attainable. See [the release guide](AGENTS.md) for keys, save validation and the release checklist.

## Balance baseline and test flights

These are simulated runs using the production rules. Real players will spend additional time on the pad and can choose different upgrades. Use the same seeds when comparing builds. From `website/is4` run the following.

```sh
node tools/standalone.mjs --kit-only
node --test tests/*.mjs
for seed in 0 42 100 1024
do
  node tools/playtest.mjs 90 pilot "$seed" | tail -1
done
```

| Measured outcome | v14 | v15 |
| --- | ---: | ---: |
| First peak in four careers | 9.95 to 10.80 km | 9.95 to 10.80 km |
| First orbit by seed 0, 42, 100, 1024 | 35, 34, 34, 34 | 35, 33, 34, 34 |
| Time airborne across that career | 109.8 to 112.3 min | 107.2 to 112.3 min |
| Duration of the successful ascent | 276 to 282 s | 286 to 290 s |
| Peak total speed of that ascent | 2,352 m/s | 4,553 to 4,560 m/s |
| Credits on reaching orbit | 18,390 to 22,590 | 23,787 to 25,837 |

All four pilots kept the exact same first peak. The successful ascent took 4 to 10 seconds longer. The higher peak now includes the tangential burn. The extra credits buy a drive license and give the player a choice between a new port and a second rocket. These runs stop at first orbit. They do not measure how many real players discover the fleet.

Follow the controller tests for a parked freighter, a two-launch Mars transfer, a three-launch Jupiter transfer and a funded expedition to Pluto. The last uses a fixture with prerequisite visits. It tests the route and costs without simulating an entire career to the outer planets.

### Before shipping

- Run [the release checklist](AGENTS.md). Use a throwaway profile. Import a previous backup into a vacant slot, check the exact peak and credits, and export it again. Keep personal saves out of the repository.
- Start from the pad, watch and skip the opening, launch twice and check the first spoken cue against the music. Hold down to coast, relight, boost, pause, separate, cross Twilight and transfer. Listen for an extra loop or a restarted song.
- Test on a narrow phone and in landscape. Confirm that dragging does not select text, the wrench clears the stick, confirming self-destruct shows a recap, and landing instructions clear the fuel readout.
- Open the installed edition in airplane mode, earn a record and reopen. Restore connectivity. A newer release should offer a choice from the pad. Interrupt one refresh and verify that the old copy still starts.

## Ideas to test next

- Compare player drift and recovery between 50 and 100 km. If reversals feel arbitrary, forecast the next gust in the streamers before changing the force.
- Measure how often a first-time pilot can park, close the game, find Fleet and deliver the first cargo without reading the guide.
- Compare how often players choose tankers, lunar production and the ion refit. If one always wins, adjust its cost alongside cargo pay and travel time.
- Record a short replay from the saved seed, exact fitted parts and time-stamped inputs. A seed alone cannot reproduce steering choices. Keep any replay local and optional.
