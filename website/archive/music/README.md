# Piano recordings

The music player reads `src/data/room.json`. Each active record has a fixed ID. Keep these IDs stable for deep links. The `012-reverence` directory holds the retired take, roll and catalog entry outside the published site.

| ID | Source and edits |
| --- | --- |
| 004 | Performance transcription. The edited recording omits 4.39 seconds of lead-in. The tempo map follows the triplet figure and its pauses. The coda begins at 1:16.74 with piano attacks from the recording. |
| 008 | Four bars from the FL Studio sketch, developed into 32 bars. The middle section starts in bar 17. |
| 010 | Original arpeggios including the short bar. The recording crosses into the continuation around 0:15.6. |
| 011 | Mom, the project version that matches the 40-second recording. The tempo relaxes twice and settles at 120 BPM. The print score uses octave signs. |
| 015 | Early Part 1 project with the tempo fitted to the saved playback cues. The final resolution at about 0:42 uses the C-sharp minor chord preserved in the project. The longer December recording is a different arrangement. Recheck the closing bars against the exact stream if a matching master becomes available. |
| memories-v2 | Two original piano lanes for the roll and piano MIDI. The printed reduction condenses doublings. The optional ensemble file uses seven General MIDI programs for the separate instrumental parts. |
| solace | A 20-bar piano transcription in B-flat minor. The source was the estimated note track in the site at commit 7338ae5. The revision groups attacks around 72 BPM, removes short retriggers and assigns hands and pedal. Each of the 314 pitches has a corresponding saved event within 110 ms. Timing, note choice and dynamics still need comparison with the original recording. Retain the estimate label until that comparison is complete. |

## Updating an edition

The browser plays the recording and reads the roll in milliseconds. It does not synthesize the MIDI. Set `midi`, `score`, `ensemble` and `originalTake` independently of the audio source. The older `transcription` flag still enables the original set of downloads and waveform.

The editable LilyPond sources are in `scores/`. For a new engraving, update the print PDF, the fixed-height SVG systems and the notehead coordinates in the roll together. Each system contains pairs of onset time in milliseconds and horizontal position in ten-thousandths. Keep the sample library, project backups and session recordings outside the repository.

Run `python3 scripts/check-piano-editions.py` from `website/` with Mido installed. This checks the seven editions and the ensemble file against the site data. It does not test the musical accuracy of a transcription against a recording.
