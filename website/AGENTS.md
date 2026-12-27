# Into Space 4

This note applies only to `website/public/is4/` and `website/is4/`. Read [the game guide for contributors](is4/AGENTS.md) before changing those paths. The runtime is in `public/is4/`. Its tests, build tools, original icon and gameplay documentation live in `is4/`.

Other website work is independent of this game.

# Liminal

For changes to Liminal, read [the project guide](LIMINAL.md) and [the dated release log](liminal/CHANGELOG.md). The source for the bundled book and game is `scripts/volume.lim`. Regenerate both public outputs with `node scripts/compile-liminal.mjs`. Preserve scene identifiers, bookmarks, the separate original manga and the production manuscript in Netlify Blobs. Keep credentials, exports of private drafts and working notes out of Git. Use the author fixture for write tests.
