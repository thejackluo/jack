# Maintaining Into Space 4

Use this guide for the game under [jack-luo.com/is4](https://jack-luo.com/is4). Read the [design notes](DESIGN.md) for flight feel, balance baselines, invariants and follow-up experiments. The [player guide](README.md) describes the campaign, controls and equipment. The [release log](CHANGELOG.md) tracks changes to the public edition.

## Where to work

- Edit [website/public/is4](../public/is4/). Astro copies this directory to `website/dist/is4/` on build. It has its own HTML document, Canvas 2D renderer, input loop, manifest, audio and worker. The portfolio has a separate favicon and manifest.
- The game uses classic scripts that share global bindings. Load order is in [index.html](../public/is4/index.html). When introducing a script, include it there and in each applicable test harness. Keep the physics usable from Node without a DOM.
- Maintain scripts and tests here, outside the public directory. The game needs no package installation. Use Node 22 to match Netlify. Website builds use the repository's [netlify.toml](../../netlify.toml).
- The old hosted prototype and downloaded HTML editions are snapshots. Commit new work here. Git history is the public edition's source of truth.

## Run it

From the repository root run the following commands. Open [the local game](http://localhost:8000/is4/) while the server is running.

```sh
cd website/is4
node --test tests/*.mjs
python3 -m http.server 8000 --bind 127.0.0.1 --directory ../public
```

Use a separate browser profile for destructive save tests. On an iPhone, the installer requires HTTPS. A local network HTTP address is suitable for checking the layout only.

## Where to make changes

| Task | Starting point | Verify |
| --- | --- | --- |
| Thrust, steering, stage separation and pickups | `flight.js` has `stats`, `stageBurns`, `tick`, `catchCell`, `collide` and the altitude tables | `tests/expedition.mjs` and repeatable pilot runs |
| Controls, countdown and pauses | `game.js` has `frame`, `control`, `readControls`, `installStick`, `action` and `hud` | `tests/controller.mjs` and a phone in both orientations |
| Economy, missions and medals | `career.js` has `testFlights`, `award`, `recordFlight`, `logAscent` and `loadCareer`. Check menus in `control.js` and `bench.js` | `tests/discovery.mjs`, `tests/controller.mjs`, flight recap and a loaded career |
| Planets, freight and landing | `voyage.js` simulates the map. `interface.js` controls orbit entry, docking, trade and landing. `navigation.js` draws the map | Dock, undock, approach a second world, land and verify the new pad |
| Fleet and research | `ports.js` owns dock transactions. `orbital.js` owns manifests, profiles for propulsion, transfer planning and runway flight | Reload a freighter, pool tanker stock, complete an aligned trip and check for duplicate fees or rewards |
| Stage III | `payloads.js` defines the rack, `releaseCheck`, `releaseCraft` and illustrations. `vehicle.js` draws mounted gear | Deploy each payload and verify the bay clears once per sortie |
| Graphics | `art.js` supplies drawing helpers. `climb.js` draws the atmosphere. `worlds.js` renders pickup cells and surfaces. `gauges.js` draws instruments | `tests/clouds.mjs`, Flight guide and a real ascent |
| Music and effects | `sound.js` maps recordings to cues and handles playback. Keep filenames literal for packing | `tests/sound.mjs`, relaunch from the recap and test after disconnecting |
| Persistence and installation | `progress.js` handles slots and notices. `offline.js` handles exports, imports and cache setup. `airplane-worker.js` serves the installed page | `tests/offline.mjs`, `tests/publishing.mjs` and a cold offline launch |

## Preserve the feel

1. Begin on the ground with a basic two-stage rocket. Keep Free flight available. Reveal most parts and tests through progress. Give upgrades visible hardware and a measurable tradeoff.
2. The early target is roughly 10 to 15 km on a clean starter run. A well-equipped rocket still has a long trip to the 400 km transfer line. Compare several seeds before changing the economy or climb speed.
3. The pilot can turn upside down. Releasing the controls stops the turn while preserving pitch. Keep horizontal travel unbounded, move the camera with the craft and keep its apparent scale steady. Contact changes velocity and rotation. Check decay through zero velocity after burnout.
4. Ascents use metres and seconds. The orbital map compresses distances and uses kilometres. `frame` steps at 120 Hz. Keep the seed on the flight and let production vary it each launch. Pausing should freeze the simulation and release held input.
5. Keep the hand-inked industrial shapes, red fins, substantial silhouettes, analog instruments, yellow checkpoints and red personal record line. Avoid duplicating a detachable part in the base sprite. A phone player should be able to steer, boost and coast with one thumb.

For a quick balance comparison, run `node tools/playtest.mjs 90 pilot 42` before and after your change. Compare the first peak, launch reaching orbit, time aloft and spend. Repeat with 0, 100 and 1024. Keep the scripted pilot bound to the same fuel, traffic and steering rules as the player.

## Know the version boundaries

The web release, career schema and checkpoint layout use independent version numbers. In v17 these are 17, 5 and 6. The localTape flag migrates off-world records once. The active catalog has seven tuning rows. Middle tank is index 6. Keep the six-category mastery achievement. The [baseline](DESIGN.md#balance-baseline-and-test-flights) records four careers for comparison.

- Keep ascent, transfer and landing in one sortie. On meeting the local height and speed requirements, successful and missed objectives both lead into space. See the [v15 specification](ORBIT.md) and [v17 flight plan](FRONTIER.md). Check First Light with and without a ring, Sky Harbor docking and a missed test before changing the handoff.
- Keep hardware and pickup thresholds independent of checkpoint heights. A checkpoint change needs a height-based conversion for prior gate records. Do not rewrite past receipts or re-award earlier medals.
- For changes to the mixer, test initial launch, retry, pause, cutoff, relight, boost and a full transfer. Keep the same flight track from the countdown through the landing. The five flight effect filenames are listed in [the sound notes](DESIGN.md#sound-and-offline-ownership).
- Check the intro through Settings → Replay intro. Its seen flag belongs to the browser. Resetting a career slot has no effect on the flag.

## Protect existing careers

- Storage is per origin and browser profile. The current career schema is 5. Slot A uses `beyond-blue:expedition:5`. Slots B through D append `:B`, `:C` and `:D`. The active key adds `:active`. Preserve the existing keys when the release number changes.
- Keep identifiers stable for catalog entries, medals, jobs, perks, bodies and payloads. Retired contracts can remain in past reports. Append new IDs and add a migration for changes in meaning. Validate old and new backups through `parseBackup`, `loadCareer` and the active-slot flow.
- Test with a fresh career, a played career and an export from the preceding release. Import only into another empty slot. Check that a second tab filling that slot before confirmation prevents a replacement.
- When paying rewards, reconcile `loot`, `banked`, `paid` and the report. A checkpoint or return from orbit must never pay the same reward twice. Ace means an undamaged rocket at a checkpoint.
- Never commit personal exports, recordings selected from a device, credentials or test profiles. A new Home Screen installation may start with its own storage. Players migrate via export and import.

## Build and publish

1. For a new runtime release, advance `kitVersion` in `public/is4/offline.js` and the script and stylesheet `?v=` values in `public/is4/index.html` together. The builder checks that they agree. Update the release notes.
2. Keep CSS asset paths as unquoted `url(art/name.webp)` or `url(font.woff)`. For JavaScript media use single-quoted literal paths such as `'art/cape.webp'`. Add any new MIME type to `tools/standalone.mjs`. Ensure the file is included in the offline kit.
3. From `website/is4/`, rebuild and test. Commit the generated `../public/is4/flight-kit.json` and `../public/is4/release.json` with the source so the static site can prepare an offline copy. The kit contains the HTML template, asset list and expected digest. The small release file advertises the version for the worker. Keep update checks off the navigation path and out of downloaded HTML files. The installer verifies the assembled document before replacing the cached edition.

```sh
node tools/standalone.mjs --kit-only
node --test tests/*.mjs
git diff --check
```

For a portable HTML file, run `node tools/standalone.mjs Into-Space-4-Offline.html`. Keep this generated copy out of Git. For Astro integration testing, run `npm ci && npm run build` from `website/`.

4. Review the diff on a branch. Keep unrelated portfolio changes intact. When publication is authorized, merge to `main` and verify the resulting Netlify deployment. The public route is `/is4/`. From this directory use `node tools/check-live.mjs` to compare the live game shell, worker, scripts, styles, icons and kit to the checked-out release.
5. Verify the pad, countdown, sound, stage separation, recap and retry. Check a narrow portrait screen and a landscape screen. On a phone install from the browser, then prepare offline from the installed app. Close it, disconnect and launch again. Confirm that a new record persists. Open the rest of the portfolio to check that its icons and routes still work.
6. To roll back a published release, restore the intended sources on the current branch and issue a higher kit revision. Rebuild the generated files, check save migration and rerun the tests. The installer refuses a downgrade over a newer stored edition. Installed players keep their local edition until they choose **Open online version** and prepare a new copy. Remind them to export a backup before changing editions.

Keep the worker scoped to `/is4/`. The manifest resolves paths relative to itself. The public entry script normalizes the slash before the first relative link. The installer caches a single verified document and keeps login pages, credentials, unrelated routes and saves out of the cache. Preserve those boundaries when changing hosting.

## Home Screen artwork

The editable source image is [art/home-screen.png](art/home-screen.png). Export opaque squares at 180 px for iOS, 192 and 512 px for the web manifest and 32 px for the tab. Keep the full square so the operating system can apply its own corners. The generated icons live in [the game art folder](../public/is4/art/). Check the actual files with the publishing tests. Re-add a previously installed icon when testing a change to the image.
