# Limbinal · Last Orders

**Volume I · After Rain · 4.2 · 28 December 2026**

[Read or play](https://jack-luo.com/liminal/) · [Read with sound](https://jack-luo.com/liminal/reader/) · [Illustrated EPUB](https://jack-luo.com/liminal/Limbinal.epub) · [Sound EPUB](https://jack-luo.com/liminal/Limbinal-Sound.epub) · [Original manga](https://jack-luo.com/liminal/manga/)

Jack Luo created the original characters, manga and early manuscripts. This adaptation was developed with ChatGPT. The Japanese dialogue uses locally rendered, synthetic Irodori TTS v5 Small MF voices. The illustrations, piano cues and environmental sounds include generated material. The book keeps English narration on the page. The sound edition adds Japanese dialogue, optional subtitles in the browser, environmental sound and pauses for reading.

## Start here in a new chat

1. Read the [latest dated entry](liminal/CHANGELOG.md) and [production notes](liminal/after-rain/README.md). Check the working tree and recent commits. Start from current `main`. Preserve other work in progress.
2. Keep the spelling **Limbinal** on the book, game and downloads. Keep **Liminal** on the original manga, the existing `/liminal/` route, file paths and service names.
3. Before editing prose, compare the public reading copy with the checkout. The author desk can publish independently of Git. A nonempty `published` array takes precedence in **Read light novel**. A null publication uses the bundled book. The guest endpoint never shows private drafts. Reconcile private edits only from an author-supplied export.
4. Edit the source, regenerate, test and record the change. Include the PR, readers affected, changes to saves or the desk, verification and outstanding work. Keep working notes, local exports, private recordings, reference voices and secrets outside this public repository.

From the repository root, inspect the current state with these read-only commands.

```sh
git status --short --branch
git log -5 --oneline -- website/LIMINAL.md website/liminal website/public/liminal website/scripts/volume.lim website/netlify/functions/liminal.mjs
curl -fsS https://jack-luo.com/.netlify/functions/liminal | node -e 'let s=""; process.stdin.on("data",d=>s+=d).on("end",()=>{const r=JSON.parse(s); console.log(r.published?.length || 0,"published sections")})'
cd website
```

## Which copy changes

| Entry point | Source and effect |
| --- | --- |
| **Read light novel** on the title screen | The latest public desk publication or bundled `last-orders.md`. Use **Sound** for the scene mix or tap a marked line for Japanese dialogue. A changed chapter loses its recorded-line bindings until its body matches the compiled chapter again. |
| **Play visual novel** | Compiled manuscript, branching script and mastered clips. Includes investigations, time shifts and alternate outcomes. |
| [Read with sound](https://jack-luo.com/liminal/reader/) | The compiled After Rain edition. Scroll or Auto pace, separate levels, quiet mode, night theme, artwork and bookmarks. The reader keeps its own position. |
| **Score** then **Voices & effects** | A sampler made from public performances and effects. The full mix controls are in Score. |
| **About** | Both EPUBs, the [short film](https://jack-luo.com/liminal/after-rain.mp4) and [gallery](https://jack-luo.com/liminal/gallery/). The gallery includes later locations. The in-story field guide reveals terms gradually. |
| **Manga** | The original Astro reader at `/liminal/manga/`. The room iframe also opens it. The old `/liminal/novel/` address redirects to the title screen. |

## Reading on a plane

1. Start on Wi-Fi at [the cover](https://jack-luo.com/liminal/) or [the sound reader](https://jack-luo.com/liminal/reader/). For an iPhone Home Screen icon, use Safari’s **Share → Add to Home Screen**, enable **Open as Web App** and tap **Add**. Open the icon while online. Use the same app or browser for saving and for reading.
2. Tap **Save offline → Download**. Allow about 81 MB plus browser overhead. Keep the page open until it says **Ready offline**. A pause or a lost connection leaves verified files in place. Reconnect and tap **Resume download**.
3. Before leaving, use **Ready offline → Check files**. Close the app, turn on airplane mode with Wi-Fi off and reopen it. Try a voiced scene and a page in the sound reader. Reconnect and use **Repair files** if necessary.
4. The download covers the bundled 4.2 novel, game, sound reader, gallery, sampler, opening film and their media. Online desk publications still take precedence in the light novel while connected. The separate manga, external links and author tools require a connection.
5. A normal online visit also saves a small text-only copy of all 15 sections as soon as setup finishes. If the full download is missing, the text edition opens on a network failure. It has its own reading position. **Remove download** keeps that copy, game progress and bookmarks. Clearing site data or browser storage eviction can remove local files. For an independent backup, save either of the approved 4.0 EPUBs to a book app before leaving.

## Listening in 4.2

- **Read with sound** starts in Scroll for a fresh profile. As you read, bring a paragraph about a third of the way down the screen. Short moves preserve nearby dialogue. A long jump skips what you passed. Tap a line or the title in the player to hear it again. Choose **Auto** for hands-free pacing. Scroll to take control while the mix stays on. Pause explicitly to stop sound.
- **Read quietly** and **Read light novel** start without a scene track. Tap an audio marker for one performance. In the light novel the **Sound** button follows the page and the separate piano switch stays independent. The button appears only on a bundled chapter with matching text.
- **Play visual novel** uses the Japanese performances for character dialogue. Narration stays in English on the page. A speaker appears on a beat with audio. Use **Log** to hear an earlier line, or **Score** to set the voice, environmental, effects and piano levels. The game and the dedicated sound reader store separate settings.
- Both EPUB downloads remain the approved 4.0 snapshots. The book, game and sound reader on the website share the 4.2 manuscript.

## Finding the character cards

Open **The cast** from the game menu or select a name in the **Encyclopedia**. In the sound reader, tap the dotted name or open the **Field guide**. The seven human portraits and three machine cards appear as their names are discovered. Each card gives three details a reader can know on first meeting. The two readers track discoveries separately.

The street can go quiet without pausing playback. Listen at 01.087c and 02.044a, then at 03.046. The first footsteps return at a different interval from the metal lid. The beach brings the surf and birds back together. The game drains colour from the street scenery while keeping text and controls legible.

## Using the desk

1. Open the public title screen and select **Author**, or use the pencil in the reader. Sign in with the existing author password. Open **Book settings** to manage publication and backups. Use **Password** to change it and save the new value in a password manager. Other author sessions expire when the password changes.
2. **Save draft** keeps the reading copy unchanged. **Preview** typesets the current text. Return with the back arrow. **History** retains up to five previous drafts. Loading one puts it in the editor for review. Save to keep it.
3. **Export** creates a text backup. To move work from the earlier personal edition, export there and choose **Import an export** under History here. Check every chapter before saving. Preserve the numbered section headers. Use a blank line between paragraphs, `*emphasis*` for italics and `* * *` for a scene break.
4. **Publish** replaces the complete public reading copy. It leaves the visual novel, the synced reader, the downloadable editions, the manga and Git untouched. Refresh a signed-out reader to verify. If another tab saved first, export the unsaved work and reopen the desk to reconcile the changes.
5. Sign out when done. Reader bookmarks, game progress and discoveries stay in the current browser. They are separate from server-side author access.

## Author Codex

The [author workspace design guide](liminal/DESIGN.md) covers type, color and layout checks. Plan, Codex, Timeline and Studio are always available. On a phone, use **More** for Storylines, Insights, Review and Backup. The sliders beside the save status open Book settings.

Open [the author workspace](https://jack-luo.com/liminal/#codex) through the existing author sign-in. The reference volume has a prologue, fourteen numbered chapters, 78 scenes and 154 articles including 36 events. Reference notes contain spoilers and editorial interpretations. Older copies retain author text and existing fields. The desk fills in missing reference fields in memory and adds four events to complete earlier reference sets. Save Codex to store edits.

- **[Plan](https://jack-luo.com/liminal/#plan)** opens a full chapter for editing. On a phone, tap **Chapters** to open the index, then use the numbered scene buttons to move around the chapter. Expand **Scene notes** beneath the text for references and plot points. Click in the prose to write, choose a scene to scroll to it or use Focus to hide the margin. Add a chapter at the end of the navigator or a scene at the end of the chapter. Add a scene note for objectives, obstacles, choices, outcomes and alternate paths. Check the note numbers after moving or dividing scenes.
- Plan autosaves the private manuscript after a pause. The status shows pending writes and offers Retry on failure. Blank chapters can be saved privately but must be filled before publication. **Book settings** retains the source text editor, explicit draft save, preview, export, previous versions, illustrations and publishing. Back up before large edits. History retains only the last five saves.
- Select words or an entire scene and use **Quick edit**. Check the exact prompt, which includes relevant Codex notes and evidence. Notes may contain spoilers. Send the request or paste your own revision. Review the marked changes, edit the proposal, then **Apply to draft**. The latest revision has a one-step undo while the scene is unchanged and the workspace is open.
- **Codex** has search, a Rules category, category shortcuts, expandable groups and a chapter wheel. Home returns the focused wheel to all chapters. **Chapter 5, line 69** is a manuscript reference, independent of how text wraps on screen. Selecting a source opens the corresponding paragraph. Letter suffixes preserve inserted passages. Draft lines can move as text changes.
- Use **Edit** beside a section or on the whole article. Write directly in the page. Select text for emphasis, subheadings, lists, quotations or a link to another article. Ctrl or Command with B, I, K and Z controls bold, italics, links and undo. On phones, **Details** jumps to sources, connections and article settings. Existing entries autosave. Choose **Add article** to keep a new entry. Backups preserve the formatting alongside plain text for search and Studio.
- **Timeline** opens with a list of summaries in reading order. Switch to Story time to see the estimated chronology. Expand an event to edit its title and continuous narrative. Existing scene, consequence and question notes appear in order and become a single document when you edit the prose. Expand **Chapter and story time** for placement. Use Links, sources & order to change their chronology or associations. Use **Add event** or discuss a proposal in Studio. An equal time rank can represent simultaneous or uncertain timing.
- **Storylines** follows one editable question across events. Editing the headline updates every event in the storyline. The Storyline field groups events. **Insights** compares chapter and scene lengths and maps mentions. A mention counts one matching paragraph per entry and does not establish that someone was present.
- **Review** checks identifiers, aliases, links, citations and reveal markers. Moving between views updates the index. Revisit interpretations when editing prose.
- **[Studio](https://jack-luo.com/liminal/#studio)** saves conversations, drafts and visible activity privately to the author account. Use New chat to start a separate conversation. Search by title, question or reply, use the menu to rename or delete, and export your history as JSON. Personal editions keep chats in that browser. Chats are separate from manuscript exports, publication and Codex backups. Hosted limits are 1.1 MB per conversation and 3 MB total. Export and remove older chats when needed.
- As you type, Studio matches article names, aliases, distinctive object names and chapter references to your current draft. Select the list above the message to inspect the exact prompt. Specify a shared alias by selecting its article. For chapters beyond the current limit, explicitly extend the limit to include those passages. Context is bounded and may use excerpts.
- **Context** previews the prompt, subject, chapter limit, pinned articles and optional notes. Author notes can reveal future events. Passages only omits them. Follow-ups include excerpts of up to twelve compatible earlier turns. Expand **Activity** for progress, passages provided, elapsed time, token counts and any public summary returned by the model. Stop keeps partial text. Use **Compare with** to review prose against the named scene, **Save as idea** for a note or **Review as event** for the timeline. Applying proposed changes requires your confirmation.
- **Backup** exports and restores a private Codex separately from the manuscript. A confirmed restore replaces and saves the workspace. Back up before replacing, resetting or reconciling tabs. Hosted copies use a separate revision counter in the store key `author-codex-v1`. Personal editions save locally.

### Write with Studio

1. In **Plan**, highlight words or place your cursor in a scene, then choose **Write with Studio**. You can revise a selection, a scene or a chapter, insert at the cursor or continue at the end. In **Studio**, open the same tool above the message box to pick a scene or **Create next chapter**. Creating a chapter immediately adds an empty chapter to the private draft. Compatible discussions carry over when you choose the same chapter or start the next one.
2. **Discuss** works through a story decision. **Explore options** asks for three possible directions with consequences. Suggested choices fill the composer so you can change them before sending. In **Context**, inspect the exact prompt, choose passages only or add notes, and optionally paste a sample of your own writing. Studio uses nearby prose by default, plus earlier chapter excerpts, the previous ending and recent compatible turns. Notes may reveal future events. Model limits can require a smaller selection.
3. Choose **Draft** and send with optional directions. **Review draft** lets you edit the proposed prose, compare changes and return to the conversation. These edits are saved in chat. **Apply to draft** changes the private manuscript. If the target chapter has changed, choose **Change** to start with the updated text. Use **Undo revision** before further edits or closing the desk. **View in Plan** and **Resume Studio** connect the manuscript and its matching conversation.
4. For a separate project, pick **Start an independent story**. Its accepted prose stays in that conversation and the existing book and Codex are excluded from its prompt. Use **Read story** to undo the last addition or download a text file. Export before deleting the chat. Each story or chapter supports up to 75,000 characters. Chat exports include private passage snapshots and any voice samples. The portable copy supports manual draft review under Context without an AI connection.

### Continue with ChatGPT in a browser

1. Open [Studio](https://jack-luo.com/liminal/#studio) on a phone or computer. Sign in to the author desk and choose **Continue with ChatGPT**. No installation or local network permission is required. Starting a fresh worker can take a minute.
2. Select **Copy code**, then **Open ChatGPT**. Enter the one-time code only at `auth.openai.com/codex/device` and review the request to sign in to Codex on your private site’s server. If prompted, enable device code login in ChatGPT under Settings → Security or ask the workspace administrator. Never send anyone a sign-in code, callback, cookie or token.
3. Return to the Studio tab. After confirmation the model selector appears automatically. If the tab was reloaded during approval, choose **Continue with ChatGPT** again to resume. Requests use the selected ChatGPT account’s Codex allowance. **Account → Sign out** disconnects Studio. Signing out of the author desk also ends access. The default author session lasts three hours. On a private device you can choose to keep both the author desk and ChatGPT signed in for up to 30 days during sign-in or under **Account**. This gives anyone using that browser access to the private draft and Codex usage. The expiry is fixed. Stop remembering the browser to shorten it to at most three hours. Signing out of Studio removes the Codex connection. Sign out of the desk to end the author session immediately. Other browsers connect separately.

The private background function uses [Codex App Server device authorization](https://developers.openai.com/codex/app-server) and does not receive your ChatGPT password. The worker downloads the pinned Linux Codex distribution from npm on cold start, checks its integrity and caches only the executable. It uses a fresh temporary profile per invocation. Codex-managed credentials are encrypted in the private session record with a key derived from the Secure HttpOnly cookie. The plan uses no site API key. Model turns run on an ephemeral thread with no tools or environments. The server exposes the one-time display code, model choices, visible answer, public summary and usage to the requesting session. It never returns the Codex credential file. Neither guests nor previews can run an author job. Worker execution and storage consume Netlify resources.

Hosted chat prioritizes the production Functions secret `LIMINAL_AI_KEY`. If absent, the server can use the Netlify-injected `NETLIFY_AI_GATEWAY_KEY` and `NETLIFY_AI_GATEWAY_URL` pair or the paired `OPENAI_BASE_URL` and `OPENAI_API_KEY` configuration. Hosted sends use OpenAI, may consume provider or hosting credits, and are limited to 40 attempts per hour, 30,000 characters, and `store: false`. The default model is `gpt-4.1-mini` with an optional `LIMINAL_AI_MODEL` override. Only sending a message contacts a model. On-device generation requires a compatible browser. Local passage search needs no model. Preview deployments deny author access.


## Edit and build

Run the following from `website/` with Node 22 and npm. The public build needs no speech model, private archive or hosting credentials.

```sh
npm ci
npm run liminal:prepare
git diff -- public/liminal/last-orders.md public/liminal/volume.js public/liminal/reader/book.js
npm run build
```

`npm run dev` and `npm run build` run the preparation step automatically. After editing source files while the dev server is running, run `npm run liminal:prepare` again. Commit the source and all three generated files together. A clean build of an unchanged edition should leave these files unchanged. See [production notes](liminal/after-rain/README.md) for cue examples, audio archives, portrait composition, scene markers, a worked edit and EPUB replacement.

| Location under `website/` | Responsibility |
| --- | --- |
| `scripts/volume.lim` | English narrative, persistent paragraph IDs and direction for the game. |
| `liminal/after-rain/cues.json`, `reader.json` | Dialogue, timing, sound beds, effects, illustration placement, guide anchors, chapter openings and extra clips. |
| `scripts/compile-liminal.mjs`, `scripts/liminal-assets.mjs` | Compile the three text outputs, validate audio against the script, generate thumbnails and reconstruct the checked EPUB files. Generated audio, thumbnails and full EPUBs are ignored by Git. |
| `public/liminal/index.html`, `book.css`, `common.js` | Title screen, responsive layout, shared preferences, modal controls, soundtrack, downloads and art selection. Preserve the base URL. |
| `public/liminal/sound.js` | Shared Web Audio player, gain controls, loop transitions, voice queue and scroll handling. |
| `public/liminal/story.js`, `play.js` | Chapter adaptation, character expressions, places, investigations, clue coordinates, time slider, routes and voice playback. |
| `public/liminal/guide.js`, `read.js`, `progress.js` | Progressive guide, reading copy, author UI, bookmarks, draft import/export and migration from 3.2, 4.0 and 4.1. |
| `public/liminal/reader/`, `gallery/`, `samples/` | Sound reader, art book and voice/effect sampler. All use the same public art or mastered audio. |
| `public/liminal/art/`, `score/`, `fonts/` | WebP images, piano and ambience tracks, fonts and their licenses. |
| `src/pages/liminal/manga.astro`, `src/layouts/Manga.astro` | Original manga. Check QuickRead, Archive, the command palette and `src/scripts/room/index.js` if moving an entry point. |
| `scripts/liminal-offline.mjs`, `scripts/liminal-text.html` | Generate the offline inventory, public media packages, icons and fallback text. |
| `public/liminal/offline*.js`, `offline.css`, `site.webmanifest` | Shared download dialog, IndexedDB store, service worker and Home Screen launch. |
| `netlify/functions/liminal.mjs`, `public/_headers`, `public/_redirects` | Author service, guest publication, download headers and legacy routes. |
| `liminal/print/` | Historical 3.2 illustrated-book tools. The current downloads come from `liminal/after-rain/epub/`. |

## Save compatibility

Game progress uses `limbinal.s3.case`. Without it, load the 4.1 `limbinal.s2.case` first, then fall back to 4.0 `limbinal.s1.case`, then to 3.2 `last-orders.3.case`. Convert through each intervening edition in sequence. The other reading and discovery keys still use `limbinal.s1.`. The original values remain available. `progress.js` maps old chapter paragraphs and game fragments to their revised positions, including bookmarks and log entries. A rewritten passage may resume at its nearest corresponding line. The 29 story scene IDs remain in place. The reading copy waits for the guest publication response. Old reading positions and bookmarks keep their paragraph numbers for an independent publication. The bundled book uses the offsets. The game always follows its own scene map. Audio and typesetting preferences retain `last-orders.2.`. The sound reader uses `limbinal.reader.1`. Each browser and origin has its own storage.

If you change line counts, capture the previous release's paragraph order and scene fragments first. Match by stable ID and fragment within the same scene, migrate from the previous key once and test a profile with existing saves and a fresh profile. A new map for the current edition must preserve the older migration path. Never clear a user's storage to fix a release.

## Hosting and privacy

Netlify builds the Astro site from `website/` using Node 22. `public/liminal/` ships verbatim. The previous `/liminal/novel/` entry redirects to `/liminal/`. Never copy a personal build, author export, raw research, password or session into the repository. Netlify previews intentionally use bundled prose and deny author writes.

- The production function at `/.netlify/functions/liminal` serves only `ok` and `published` on GET. Same-origin JSON POSTs handle login, opening the desk, save, publish, password change and logout. Sessions use a three-hour Secure, HttpOnly, SameSite Strict cookie. Eight attempts per ten-minute window are allowed per IP. Anonymous clients have no draft or revision access.
- Strongly consistent Netlify Blobs store `liminal-live` contains `manuscript`, `author`, hashed session keys and login counters. Conditional writes and revision checks prevent stale saves. Preserve the store through migrations. Git rollbacks do not restore manuscript history.
- The random starter password is verified with a salted scrypt digest. A change in the desk stores a new verifier and supersedes the starter. Preserve the `author` record. Deleting it could reactivate the starter. For owner recovery, set a fresh independent `LIMINAL_EDITOR_PASSWORD` in Netlify's production Functions environment and redeploy. While set, it overrides the stored credential and manages rotation outside the desk. Removing it restores the previous verifier. This project does not share the Brain password.
- The personal HTML and `--private-site` builds use browser-local drafts. Anyone who has the personal file can edit their own copy. These builds have no access to production drafts. Personal voice takes live in IndexedDB. Export audio separately before changing browser or reordering lines.

## Verify a release

Use Playwright with a fresh profile. Set `BROWSER_PATH` for a custom browser binary and `LIMINAL_SHOTS` to an existing directory outside Git for screenshots. Run the commands from `website/` after the build.

```sh
npx playwright install chromium webkit
node scripts/check-liminal-codex.mjs
node scripts/check-liminal-editor.mjs --browser
node scripts/check-liminal-studio.mjs
# Optional signed-out Linux runtime check. Downloads Codex from npm.
node scripts/liminal-studio.mjs
node scripts/check-liminal-offline.mjs
WEBKIT=1 node scripts/check-liminal-offline.mjs
node scripts/liminal-edition.mjs /tmp/Limbinal.html
node scripts/check-liminal.mjs /tmp/Limbinal.html
node scripts/check-liminal-guide.mjs /tmp/Limbinal.html

# Keep the preview running in another terminal.
python3 -m http.server 8766 --directory dist --bind 127.0.0.1
```

In the second terminal, start in `website/` and run the browser checks.

```sh
base=http://127.0.0.1:8766/liminal/
node scripts/check-liminal-release.mjs "$base"
node scripts/check-liminal-sound.mjs "$base"
node scripts/check-liminal-mobile.mjs "$base"
WEBKIT=1 node scripts/check-liminal-release.mjs "$base"
WEBKIT=1 node scripts/check-liminal-sound.mjs "$base"
WEBKIT=1 node scripts/check-liminal-mobile.mjs "$base"
```

- The offline test starts a temporary local server, drops a download, restarts the browser with the server stopped, plays sound, tests seeking, verifies the gallery and repairs a missing block. It checks the live-only publication boundary, version changes and removal. The WebKit tests that mock the desk through Playwright routing disable workers there so the browser cannot bypass those mocks.
- The editor fixture exercises login, revision conflicts, draft history, publication, logout, credential rotation and anonymous denial against an isolated store. The portable story suite covers all outcomes, investigations, local editing, sound and resume. The guide test uses synthetic microphone input.
- The release suite simulates a separately published manuscript and a fresh bundled book. It checks progress migration, sample playback, Japanese dialogue, ambient sound, all 15 sections, the gallery and a portrait download. The mobile suite checks all 25 targets at seven sizes, portrait openings, eleven inserts and rotation with the time slider halfway across.
- The sound suite verifies mapped dialogue, replay, clue discovery, layered rain, intermittent echoes, position changes, slow scrolling, long jumps, Auto takeover, quiet samples, explicit pause and a delayed response after a seek.
- Desktop WebKit provides a second rendering engine. Check audio interruptions, the silent switch, device rotation, downloads and EPUB media overlays on a physical phone before claiming hardware coverage.

## Deploy and recover

The root `netlify.toml` builds `website/` with `npm ci && npm run build` and publishes `dist/`. The site is `jackluo` on Netlify. Open a PR into `main`. Once the matching commit has a ready preview, run the following from that checkout. Substitute the current PR number. The smoke test downloads both complete books, so allow about 250 MB including the offline packages, film and other assets.

```sh
LIMINAL_ORIGIN=https://deploy-preview-62--jackluo.netlify.app node scripts/check-liminal-live.mjs
# After merge and production deployment, use the checkout matching main.
node scripts/check-liminal-live.mjs
```

The check verifies routes, the original manga, attachment headers, the previous EPUB URL, guest JSON and denial of an anonymous request to open the desk. It compares public bytes with local assets, including both EPUBs and all offline packages. `--get-only` skips the anonymous POST on networks that block it. No author login or mutation occurs. Wait for the new deployment before diagnosing a digest mismatch. Check the actual response and caching headers if a stale client persists.

To roll back code, revert the release through a new reviewed change and repeat the smoke test. Keep older generations of browser saves and the live store. For a prose-only rollback, inspect the desk's History or an author export and deliberately publish the chosen text. A code rollback cannot undo a desk publication.
