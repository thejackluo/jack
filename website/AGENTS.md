# Into Space 4

This note applies only to `website/public/is4/` and `website/is4/`. Read [the game guide for contributors](is4/AGENTS.md) before changing those paths. The runtime is in `public/is4/`. Its tests, build tools, original icon and gameplay documentation live in `is4/`.

Other website work is independent of this game.

# Limbinal · Last Orders

For work under `/liminal/`, read [the project guide](LIMINAL.md), [the latest dated changes](liminal/CHANGELOG.md) and [the production notes](liminal/after-rain/README.md). Keep the original Liminal manga separate. The game, sound reader and bundled prose share `scripts/volume.lim` and the cues in `liminal/after-rain/`. Run `npm run liminal:prepare` from `website/` and commit all three generated text outputs. Keep stable paragraph and scene IDs, migrate changed positions and test both the bundled and author-published copies. Preserve the live manuscript and credentials in Netlify Blobs. Use the author fixture for writes. Keep private exports, voice references and studio files outside this public repo. Record changes and checks in the dated log.
