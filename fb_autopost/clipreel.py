"""Reels từ video quay thật của shop, xen ảnh chụp chi tiết.

Các bước:
1. Đưa video về khung dọc 1080x1920, 30 hình/giây, H.264, tắt tiếng gốc. Video HDR của iPhone được
   chuyển về màu thường (nếu không sẽ bị bạc màu).
2. Chấm từng khúc 0,2 giây: độ nét, độ rung (khác biệt giữa 2 khung liền nhau), độ sáng.
3. Nhờ Gemini xem bản video nhỏ và chỉ ra những đoạn đẹp nhất (nón rõ cả chiếc, cận mũi đan, đội lên đầu...).
4. Ghép 2 nguồn: lấy đoạn Gemini chọn, trượt trong đoạn đó tìm khúc nét và ít rung nhất.
   Gemini lỗi thì chỉ dùng điểm chấm.
5. Sắp cảnh: mở đầu bằng đoạn đẹp nhất, các đoạn giữa theo thứ tự quay, xen 2 ảnh chi tiết,
   cảnh giá trên 1 đoạn video sản phẩm rõ, cảnh cuối là ảnh đẹp nhất.
"""
from __future__ import annotations

import base64
import json
import os
import shutil
import subprocess
import time
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np
import requests

import gemini_quota

API = "https://generativelanguage.googleapis.com/v1beta/models"
W, H, FPS = 1080, 1920, 30
STAT_FPS = 5  # số khung/giây dùng để chấm điểm
HOOK_S, MID_S, PRICE_S, PHOTO_S = 2.2, 1.8, 1.8, 1.0
MAX_MIDDLES = 4  # Reels 15-20 giây: tới 4 đoạn giữa (trước 23/12 là 3, video ~13 giây)
MAX_ANALYSE_S = 180

MOMENTS_PROMPT = """This is a phone video of one handmade crochet product from a small shop: "{name}".
We are cutting a 15-20 second vertical Reel from it. List up to 10 of the best moments to use, each 1.5 to 4 seconds
long, with start and end in seconds (the video is {duration:.1f} seconds long).
Good moments: the whole product clearly visible and in focus, nice angles (turning it around, top view, side view),
the product worn or held so its size is clear, close-ups of the stitches or the colored trim, steady camera,
good light.
Bad moments: blurry or out of focus, shaky or fast camera moves, the product partly out of frame, a hand covering most
of it, too dark, a messy or distracting background, the camera pointing away from the product.
For each moment give:
- start, end: seconds
- kind: "full" (whole product clearly visible), "detail" (close-up of stitches or trim), "worn" (worn on a head
  or body), "hand" (held in hands to show it), or "other"
- whole_in_frame: true if the entire product, all of its edges, stays inside the frame for the whole moment
- quality: 1-10, how good this moment looks in an ad (10 = beautiful, sharp, steady)
- note: a few words on what is shown
Order the list from best to worst."""

MOMENTS_SCHEMA = {
    "type": "ARRAY",
    "items": {
        "type": "OBJECT",
        "properties": {
            "start": {"type": "NUMBER"}, "end": {"type": "NUMBER"},
            "kind": {"type": "STRING", "enum": ["full", "detail", "worn", "hand", "other"]},
            "whole_in_frame": {"type": "BOOLEAN"}, "quality": {"type": "INTEGER"}, "note": {"type": "STRING"},
        },
        "required": ["start", "end", "kind", "whole_in_frame", "quality", "note"],
    },
}


@dataclass
class Source:
    path: Path  # video đã chuẩn hoá 1080x1920
    duration: float
    sharp: np.ndarray = field(default_factory=lambda: np.zeros(0))
    motion: np.ndarray = field(default_factory=lambda: np.zeros(0))
    bright: np.ndarray = field(default_factory=lambda: np.zeros(0))
    moments: list = field(default_factory=list)


@dataclass
class Cut:
    src: Path
    start: float
    duration: float
    kind: str
    score: float
    note: str = ""
    whole: bool = False  # cả chiếc sản phẩm nằm trọn trong khung
    quality: int = 0  # điểm Gemini 1-10 (0 = đoạn chấm tự động)


def _run(cmd: list[str], timeout: int = 900) -> subprocess.CompletedProcess:
    res = subprocess.run(cmd, capture_output=True, timeout=timeout)
    if res.returncode != 0:
        raise RuntimeError(f"{cmd[0]} lỗi: {res.stderr.decode(errors='ignore')[-600:]}")
    return res


def probe(path: Path) -> dict:
    out = _run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                "stream=width,height,color_transfer,r_frame_rate:stream_side_data=rotation:format=duration",
                "-of", "json", str(path)], timeout=120).stdout
    data = json.loads(out)
    st = (data.get("streams") or [{}])[0]
    rot = 0
    for sd in st.get("side_data_list") or []:
        if "rotation" in sd:
            rot = int(sd["rotation"])
    return {"duration": float(data.get("format", {}).get("duration") or 0), "width": st.get("width"),
            "height": st.get("height"), "transfer": st.get("color_transfer") or "", "rotation": rot,
            "fps": st.get("r_frame_rate")}


def normalize(src: Path, out: Path) -> dict:
    """Đưa video về 1080x1920 dọc, 30 hình/giây, H.264 màu thường, không tiếng."""
    info = probe(src)
    chain = []
    if info["transfer"] in ("arib-std-b67", "smpte2084"):  # HDR (iPhone quay mặc định): chuyển về SDR
        tin = "arib-std-b67" if info["transfer"] == "arib-std-b67" else "smpte2084"
        chain += [f"zscale=tin={tin}:min=bt2020nc:pin=bt2020:t=linear:npl=203", "format=gbrpf32le",
                  "zscale=p=bt709", "tonemap=hable:desat=0", "zscale=t=bt709:m=bt709:r=tv"]
    chain += [f"scale={W}:{H}:force_original_aspect_ratio=increase", f"crop={W}:{H}", f"fps={FPS}",
              "format=yuv420p"]
    _run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-an", "-t", str(MAX_ANALYSE_S), "-vf", ",".join(chain),
          "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-movflags", "+faststart",
          "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", str(out)], timeout=1800)
    info["normalized"] = probe(out)
    return info


def measure(src: Source) -> None:
    """Chấm độ nét, độ rung, độ sáng cho từng khung (STAT_FPS khung/giây, ảnh xám 135x240)."""
    raw = _run(["ffmpeg", "-v", "error", "-i", str(src.path), "-vf", f"fps={STAT_FPS},scale=135:240,format=gray",
                "-f", "rawvideo", "-pix_fmt", "gray", "-"], timeout=900).stdout
    frames = np.frombuffer(raw, dtype=np.uint8).reshape(-1, 240, 135).astype(np.float32)
    lap = (frames[:, 1:-1, 1:-1] * 4 - frames[:, :-2, 1:-1] - frames[:, 2:, 1:-1]
           - frames[:, 1:-1, :-2] - frames[:, 1:-1, 2:])
    src.sharp = lap.reshape(len(frames), -1).var(axis=1)
    diff = np.abs(np.diff(frames, axis=0)).reshape(len(frames) - 1, -1).mean(axis=1) if len(frames) > 1 else np.zeros(0)
    src.motion = np.concatenate([[0.0], diff])
    src.bright = frames.reshape(len(frames), -1).mean(axis=1)


def window_score(src: Source, t0: float, t1: float) -> float:
    """0..1: nét (so với khúc nét nhất của video), ít rung, đủ sáng."""
    a, b = int(t0 * STAT_FPS), max(int(t0 * STAT_FPS) + 1, int(t1 * STAT_FPS))
    if a >= len(src.sharp):
        return 0.0
    ref = float(np.percentile(src.sharp, 90)) or 1.0
    sharp = min(1.0, float(np.mean(src.sharp[a:b])) / ref)
    worst = min(1.0, float(np.min(src.sharp[a:b])) / ref)  # 1 khung nhoè giữa đoạn cũng bị trừ
    calm = float(np.median(src.motion[1:])) if len(src.motion) > 2 else 1.0
    shake = float(np.mean(src.motion[a:b])) / max(calm * 2.5, 1.0)
    bright = float(np.mean(src.bright[a:b]))
    light = 1.0 if 45 <= bright <= 220 else 0.6
    return max(0.0, (0.6 * sharp + 0.4 * worst) * (1 - min(0.6, max(0.0, shake - 1) * 0.5)) * light)


def best_window(src: Source, t0: float, t1: float, length: float) -> tuple[float, float]:
    """Trượt cửa sổ dài `length` trong [t0, t1] (bước 0,2 giây), trả (điểm bắt đầu, điểm)."""
    t0, t1 = max(0.1, t0), min(src.duration - 0.1, t1)
    if t1 - t0 <= length:
        start = max(0.1, min(t0, src.duration - length - 0.1))
        return start, window_score(src, start, start + length)
    best = (t0, -1.0)
    t = t0
    while t + length <= t1 + 1e-6:
        s = window_score(src, t, t + length)
        if s > best[1]:
            best = (t, s)
        t += 0.2
    return best


def _proxy_bytes(src: Source, tmp: Path) -> bytes:
    small = tmp / f"{src.path.stem}_proxy.mp4"
    _run(["ffmpeg", "-v", "error", "-y", "-i", str(src.path), "-vf", "scale=360:640,fps=10", "-c:v", "libx264",
          "-preset", "veryfast", "-b:v", "350k", "-an", str(small)], timeout=600)
    return small.read_bytes()


def ask_moments(src: Source, name: str, tmp: Path) -> list[dict]:
    """Gemini xem video nhỏ và trả các đoạn đẹp nhất. Lỗi thì trả []."""
    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        return []
    data = _proxy_bytes(src, tmp)
    if len(data) > 14 * 1024 * 1024:
        print("Video quá dài để Gemini xem, chỉ dùng điểm chấm tự động.", flush=True)
        return []
    body = {"contents": [{"role": "user", "parts": [
        {"inline_data": {"mime_type": "video/mp4", "data": base64.b64encode(data).decode()}},
        {"text": MOMENTS_PROMPT.format(name=name, duration=src.duration)}]}],
        "generationConfig": {"responseMimeType": "application/json", "responseSchema": MOMENTS_SCHEMA}}
    for attempt in range(4):
        model = gemini_quota.text_model(attempt)
        if model is None:
            print("Gemini hết lượt miễn phí hôm nay, chỉ dùng điểm chấm tự động.", flush=True)
            return []
        try:
            resp = requests.post(f"{API}/{model}:generateContent", headers={"x-goog-api-key": key}, json=body,
                                 timeout=180)
            if gemini_quota.mark(model, resp.status_code, resp.text):
                continue
            if resp.status_code in (429, 500, 503) and attempt < 3:
                gemini_quota.note_busy(model)
                time.sleep(10)
                continue
            resp.raise_for_status()
            parts = resp.json()["candidates"][0]["content"]["parts"]
            moments = json.loads("".join(p.get("text", "") for p in parts))
            return [m for m in moments if 0 <= m["start"] < m["end"] <= src.duration + 0.5]
        except Exception as exc:  # Gemini lỗi: thử model kia, hết lượt thì bỏ qua
            print(f"Gemini xem video lỗi ({model}): {exc}", flush=True)
            if isinstance(exc, requests.exceptions.RequestException):
                gemini_quota.note_busy(model)
            time.sleep(5)
    return []


def _overlaps(c: Cut, chosen: list[Cut], gap: float = 0.3) -> bool:
    return any(c.src == o.src and c.start < o.start + o.duration + gap and o.start < c.start + c.duration + gap
               for o in chosen)


def plan_cuts(sources: list[Source]) -> tuple[Cut, list[Cut], Cut]:
    """Chọn (mở đầu, các đoạn giữa theo thứ tự quay, đoạn làm nền cho giá)."""
    cands: list[Cut] = []
    for src in sources:
        for m in src.moments:
            if m["end"] - m["start"] < 1.0 or m.get("quality", 0) < 4:
                continue
            start, heur = best_window(src, m["start"], m["end"], MID_S)
            if heur < 0.35:  # Gemini khen nhưng đo thấy nhoè/rung: bỏ
                continue
            cands.append(Cut(src.path, start, MID_S, m["kind"], 0.6 * m["quality"] / 10 + 0.4 * heur, m.get("note", ""),
                             bool(m.get("whole_in_frame")), int(m["quality"])))
    # Bổ sung (hoặc thay hẳn khi Gemini lỗi) bằng các khúc chấm điểm cao nhất
    for src in sources:
        t = 0.2
        while t + MID_S <= src.duration - 0.1:
            s = window_score(src, t, t + MID_S)
            cands.append(Cut(src.path, t, MID_S, "auto", 0.4 * s + (0.0 if src.moments else 0.2), "điểm chấm tự động"))
            t += 0.6
    cands.sort(key=lambda c: c.score, reverse=True)
    if not cands:
        raise RuntimeError("Không tìm được đoạn video dùng được")

    def take(pred) -> Cut | None:
        for c in cands:
            if pred(c) and not _overlaps(c, chosen):
                chosen.append(c)
                return c
        return None

    chosen: list[Cut] = []
    # Mở đầu: đoạn thấy trọn cả chiếc sản phẩm mà Gemini chấm cao nhất (khách nhìn là biết bán gì)
    showcase = sorted((c for c in cands if c.whole and c.kind in ("full", "worn", "hand")),
                      key=lambda c: (c.quality, c.score), reverse=True)
    hook = next((c for c in showcase if not _overlaps(c, chosen)), None)
    if hook:
        chosen.append(hook)
    hook = hook or take(lambda c: c.kind in ("full", "worn", "hand")) or take(lambda c: True)
    hook.duration = HOOK_S
    src = next(s for s in sources if s.path == hook.src)
    hook.start = min(hook.start, max(0.1, src.duration - HOOK_S - 0.1))
    price = (take(lambda c: c.whole and c.kind in ("full", "hand", "worn"))
             or take(lambda c: c.kind in ("full", "hand", "worn")) or take(lambda c: True))
    middles = []
    for kinds in (("detail",), ("worn", "full", "hand"), ("full", "hand", "detail", "worn", "other", "auto"),
                  ("detail", "full", "hand", "worn")):
        if len(middles) >= MAX_MIDDLES:
            break
        got = take(lambda c, k=kinds: c.kind in k and c.score >= 0.3)
        if got:
            middles.append(got)
    while len(middles) < 2:
        got = take(lambda c: True)
        if not got:
            break
        middles.append(got)
    middles.sort(key=lambda c: (str(c.src), c.start))
    return hook, middles, price


def prepare_sources(videos: list[tuple[str, bytes]], name: str, workdir: Path,
                    known: dict | None = None) -> tuple[list[Source], list[dict]]:
    """Chuẩn hoá video, chấm điểm, hỏi Gemini các đoạn đẹp. Trả (các nguồn, nhật ký)."""
    workdir.mkdir(parents=True, exist_ok=True)
    sources, log = [], []
    seen = set()
    for i, (fname, data) in enumerate(videos):
        if (fname, len(data)) in seen:  # file tải lên 2 lần
            continue
        seen.add((fname, len(data)))
        raw = workdir / f"raw_{i}{Path(fname).suffix.lower() or '.mov'}"
        raw.write_bytes(data)
        norm = workdir / f"v{i}.mp4"
        info = normalize(raw, norm)
        raw.unlink(missing_ok=True)
        src = Source(norm, info["normalized"]["duration"])
        measure(src)
        # Dựng lại Reels đã duyệt: dùng lại các đoạn Gemini đã chọn lần trước để ra đúng các cảnh cũ
        src.moments = known[fname] if known and fname in known else ask_moments(src, name, workdir)
        log.append({"file": fname, "info": {k: info[k] for k in ("duration", "width", "height", "transfer", "rotation", "fps")},
                    "moments": src.moments})
        print(f"Video {fname}: {src.duration:.1f}s, {info['width']}x{info['height']}, "
              f"{'HDR→SDR, ' if info['transfer'] in ('arib-std-b67', 'smpte2084') else ''}"
              f"Gemini chọn {len(src.moments)} đoạn", flush=True)
        sources.append(src)
    if not sources:
        raise RuntimeError("Không có video")
    return sources, log


def prepare(videos: list[tuple[str, bytes]], name: str, workdir: Path,
            known: dict | None = None) -> tuple[Cut, list[Cut], Cut, list[dict]]:
    """Chuẩn hoá video, chấm điểm, hỏi Gemini, chọn đoạn. Trả (mở đầu, đoạn giữa, đoạn giá, nhật ký)."""
    sources, log = prepare_sources(videos, name, workdir, known)
    hook, middles, price = plan_cuts(sources)
    for label, c in [("mở đầu", hook), *[(f"giữa {i + 1}", c) for i, c in enumerate(middles)], ("giá", price)]:
        print(f"  Đoạn {label}: {c.src.name} {c.start:.1f}-{c.start + c.duration:.1f}s ({c.kind}, "
              f"điểm {c.score:.2f}) {c.note}", flush=True)
    return hook, middles, price, log


FAST_HOOK_S, FAST_CUT_S = 1.6, 0.8  # video TikTok nhịp nhanh: cảnh mở đầu / mỗi cảnh cắt nhanh


def plan_fast(sources: list[Source], count: int = 6) -> tuple[Cut, list[Cut]]:
    """Video TikTok nhịp nhanh: (cảnh mở đầu 1,6 giây thấy trọn sản phẩm, tới `count` cảnh 0,8 giây).
    Mỗi đoạn Gemini chọn được chia làm 1-3 khúc (đoạn xoay túi dài cho nhiều góc), lấy khúc nét và ít rung nhất;
    cảnh giữa xen kẽ cận chi tiết với cảnh toàn để đổi nhịp nhìn."""
    cands: list[Cut] = []
    for src in sources:
        for m in src.moments:
            length = m["end"] - m["start"]
            if length < FAST_CUT_S or m.get("quality", 0) < 4:
                continue
            parts = max(1, min(3, int(length // 1.2)))
            for k in range(parts):
                a = m["start"] + k * length / parts
                start, heur = best_window(src, a, a + length / parts, FAST_CUT_S)
                if heur < 0.3:
                    continue
                cands.append(Cut(src.path, start, FAST_CUT_S, m["kind"], 0.6 * m["quality"] / 10 + 0.4 * heur,
                                 m.get("note", ""), bool(m.get("whole_in_frame")), int(m["quality"])))
        t = 0.2
        while t + FAST_CUT_S <= src.duration - 0.1:
            s = window_score(src, t, t + FAST_CUT_S)
            cands.append(Cut(src.path, t, FAST_CUT_S, "auto", 0.4 * s + (0.0 if src.moments else 0.2),
                             "điểm chấm tự động"))
            t += 0.8
    if not cands:
        raise RuntimeError("Không tìm được đoạn video dùng được")
    cands.sort(key=lambda c: c.score, reverse=True)
    chosen: list[Cut] = []
    by_path = {s.path: s for s in sources}
    showcase = [c for c in cands if c.whole and c.kind in ("full", "worn", "hand")] or \
        [c for c in cands if c.kind in ("full", "worn", "hand")] or cands
    best = max(showcase, key=lambda c: (c.quality, c.score))
    src = by_path[best.src]
    start, _ = best_window(src, best.start - 0.4, best.start + FAST_CUT_S + 0.4, FAST_HOOK_S)
    hook = Cut(best.src, start, FAST_HOOK_S, best.kind, best.score, best.note, best.whole, best.quality)
    chosen.append(hook)
    details = [c for c in cands if c.kind == "detail"]
    wides = [c for c in cands if c.kind in ("full", "worn", "hand", "other")]
    rest = [c for c in cands if c.kind == "auto"]
    middles: list[Cut] = []
    pools = [details, wides]
    turn = 0
    while len(middles) < count:
        got = None
        for pool in (pools[turn % 2], pools[(turn + 1) % 2], rest):
            got = next((c for c in pool if c.score >= 0.3 and not _overlaps(c, chosen, gap=0.2)), None)
            if got:
                break
        if not got:
            break
        chosen.append(got)
        middles.append(got)
        turn += 1
    return hook, middles


def contact_sheet(cuts: list[tuple[str, Cut]], out: Path) -> None:
    """Ảnh xem nhanh: khung giữa của từng đoạn đã chọn, kèm nhãn."""
    from PIL import Image, ImageDraw
    tiles = []
    for label, c in cuts:
        frame = out.with_suffix(f".{len(tiles)}.jpg")
        _run(["ffmpeg", "-v", "error", "-y", "-ss", f"{c.start + c.duration / 2:.2f}", "-i", str(c.src),
              "-frames:v", "1", "-vf", "scale=270:480", str(frame)], timeout=120)
        img = Image.open(frame).convert("RGB")
        ImageDraw.Draw(img).rectangle([0, 0, 270, 28], fill="black")
        ImageDraw.Draw(img).text((6, 7), f"{label} {c.start:.1f}s {c.kind}", fill="white")
        tiles.append(img)
        frame.unlink(missing_ok=True)
    sheet = Image.new("RGB", (270 * len(tiles), 480), "white")
    for i, t in enumerate(tiles):
        sheet.paste(t, (i * 270, 0))
    sheet.save(out, quality=85)


def wrap_hook(text: str, width: int = 16) -> str:
    """Câu mở đầu 1 dòng dài thì ngắt làm 2 dòng gần giữa câu để chữ được to."""
    if "\n" in text or len(text) <= width:
        return text
    words = text.split()
    best, cut = len(text), 1
    for i in range(1, len(words)):
        diff = abs(len(" ".join(words[:i])) - len(" ".join(words[i:])))
        if diff < best:
            best, cut = diff, i
    return " ".join(words[:cut]) + "\n" + " ".join(words[cut:])


def available() -> bool:
    return shutil.which("ffmpeg") is not None and shutil.which("ffprobe") is not None
