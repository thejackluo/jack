# Into Space 4 release log

## 13 · December 27, 2026

First edition published at [jack-luo.com/is4](https://jack-luo.com/is4). The runtime, media, tests and release tools now live in the `jack` repository.

- Added dedicated iPhone, web app and browser icons featuring the Cape Sol rocket.
- Scoped installation to the game directory and kept the portfolio's own manifest and icons intact.
- Added visible offline release numbers, a save transfer reminder, URL and icon tests and a production verification script.
- Preserved the existing flight rules, music, four career slots, version 5 saves and portable backup format.

## 12 · Baseline

The previous standalone edition introduced the verified offline pack, save import and export, eight cash and fuel illustrations, the Kite satellite, the Cricket lander and the Peregrine spaceplane. Its source revision was `0e5982e56126b7d1d0edf5eccfb4742067ec51a9` in the original hosted project.

A browser cannot read another origin’s saves. Use **Settings → Offline play → Export slot** at the previous address, then **Import save** at the new address. A portable HTML file has its own storage too.
