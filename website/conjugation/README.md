# Jack Luo’s Conjugation

[Play](https://jack-luo.com/conjugation/) · [Design and acceptance criteria](DESIGN.md) · [Practice](https://jack-luo.com/conjugation/#practice)

This is a static game. The site build copies `website/public/conjugation/` unchanged. The other files here are development notes and tests. Nothing in the game needs an API key, account or third-party script.

## Run locally

From the repository root run `python3 -m http.server 8200 --directory website/public`. Open http://localhost:8200/conjugation/. Use localhost or HTTPS for microphone access. Opening index.html directly is enough to practice by typing.

- `node website/conjugation/audit.mjs` runs the dependency-free curriculum, morphology, answer and scheduling checks.
- With the site's Playwright dependency and Chromium installed, run `node website/conjugation/play.cjs`. Set CHROMIUM to override the browser path. An optional first argument points at a served game URL. The runner uses a new browser context, checks campaign progress at 70% and 80% and plays through the final lesson. It simulates speech support, including missing audio. Check an actual Japanese voice separately on a supported device.
- From website, `npm run build` builds the complete portfolio. Confirm the Games experiment appears under Projects, the fox opens /conjugation/ from Experiments, and the project article links to play.

## Lesson authoring

Keep the classic scripts in their current HTML order. The lexicon in verbs.js uses one line per verb, ten per lesson. The numeric position doubles as the saved ID. Avoid reordering existing rows without migrating saves. A row is written as `dictionary reading class English|past|ongoing|past participle`. Only enter a progressive or passive gloss when that sense fits. Mark stative or restricted verbs with x. The lesson definitions in course.js reference these dictionary spellings directly. Each row has an objective, one or more form IDs, a difficulty from one to five, a rule, an example with reading and translation, a source key and worked examples.

The engine builds kana and written forms independently. English labels give one useful sense in isolation. Some meanings require context, especially られる. The full standard ending is the target even when speech often uses a contraction. Add exceptions to the engine and a fixed fixture to the audit. New forms also need a label, validity rule, English gloss and lesson.

## Game rules

- A guided production opens a ten-question battle. The first uses ten focus questions. Later ones include eight focus and two older questions, preferring due items from earlier lessons. A player can retry indefinitely. The highest completed score determines access. Free practice, sprints and reviews never unlock the path.
- Each correct answer earns 10 XP, plus 5 from the third consecutive correct answer in a round. A local calendar day with an answered item counts for the streak. A sprint lasts 60 wall-clock seconds including feedback. Response times are measured from prompt display through submission.
- Review dates use elapsed 24-hour days. A miss resets that verb and form to due now. On-time successful reviews move to 1, 3, 7, 14 and 30 days, then repeat at 30. Early reviews cannot advance an interval. Review counts include all modes. Treat English-choice recognition and oral production as different evidence when evaluating progress.
- Local storage key `jl.conjugation.1` contains per-pair review records, best scores, daily totals, preferences and up to 40 recent round summaries. The interface displays the last ten. It saves results and does not retain dictated text. Different origins, browser profiles and downloaded copies have separate saves. Clearing site data clears progress.
- Entry points include #lesson-1 through #lesson-25, #review, #sprint, #listen, #translate, #free, #verbs and #stats. Direct lesson links respect prerequisites. Each session has a Copy study log action for manual transfer. No credentials or private notebook URLs belong in the site.

## Speech and limitations

Speech synthesis uses the system Japanese voice with kana readings. The microphone uses Japanese browser speech recognition after a tap. Users inspect and submit the transcript. A browser may send audio to its own recognition provider. The game cannot grade pitch accent or distinguish homophones from audio alone. When speech is unavailable, use keyboard dictation or type. Japanese audio requires a voice installed or available in the browser.

## Reading and artwork

The 250 everyday verbs are a curated practice set. Examples and drills are original. Further reading is linked inside each lesson. These are independent resources, with no affiliation or automatic access to any course account.

- [Bunpro grammar index](https://bunpro.jp/grammar_points) and [volitional forms](https://bunpro.jp/grammar_points/%E3%82%88%E3%81%86-%E3%81%8A%E3%81%86)
- [MaruMori on linking actions](https://marumori.io/grammar/56399534)
- Tae Kim on [negatives](https://guidetojapanese.org/learn/complete/negativeverbs), [ability](https://guidetojapanese.org/learn/complete/potential), [obligation](https://guidetojapanese.org/learn/complete/required) and [causative and passive](https://guidetojapanese.org/learn/complete/causative_passive)

The Fuji panorama was generated for this game. The fox, items and enemies are original indexed pixel patterns in sprites.js. The battle art renders to small canvases with nearest-neighbor scaling. Motion is optional and disabled by reduced-motion preferences.
