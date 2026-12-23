"""Nhịp nhạc cho Reels: tìm phách (beat) của bản nhạc nền để chuyển cảnh đúng phách.

Chuyển cảnh trùng phách nhạc là cách dựng của hầu hết video ngắn được xem lại nhiều: mắt và tai nhận cùng một
nhịp nên video thấy "mượt" dù cảnh đổi liên tục. Chỉ dùng numpy + ffmpeg (đã có sẵn trong lượt chạy).

- analyse(): đọc đoạn nhạc sẽ dùng (từ giây music_start), trả nhịp/phút, thời điểm các phách (giây, tính từ
  music_start, tức đúng giây trên video) và độ rõ nhịp (clarity; dưới CLEAR thì không nên bám phách).
- snap_segments(): nhận độ dài mong muốn của từng đoạn video (cảnh, cảnh giá, cảnh kết), dời mỗi điểm chuyển cảnh
  về phách gần nhất, giữ mỗi đoạn không ngắn hơn mức tối thiểu.
"""
from __future__ import annotations

import subprocess

import numpy as np

SR = 11025
HOP = 256
WIN = 1024
MIN_BPM, MAX_BPM = 70, 170
CLEAR = 2.0  # độ rõ nhịp tối thiểu để bám phách (nhạc êm không trống đo được ~1,5)


def decode(data: bytes, start: float = 0.0, length: float = 30.0, sr: int = SR) -> np.ndarray:
    """Âm thanh mono float32 của đoạn [start, start + length] giây."""
    res = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{max(0.0, start):.3f}", "-t", f"{length:.3f}",
                          "-i", "pipe:0", "-ac", "1", "-ar", str(sr), "-f", "f32le", "pipe:1"],
                         input=data, capture_output=True, timeout=120)
    if res.returncode != 0:
        raise RuntimeError(res.stderr.decode("utf-8", "replace")[-300:])
    return np.frombuffer(res.stdout, dtype=np.float32)


def onset_envelope(samples: np.ndarray, sr: int = SR) -> np.ndarray:
    """Độ "bật" của âm thanh theo từng khung HOP mẫu (spectral flux trên phổ log)."""
    if len(samples) < WIN * 4:
        return np.zeros(0)
    n = 1 + (len(samples) - WIN) // HOP
    idx = np.arange(WIN)[None, :] + HOP * np.arange(n)[:, None]
    frames = samples[idx] * np.hanning(WIN)[None, :]
    mag = np.log1p(100 * np.abs(np.fft.rfft(frames, axis=1)))
    flux = np.maximum(0.0, np.diff(mag, axis=0)).sum(axis=1)
    flux = np.concatenate([[0.0], flux])
    flux -= np.convolve(flux, np.ones(16) / 16, mode="same")  # bỏ phần nền, giữ chỗ bật lên
    flux = np.maximum(flux, 0.0)
    peak = flux.max()
    return flux / peak if peak > 0 else flux


def tempo_period(env: np.ndarray, sr: int = SR) -> float | None:
    """Chu kỳ phách (số khung env) theo tự tương quan, ưu tiên quanh 110 nhịp/phút."""
    if len(env) < 64 or not env.any():
        return None
    fps = sr / HOP
    lo, hi = int(fps * 60 / MAX_BPM), int(fps * 60 / MIN_BPM) + 1
    x = env - env.mean()
    ac = np.correlate(x, x, mode="full")[len(x) - 1:]
    if ac[0] <= 0 or hi >= len(ac):
        return None
    lags = np.arange(lo, hi)
    bpm = 60 * fps / lags
    weight = np.exp(-0.5 * (np.log2(bpm / 110) / 0.9) ** 2)
    score = ac[lo:hi] / ac[0] * weight
    best = int(lags[np.argmax(score)])
    if score.max() < 0.02:
        return None
    # Tinh chỉnh dưới 1 khung bằng parabol quanh đỉnh
    if lo < best < hi - 1:
        a, b, c = ac[best - 1], ac[best], ac[best + 1]
        denom = a - 2 * b + c
        if denom < 0:
            return best + 0.5 * (a - c) / denom
    return float(best)


def beat_frames(env: np.ndarray, period: float) -> tuple[list[float], float]:
    """(vị trí các phách theo khung env, độ rõ nhịp): chọn độ lệch pha khớp nhất rồi chỉnh từng phách về đỉnh gần
    nhất. Độ rõ nhịp = độ khớp của pha tốt nhất so với trung bình mọi pha (nhạc có trống rõ: cao; nhạc êm: ~1)."""
    p = period
    offsets = np.arange(0, p, 0.5)
    grid = lambda off: np.arange(off, len(env) - 1, p)
    score = np.array([env[np.round(grid(o)).astype(int)].mean() for o in offsets])
    off = float(offsets[int(np.argmax(score))])
    clarity = float(score.max() / (score.mean() + 1e-9))
    beats = []
    tol = max(1, int(0.12 * p))
    for t in grid(off):
        i = int(round(t))
        lo, hi = max(0, i - tol), min(len(env), i + tol + 1)
        j = lo + int(np.argmax(env[lo:hi]))
        beats.append(float(j) if env[j] > 0.5 * env[i] + 1e-9 else float(t))
    return beats, clarity


def analyse(data: bytes, start: float = 0.0, length: float = 30.0) -> dict | None:
    """{"bpm", "period" (giây), "beats" (giây tính từ start)} hoặc None nếu không đo được nhịp rõ."""
    try:
        env = onset_envelope(decode(data, start, length))
    except Exception:
        return None
    period = tempo_period(env)
    if not period:
        return None
    sec = HOP / SR
    frames, clarity = beat_frames(env, period)
    beats = [round(b * sec, 3) for b in frames]
    return {"bpm": float(round(60 / (period * sec), 1)), "period": float(round(period * sec, 4)), "beats": beats,
            "clarity": round(clarity, 2)}


def snap_segments(durations: list[float], beats: list[float], overlap: float = 0.0,
                  min_len: float = 0.9, max_shift: float = 0.45, caps: list[float | None] | None = None) -> list[float]:
    """Độ dài mới của từng đoạn sao cho mỗi điểm chuyển cảnh rơi đúng phách gần nhất.

    durations: độ dài mong muốn (giây) của các đoạn liên tiếp; overlap: số giây 2 đoạn chồng nhau khi hoà tan
    (điểm chuyển cảnh tính ở giữa đoạn hoà tan). Điểm nào không có phách trong khoảng max_shift giây thì giữ nguyên.
    Đoạn cuối giữ nguyên độ dài mong muốn. caps: độ dài tối đa của từng đoạn (vd đoạn video quay chỉ còn chừng ấy
    giây phía sau), None = không giới hạn."""
    if not beats or len(durations) < 2:
        return list(durations)
    beats_arr = np.asarray(beats)
    cuts, t = [], 0.0
    for d in durations[:-1]:  # điểm chuyển cảnh mong muốn (giữa đoạn hoà tan)
        t += d - overlap
        cuts.append(t + overlap / 2)
    caps = list(caps or []) + [None] * len(durations)
    snapped, prev = [], overlap / 2 if overlap else 0.0
    for i, c in enumerate(cuts):
        near = beats_arr[np.abs(beats_arr - c) <= max_shift]
        near = near[near >= prev + min_len]
        if caps[i] is not None:  # đoạn i dài (điểm cắt này - điểm cắt trước + overlap) không quá caps[i]
            near = near[near - prev + (overlap / 2 if i else 0) <= caps[i] + 1e-6]
        new = float(near[np.argmin(np.abs(near - c))]) if len(near) else max(c, prev + min_len)
        snapped.append(new)
        prev = new
    out, start = [], 0.0
    for i, c in enumerate(snapped):
        nxt_start = c - overlap / 2
        out.append(round(nxt_start - start + overlap, 3))
        start = nxt_start
    out.append(durations[-1])
    return out
