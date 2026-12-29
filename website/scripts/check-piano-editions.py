"""Check MIDI timing, notes, pedals and score coordinates. Requires mido."""

import json
from pathlib import Path

import mido

ROOT = Path(__file__).resolve().parents[1]
AUDIO = ROOT / "public/assets/audio"
TRACKS = {t["id"]: t for t in json.loads((ROOT / "src/data/room.json").read_text())["tracks"]}


def midi_notes(path):
    now = 0
    active, pedal, notes = {}, {}, []
    for message in mido.MidiFile(path):
        now += 1000 * message.time
        if message.type == "control_change" and message.control == 64:
            pedal[message.channel] = message.value >= 64
        if message.type not in ("note_on", "note_off"):
            continue
        key = message.channel, message.note
        if message.type == "note_on" and message.velocity:
            assert key not in active, (path, "overlapping notes", key, now)
            active[key] = now, message.velocity
        else:
            start, velocity = active.pop(key)
            assert now > start
            notes.append((message.channel, message.note, start, now, velocity))
    assert notes and not active and not any(pedal.values()), path
    return sorted(notes)


def check(track_id):
    track = TRACKS[track_id]
    assert track["midi"]
    if track.get("originalTake"):
        assert (AUDIO / "originals" / f"{track_id}.mp3").is_file()
    roll = json.loads((AUDIO / "rolls" / f"{track_id}.json").read_text())
    notes = midi_notes(AUDIO / f"{track_id}.mid")
    # Match by hand and key first. Neighboring strikes can round to the same millisecond.
    cues = sorted(
        ({"R": 0, "L": 1}[h], k, t, t + d, v) for t, k, d, v, h in roll["notes"]
    )
    assert len(notes) == len(cues), track_id
    for (ch, k, start, end, v), (hand, key, on, off, vel) in zip(notes, cues):
        assert (ch, k, v) == (hand, key, vel), (track_id, k, start)
        assert max(abs(start - on), abs(end - off)) < 2, (track_id, k, start)
        assert 0 <= on < off <= track["duration"] * 1000, track_id
    if track.get("score"):
        assert (AUDIO / f"{track_id}.pdf").read_bytes().startswith(b"%PDF")
        assert (AUDIO / "scores" / f"{track_id}.svg").is_file()
        for system in roll["systems"]:
            assert system[0][0] in roll["bars"]
            assert all(0 < x < y < 10000 for (_, x), (_, y) in zip(system, system[1:]))
        marks = [t for system in roll["systems"] for t, _ in system]
        assert marks == sorted({cue[2] for cue in cues}), track_id
    if track.get("ensemble"):
        ensemble = midi_notes(AUDIO / f"{track_id}-ensemble.mid")
        assert len({note[0] for note in ensemble}) == 7
    print(f"{track['title']} · {len(notes)} piano notes")


if __name__ == "__main__":
    for song in ("004", "008", "010", "011", "015", "memories-v2", "solace"):
        check(song)
