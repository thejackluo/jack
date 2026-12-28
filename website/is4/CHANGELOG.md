# Into Space 4 release log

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
