#!/usr/bin/env python3
"""Generate a royalty-free placeholder guqin-like tone for wowenfo.mp3."""

from __future__ import annotations

import math
import struct
import subprocess
import sys
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
AUDIO_DIR = ROOT / "public" / "audio"
WAV_PATH = AUDIO_DIR / "wowenfo_temp.wav"
MP3_PATH = AUDIO_DIR / "wowenfo.mp3"

SAMPLE_RATE = 44100
DURATION_SEC = 6.0
FUNDAMENTAL_HZ = 196.0  # G3, warm guqin-like pitch


def generate_samples() -> list[int]:
    total = int(SAMPLE_RATE * DURATION_SEC)
    samples: list[int] = []

    for index in range(total):
        time = index / SAMPLE_RATE
        attack = 1.0 - math.exp(-time * 18.0)
        decay = math.exp(-time * 0.55)
        envelope = attack * decay

        tone = (
            math.sin(2 * math.pi * FUNDAMENTAL_HZ * time) * 0.62
            + math.sin(2 * math.pi * FUNDAMENTAL_HZ * 2 * time) * 0.12 * envelope
            + math.sin(2 * math.pi * FUNDAMENTAL_HZ * 3 * time) * 0.06 * envelope
        )
        value = tone * envelope * 0.32
        sample = int(max(-1.0, min(1.0, value)) * 32767)
        samples.append(sample)

    return samples


def write_wav(samples: list[int]) -> None:
    with wave.open(str(WAV_PATH), "w") as wav_file:
        wav_file.setnchannels(1)
        wav_file.setsampwidth(2)
        wav_file.setframerate(SAMPLE_RATE)
        frames = b"".join(struct.pack("<h", sample) for sample in samples)
        wav_file.writeframes(frames)


def encode_with_lameenc(samples: list[int]) -> None:
    import lameenc

    pcm = b"".join(struct.pack("<h", sample) for sample in samples)
    encoder = lameenc.Encoder()
    encoder.set_bit_rate(128)
    encoder.set_in_sample_rate(SAMPLE_RATE)
    encoder.set_channels(1)
    encoder.set_quality(2)
    mp3_data = encoder.encode(pcm) + encoder.flush()
    MP3_PATH.write_bytes(mp3_data)


def encode_with_afconvert() -> None:
    subprocess.run(
        [
            "afconvert",
            "-f",
            "MPG3",
            "-d",
            ".mp3",
            "-b",
            "128000",
            str(WAV_PATH),
            str(MP3_PATH),
        ],
        check=True,
    )


def main() -> int:
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    samples = generate_samples()

    try:
        encode_with_lameenc(samples)
    except ImportError:
        write_wav(samples)
        encode_with_afconvert()
        WAV_PATH.unlink(missing_ok=True)

    print(f"Created {MP3_PATH} ({MP3_PATH.stat().st_size} bytes)")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except subprocess.CalledProcessError as error:
        print(
            "MP3 encoding failed. Install lameenc: pip3 install lameenc",
            file=sys.stderr,
        )
        print(error, file=sys.stderr)
        raise SystemExit(1) from error
