import shutil
import subprocess

import numpy as np
import pytest

import beats

pytestmark = pytest.mark.skipif(not shutil.which("ffmpeg"), reason="cần ffmpeg")


def _click_track(bpm: float, offset: float, seconds: float = 20.0, sr: int = 44100) -> bytes:
    """Nhạc giả: tiếng trống ngắn đúng nhịp + nốt nền + nhiễu nhẹ, mã hoá mp3 như nhạc Mixkit."""
    t = np.arange(int(seconds * sr)) / sr
    sig = 0.15 * np.sin(2 * np.pi * 220 * t) + 0.02 * np.random.default_rng(1).normal(size=len(t))
    period = 60 / bpm
    for k in np.arange(offset, seconds, period):
        i = int(k * sr)
        n = min(int(0.08 * sr), len(t) - i)
        env = np.exp(-np.arange(n) / (0.012 * sr))
        sig[i:i + n] += 0.8 * env * np.sin(2 * np.pi * 70 * np.arange(n) / sr)
    pcm = (np.clip(sig, -1, 1) * 32767).astype("<i2").tobytes()
    res = subprocess.run(["ffmpeg", "-v", "error", "-f", "s16le", "-ar", str(sr), "-ac", "1", "-i", "pipe:0",
                          "-f", "mp3", "pipe:1"], input=pcm, capture_output=True, check=True)
    return res.stdout


@pytest.mark.parametrize("bpm", [96, 120, 140])
def test_analyse_finds_tempo_and_beats(bpm):
    info = beats.analyse(_click_track(bpm, 0.13), 0.0, 18.0)
    assert info is not None
    assert abs(info["bpm"] - bpm) / bpm < 0.03 or abs(info["bpm"] * 2 - bpm) / bpm < 0.03
    period = 60 / bpm
    true = np.arange(0.13, 17.0, period)
    got = np.asarray(info["beats"])
    # đa số phách đo được nằm cách phách thật không quá 50 ms (mp3 có độ trễ đầu ~25 ms)
    errs = [np.min(np.abs(true - b)) for b in got if 0.5 < b < 16.5]
    assert np.median(errs) < 0.05
    assert info["clarity"] >= beats.CLEAR


def test_soft_music_has_low_clarity():
    sr = 44100
    t = np.arange(sr * 12) / sr
    sig = 0.3 * np.sin(2 * np.pi * 220 * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.1 * t))  # nốt kéo dài, không trống
    sig += 0.01 * np.random.default_rng(2).normal(size=len(t))
    pcm = (sig * 32767).astype("<i2").tobytes()
    mp3 = subprocess.run(["ffmpeg", "-v", "error", "-f", "s16le", "-ar", str(sr), "-ac", "1", "-i", "pipe:0",
                          "-f", "mp3", "pipe:1"], input=pcm, capture_output=True, check=True).stdout
    info = beats.analyse(mp3)
    assert info is None or info["clarity"] < beats.CLEAR


def test_analyse_with_start_offset_is_relative():
    info = beats.analyse(_click_track(120, 0.0), 3.25, 12.0)
    got = np.asarray(info["beats"])
    # nhạc bắt đầu từ giây 3,25: phách thật ở 0,25 / 0,75 / 1,25 ... tính từ đầu video
    assert np.median([np.min(np.abs(np.arange(0.25, 12, 0.5) - b)) for b in got if 0.5 < b < 11]) < 0.05


def test_silence_returns_none():
    pcm = np.zeros(44100 * 5, dtype="<i2").tobytes()
    mp3 = subprocess.run(["ffmpeg", "-v", "error", "-f", "s16le", "-ar", "44100", "-ac", "1", "-i", "pipe:0",
                          "-f", "mp3", "pipe:1"], input=pcm, capture_output=True, check=True).stdout
    assert beats.analyse(mp3) is None


def test_snap_segments_lands_cuts_on_beats():
    grid = [round(0.1 + 0.5 * k, 3) for k in range(60)]
    want = [2.4, 1.8, 1.8, 1.8, 2.0, 3.0]
    overlap = 0.3
    got = beats.snap_segments(want, grid, overlap=overlap)
    assert len(got) == len(want) and got[-1] == want[-1]
    t = 0.0
    for d in got[:-1]:
        t += d - overlap
        cut = t + overlap / 2
        assert min(abs(cut - b) for b in grid) < 1e-6
    assert abs(sum(got) - sum(want)) < 0.5 * len(want)


def test_snap_segments_without_beats_keeps_durations():
    assert beats.snap_segments([2.0, 1.5, 3.0], []) == [2.0, 1.5, 3.0]


def test_snap_segments_respects_caps():
    grid = [round(0.2 * k, 3) for k in range(200)]  # phách dày: luôn có phách gần
    want = [2.0, 2.0, 3.0]
    got = beats.snap_segments(want, [b for b in grid if abs(b - 2.4) < 1e-6 or b > 3.0], caps=[2.05, None, None])
    assert got[0] <= 2.05 + 1e-6
