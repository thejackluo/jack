"""Build visual cues for a recording without a score. Run offline, never on page load.

Usage from website/: python scripts/piano-rolls.py public/assets/audio/001.mp3
Requires ffmpeg and numpy. This estimates prominent pitches, not sheet music.
Cues are [onset in ms, MIDI note, duration in ms, intensity 0..127].
"""
from pathlib import Path
import json
import sys
import subprocess
import numpy as np

RATE, WINDOW, HOP = 16000, 4096, 640


def extract(path):
    samples = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar",
        str(RATE), "-f", "f32le", "-",
    ])
    y = np.frombuffer(samples, dtype="<f4")
    frames = np.lib.stride_tricks.sliding_window_view(
        np.pad(y, WINDOW // 2), WINDOW
    )[::HOP]
    window = np.hanning(WINDOW)
    strength = np.zeros((len(frames), 128))
    for i, frame in enumerate(frames):
        spectrum = np.abs(np.fft.rfft(frame * window))[:530]
        peaks = np.where((spectrum[1:-1] > spectrum[:-2]) &
                         (spectrum[1:-1] > spectrum[2:]))[0] + 1
        peaks = peaks[peaks >= 11]
        if not len(peaks):
            continue
        # Quadratic interpolation gives a steadier pitch near semitone boundaries.
        left, mid, right = spectrum[peaks-1], spectrum[peaks], spectrum[peaks+1]
        hz = (peaks + .5 * (right-left) / (2*mid-left-right)) * RATE / WINDOW
        order = np.argsort(mid)[::-1]
        selected = []
        for j in order:
            if mid[j] < mid[order[0]] * .16 or len(selected) == 5:
                break
            if any(abs(hz[j]/low - round(hz[j]/low)) < .025 for low in selected):
                continue
            selected.append(hz[j])
            note = round(69 + 12 * np.log2(hz[j] / 440))
            strength[i, note] = max(mid[j], strength[i, note])

    ceiling = max(np.percentile(strength.max(axis=1), 97), 1e-6)
    cues = []
    for note, level in enumerate(strength.T):
        held = level > ceiling * .035
        held[1:-1] |= held[2:] & held[:-2]
        edges = np.diff(np.r_[0, held, 0])
        for a, b in zip(np.where(edges == 1)[0], np.where(edges == -1)[0]):
            if b - a < 2:
                continue
            velocity = int(127 * np.sqrt(min(1, level[a:b].max() / ceiling)))
            cues.append([int(a)*40, note, int(b-a)*40, velocity])
    return sorted(cues)


if __name__ == "__main__":
    for audio in map(Path, sys.argv[1:]):
        dest = audio.parent / "rolls" / (audio.stem + ".json")
        if audio.with_suffix(".mid").exists() or (
            dest.exists() and isinstance(json.loads(dest.read_text()), dict)
        ):
            print(audio.name, "has an authored MIDI or score. Keeping the existing cues.")
            continue
        dest.parent.mkdir(exist_ok=True)
        data = extract(audio)
        dest.write_text(json.dumps(data, separators=(",", ":")) + "\n")
        print(audio.name, len(data), "cues")
