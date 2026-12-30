# Into Space 4 release log

## 17 · December 30, 2026 · Flight paths and settlements

- Added local orbital trajectories, a fitted dial, entry predictions and an adaptive camera. Removed overspeed heating in space. High-speed acceleration costs more. Standard and Express offer different guided fuel budgets.
- Added recoverable approaches over Earth, Mars and the airless Moon. The runway now uses the local sky. The first station mission completes on real docking. The simulator retains lunar and Martian landing practice.
- Added field research, explicit cargo handoffs and persistent production at four ports. A local shipyard can commission a ship into Fleet. The Mars lift is a space elevator.
- Added a 40 km asteroid launch and reduced off-world traffic. Limited polar lights to Earth. Grouped 18 Earth tests in six rows, including four new contracts.
- Preserved browser slots and earlier JSON backups. See the [design brief](FRONTIER.md) and [pilot guide](README.md).

## 16 · December 30, 2026 · Portable careers

- Added Export JSON and Import JSON to the pad’s Saves menu. Export other populated slots without switching careers. Browsers with file sharing can also open the native share sheet.
- Named files by slot and export time. Review the incoming career and pick an empty slot before confirming. Recheck the slot immediately before writing.
- Kept the previous JSON format and the Offline play entry point. The downloaded edition and the website use the same save rules.
- Added tests for a freighter moving between isolated profiles, old files, canceled or delayed reads, malformed uploads, storage errors, full slots and sharing.

## 15 · December 30, 2026 · The second launch

[Flight and fleet design](ORBIT.md) · [Player guide](README.md) · [Balance comparison](DESIGN.md#balance-baseline-and-test-flights)

- Added a guided turn, sideways-speed target, skippable camera pullback and stable parking orbit. Earth keeps its opening 300 km. The Moon, Mars and Jovian cloud platform have their own launch profiles.
- Dock to save a ship. Choose Fleet on the pad to resume it. Each port has two expandable berths. Cargo, repairs, reserve state, payloads and remaining middle-stage fuel stay aboard. Freight instructions are available from the mission board.
- Added a moving-window planner with Δv estimates, an instant alignment option, guided departures, 2× through 16× warp, automatic braking and Pluto. Manual flight retains local gravity. Removed open-space obstacle traffic.
- Added post-subsidy launch fees, tanker retirement, local propellant production, ship refits and research into cryogenic feed, ion propulsion, nuclear thermal engines and lifting bodies. Spaceplanes flare over a runway on Earth and Mars.
- Changed checkpoint payouts to geometric growth, raised test fees by 25% and reduced top cash pickups and transfer time income by 20%. Transfer time pay is capped at 8 credits per real second. Grouped 74 achievements into skill rows and the illustrated collection.
- Preserved four career slots and existing export keys. Export before testing a different build. A browser or device change requires importing that backup. In-flight sessions resume only after the ship docks.

## 14 · December 28, 2026

The [player guide](README.md) lists the controls and upgrade path. The [design notes](DESIGN.md) explain the tuning decisions and how to reproduce the measurements.

- Added a skippable three-scene Courier opening with reduced motion and a replay button.
- Kept Game Music from countdown through landing. Mixed the engine loop with ignition, cutoff, booster start, lightning and destruction cues. Added previews in Settings.
- Increased the climb speed progressively after 52 km. Added 12 spaced checkpoints, visible Earth wind currents from 50 to 100 km, scout patrols and larger satellites. Cleared rocks from the lower Earth flight path.
- Balanced three-stage stacks, added five Middle tank ranks and enabled automatic separation by default. Added the 160-credit repair kit and compact controls above Hull.
- Made fuel scarcer, capped cells at eight units, sealed the single-use reserve and raised upper-level cash to 240. Moving time pays one credit per second in the first minute and one more per second each successive minute.
- Continued every functioning rocket into free space at 400 km. Expanded transfers, increased drive speeds and extended lunar and Martian approaches to 50 and 150 km.
- Preserved four career slots and backup format 1. Converted nine-line checkpoint records by altitude. The installed game can now show a newer-release reminder when connected. Owners of v13 should open the online version once and prepare v14.
- Verified 149 automated tests and four simulated careers. The first successful climb took 276 to 282 seconds in those runs.

## 13 · December 27, 2026

First edition published at [jack-luo.com/is4](https://jack-luo.com/is4). The runtime, media, tests and release tools now live in the `jack` repository.

- Added dedicated iPhone, web app and browser icons featuring the Cape Sol rocket.
- Scoped installation to the game directory and kept the portfolio's own manifest and icons intact.
- Added visible offline release numbers, a save transfer reminder, URL and icon tests and a production verification script.
- Preserved the existing flight rules, music, four career slots, version 5 saves and portable backup format.

## 12 · Baseline

The previous standalone edition introduced the verified offline pack, save import and export, eight cash and fuel illustrations, the Kite satellite, the Cricket lander and the Peregrine spaceplane. Its source revision was `0e5982e56126b7d1d0edf5eccfb4742067ec51a9` in the original hosted project.

A browser cannot read another origin’s saves. Use **Settings → Offline play → Export slot** at the previous address, then **Import save** at the new address. A portable HTML file has its own storage too.
