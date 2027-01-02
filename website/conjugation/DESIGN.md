# Katsuyō

## Current game rules

The original brief below describes the first two releases. Katsuyō keeps the old save key, 80% threshold and 25-lesson progression. The clock now applies to scored questions in every mode. A prompt has 20 seconds with a separate overall sprint deadline. A missed deadline scores once. A failed listening prompt is ungraded and pauses until replay or exit. Reading feedback costs no time toward a personal speed record.

Battle lengths range from 5 to 50. The campaign stores the best score normalized to ten, plus a separate count and answer time by length. Accuracy breaks ties before speed. A fresh best on the same setup requires more correct answers or the same number in less time. Endless practice begins at three hearts and subtracts one second per five prompts until only three seconds remain. The high score counts correct answers. Every 250 XP earns a level.

The third pack introduces 40 adjectives in nine lessons covering 16 patterns. Read, listen, type or speak. Setups include 82 situations that supply an intent instead of naming an ending. Keep the 400 verb IDs stable. Never apply adjective coverage toward verb unlocks. Keep native clip matches distinct from device speech, never save a microphone transcript, and retain keyboard access without speech support.

The game now lives at `/katsuyo/`. Legacy links redirect to the same section. Precache local content for offline play and keep a standalone HTML edition. Default to human recordings. Require explicit selection for synthesized speech.

The suggested length becomes 15 at level four or lesson six. A wave lasts five prompts. Match spirit health to the player’s level and increase it for bosses. Award a combo bonus to damage as well as XP. Draw from known words, including する, 来る, godan, ichidan and exceptions for the current form. Preserve explicit filters in custom practice. Expose all grammar tables without a prerequisite.

## Adjective practice

Contrast a pair of short phrases before showing the inflection table. Let players choose either mixed exercises or conversations from the same lesson. Preserve lesson indices and append situations so saved reviews still point to the original question. Show cumulative accuracy and answer counts from the existing scheduler. For み, restrict prompts to the five attested words taught in the lesson. Distinguish from the productive さ rule and avoid applying み to every stem. Keep this practice open without unlocking further verb lessons.

## Original release
## Product specification • 1 January 2027

**Goal.** Hear or read a verb, retrieve the requested Japanese ending and say the result accurately in a few seconds. Speed matters after accuracy. Keep the 80% path untimed and measure speed separately.

## Player loop
1. The trail opens at the next incomplete lesson. A fox travels through five chapters of five stops. Each stop introduces ten useful everyday verbs, chosen for coverage and practical value. This is a curated set, without a corpus frequency ranking.
2. Read a short rule and a contextual sentence. Compare worked examples, hear the kana readings and try one guided transformation. A correct check opens the battle for that lesson. The check is repeatable and has no scoring penalty.
3. Defeat a spirit in ten prompts. Use Japanese script, romaji or an editable voice transcript. Show the reading, meaning, derivation and requested form after submission. Give a clear contrast for another recognizable form. Pass with 8/10. The campaign has no timer or retry penalty. Hearts show how many misses remain before the pass mark slips out of reach. Each round is fresh. A completed level stays open.
4. On a miss, create an immediate review card keyed by verb and form. After a successful recall schedule 1, 3, 7, 14 and 30 days, then monthly. An early correct practice attempt cannot push a due date further away. Mix older material into battles. Offer due reviews directly from the trail. Keep drills open independently of the campaign.
5. On a short break, pick a 30, 60 or 120 second sprint, translate Japanese to English, produce Japanese from English or transcribe a spoken form. Let the student narrow the form set. Show speed, accuracy, activity, XP, daily streak and weak points. Give a compact progress report to paste into a study log.

## Art direction and interaction
A sunset at Fuji, a red scarf, a small fox and a succession of original pixel spirits. Warm paper, dark ink, tangerine for primary actions, compact hand-drawn game icons. Reuse the silhouettes in lessons and battles. Preserve contrast behind text and respect reduced motion. Prioritize readable kana over arcade typography. One primary action per question. Support Enter, Japanese IME composition, keyboard focus, touch targets, volume controls and a small-screen layout.

## Content and trust
Original explanations and example sentences. Link to independent reading from Tae Kim, MaruMori and Bunpro. Teach standard forms first, explicitly separate potential from passive, and restrict English glosses to compatible verbs. Do not mark one sense as uniquely correct where the same surface form can express two. The listening exercise accepts a kana transcript. Speech input is opt-in. The browser or OS supplies voices and recognition, which may involve its speech service. Never embed a personal token. No account, recording store, remote progress database or scenario RPG in this release.

## Delivery and acceptance
Publish under /katsuyo/ on jack-luo.com and link from the experiment shelf. Provide Japanese Academy shortcuts and a reusable check-in. Keep Notion content and credentials out of the public app. Store progress on this browser. A shareable text summary is a manual transfer.

- Run a pure data and morphology audit covering 400 distinct entries, all lessons, godan sound changes, 来る, 行く, する, ある, compound forms and answer normalization.
- Exercise gated unlock, 70% retry, 80% pass, reload persistence, due dates, form filters, the timer, voice failure and translation feedback.
- Inspect phone and desktop layouts and verify the production route, project listing and media after deployment.

## Second release · Lantern Festival

Preserve the 250 core IDs, lesson gates, review intervals and current local save. Add 150 distinct verbs in ten themed sets. A player earns the pack with 100 correct answers and correct answers on at least 50 different verbs. Older saves that meet both conditions qualify immediately. A permanent unlock survives later misses. Show both counters before unlock and offer a drill aimed at still-unanswered verbs. After unlock, the second pack is available in practice, sprints and the verb book. Leave campaign battles focused on their original lessons.

The sprint dialog must support any combination of forms, verb classes, endings, sets and individual verbs. Changing a filter must not silently discard a hand-picked list. Show the effective count, handle empty matches, remember the last selection and offer an exact replay. Keep 30, 60 and 120 second records separate. Exclude incompatible pairs, use randomized cycles, and keep the countdown on the wall clock.

Define progress conservatively. Show attempted, correct at least once, and retained after a successful due review. Show the remaining work for each pack, every chapter and each form. A correct answer in a multiple-choice exercise is recognition. Use delayed successful production to establish retention from this release forward. Older saves have aggregate review steps but no reliable production history. Keep older results for accuracy, coverage and the unlock, and label the new measure explicitly.

Use original pixel animations with a full-body fox in a scarf, expression changes, a streak-powered dash and a distinct victory reaction. Make effect volume independent of Japanese playback. Avoid masking spoken prompts, allow mute and respect reduced motion. Verify unlocking from an older save, filtering and replay, progress accounting, touch layouts, fast repeated answers, no-audio and audio-enabled paths.

