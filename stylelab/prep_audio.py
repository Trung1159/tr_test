"""Audio for the style library (style.html): 15 s music excerpts and SFX from library/catalog.json (CapCut cache),
plus synthesized SFX (made here from plain math, so they are ours to use anywhere).
Writes remotion/public/stylelab/audio/*.mp3 and remotion/public/stylelab/audio.json (music + sfx items).

    python3 remotion/stylelab/prep_audio.py
"""
import array
import json
import math
import os
import random
import struct
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
REM = ROOT / "remotion"
FFDIR = REM / "node_modules/@remotion/compositor-darwin-arm64"
OUT = REM / "public/stylelab/audio"
SR = 44100
ENV = {**os.environ, "DYLD_LIBRARY_PATH": str(FFDIR)}

ROLE_VI = {"whoosh": "Vút chuyển cảnh", "impact": "Đập/nện", "riser": "Dâng lên", "shimmer": "Lấp lánh",
           "click": "Click", "ui": "Âm giao diện", "pop": "Bật", "glitch": "Glitch"}


def ff(*args):
    subprocess.run([str(FFDIR / "ffmpeg"), "-v", "error", "-y", *args], check=True, env=ENV)


def probe(path):
    r = subprocess.run([str(FFDIR / "ffprobe"), "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                        str(path)], capture_output=True, text=True, env=ENV, check=True)
    return float(r.stdout.strip())


# --- synthesized SFX ------------------------------------------------------------------------------------------
def env(t, a, d):                                  # attack then exponential decay
    return (t / a if t < a else math.exp(-(t - a) / d)) if a > 0 else math.exp(-t / d)


def lp(xs, cut):                                   # one-pole low-pass, cutoff (Hz) per sample
    y, out = 0.0, []
    for x, c in zip(xs, cut):
        k = 1 - math.exp(-2 * math.pi * c / SR)
        y += k * (x - y)
        out.append(y)
    return out


def noise(n, seed=1):
    r = random.Random(seed)
    return [r.uniform(-1, 1) for _ in range(n)]


def tone(f, t):
    return math.sin(2 * math.pi * f * t)


def syn(name):
    n = lambda s: int(s * SR)
    if name == "pop":
        L, ph, xs = n(0.25), 0.0, []
        for i in range(L):
            t = i / SR
            ph += 2 * math.pi * (900 * math.exp(-t * 30) + 220) / SR
            xs.append(math.sin(ph) * env(t, 0.002, 0.05))
        return xs
    if name == "click":
        return [x * env(i / SR, 0.0005, 0.006) for i, x in enumerate(lp(noise(n(0.08)), [6000] * n(0.08)))]
    if name == "tick":
        xs = [0.0] * n(1.2)
        for s in (0.05, 0.55):
            for i in range(n(0.05)):
                xs[n(s) + i] += tone(2600, i / SR) * env(i / SR, 0.0005, 0.008)
        return xs
    if name == "shutter":
        xs, z = [0.0] * n(0.3), noise(n(0.3), 3)
        for s in (0.0, 0.09):
            for i in range(n(0.06)):
                xs[n(s) + i] += z[i] * env(i / SR, 0.001, 0.012)
        return lp(xs, [7000] * len(xs))
    if name == "typing":
        r, xs, z = random.Random(5), [0.0] * n(1.6), noise(n(1.6), 6)
        t = 0.05
        while t < 1.5:
            for i in range(n(0.03)):
                xs[n(t) + i] += z[n(t) + i] * env(i / SR, 0.0004, 0.005) * r.uniform(0.5, 1)
            t += r.uniform(0.07, 0.16)
        return lp(xs, [5000] * len(xs))
    if name in ("ding", "chime", "notify", "sparkle"):
        notes = {"ding": [(0, 1318.5)], "chime": [(0, 1046.5), (0.12, 1318.5), (0.24, 1568.0)],
                 "notify": [(0, 987.8), (0.14, 1318.5)],
                 "sparkle": [(i * 0.06, f) for i, f in enumerate([2093, 2637, 3136, 2349, 2793, 3520, 4186])]}[name]
        L = n(1.6)
        xs = [0.0] * L
        for s, f in notes:
            for i in range(L - n(s)):
                t = i / SR
                xs[n(s) + i] += (tone(f, t) + 0.4 * tone(f * 2.76, t) * math.exp(-t * 6)) * env(t, 0.002, 0.35) * 0.5
        return xs
    if name == "subdrop":
        L, ph, xs = n(1.5), 0.0, []
        for i in range(L):
            t = i / SR
            ph += 2 * math.pi * (30 + 70 * math.exp(-t * 3)) / SR
            xs.append(math.sin(ph) * env(t, 0.01, 0.5))
        return xs
    if name == "boom":
        L = n(1.8)
        z = lp(noise(L, 9), [300] * L)
        return [(z[i] * 3 + tone(55, i / SR)) * env(i / SR, 0.003, 0.4) * 0.6 for i in range(L)]
    if name == "heartbeat":
        xs = [0.0] * n(1.6)
        for s in (0.05, 0.33, 0.85, 1.13):
            for i in range(n(0.25)):
                xs[n(s) + i] += tone(60, i / SR) * env(i / SR, 0.004, 0.06)
        return xs
    if name in ("whoosh", "swipe", "riser", "swell"):
        dur = {"whoosh": 1.0, "swipe": 0.45, "riser": 2.6, "swell": 1.6}[name]
        L = n(dur)
        if name == "riser":
            shape = [(i / L) ** 2 for i in range(L)]
        elif name == "swell":                      # reversed cymbal: grows, then stops dead
            shape = [(i / L) ** 3 for i in range(L)]
        else:
            shape = [math.sin(math.pi * i / L) ** 2 for i in range(L)]
        z = lp(noise(L, 11), [300 + 5000 * s for s in shape])
        xs = [z[i] * shape[i] * 4 for i in range(L)]
        if name == "riser":
            ph = 0.0
            for i in range(L):
                ph += 2 * math.pi * (200 + 900 * shape[i]) / SR
                xs[i] += 0.25 * math.sin(ph) * shape[i]
        return xs
    if name == "glitch":
        r, xs = random.Random(13), []
        while len(xs) < n(0.7):
            f, k = r.choice([180, 440, 1200, 3000]), n(r.uniform(0.01, 0.05))
            xs += [(1 if math.sin(2 * math.pi * f * i / SR) > 0 else -1) * 0.35 * r.choice([0, 1, 1]) for i in range(k)]
        return xs
    if name == "laser":
        L, ph, xs = n(0.5), 0.0, []
        for i in range(L):
            t = i / SR
            ph += 2 * math.pi * (2400 * math.exp(-t * 8) + 150) / SR
            xs.append(math.sin(ph) * env(t, 0.002, 0.15))
        return xs
    if name == "bubble":
        L, ph, xs = n(0.3), 0.0, []
        for i in range(L):
            t = i / SR
            ph += 2 * math.pi * (300 + 1500 * t / 0.3) / SR
            xs.append(math.sin(ph) * env(t, 0.004, 0.06))
        return xs
    raise KeyError(name)


SYNTH = [  # id, name, role, tags, description
    ("pop", "Pop bật nhẹ", "pop", ["pop", "ui", "gentle"], "Chữ/nhãn bật lên, sticker xuất hiện"),
    ("click", "Click chuột", "click", ["click", "ui"], "Bấm nút, chọn mục, hiện bullet"),
    ("tick", "Tích tắc", "click", ["click", "timer"], "Đếm giờ, đánh số bước"),
    ("shutter", "Màn trập máy ảnh", "click", ["click", "photo"], "Khung hình đứng (freeze), chụp thành phẩm"),
    ("typing", "Gõ phím", "ui", ["ui", "typewriter"], "Đi kèm hiệu ứng chữ gõ"),
    ("ding", "Ding chuông", "shimmer", ["bell", "reveal"], "Khoe thành phẩm, ý chính"),
    ("chime", "Chime 3 nốt đi lên", "shimmer", ["bell", "reveal", "positive"], "Kết quả tốt, check-list xong"),
    ("notify", "Thông báo 2 nốt", "ui", ["ui", "bell"], "Popup thông tin, CTA, nút Follow"),
    ("sparkle", "Lấp lánh cao", "shimmer", ["shimmer", "reveal"], "Bề mặt bóng, máy sạch như mới"),
    ("subdrop", "Sub drop trầm", "impact", ["impact", "bass", "drop"], "Ngay điểm drop của nhạc, cú cắt vào thân"),
    ("boom", "Boom điện ảnh", "impact", ["impact", "cinematic"], "Tiêu đề lớn đập vào, mở hook"),
    ("heartbeat", "Nhịp tim", "impact", ["impact", "tension"], "Tạo hồi hộp trước reveal"),
    ("whoosh", "Whoosh gió", "whoosh", ["whoosh", "gentle"], "Chuyển cảnh lia/trượt"),
    ("swipe", "Swipe ngắn", "whoosh", ["whoosh", "fast"], "Chữ trượt vào, chuyển cảnh nhanh"),
    ("riser", "Riser dâng", "riser", ["riser", "build-up"], "Dồn lên trước reveal / drop"),
    ("swell", "Reverse swell", "riser", ["riser", "reverse"], "Hút vào ngay trước cú cắt"),
    ("glitch", "Glitch số", "ui", ["glitch", "tech"], "Chuyển cảnh glitch, chữ tech"),
    ("laser", "Laser zap", "ui", ["tech", "fast"], "Đường kẻ/scan quét qua"),
    ("bubble", "Bong bóng", "pop", ["pop", "cute"], "Emoji/sticker vui"),
]


def write_wav(path, xs):
    peak = max(1e-9, max(abs(x) for x in xs))
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(b"".join(struct.pack("<h", int(x / peak * 0.8 * 32767)) for x in xs))


def envelope(path, hop=0.02):
    """Peak amplitude per `hop` seconds (mono, 8 kHz decode)."""
    raw = subprocess.run([str(FFDIR / "ffmpeg"), "-v", "error", "-i", str(path), "-ac", "1", "-ar", "8000", "-f", "wav", "-"],
                         capture_output=True, env=ENV, check=True).stdout
    raw = raw[raw.index(b"data") + 8:]           # this ffmpeg build has no raw s16le muxer: skip the wav header
    pcm = array.array("h", raw[: len(raw) // 2 * 2])
    n = int(8000 * hop)
    return [max((abs(x) for x in pcm[i:i + n]), default=0) for i in range(0, len(pcm), n)]


def drop_window(loud, total, win=15.0):
    """Start of a 15 s window around the biggest loudness jump (a drop), else the loudest window."""
    loud = [x for x in loud if x == x] or [0.0]
    best, at = 0.0, None
    for i in range(6, max(6, min(len(loud), int(total)) - 10)):
        rise = loud[i] - sum(loud[i - 4:i]) / 4
        if rise > best:
            best, at = rise, i
    if at is not None and best >= 4:
        return max(0.0, at - 5.0), 5.0
    sums = [sum(loud[i:i + int(win)]) for i in range(0, max(1, len(loud) - int(win)))]
    return float(sums.index(max(sums))) if sums else 0.0, None


def mixkit_items():
    """Mixkit SFX/music fetched by fetch_mixkit.py → library items (re-encoded, music analysed for BPM/drop)."""
    meta = OUT.parent / "mixkit.json"
    if not meta.exists():
        return []
    sys.path.insert(0, str(ROOT))
    from capcut_autopilot.harvest import music_fit
    from capcut_autopilot.media import MediaTool, analyze_music
    tool = MediaTool(ROOT / "build", ROOT / "output" / "cache")
    out = []
    for m in json.loads(meta.read_text(encoding="utf-8")):
        src = OUT.parent / "mixkit" / m["file"]
        tags = [m["category_vi"], "Mixkit"] + [t.lower() for t in m["tags"][:2]]
        if m["kind"] == "music":
            ma = analyze_music(tool, src)
            start, drop = drop_window(ma.loudness_per_second, ma.duration)
            start = min(start, max(0.0, ma.duration - 15))
            f = f"mk_{m['id']}.mp3"
            if not (OUT / f).exists():
                ff("-ss", f"{start:.2f}", "-t", "15", "-i", str(src), "-ac", "2", "-b:a", "128k", str(OUT / f))
            fit, extra = music_fit(ma.bpm, ma.bass_ratio, ma.loudness_per_second, ma.duration, m["title"])
            out.append({"section": "music", "id": f"mk_{m['id']}", "name": m["title"], "tags": sorted(set(tags + extra)),
                        "fit": fit, "dur": 15,
                        "desc": f"{round(ma.bpm)} BPM · dài {ma.duration:.0f}s · Mixkit ({m['category_vi']})",
                        "params": {"file": f, "from": round(start, 2), "bpm": round(ma.bpm, 1), "dropAt": drop}})
        else:
            env_ = envelope(src)
            peak = env_.index(max(env_)) * 0.02 if env_ else 0.0
            start = max(0.0, peak - 3.5)
            f = f"mk_{m['id']}.mp3"
            if not (OUT / f).exists():
                ff("-ss", f"{start:.2f}", "-t", "4.5", "-i", str(src), "-ac", "2", "-b:a", "128k", str(OUT / f))
            out.append({"section": "sfx", "id": f"mk_{m['id']}", "name": m["title"], "tags": tags, "fit": 0.7, "dur": 10,
                        "desc": f"{ROLE_VI.get(m['role'], m['category_vi'])} · Mixkit",
                        "params": {"file": f, "len": round(probe(OUT / f), 2), "role": m["role"],
                                   "peak": round(peak - start, 2)}})
    return out


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    cat = json.loads((ROOT / "library/catalog.json").read_text(encoding="utf-8"))["items"]
    items = []
    for r in cat:
        if r["kind"] != "music" or not r.get("enabled", True):
            continue
        m, src = r["meta"], r["template"]["path"]
        total = m.get("duration") or r["template"]["duration"] / 1e6
        start = max(0.0, (m["drop"] - 5) if m.get("drop") else min(12.0, total * 0.12))
        start = min(start, max(0.0, total - 15))
        f = f"m_{r['id']}.mp3"
        if not (OUT / f).exists():
            ff("-ss", f"{start:.2f}", "-t", "15", "-i", src, "-ac", "2", "-b:a", "128k", str(OUT / f))
        items.append({"section": "music", "id": r["id"], "name": r["name"], "tags": r["tags"],
                      "fit": r["fit"], "dur": 15,
                      "desc": f"{m.get('bpm') and str(round(m['bpm'])) + ' BPM · ' or ''}dài {total:.0f}s"
                              + (f" · drop ở {m['drop']:.0f}s" if m.get("drop") else ""),
                      "params": {"file": f, "from": round(start, 2), "bpm": m.get("bpm"),
                                 "dropAt": round(m["drop"] - start, 2) if m.get("drop") else None}})
    for r in cat:
        if r["kind"] != "sfx" or not r.get("enabled", True):
            continue
        m, f = r["meta"], f"x_{r['id'] or r['name']}.mp3".replace("/", "_")
        start = max(0.0, (m.get("peak_s") or 0) - 3.5)     # keep the build-up of a late peak
        if not (OUT / f).exists():
            ff("-ss", f"{start:.2f}", "-t", "4.5", "-i", r["template"]["path"], "-ac", "2", "-b:a", "128k", str(OUT / f))
        role = m.get("role") or (r["tags"] or ["sfx"])[0]
        items.append({"section": "sfx", "id": r["id"] or r["name"], "name": r["name"], "tags": r["tags"],
                      "fit": r["fit"], "dur": 10, "desc": ROLE_VI.get(role, role) + " · thư viện CapCut",
                      "params": {"file": f, "len": round(probe(OUT / f), 2), "role": role,
                                 "peak": round((m.get("peak_s") or 0) - start, 2)}})
    with tempfile.TemporaryDirectory() as tmp:
        for sid, name, role, tags, desc in SYNTH:
            f = f"syn_{sid}.mp3"
            if not (OUT / f).exists():
                write_wav(Path(tmp) / "a.wav", syn(sid))
                ff("-i", str(Path(tmp) / "a.wav"), "-ac", "2", "-b:a", "128k", str(OUT / f))
            n = probe(OUT / f)
            items.append({"section": "sfx", "id": f"syn_{sid}", "name": name, "tags": tags + ["tự tổng hợp"],
                          "fit": 0.7, "dur": 10, "desc": desc,
                          "params": {"file": f, "len": round(n, 2), "role": role,
                                     "peak": round(n, 2) if role == "riser" else 0}})
    items += mixkit_items()
    (OUT.parent / "audio.json").write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")
    print(sum(i["section"] == "music" for i in items), "music,", sum(i["section"] == "sfx" for i in items), "sfx")


if __name__ == "__main__":
    main()
