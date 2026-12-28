# Into Space 4 design notes

Updated December 28, 2026 for v14. [Play](https://jack-luo.com/is4/) · [Player guide](README.md) · [Code and release guide](AGENTS.md) · [Change history](CHANGELOG.md)

## The experience to preserve

The first reachable goal at Cape Sol is a yellow line at 5 km. Even a failed flight should bring home enough money to make a useful change and try again. A new rocket has two stages. Its first good flight should reach about 10 to 15 km. The visible red mark is the pilot’s previous best at this launch site.

Free flight is the heart of the game. A pilot who just wants to beat a record never needs to select a mission. Tests put a price on a skill such as coasting through a moving tanker gate. A precision reward changes the next rocket. The expedition gives those skills a purpose. A survey ship called the Courier went silent thirty years ago. A faint three-note call sign leads from a weather-beaten dish on Earth to the final encounter at Neptune.

Keep the industrial, hand-drawn look. A fin, booster or payload belongs to one attachment on the ship. Keep the red fins, dark outlines, mechanical dials and strong silhouettes legible on a phone. Keep the rocket’s apparent size stable as the sky changes. One thumb can steer and cut thrust. A hard turn can take the vehicle all the way upside down. Releasing the controls damps rotation and leaves the pilot responsible for the angle.

## Follow one launch through the source

1. `game.js` runs the opening, pad, countdown and input queue. The three five-second shots draw through `introScene` in `climb.js`. Skip is immediate. The separate `cape-sol:courier-intro` flag is per browser storage area. Replay in Settings. Reduced motion holds each illustration still.
2. `flight.js` builds one ship from the equipped parts and tuning. `tick` advances at 120 Hz. Ascent and descent use metres and seconds. Positive vertical speed means up on ascent and down during landing. Space uses map kilometres and seconds. Only the flight clock advances flight pay. Pausing releases held inputs.
3. `career.js` handles qualification, contracts and single-flight accounting. `signal` banks a checkpoint delta. `logAscent` closes the climb exactly once. `recordFlight` follows the same `sortie` object through every subsequent phase and settles only the additional moving-time credits.
4. At 400 km, a functioning rocket returns `space`. `game.js` calls `fly('space')` and `interface.js` creates the moving map through `startOrbit`. A missed objective leaves the pilot in control. First Light requires a gold signal ring for story credit. Sky Harbor starts near Earth’s ring, where the pilot must dock to begin the station encounter.
5. `voyage.js` owns the moving bodies, local gravity, hazards and port approaches. `interface.js` handles port operations. Docking requires 315 km or closer to the surface and at most 82 km/s relative speed, outside the body. The separate station exercise uses 70 m/s. `beginLanding` carries the voyage, receipt and consumables into a descent. On a safe landing, the pilot can leave the serviced port or return to the pad.
6. `gauges.js` draws instruments. `navigation.js` draws the transfer display. `game.js` and `expansion.css` align the small destructive switch and the wrench above Hull. Keep the 44 px hit areas even though the switches look smaller. Self-destruct requires confirmation. When the hull fails on ascent, let the wreck fall to the ground.

## Numbers worth changing together

| Mechanic | v14 setting | Where to test an adjustment |
| --- | --- | --- |
| Earth ascent | Rated speed holds through 52 km, then rises linearly to 1.94 times the base rating at 400 km. High-altitude thrust gains up to 22%. | `climbRating`, `vLimit` and the thrust regulator in `tick`. Check the analog gauge and the overspeed warning together. |
| Crosswind | Seeded alternating currents from 50 to 100 km above Earth. They act on lateral velocity. Ordinary lower-air wind remains. | `shearAt` and `climb.js` streamers. Fly the same seed twice and check drift without a pitch change. |
| Traffic | Earth aircraft below 89 km. Scout patrols and 1.5× satellites higher up. Center-lane rocks begin at 156 km or above. No rock spawns inside 1,600 map km of Earth’s center. | `ascentTraffic`, `extendSky`, `localTraffic` and `seedSectors`. Verify drawing scale and contact radius together. Mission scouts have separate cannon rules. |
| Checkpoints | 5, 15, 32, 51, 72, 95, 121, 152, 192, 244, 312, 400 km. Ace adds half for a damage-free crossing. | `gateKm`, `stamps` and `gateWeights` must stay aligned. Never derive existing medal IDs or supply thresholds from the checkpoint index. |
| Fuel and cash | One gas draw per shuffled group of six before cash clusters. Cans hold 2, 4, 6 or 8. Cash pays 6, 18, 65 or 240. Tiers change at 15, 58 and 145 km. | `pickupTier`, `supplyValues`, `catchCell` and `supplyGuide`. Record remaining fuel per object when leaving a sector. A partial cell counts once. |
| Stage II | Kick S, M, L and XL provide 30, 44, 68 and 103 nominal units. All three tanks use the 0.78 stack factor. Fuel tanks gives 5% per rank. Middle tank multiplies its capacity again by 1 + 0.06 × rank. | `stats`, `stageBurns`, `tuningOffer` and `benchValues`. Two-stage ships ignore the middle rank. A fitted Kick is required to buy it. Auto stage defaults on. Third bell requires manual timing. |
| Consumables | One successful reserve transfer per launch. Overflow vents. A full active tank preserves the bottle. Port fuel and pickups cannot reload it. One 160-credit kit repairs up to 40 hull points and restores damaged controls. | `transferFuel`, `service` and `usePatch`. Check the parent ship after a landing. A repair keeps the damage counter for Ace. |
| Transfer | Map scale 60. Drive ratings of 175, 245, 325, 430 and 515 km/s before bonuses. Earth to Moon is 82,200 map km center to center. Earth to Mars starts near 244,300 km and changes with orbital phase. | `bodies` and `ephemeris`. The earlier map already exceeded 1,000 and 3,000 km. The meaningful constraint is travel time after the climb. Test coast consumption, approach speed and the ability to reach the next service port. |
| Entry | Moon begins at 50 km and 650 m/s. Mars begins at 150 km and 1,260 m/s. Arrival mismatch can add speed. Earth’s local return remains 2.67 km. | `descent`, `entryLimit`, `thermal` and `limits`. Keep approach advice separate from final drift, angle and touchdown tests. Verify the Cricket’s 82-unit tank. |

### How to audit a payout

Measure motion with `movingPay`. Count whole moving seconds at a speed of at least one local unit per second, including controlled coasting and falling. Near a port, use speed relative to the body. A stationary, docked, disabled, paused or simulator ship earns no moving-time credits.

With `m` completed minutes and `s` additional whole seconds, pay `30 × m × (m + 1) + s × (m + 1)`. Check 60, 61, 120 and 121 moving seconds for 60, 62, 180 and 183 credits. Time never resets at a checkpoint or during a transfer. For example, 60 seconds of ascent, 60 in space and 1 in descent yield 60 credits on the ascent receipt and 123 more after ascent.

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

| Measured outcome | v13 | v14 |
| --- | ---: | ---: |
| First peak in four careers | 10.03 to 10.29 km | 9.95 to 10.80 km |
| First launch to reach 400 km | 37 to 38 | 34 to 35 |
| Time airborne across that career | 120.8 to 123 min | 109.8 to 112.3 min |
| Duration of the successful ascent | 365 to 377 s | 276 to 282 s |
| Peak speed of that ascent | 1,168 to 1,202 m/s | 2,352 m/s |

In `tests/expedition.mjs`, the advanced fixture and seed 250805 reach the lunar port in 207.6 seconds from the default orbital start. The return takes 199.8 seconds. Standalone advanced descents take about 142 seconds on the Moon and 237 seconds on Mars. The all-ports test services the ship between legs. Deep routes can take tens of minutes. These figures measure separate phases. They do not predict a single uninterrupted flight with a different loadout.

### Before shipping

- Run [the release checklist](AGENTS.md). Use a throwaway profile. Import a previous backup into a vacant slot, check the exact peak and credits, and export it again. Keep personal saves out of the repository.
- Start from the pad, watch and skip the opening, launch twice and check the first spoken cue against the music. Hold down to coast, relight, boost, pause, separate, cross Twilight and transfer. Listen for an extra loop or a restarted song.
- Test on a narrow phone and in landscape. Confirm that dragging does not select text, the wrench clears the stick, confirming self-destruct shows a recap, and landing instructions clear the fuel readout.
- Open the installed edition in airplane mode, earn a record and reopen. Restore connectivity. A newer release should offer a choice from the pad. Interrupt one refresh and verify that the old copy still starts.

## Ideas to test next

- Compare player drift and recovery between 50 and 100 km. If reversals feel arbitrary, forecast the next gust in the streamers before changing the force.
- Try a small preview of fuel at the next port for long coasts. Measure missed docks and dry approaches with the same drive and payload.
- Evaluate the economy after a long Neptune leg. The per-second rate keeps climbing. Measure how much of the remaining catalog one flight buys before deciding whether prices need adjustment.
- Record a short replay from the saved seed, exact fitted parts and time-stamped inputs. A seed alone cannot reproduce steering choices. Keep any replay local and optional.
