# Liminal · Last Orders

[Read or play](https://jack-luo.com/liminal/) · [Illustrated EPUB](https://jack-luo.com/liminal/Liminal-Last-Orders.epub) · [Original manga](https://jack-luo.com/liminal/manga/) · [Dated changes](liminal/CHANGELOG.md)

Jack Luo created the original characters, manga and early Limbinal manuscripts. This revised Volume I and its adaptation were developed with ChatGPT. The illustrations, music and sound beds were generated for this edition. The public edition has music and ambience. Voice recording is a local rehearsal tool in the personal edition.

## Start here in a new chat

Read the latest release entry, check `git status` and `git log -5 --oneline -- website/public/liminal website/scripts/volume.lim website/liminal website/netlify/functions/liminal.mjs` from the repository root, then work from `website/`. Production follows `main`. Keep new dated entries with the scope, migration implications, tests and known limitations.

**There are two places where text can change.** The repository builds the illustrated book and scripted visual novel. The author desk publishes a reading copy independently on the website. An existing publication takes precedence over the bundled Markdown, including across code deploys. Before revising the story, check for a newer public text through the read-only endpoint below and ask Jack for an export only if private edits need to be reconciled. Preserve any author changes. Never publish over a live revision to test a change.

## Using the desk

1. Open the public title screen and select **Author**, or use the pencil in the reader. Sign in with the separate Liminal author password. The initial credential was supplied privately. Use **Password** to change it and save the new value in a password manager. Other author sessions expire when the password changes.
2. **Save draft** keeps the reading copy unchanged. **Preview** typesets the current text. Return with the back arrow. **History** retains up to five previous drafts. Loading one puts it in the editor for review. Save to keep it.
3. **Export** creates a text backup. To move work from the earlier personal edition, export there and choose **Import an export** under History here. Check every chapter before saving. Preserve the numbered section headers. Use a blank line between paragraphs, `*emphasis*` for italics and `* * *` for a scene break.
4. **Publish** replaces the complete public reading copy. It leaves the visual novel, the downloadable editions, the manga and Git untouched. Refresh a signed-out reader to verify. If another tab saved first, export the unsaved work and reopen the desk to reconcile the changes.
5. Sign out when done. Reader bookmarks, game progress and discoveries stay in the current browser. They are separate from server-side author access.

## Files and conventions

| Location under `website/` | Purpose |
| --- | --- |
| `scripts/volume.lim` | Shared narrative source, one paragraph per line. Keep the prologue numbered 00. |
| `scripts/compile-liminal.mjs` | Validates headings and art directives and writes `public/liminal/last-orders.md` and `public/liminal/volume.js`. Commit both outputs. |
| `public/liminal/index.html`, `book.css`, `common.js` | Entry point, layout, shared settings, score, modal controls and art selection. Preserve the base URL for both forms of the route. |
| `public/liminal/story.js`, `play.js` | Adaptation, character expressions, scene sequence, investigations, time shifts, alternate outcomes and playback. |
| `public/liminal/guide.js`, `read.js` | Discovered terms, links, book layout, progress, exports and author UI. |
| `public/liminal/art/`, `score/` | Runtime WebP and MP3 files. Six piano cues and six ambience tracks have independent levels. Puzzles also work muted. |
| `netlify/functions/liminal.mjs` | Production-only author API and guest publication endpoint. |
| `src/pages/liminal/manga.astro`, `src/layouts/Manga.astro` | Original manga and link back to the book. The room iframe still opens the manga. Check QuickRead, Archive, the command palette and `src/scripts/room/index.js` when moving routes. |
| `liminal/print/` | EPUB generator, cover master, stylesheet and layout templates. Only the approved EPUB snapshot belongs in `public/liminal/`. Keep draft exports, the editorial guide and other generated output private. |

### Story changes

Use `# 01 | Chapter title | kitchen` for a chapter heading. A leading scene cue such as `@wall past` changes setting or year. A speaker letter plus expression and a vertical bar selects a portrait, for example `r0|`. A caret such as `^field2` enters a playable sequence. See `story.js` for mappings. Keep route IDs stable. Game saves and personal voice takes refer to scene and line positions. Test a saved game or add a migration before moving beats. Reading position, game and encyclopedia use `last-orders.3.` with sound and typesetting preferences retained under `last-orders.2.`.

To bring an approved web revision into the game, compare the exported paragraphs with the bundled Markdown. Transplant changes into `volume.lim`, retaining cues and adapting dialogue, branching scenes and illustration anchors by hand. Recompile, inspect the prose diff and test both modes. A later web publication must be an explicit editorial decision.

The encyclopedia follows words actually seen by the reader or player. Keep definitions safe at first mention, restrict related links to discovered terms and check aliases against early chapters. The EPUB uses the lexicon to link first mentions. Its template and illustration anchors currently target the 15 sections in Volume I.

### Illustrations

The layout switches at `(max-aspect-ratio:4/5)`. A wide scene such as `kitchen.webp` has a separately composed `p-kitchen.webp`, with `-then` variants in both orientations for the past. The cover uses `jacket.webp` in portrait. Keep critical objects inside the visible composition. The foreground painting fits the frame and a background wash fills excess space. Check title, dialogue, eye view, reading view and both ends of the memory slider.

For each new investigation, record percentages relative to the painted image. The wide positions live in `clues` and portrait positions in `portraitPins`. Verify rotation while the slider is partway across a memory. For a paragraph-specific close-up, add `art/detail-name.webp` and place `~name` immediately before its paragraph. The directive consumes no reading or game step. The game shows the plate above the text. The reader uses a paragraph match, so an independently edited passage may need its anchor updated in the source.

### Hosting and privacy

Netlify builds the Astro site from `website/` using Node 22. `public/liminal/` ships verbatim. The previous `/liminal/novel/` entry redirects to `/liminal/`. Never copy a personal build, author export, raw research, password or session into the repository. Netlify previews intentionally use bundled prose and deny author writes.

- The production function at `/.netlify/functions/liminal` serves only `ok` and `published` on GET. Same-origin JSON POSTs handle login, opening the desk, save, publish, password change and logout. Sessions use a three-hour Secure, HttpOnly, SameSite Strict cookie. Eight attempts per ten-minute window are allowed per IP. Anonymous clients have no draft or revision access.
- Strongly consistent Netlify Blobs store `liminal-live` contains `manuscript`, `author`, hashed session keys and login counters. Conditional writes and revision checks prevent stale saves. Preserve the store through migrations. Git rollbacks do not restore manuscript history.
- The random starter password is verified with a salted scrypt digest. A change in the desk stores a new verifier and supersedes the starter. Preserve the `author` record. Deleting it could reactivate the starter. For owner recovery, set a fresh independent `LIMINAL_EDITOR_PASSWORD` in Netlify's production Functions environment and redeploy. While set, it overrides the stored credential and manages rotation outside the desk. Removing it restores the previous verifier. This project does not share the Brain password.
- The personal HTML and `--private-site` builds use browser-local drafts. Anyone who has the personal file can edit their own copy. These builds have no access to production drafts. Personal voice takes live in IndexedDB. Export audio separately before changing browser or reordering lines.

## Repeatable checks

Run these commands from `website/`. Browser checks use Playwright. Set `BROWSER_PATH` if using custom binaries. Use `LIMINAL_SHOTS` with a writable directory to capture test images.

```sh
npm ci
npx playwright install chromium webkit
node scripts/compile-liminal.mjs
git diff -- public/liminal/last-orders.md public/liminal/volume.js
npm run build
node scripts/check-liminal-editor.mjs --browser
node scripts/liminal-edition.mjs /tmp/Liminal.html
node scripts/check-liminal.mjs /tmp/Liminal.html
node scripts/check-liminal-guide.mjs /tmp/Liminal.html
node scripts/check-liminal-mobile.mjs /tmp/Liminal.html
WEBKIT=1 node scripts/check-liminal-mobile.mjs /tmp/Liminal.html
```

The author check uses an isolated store and browser fixture. It covers saved drafts, anonymous access, conflict handling, password changes and preview isolation. The story check traverses the game, clues, wrong answers, the ticket, optional scenes, three outcomes, reading, local editing and audio. The guide test uses synthetic microphone input. The mobile suite checks seven viewports and rotation. Test on a physical phone for final touch and hardware audio review.

### Refresh the illustrated download

The **About** and **Contents** links point to the public, dated release at `/liminal/Liminal-Last-Orders.epub`. It works without a login. Downloading it must not reveal author content or change the reading position. A desk publication updates the web reader independently of this snapshot.

Use Python 3 with `lxml` and `PyMuPDF`, ImageMagick's `convert` and EPUBCheck. Recompile the approved story first. The builder uses the portrait `p-` scenes, note links and `~` cues and verifies the text anchors. Adjust `extras` and the descriptions in `liminal/print/edition.py` if scenes move. The check compares the entire text against the public Markdown, tests the field guide in both directions and measures illustration bounds in six page sizes. Update the package date, edition identifier, the date in `epubLink()` and the release log when cutting a new release.

```sh
python3 liminal/print/edition.py
epubcheck liminal/output/Liminal-Last-Orders.epub
python3 liminal/print/check.py liminal/output/Liminal-Last-Orders.epub
# For an approved public release, copy just the checked book.
cp liminal/output/Liminal-Last-Orders.epub public/liminal/
```

After a production release run `node scripts/check-liminal-live.mjs` from the exact deployed checkout. It checks routes, compares the delivered assets with Git, inspects guest JSON and requests the desk anonymously. `--get-only` skips the anonymous POST on networks that disallow it. No login or edits are performed. For rollback, revert the release through a reviewed Git change. For a prose-only correction, review History or an export in the desk and explicitly republish the intended text.
