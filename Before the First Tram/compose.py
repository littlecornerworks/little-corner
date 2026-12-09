"""Render the original composition to a stereo MP3.

Requires NumPy and the LAME shared library. Run:
    python compose.py --lame /path/to/libmp3lame
"""

import argparse
import ctypes as c
from ctypes.util import find_library
from pathlib import Path

import numpy as np


TITLE = "Before the First Tram"
RATE = 44_100
TAU = np.float32(2 * np.pi)

HARMONIES = {
    "Dadd9": ("D2", "A2", "F#3 A3 D4 E4"),
    "Gmaj7/B": ("B2", "D3", "G3 B3 D4 F#4"),
    "Bm7": ("B1", "F#2", "A3 B3 D4 F#4"),
    "Asus": ("A2", "E3", "A3 B3 D4 E4"),
    "A/C#": ("C#3", "E3", "A3 C#4 E4 A4"),
    "Gmaj7": ("G2", "D3", "F#3 A3 B3 D4"),
    "Em9": ("E2", "B2", "G3 B3 D4 F#4"),
    "D/F#": ("F#2", "A2", "A3 D4 E4 F#4"),
    "Gadd2": ("G2", "D3", "G3 A3 B3 D4"),
    "A7": ("A2", "E3", "G3 B3 C#4 E4"),
    "F#m/A": ("A2", "C#3", "F#3 A3 C#4 E4"),
    "Gm6": ("Bb2", "D3", "G3 Bb3 D4 E4"),
    "D/A": ("A2", "D3", "F#3 A3 D4 F#4"),
    "Bm11": ("B1", "F#2", "A3 D4 E4 F#4"),
    "Asus/E": ("E2", "A2", "A3 B3 D4 E4"),
}
PROGRESSION = (
    "Dadd9 Gmaj7/B Bm7 Asus "
    "Dadd9 A/C# Bm7 Gmaj7 Em9 D/F# Gadd2 A7 "
    "Bm7 F#m/A Gmaj7 D/F# Em9 Gm6 D/A A7 "
    "Dadd9 A/C# Bm11 Gmaj7 Em9 D/F# Gadd2 Asus/E "
    "Bm7 Gadd2 D/F# Dadd9"
).split()
TEMPI = [
    70, 71, 72, 73, 74, 75, 75, 75, 76, 76, 76, 75, 74, 73, 72, 72,
    73, 73, 74, 75, 77, 78, 78, 78, 77, 77, 76, 74, 72, 70, 67, 64,
]

# Each tuple gives the beat, note name, and duration in beats.
MELODY = [
    [(2, "F#4", .85), (3, "A4", .72)],
    [(.5, "B4", 1.25), (2, "A4", 1.28)],
    [(1, "D5", 1.9), (3.25, "C#5", .55)],
    [(0, "A4", 2.3)],
    [(0, "F#4", .8), (1, "A4", .8), (2, "B4", .7), (3, "A4", .72)],
    [(0, "E5", 1.35), (1.5, "C#5", .54), (2.5, "B4", .8)],
    [(0, "F#4", .68), (.75, "A4", .7), (1.5, "D5", 1.12), (3, "C#5", .68)],
    [(0, "B4", 2.3), (3.25, "F#4", .42)],
    [(0, "G4", .79), (1, "B4", .7), (2, "F#5", 1.75)],
    [(0, "E5", 1.5), (1.75, "D5", .62), (2.5, "A4", 1.02)],
    [(.5, "B4", .75), (1.5, "D5", .78), (2.5, "A4", 1.25)],
    [(0, "B4", .6), (.75, "C#5", .62), (1.5, "E5", 1.95)],
    [(0, "F#5", 1.8), (2, "D5", .84), (3, "B4", .66)],
    [(.5, "C#5", 1.2), (2, "A4", 1.6)],
    [(0, "B4", .85), (1, "D5", .8), (2.25, "A5", 1.28)],
    [(0, "F#5", 2.4), (3, "E5", .55)],
    [(0, "G5", 1.02), (1.25, "F#5", .55), (2, "E5", 1.7)],
    [(0, "Bb4", .66), (1, "D5", .83), (2, "E5", 1.66)],
    [(0, "D5", 1.52), (2, "A4", 1.25)],
    [(.5, "G4", .63), (1.25, "B4", .62), (2, "C#5", 1.35)],
    [(0, "F#5", .85), (1, "A5", .7), (2, "B5", .75), (3, "A5", .72)],
    [(0, "E5", 1.02), (1.5, "C#5", .65), (2.5, "E5", 1.16)],
    [(0, "F#5", .66), (.75, "A5", .68), (1.5, "D6", .9), (2.75, "C#6", .75)],
    [(0, "B5", 1.49), (1.75, "A5", .63), (2.75, "F#5", .78)],
    [(0, "G5", .8), (1, "B5", .76), (2, "F#6", 1.44)],
    [(0, "E6", 1.18), (1.5, "D6", .78), (2.5, "A5", 1.2)],
    [(.5, "B5", .7), (1.5, "D6", .8), (2.5, "A5", 1.25)],
    [(0, "G5", 1.32), (1.5, "E5", 1.75)],
    [(.3, "D5", 1.45), (2, "B4", 1.3)],
    [(0, "A4", 1.35), (1.75, "B4", 1.48)],
    [(0, "F#4", .8), (1, "A4", 1.24), (2.5, "E4", 1.2)],
    [(0, "D4", 4.1), (1.04, "A4", 2.7), (2.1, "E5", 1.4)],
]


def frequency(note):
    pitch_classes = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
    pitch = pitch_classes[note[0]] + note.count("#") - note.count("b")
    midi = 12 * (int(note[-1]) + 1) + pitch
    return 440 * 2 ** ((midi - 69) / 12)


def clock(seconds):
    return np.arange(round(seconds * RATE), dtype=np.float32) / RATE


def released(time, held, attack, release):
    rising = -np.expm1(-time / attack)
    falling = np.exp(-np.maximum(time - held, 0) / release)
    return rising * falling


def keys(hz, held, strength, random):
    time = clock(held + 1.7)
    tone = np.zeros_like(time)
    decay = 1.7 / (hz / 240) ** .25
    weights = (1, .39, .165, .093, .045, .023, .009)
    for k, weight in enumerate(weights, 1):
        pitch = hz * k * (1 + .00019 * k * k)
        amplitude = weight * (.74 + .26 * strength) ** (k - 1)
        tone += amplitude * np.sin(TAU * pitch * time + random.uniform(-.26, .26)) * np.exp(
            -time * k ** .88 / decay
        )
    dust = random.standard_normal(len(time), dtype=np.float32)
    dust = np.convolve(dust, np.array([.15, .35, .35, .15], np.float32), mode="same")
    return (tone + .032 * dust * np.exp(-time / .016)) * released(time, held, .007, .38)


def glass(hz, held, strength, random):
    time = clock(held + 2.0)
    tone = np.sin(TAU * hz * time)
    tone += .27 * np.sin(TAU * hz * 2.003 * time + .18) * np.exp(-time / .81)
    tone += .115 * np.sin(TAU * hz * 3.014 * time + .59) * np.exp(-time / .44)
    return tone * released(time, held, .072, .81) * np.exp(-time / 2.75)


def bowed_bass(hz, held, strength, random):
    time = clock(held + 1.3)
    phase = TAU * hz * time + .11 * np.sin(TAU * 3.15 * time)
    low = np.sin(phase) + .27 * np.sin(phase * 2 + .3)
    low += .105 * np.sin(phase * 3 + .8)
    return low * released(time, held, .19, .37)


def brush(random):
    time = clock(.26)
    raw = random.standard_normal(len(time), dtype=np.float32)
    smooth = np.convolve(raw, np.full(15, 1 / 15, np.float32), mode="same")
    grit = raw - smooth
    skin = np.sin(TAU * (107 * time - 63 * time**2)) * np.exp(-time / .058)
    return (.23 * grit * np.exp(-time / .045) + .35 * skin) * (-np.expm1(-time / .009))


def add(track, part, start, gain, pan):
    index = max(0, round(start * RATE))
    count = min(len(part), len(track) - index)
    if count <= 0:
        return
    left = np.sqrt((1 - pan) / 2)
    right = np.sqrt((1 + pan) / 2)
    track[index:index + count, 0] += part[:count] * (gain * left)
    track[index:index + count, 1] += part[:count] * (gain * right)


def room(dry, random):
    result = dry.copy()
    # Short spatial reflections followed by a quiet, decorrelated decay.
    for delay, gain, channel in ((.029, .11, 0), (.039, .1, 1), (.063, .065, 0), (.083, .072, 1)):
        offset = round(delay * RATE)
        result[offset:, channel] += gain * dry[:-offset, 1 - channel]
    for channel in (0, 1):
        for delay in np.linspace(.102, 2.05, 29) + random.uniform(-.025, .025, 29):
            offset = round(delay * RATE)
            sign = random.choice([-1, 1])
            gain = .044 * np.exp(-delay / .69)
            result[offset:, channel] += sign * gain * dry[:-offset, (channel + 1) % 2]
    return result


def render():
    random = np.random.default_rng(57241)
    seconds_per_beat = 60 / np.array(TEMPI, dtype=np.float64)
    starts = np.concatenate(([.16], .16 + np.cumsum(seconds_per_beat * 4)))
    size = int((starts[-1] + 3.2) * RATE)
    track = np.zeros((size, 2), np.float32)

    def play(instrument, note, at, duration, gain, pan, strength=.7):
        sound = instrument(frequency(note), duration, strength, random)
        add(track, sound, at, gain, pan)

    for index, (chord, melody) in enumerate(zip(PROGRESSION, MELODY, strict=True)):
        at = starts[index]
        beat = seconds_per_beat[index]
        root, fifth, harmony = HARMONIES[chord]
        inner = harmony.split()
        intro = index < 4
        bridge = 12 <= index < 20
        returning = 20 <= index < 28
        ending = index >= 28
        swell = .69 if intro else .86 if bridge else 1.12 if returning else .75 if ending else 1.0
        if index == 31:
            play(keys, root, at, 4.05 * beat, .117, -.11)
            for voice, offset in zip(inner, (.08, .20, .33, .48), strict=True):
                play(keys, voice, at + offset, 3.9 * beat, .074, -.07)
        else:
            play(keys, root, at, 2.75 * beat, .118 * swell, -.21)
            play(keys, fifth, at + 2.12 * beat, 1.65 * beat, .078 * swell, -.18)
            if intro or ending:
                pattern = ((.41, 0), (1.48, 1), (2.55, 2), (3.31, 3))
            elif bridge:
                pattern = ((.33, 2), (1.14, 0), (2.2, 1), (3.47, 3))
            else:
                pattern = ((.43, 0), (1.15, 2), (1.78, 1), (2.63, 3), (3.48, 2))
            for offset, voice in pattern:
                delay = random.uniform(-.024, .024)
                play(keys, inner[voice], at + offset * beat + delay, 1.23 * beat,
                     random.uniform(.062, .087) * swell, -.17 + voice * .065, strength=.5)
        if 5 <= index <= 28:
            play(bowed_bass, root, at + .24, 3.7 * beat, .036 * swell, .08)

        for note_index, (offset, note, duration) in enumerate(melody):
            delay = 0 if index == 31 else random.uniform(-.019, .025)
            volume = (.174 if note_index == 0 else .152) * random.uniform(.86, 1.09)
            start = at + offset * beat + delay
            play(keys, note, start, duration * beat, volume * swell, .14, strength=.91)
            if (bridge or returning) and duration >= 1.1:
                play(glass, note, start + .089, duration * beat, .036 * swell, .33)
        if 6 <= index < 29:
            for offset, pan in ((1.5, -.36), (3.5, .28)):
                add(track, brush(random), at + offset * beat, .044 * swell, pan)
        if index in (7, 11, 15, 19, 23, 27):
            reroute = inner[-1]
            play(glass, reroute, at + 3.45 * beat, 1.35 * beat, .053, -.38)

    track = room(track, random)
    tail = round(1.7 * RATE)
    track[-tail:] *= (np.cos(np.linspace(0, np.pi / 2, tail, dtype=np.float32)) ** 2)[:, None]
    peak = np.max(np.abs(track))
    rms = np.sqrt(np.mean(track**2))
    track *= min(.84 / peak, .13 / rms)
    return track


def write_mp3(path, pcm, library, bitrate=160):
    lame = c.CDLL(str(library))

    def bind(name, result, *args):
        fn = getattr(lame, name)
        fn.restype = result
        fn.argtypes = list(args)
        return fn

    state_type = c.c_void_p
    new = bind("lame_init", state_type)
    close = bind("lame_close", c.c_int, state_type)
    initialize = bind("lame_init_params", c.c_int, state_type)
    encode = bind("lame_encode_buffer_interleaved_ieee_float", c.c_int,
                  state_type, c.c_void_p, c.c_int, c.c_void_p, c.c_int)
    flush = bind("lame_encode_flush", c.c_int, state_type, c.c_void_p, c.c_int)
    frame = bind("lame_get_lametag_frame", c.c_size_t, state_type, c.c_void_p, c.c_size_t)
    automatic_tags = bind("lame_set_write_id3tag_automatic", None, state_type, c.c_int)
    tag_bytes = bind("lame_get_id3v2_tag", c.c_size_t, state_type, c.c_void_p, c.c_size_t)
    state = new()
    if not state:
        raise RuntimeError("Could not initialize LAME")

    try:
        for key, value in {
            "in_samplerate": RATE, "num_channels": 2, "brate": bitrate,
            "quality": 2, "bWriteVbrTag": 1, "num_samples": len(pcm),
        }.items():
            argument = c.c_ulong if key == "num_samples" else c.c_int
            if bind(f"lame_set_{key}", c.c_int, state_type, argument)(state, value) != 0:
                raise RuntimeError(f"LAME rejected the encoder setting {key}")
        bind("id3tag_init", None, state_type)(state)
        bind("id3tag_add_v2", None, state_type)(state)
        for key, value in {
            "title": TITLE, "artist": "Little Corner Works",
            "album": "A Little Corner",
        }.items():
            bind(f"id3tag_set_{key}", None, state_type, c.c_char_p)(state, value.encode("ascii"))
        automatic_tags(state, 0)
        if initialize(state) < 0:
            raise RuntimeError("Could not configure LAME")

        size = tag_bytes(state, None, 0)
        tag = c.create_string_buffer(size)
        tag_bytes(state, tag, len(tag))
        buffer = c.create_string_buffer(18000)
        with path.open("wb") as stream:
            stream.write(tag.raw)
            for start in range(0, len(pcm), 8192):
                chunk = pcm[start:start + 8192]
                count = encode(state, chunk.ctypes.data, len(chunk), buffer, len(buffer))
                if count < 0:
                    raise RuntimeError(f"MP3 encoding failed near PCM frame {start}")
                stream.write(buffer.raw[:count])
            count = flush(state, buffer, len(buffer))
            if count < 0:
                raise RuntimeError("Could not finish the MP3 stream")
            stream.write(buffer.raw[:count])
            size = frame(state, buffer, len(buffer))
            if 0 < size <= len(buffer):
                stream.seek(len(tag))
                stream.write(buffer.raw[:size])
    finally:
        close(state)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--lame", default=find_library("mp3lame"), help="Path to libmp3lame")
    parser.add_argument("--output", type=Path, default=Path(__file__).with_name(f"{TITLE}.mp3"))
    args = parser.parse_args()
    if not args.lame:
        parser.error("Pass --lame with the path to the LAME shared library")
    pcm = render()
    write_mp3(args.output, pcm, args.lame)
    peak = 20 * np.log10(np.max(np.abs(pcm)))
    rms = 20 * np.log10(np.sqrt(np.mean(pcm**2)))
    print(f"{len(pcm) / RATE:.1f} seconds, {peak:.1f} dBFS peak, {rms:.1f} dBFS RMS")


if __name__ == "__main__":
    main()
