# After Rain production notes

[Project guide](../../LIMINAL.md) · [Release history](../CHANGELOG.md) · [Manuscript](../../scripts/volume.lim) · [Cue sheet](cues.json) · [Reader data](reader.json)

This directory contains the public production inputs for *Limbinal · Last Orders*, Volume I. Paths below are relative to `website/`. The checkout can build the site and deliver the approved books without the private studio archive.

## Continuing the story

Give the reader something ordinary to recognize before changing a place. In the opening, the girl tests a raindrop for salt. The particular things she can still remember matter as much as the word she cannot recall. Keep names and explanations behind the clues. In a new scene, decide who is looking, what they would habitually notice, and what a second visit lets the reader infer.

- Keep the short intervals between the taps. Preserve the paired performances heard from two sides in chapters four and ten. The player can also follow the clues with sound off.
- Let the room set the colors. The door in white space needs a single amber light. Carry it into the wood in Ryohashi's room, with green bedding and the red clock. Leave room for strong silhouettes, clear edges, warm daylight or monochrome as the scene calls for it.
- Protect the objects that let readers match two moments. Check the tennis ball at the gutter, the red bicycle at the park, the striped umbrella, the missing seat and the tray. Keep the egg in frame when the line about the egg appears.
- Check the first mention of a name in the game and the book separately. A definition should make sense immediately. Later aliases, identities and outcomes can give a puzzle away. The full gallery is an explicit trip outside the story.

## Editing a paragraph

Start with a clean checkout and run `npm ci`. The prologue and fourteen chapters are in `scripts/volume.lim`. Physical line order controls the reading order. The ID is a permanent reference. These are examples taken from different places in the script.

```text
# 00 | After rain | white
@white
00.002 “Oh, thank God.”
00.006a The ground was white. So was the sky. A little way ahead of her there was a whiter place which, if she looked well to one side of it, had a door in it.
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
| `bed`, `fx` | Environment during this paragraph and a single action sound. An absent bed permits silence. The effect durations are in `reader.json`. |
| `links` | Ordered pairs of guide ID and exact visible text. Match the first occurrence to the term's `at` key in `reader.json`. Keep `public/liminal/guide.js` in sync for the interactive guide. |
| `before`, `after` | Sound-reader illustrations with an image stem, alternative text and optional `spot` for a small transparent object. Check `bookPlates`, `spotForBook` and `propKey` when adding the same moment to other modes. |

The files in `recordings/` are flat ZIPs of finished MP3s. Archives `00.zip` through `14.zip` contain the continuous dialogue takes. `game.zip` has split lines, clues and route-specific material. `effects.zip` has the 38 action sounds and nine ambient beds. `reader.json` lists extra game clips. Keep reference audio, private casting material and rehearsal takes off Git. Retain the six original piano tracks and the original game atmospheres in `public/liminal/score/`.

To replace a take, use a clean temporary directory. For example, with Info-ZIP installed, this copies a previously reviewed, mastered MP3 into the prologue archive.

```sh
zip -j -0 liminal/after-rain/recordings/00.zip /path/to/approved/00.002.mp3
npm run liminal:prepare
```

Update the cue's duration and Japanese text with the same change. A replacement of a shared take affects every use. The preparation script rejects missing, duplicate or unused audio stems. Verify the actual read, transition and volume in context. Test with voice and effects individually muted. Keep the sampler in `public/liminal/samples/index.html` on public takes.

## Art and mobile

Keep the master WebPs in `public/liminal/art/`. A present and past investigation can use four paintings, for example `road.webp`, `p-road.webp`, `road-then.webp` and `p-road-then.webp`. The title uses `cover.webp` and `jacket.webp`. Paint the portrait composition separately. Inspect transparent props on both dark and light scenes.

The main layout selects portrait art at an aspect ratio of 4:5 or narrower. Set wide clue percentages in `positions` in `story.js` and portrait percentages in `portraitPins` in `play.js`. Coordinates refer to the fitted image. Test both ends of the slider, rotation mid-drag, dialogue, the unobstructed view and reading mode. The gallery's `records` and `alt` live in `public/liminal/gallery/index.html`. Its 48 entries yield 90 images, including 41 scene pairs, a pair of covers and six single close-ups. The build makes the thumbnails.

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
