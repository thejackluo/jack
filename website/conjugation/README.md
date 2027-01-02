# Katsuyō

[Play](https://jack-luo.com/katsuyo/) · [Design and acceptance criteria](DESIGN.md) · [Practice](https://jack-luo.com/katsuyo/#practice)

This is a static game. The site build copies `website/public/katsuyo/` unchanged. The other files here are development notes and tests. Nothing in the game needs an API key, account or third-party script.

## Install on a phone

Open [Katsuyō](https://jack-luo.com/katsuyo/) online. On iPhone or iPad, use Safari’s Share menu and choose Add to Home Screen. Keep Open as Web App on if offered. On Android, choose Add to Home screen and Install in Chrome, or use the game’s install prompt. Open the fox **from the Home Screen while online** and wait for **Ready offline** in Settings or at the bottom of Journey. An installed app can have separate storage from a browser tab. Progress is local to each copy.

The worker verifies every asset on launch, including all embedded recordings and the Home Screen icons. If storage is incomplete, open the game online again and tap Retry offline download. [Check for updates](https://jack-luo.com/katsuyo/update/) refreshes an older copy without clearing progress. Do not clear site data to refresh the game.

All modes work with typing and built-in recordings. Microphone recognition and additional Japanese voices depend on local device support. External reference sites require internet. The Home Screen Web App uses its own manifest and scope under `/katsuyo/`. Keep the icon filenames in the HTML, manifest and worker in sync. The 180px Apple icon and the 192px, 512px and maskable PNGs are nearest-neighbor exports of the game fox on mint. Run `node website/conjugation/mobile.cjs` with Playwright and Chromium to check the manifest, touch layouts, offline cold start, cache repair, local progress and audio. Phone profiles emulate viewports and touch input in Chromium. Validate native installation on a real phone when available.

## Katsuyō release

The game lives at `/katsuyo/`. Legacy `/conjugation/` links redirect to the new path. Keeping the same browser storage key on jack-luo.com preserves existing progress.

Open `#grammar` for ten extra patterns, `#nai` for the full negative table, `#numbers`, `#counters`, `#pairs`, `#keigo` or `#humble` for the new drills. Study cards start at ID 1000 and share the review queue. Open `#spirits` for the enemy collection and `#phrases` for recorded sentence practice.

The service worker caches only the game’s own assets. Keep the list in sw.js in sync and bump the cache version with each release. Wait for “Ready offline” before disconnecting. Run `node website/conjugation/spirits.cjs` to exercise the campaign, drills and a fresh offline tab on localhost. An optional URL tests a deployed version.

Use `#adjectives` for the open third pack, `#scene` for conversations, or `#listen` to transcribe recorded forms or transform a spoken dictionary form. The 40 adjective IDs begin at 400 and share the scheduler. They do not unlock Lantern Festival. The 82 conversation answers use the same word and form keys as other exercises.

The app includes 327 WAV recordings converted to mono MP3 by the release build. Speaker and recorder [Fukujinzuke](https://commons.wikimedia.org/wiki/Category:Lingua_Libre_pronunciation_by_Fukujinzuke), Lingua Libre, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). For every spelling in `recordings.js` and `phrases.js` the original Commons filename is `LL-Q5287 (jpn)-Fukujinzuke-<spelling>.wav`. Settings links each recording individually. Only an exact spelling and reading match uses the clip. By default only recordings play. An optional device voice can cover other forms and sentences. The verb book links to the University of Tokyo’s [OJAD](https://www.gavo.t.u-tokyo.ac.jp/ojad/eng/pages/usage_search) for further listening. The game does not redistribute OJAD audio.

Adjective references include [Tae Kim](https://guidetojapanese.org/learn/grammar/adjectives), [similarity and hearsay](https://guidetojapanese.org/learn/grammar/similarity) and [Tofugu on さ](https://www.tofugu.com/japanese-grammar/adjective-suffix-sa/). The tables, examples and conversational prompts are original.

### Adjective garden

Nine lessons cover 16 patterns. Open `#adjective-1` through `#adjective-9` for a specific lesson. The last three cover causing a change with する, [established nouns in み](https://imabi.org/adjective-nominalization/) compared with さ, and using そうな before a noun or そうに before a verb. **Reply in context** selects matching conversation cards. Garden scores include all attempts with the lesson’s forms. They are separate from timed records and delayed recall.

## Run locally

From the repository root run `python3 -m http.server 8200 --directory website/public`. Open http://localhost:8200/katsuyo/. Use localhost or HTTPS for microphone access. Opening index.html directly is enough to practice by typing.

- `node website/conjugation/bundle.mjs Katsuyo.html` creates the standalone game, including recordings, effects, and artwork.
- `node website/conjugation/audit-katsuyo.mjs` checks incremental typing, all 17,379 verb and adjective combinations, scenarios, adjective fixtures and recording matches.
- `node website/conjugation/play-katsuyo.cjs` uses the same browser configuration as play.cjs and also decodes every clip, tests adjustable rounds and checks seven widths.
- `node website/conjugation/audit.mjs` runs the dependency-free curriculum, morphology, answer and scheduling checks.
- With the site's Playwright dependency and Chromium installed, run `node website/conjugation/play.cjs`. Set CHROMIUM to override the browser path. An optional first argument points at a served game URL. The runner uses a new browser context, checks campaign progress at 70% and 80% and plays through the final lesson. It simulates speech support, including missing audio. Check an actual Japanese voice separately on a supported device.
- From website, `npm run build` builds the complete portfolio. Confirm the Games experiment appears under Projects, the fox opens /katsuyo/ from Experiments, and the project article links to play.

## Lesson authoring

Keep the classic scripts in their current HTML order. The lexicon in verbs.js uses one line per verb. The first 250 verbs form 25 lessons of ten. The next 150 belong to ten sets of fifteen. The numeric position doubles as the saved ID. Avoid reordering existing rows without migrating saves. A row is written as `dictionary reading class English|past|ongoing|past participle`. Only enter a progressive or passive gloss when that sense fits. Mark stative or restricted verbs with x. The lesson definitions in course.js reference these dictionary spellings directly. Each row has an objective, one or more form IDs, a difficulty from one to five, a rule, an example with reading and translation, a source key and worked examples.

The engine builds kana and written forms independently. English labels give one useful sense in isolation. Some meanings require context, especially られる. The full standard ending is the target even when speech often uses a contraction. Add exceptions to the engine and a fixed fixture to the audit. New forms also need a label, validity rule, English gloss and lesson.

## Game rules

- A guided production opens a battle of 5, 10, 15, 20, 30 or 50 prompts. The default length moves from 10 to 15 at level 4 or lesson 6. Lessons interleave new words and review, including both irregulars and examples of each conjugation group. Each wave lasts five questions. Spirit HP scales with level. Damage rises by 10%, 20% and 30% at two, three and five consecutive hits. Defeating a spirit awards 6 XP or 12 XP for a boss. A score of 80% passes. A player can retry indefinitely. The highest completed score determines access. Free practice, sprints and reviews never unlock the path.
- Each correct answer earns 10 XP, plus 5 from the third consecutive correct answer in a round. Add 5 within five seconds or 2 within ten. Every 250 XP earns one level. Questions allow 20 seconds. Endless starts with three hearts, losing one per miss, and shortens the timer one second after every five questions to a floor of three seconds. A local calendar day with an answered item counts for the streak. A sprint lasts 20, 30, 60 or 120 wall-clock seconds including feedback. Response times are measured from prompt display through submission.
- Review dates use elapsed 24-hour days. A miss resets that verb and form to due now. On-time successful reviews move to 1, 3, 7, 14 and 30 days, then repeat at 30. Early reviews cannot advance an interval. Review counts include all modes. Treat English-choice recognition and oral production as different evidence when evaluating progress.
- Local storage key `jl.conjugation.1` contains per-pair review records, best scores, daily totals, preferences and up to 40 recent round summaries. The interface displays the last ten. It saves results and does not retain dictated text. Different origins, browser profiles and downloaded copies have separate saves. Clearing site data clears progress.
- Entry points include #lesson-1 through #lesson-25, #review, #sprint, #listen, #translate, #free, #verbs, #pack-2 and #stats. Direct lesson links respect prerequisites. Each session has a Copy study log action for manual transfer. No credentials or private notebook URLs belong in the site.

## Lantern Festival

The Verb book preview opens the second pack at 100 cumulative correct answers across at least 50 distinct verbs. The check runs after successful answers and when an existing save loads. All practice modes use the unlocked pool. Campaign questions remain in Pack 1. This is a local game achievement. The full lexicon ships with the game.

In Sprint, choose a duration, then tap any combination of forms and verbs. **My lessons** selects through the current stop. Class buttons toggle a whole class, including words outside the current search. Filters only change the visible list. **Use shown** replaces the selection, **Add** combines it with the visible matches, and **Remove** subtracts those matches. Selecting **Start sprint** remembers the draft. The game skips incompatible pairs, shuffles eligible verbs once per cycle and draws each verb’s forms without replacement before refilling. **Race again** keeps the setup and reshuffles. Records are grouped by time, so compare scores from the same selection for a fair comparison.

The stats screen counts unique verbs and tracks all 47 verb patterns. Any correct answer counts toward coverage. A verb counts as retained when at least one of its forms was produced correctly, then produced correctly again when due at least 24 hours later. A miss clears that pair’s retention. Recognition and transcription count toward coverage and scheduling. The old save lacks evidence of earlier production, so retention starts with the new version. The original personal best carries over to the 60-second record.

The browser test checks saves at 49 verbs and 100 answers, 50 and 99, and 50 and 100. It checks the four timers, selection, queue refills, pack isolation, review timing, motion and sound controls. Run against localhost or the bundled HTML to exercise real effects decoding.

## Speech and limitations

Speech synthesis uses the system Japanese voice with kana readings for items without recordings. The microphone uses Japanese browser speech recognition after a tap. Users inspect and submit the transcript or opt in to automatic submission. A browser may send audio to its own recognition provider. The game cannot grade pitch accent or distinguish homophones from audio alone. When speech is unavailable, use keyboard dictation or type. Recordings-only mode requires no synthesis support.

## Reading and artwork

The 400 verbs are a curated practice set. Examples and drills are original. Further reading is linked inside each lesson. These are independent resources, with no affiliation or automatic access to any course account.

- [Bunpro grammar index](https://bunpro.jp/grammar_points) and [volitional forms](https://bunpro.jp/grammar_points/%E3%82%88%E3%81%86-%E3%81%8A%E3%81%86)
- [MaruMori on linking actions](https://marumori.io/grammar/56399534)
- Tae Kim on [negatives](https://guidetojapanese.org/learn/complete/negativeverbs), [ability](https://guidetojapanese.org/learn/complete/potential), [obligation](https://guidetojapanese.org/learn/complete/required) and [causative and passive](https://guidetojapanese.org/learn/complete/causative_passive)

The Fuji and Lantern Festival panoramas and the non-musical effects in effects.mp3 were generated for this game. The Web Audio mixer loads on interaction and has its own mute and volume controls. The fox, items and enemies are original indexed pixel patterns in sprites.js and spirits.js. The battle art renders to small canvases with nearest-neighbor scaling. Motion is optional and disabled by reduced-motion preferences.
