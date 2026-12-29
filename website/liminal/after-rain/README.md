# After Rain production notes

[Project guide](../../LIMINAL.md) · [Release history](../CHANGELOG.md) · [Manuscript](../../scripts/volume.lim) · [Cue sheet](cues.json) · [Reader data](reader.json)

This directory contains the public production inputs for *Limbinal · Last Orders*, Volume I. Paths below are relative to `website/`. The checkout can build the site and deliver the approved books without the private studio archive.

## Continuing the story

Give the reader something ordinary to recognize before changing a place. In the opening, the girl tests a raindrop for salt. The particular things she can still remember matter as much as the word she cannot recall. Keep names and explanations behind the clues. In a new scene, decide who is looking, what they would habitually notice, and what a second visit lets the reader infer.

- Keep the short intervals between the taps. Preserve the paired performances heard from two sides in chapters four and ten. The player can also follow the clues with sound off.
- Let the room set the colors. The door in white space needs a single amber light. Carry it into the wood in Ryohashi's room, with green bedding and the red clock. Leave room for strong silhouettes, clear edges, warm daylight or monochrome as the scene calls for it.
- Protect the objects that let readers match two moments. Check the tennis ball at the gutter, the red bicycle at the park, the striped umbrella, the missing seat and the tray. Keep the egg in frame when the line about the egg appears.
- Check the first mention of a name in the game and the book separately. A definition should make sense immediately. Later aliases, identities and outcomes can give a puzzle away. The full gallery is an explicit trip outside the story.

### Source practice for 4.2

Start with Jack’s original world document and the character and place sheets in his Scrivener binder. Keep the private documents, personal references, draft ages and experimental branches out of the public tree. The working manuscript distinguishes the following places through actions.

- **Ryohashi’s street** runs east to west. The houses change as he comes back. Keep the air still. A foot can sound twice or a step late. Check 04.049, 04.060, 07.006 and 14.008 together when editing the counter. Distance alone cannot turn it. Make returning colour specific to an object.
- **Happy World** starts with a recognisable memory. Let a wish improve one small incident, then let someone else remember it differently. Carmel is the coast. Avel belongs to the two children who made it.
- **Tokyo** has a market on a bridge between the towers and a longer route for workers below. Check the law against the width of the stairs. The old restaurant matters because of who made room at a table.
- **Yumi’s room** rewards effort without necessarily giving her an exit. Match a pause in the outside voice to the activities she has time to finish. A short authorised signal and a whole shared world cost very different amounts.
- **The cast** gets first-meeting details in the `profile` object of each named term in `reader.json`. These ten cards compile to the reader and to `fieldCards` for the cast and encyclopedia. Preserve the discovery gates. Seven human portraits draw on completed sketches. The three machine sheets were templates, so their character direction follows the original world document and the existing adaptation. Attributions, unfinished alternatives and later identities belong in the private notes.

### Avel continuity

The town first appears in the chapter headed *Imagination II*. The point of the ferry is that it waits. Give the reader a chance to learn the rule from a boy emptying an enamel bowl and a woman still buttoning her coat. Keep the two ferries and the drawing pin in 08.053a through 08.053e. Look at 12.060 and 12.066 before changing the model. Check the glass in 13.083, the spare cup in 13.084 and the sill in 14.015. Avoid explaining the connection in an earlier chapter. Preserve the contrast between Ryohashi predicting an outcome and another person deciding whether to answer.

## Editing a paragraph

Start with a clean checkout and run `npm ci`. The prologue and fourteen chapters are in `scripts/volume.lim`. Physical line order controls the reading order. The ID is a permanent reference. These are examples taken from different places in the script.

```text
# 00 | After rain | white
@white
00.002 “Oh, thank God.”
00.006a White floor, white sky. Far ahead, a door. Six paces to it, according to the little sign at her feet.
01.005 r0|“Close enough.”
@kitchen past sunday
~breakfast
^field2
```

1. Change the prose after its ID. Use a suffix such as `00.006b` when inserting a paragraph after `00.006a`. Keep the two-digit section, dot, three digits and optional lowercase suffix. Use `*emphasis*` and give a `* * *` break its own ID. Avoid reusing IDs. The `r0|` prefix selects a speaker and expression for the game.
2. Review the same key in `liminal/after-rain/cues.json`. A silent paragraph can omit the entry. A change to the line at `00.002` requires reviewing the Japanese adaptation, its actual audio, duration and rain bed. A new quotation requires a recording. Check `split` if a long line has several game screens.
3. A chapter heading includes its opener. An `@` switches place, optional era and music. A `~` attaches a close-up to the next paragraph. A `^` enters a named game sequence. Check the branches, text-sensitive cuts and costumes in `public/liminal/story.js`, the expression and prop logic in `play.js`, and keyed placements in `read.js`. The interactive script contains scenes absent from the book.
4. Run `npm run liminal:prepare`. Review the generated Markdown for clean prose, inspect the corresponding line in the sound reader and play through the surrounding game beats. Adding text can move saves even when paragraph IDs are stable. See [save compatibility](../../LIMINAL.md#save-compatibility).
5. If incorporating a live desk edit, compare an approved export against `public/liminal/last-orders.md`, then transfer the intended differences by ID. Keep any private or unrelated changes in the author's copy. Git changes leave the production desk publication intact.

## Cue sheet and audio

| Field | Meaning |
| --- | --- |
| `v`, `actor`, `ja`, `sec` | Master clip stem without extension, synthetic role, Japanese performance text and clip duration in seconds. Multiple paragraphs can deliberately share a take. |
| `split` | Ordered alternate clips for game fragments. The sound reader uses the whole `v` take. Check that each clip lands on its spoken fragment. |
| `bed`, `layer` | Primary and optional second environment. Adjacent paragraphs with the same keys share their running loops. Preserve breaks in ambience such as the stopped clock. |
| `fx`, `delay` | A foreground action and optional delay in seconds from its trigger. Put it at the action, including when a paragraph opens with a few words of setup. Use `reader.json` for durations. |
| `still` | Suppress the scene bed, second layer and game score. A marked still illustration or game background loses colour. Voices and discrete effects remain available. |
| `echo` | Delay in seconds between one effect and its quieter return. Both share a cancellation boundary. Use selectively. |
| `links` | Ordered pairs of guide ID and exact visible text. Match the first occurrence to the term's `at` key in `reader.json`. Keep `public/liminal/guide.js` in sync for the interactive guide. |
| `before`, `after` | Sound-reader illustrations with an image stem, alternative text and optional `spot` for a small transparent object. The compiler also creates `bookPlates` from full illustrations after paragraphs. Check `spotForBook`, `propKey` and tilde directions for props and close-ups. |

All three modes use `public/liminal/sound.js`. The app creates its audio context on a gesture. A late decode must honor cancellation. The two readers share a 34% listening point and wait 145 ms after movement. Up to three nearby paragraphs may queue speech. Longer jumps discard the old queue and foreground actions. Replaying a line bypasses the short duplicate filter. Never stop the room for a scroll, picture or settings panel. Mute, Pause, leaving a mode and switching editions are deliberate boundaries.

The game uses `row[4]` for split dialogue, while `row[7]` supplies the uninterrupted take to the light novel. Fields 5 and 6 hold the second layer and action delay. Optional fields 8 and 9 carry the still flag and echo time. The game keeps original rehearsal keys through `originalBeat`. To revise scene lengths again, compare both versions by scene, paragraph ID and fragment number. Use the same paragraph’s last new fragment for any excess old fragment. Verify each spoken screen against its clip before changing the storage key.

The files in `recordings/` are flat ZIPs of finished MP3s. Archives `00.zip` through `14.zip` contain the continuous dialogue takes. `game.zip` has split lines, clues and route-specific material. `effects.zip` has the 38 action sounds and nine ambient beds. The Avel session adds 13 actions in `avel.zip`, rain in `awning.zip` and riverside birds in `quay.zip`. These are edited field-style sound effects generated with OpenAI Sound. `reader.json` lists extra game clips. Keep reference audio, private casting material and rehearsal takes off Git. Retain the six original piano tracks and the original game atmospheres in `public/liminal/score/`.

To replace a take, use a clean temporary directory. For example, with Info-ZIP installed, this copies a previously reviewed, mastered MP3 into the prologue archive.

```sh
zip -j -0 liminal/after-rain/recordings/00.zip /path/to/approved/00.002.mp3
npm run liminal:prepare
```

Update the cue's duration and Japanese text with the same change. A replacement of a shared take affects every use. The preparation script rejects missing, duplicate or unused audio stems. Verify the actual read, transition and volume in context. Test with voice and effects individually muted. Keep the sampler in `public/liminal/samples/index.html` on public takes.

## Art and mobile

Keep the master WebPs in `public/liminal/art/`. A present and past investigation can use four paintings, for example `road.webp`, `p-road.webp`, `road-then.webp` and `p-road-then.webp`. The title uses `cover.webp` and `jacket.webp`. Paint the portrait composition separately. Inspect transparent props on both dark and light scenes.

The main layout selects portrait art at an aspect ratio of 4:5 or narrower. Set wide clue percentages in `positions` in `story.js` and portrait percentages in `portraitPins` in `play.js`. Coordinates refer to the fitted image. Test both ends of the slider, rotation mid-drag, dialogue, the unobstructed view and reading mode. The gallery's `records` and `alt` live in `public/liminal/gallery/index.html`. Its 53 entries yield 95 images, including 41 scene pairs, a pair of covers and eleven single inserts. The ferry landing, model, tiled garages, Carmel lane and market bridge are wide single paintings. Use clean, minimal anime backgrounds, simple cel shadows, graphic silhouettes and a light hand-printed texture. Match the original paintings and keep surfaces stylised. Fit them uncropped above the dialogue in portrait mode. The build makes the thumbnails.

## Saved web edition

Run `npm run liminal:prepare` after any change to the public book. The final step rebuilds the ignored `public/liminal/offline/` directory from the same compiled edition as the website. Add new public dependencies to the allowlist in `scripts/liminal-offline.mjs` and, for a new extension, to the worker’s MIME types. Keep private files outside these paths. The generated text copy comes from the 15 sections in `reader/book.js`. The original manga and EPUB snapshots stay separate.

- `offline/index.json` lists the file order and byte lengths within each SHA-256 named package. The builder groups small files up to 2 MiB and keeps a larger single file intact. Preserve a stable file order so unchanged packages can be reused. Bump the format and handle migration if the layout changes.
- `offline.js` runs on both covers. It registers the worker on HTTPS or loopback, saves the small text copy and fetches media only on request. The download manager verifies packages on arrival and reads back stored bytes before switching the current edition. Old packages stay usable until that switch. A different build triggers an update offer.
- `offline-store.js` uses a separate IndexedDB database called `limbinal-offline-v1`. Its records are the small text copy, verified packages and the current edition marker. The worker serves local files and byte ranges, including Safari media probes. It never persists network responses from the author service. Avoid a general network cache. Preserve the existing reading and game keys.
- Keep `Service-Worker-Allowed: /liminal` on `offline-worker.js` to cover the slashless entry. Restrict fetch handling to the exact book paths. On static servers without the header, use the canonical `/liminal/` scope. The Home Screen start URL always uses the trailing slash.
- Test both engines with `scripts/check-liminal-offline.mjs` after the build. Verify the download on a physical phone separately before claiming device coverage. Keep the worker and download controls out of portable HTML and personal site exports.

## EPUB snapshots

The two downloads are a dated publication. The web build reassembles the **approved bytes** from the parts listed in [books.json](epub/books.json). Shared 5 MiB blocks occur once. Each book is checked for length and SHA-256. Desk edits, new recordings and web builds do not re-typeset the EPUBs. The old `liminal/print/` scripts target 3.2.

For a new publication, use the private production project to typeset the approved text and mix the timed tracks. Match the current keyed manuscript and art first. Check title, edition identifiers, guide links and every illustration. In a player that supports EPUB media overlays, start at the prologue and check narration pauses, dialogue and seeking across chapter boundaries. Validate both candidates, then update only the distribution data here.

```sh
epubcheck /path/to/approved/Limbinal.epub
epubcheck /path/to/approved/Limbinal-Sound.epub
python3 liminal/after-rain/bind.py /path/to/approved/Limbinal.epub /path/to/approved/Limbinal-Sound.epub
npm run liminal:prepare
cmp /path/to/approved/Limbinal.epub public/liminal/Limbinal.epub
cmp /path/to/approved/Limbinal-Sound.epub public/liminal/Limbinal-Sound.epub
```

The binder replaces the manifest and retires obsolete parts. Review the directory diff, attachment headers, dates and sizes in `common.js`. Include the updated manifest, changed parts and dated release entry together. Keep the previous illustrated download redirect working. Use the [deployment checks](../../LIMINAL.md#deploy-and-recover) against the preview and the public domain.
