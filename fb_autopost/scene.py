"""Ảnh ghép nền: túi thật (tách nền bằng rembg) đặt lên khung cảnh flat-lay do AI tạo.

Nguyên tắc giữ chân thật:
- Chiếc túi là ảnh thật, không bị AI vẽ lại. Chỉ cắt viền 1px để bỏ quầng sáng của nền cũ.
- Nền chụp từ trên xuống (flat-lay), khớp góc chụp ảnh sản phẩm của shop.
- Đồ trang trí chỉ nằm ở mép ảnh, xa túi, để khách không đoán sai kích thước túi.
- Bóng đổ theo hướng sáng của nền; hạt ảnh phủ đều cả bức để túi và nền liền nhau.
"""
from __future__ import annotations

import base64
import io
import json
import os
import random
import re
import time
from datetime import date

import numpy as np
import requests
from PIL import Image, ImageFilter, ImageOps

import free_ai
import gemini_quota

API = "https://generativelanguage.googleapis.com/v1beta/models"
SIZE = (1080, 1350)

SURFACES = {
    "everyday": [
        ("a light natural oak wooden table with visible fine grain",
         "a few dried white flowers, a small ceramic cup of latte, a pair of tortoiseshell sunglasses"),
        ("a soft beige linen tablecloth with gentle natural wrinkles",
         "a sprig of eucalyptus, a small open notebook with a pencil, a few loose cotton threads"),
        ("a warm cream knitted blanket texture",
         "two balls of yarn in muted colors, a wooden crochet hook, a small dried flower bouquet"),
        ("a pale terrazzo stone surface",
         "a glass of iced tea, a small potted succulent, a folded silk scarf"),
        ("a white rattan woven tray texture on a pale wooden floor",
         "a straw sun hat brim, a few seashells, a small bottle of perfume"),
    ],
    "noel": [
        ("a warm white knitted wool blanket",
         "pine branches, small red Christmas ornaments, a strand of warm fairy lights, a few pine cones"),
        ("a rustic light wooden table",
         "a small wrapped gift box with red ribbon, cinnamon sticks, dried orange slices, a sprig of pine"),
        ("a soft cream linen cloth",
         "a small red and white candy cane, a few golden star ornaments, a sprig of pine"),
    ],
    "tet": [
        ("a light wooden table with a soft red silk cloth partly visible at one edge",
         "a small branch of yellow apricot blossoms, a few mandarin oranges with leaves, a red silk ribbon"),
        ("a cream linen cloth",
         "pink peach blossom branches at the corners, a small plate of candied fruits, a red silk tassel"),
        ("a pale bamboo mat texture",
         "a pot of tea with a small cup, kumquat leaves, gold and red Tet decorations at the corners"),
    ],
}

PROMPT = """Photorealistic top-down flat lay photo, shot straight from directly above.
Surface: {surface}.
Decorations: {props}, arranged as a loose border frame around the edges and corners of the photo, partly cropped by the frame.
Large empty copy space in the middle: the center of the photo is plain empty surface with nothing on it.
Soft natural window daylight from the upper left, soft realistic shadows, warm cozy mood, high detail, real camera photo.
No bag, no handbag, no purse, no people, no hands, no text, no letters, no logo, no watermark."""

CHECK_PROMPT = """Look at this background photo. A product will be placed in its middle. Answer in JSON:
- center_empty: true if the middle area (central 40% of the width and central 40% of the height) is mostly plain surface. Small items or edges of decorations reaching slightly into it are fine; answer false only if a large object sits in the middle.
- has_bag: true if any bag, handbag or purse appears anywhere.
- has_text: true if any readable text, letters, logo or watermark appears.
- top_down: true if the photo is shot from directly above (flat-lay)."""


COMPOSITE_PROMPT = """This photo shows a real handmade crochet bag that was cut out from another photo and placed on a
flat lay background. Judge ONLY how the bag cutout looks. Answer in JSON:
- cut_edge: true if part of the bag is missing or ends in an unnatural straight line (the original photo cropped it).
- leftover_background: true if patches of the original photo's background (white/grey cloth, floor, table) or ragged
  white/grey fringes remain attached to the bag's outline.
- angle_mismatch: true if the bag is clearly shot from the side or at a steep 3/4 angle (you look into its open top
  or see its underside), so it does not look like it lies flat on the surface seen from above.
- problem: one short sentence describing the main problem, or "" if none."""


# Nón: nền chụp ngang tầm (hơi chếch từ trên), vì ảnh nón thật thường chụp từ phía trước, đặt lên nền
# nhìn thẳng từ trên xuống sẽ trông như dán. Túi giữ nền flat-lay như cũ.
HAT_PROMPT = """Photorealistic product photography scene, eye-level front view from a slightly high angle (about 20 degrees
above the surface), like a real camera photo on a tabletop.
Surface: {surface}, filling the lower half of the photo.
Background: softly out of focus, warm and clean.
Decorations: {props}, placed only near the far left and right edges and partly cropped by the frame.
Large empty spot in the middle of the surface where a product will be placed: nothing in the center of the photo.
Soft natural window daylight from the left, soft realistic shadows, warm cozy mood, high detail.
No hat, no cap, no sun hat, no headwear, no bag, no people, no hands, no mannequin, no text, no letters, no logo,
no watermark."""

HAT_CHECK_PROMPT = """Look at this background photo. A crochet hat will be placed in its middle. Answer in JSON:
- center_empty: true if the middle area (central 60% of the width and central 50% of the height) is mostly plain surface or blurred background. Small edges of decorations reaching slightly into it are fine; answer false if a cup, mug, gift box or any object bigger than a small ornament sits in that area.
- has_bag: true if any hat, cap, headwear, bag or purse appears anywhere.
- has_text: true if any readable text, letters, logo or watermark appears.
- top_down: true if the photo looks like a front or slightly high tabletop view with a visible surface (not straight from above)."""

HAT_COMPOSITE_PROMPT = """This photo shows a real handmade crochet hat that was cut out from another photo and placed on
a tabletop background. Judge ONLY how the hat cutout looks. Answer in JSON:
- cut_edge: true if part of the hat is missing or ends in an unnatural straight line (the original photo cropped it).
- leftover_background: true if patches of the original photo's background (white/grey cloth, floor, table, a person)
  or ragged white/grey fringes remain attached to the hat's outline.
- angle_mismatch: true if the hat's perspective clearly does not match the surface (for example it is seen straight from
  above or from below while the table is seen from the front), so it looks pasted on or floating.
- problem: one short sentence describing the main problem, or "" if none."""

# Nón chụp từ trên xuống (đặt nằm trên mặt vải, như ảnh nón của shop): dùng nền flat-lay giống túi,
# vì đặt nón nhìn từ trên lên nền chụp ngang sẽ trông như ảnh dán.
HAT_FLAT_PROMPT = PROMPT.replace("No bag, no handbag, no purse,",
                                 "No hat, no cap, no sun hat, no headwear, no bag, no handbag, no purse,")
assert HAT_FLAT_PROMPT != PROMPT
HAT_FLAT_CHECK_PROMPT = (CHECK_PROMPT.replace("A product will be placed", "A crochet hat will be placed")
                         .replace("(central 40% of the width and central 40% of the height) is mostly plain surface. "
                                  "Small items or edges of decorations reaching slightly into it are fine; answer false "
                                  "only if a large object sits in the middle.",
                                  "(central 65% of the width and central 60% of the height) is mostly plain surface. "
                                  "Small edges of decorations reaching slightly into it are fine; answer false if a cup, "
                                  "mug, gift box or any object bigger than a small ornament sits in that area.")
                         .replace("- has_bag: true if any bag, handbag or purse appears anywhere.",
                                  "- has_bag: true if any hat, cap, headwear, bag, purse, basket or woven straw item "
                                  "appears anywhere, even partly cut off at an edge or corner."))
HAT_FLAT_COMPOSITE_PROMPT = """This photo shows a real handmade crochet hat that was cut out from another photo and placed on
a flat lay background seen from directly above. Judge ONLY how the hat cutout looks. Answer in JSON:
- cut_edge: true if part of the hat is missing or ends in an unnatural straight line (the original photo cropped it).
- leftover_background: true if patches of the original photo's background (pink/white/grey cloth, floor, table) or
  ragged fringes remain attached to the hat's outline.
- angle_mismatch: true if the hat is clearly photographed from the front or side (standing up, seen at eye level), so
  it does not look like it lies flat on the surface seen from above.
- problem: one short sentence describing the main problem, or "" if none."""

SUBJECTS = {
    "bag": {"prompt": None, "check": None, "composite": None, "y": 0.50, "fit": (0.62, 0.56), "drop": "\x00"},
    "hat": {"prompt": HAT_PROMPT, "check": HAT_CHECK_PROMPT, "composite": HAT_COMPOSITE_PROMPT, "y": 0.56,
            "fit": (0.60, 0.46), "drop": "hat"},
    "hat_flat": {"prompt": HAT_FLAT_PROMPT, "check": HAT_FLAT_CHECK_PROMPT, "composite": HAT_FLAT_COMPOSITE_PROMPT,
                 "y": 0.50, "fit": (0.64, 0.58), "drop": "hat"},
}

# Ảnh nón của shop chụp từ trên xuống ("flat"); đổi thành "front" nếu sau này chụp nón đặt đứng, nhìn ngang.
# autopost đặt lại theo "hat_view" trong config.json.
HAT_VIEW = "flat"


def subject_for(category: str) -> str:
    """Danh mục Drive → loại sản phẩm cho ảnh ghép nền ("Nón" → nón, còn lại → túi)."""
    c = (category or "").lower()
    if "nón" in c or "mũ" in c or "hat" in c:
        return "hat" if HAT_VIEW == "front" else "hat_flat"
    return "bag"


def theme_for(day: date) -> str:
    """Noel từ 1/12 đến 26/12; Tết từ 27/12 đến 15/2; còn lại là nền thường ngày."""
    if day.month == 12 and day.day <= 26:
        return "noel"
    if (day.month == 12 and day.day > 26) or day.month == 1 or (day.month == 2 and day.day <= 15):
        return "tet"
    return "everyday"


def _key() -> str:
    # Khoá riêng cho tạo ảnh (project Google có bật thanh toán) để caption vẫn dùng khoá miễn phí
    key = os.environ.get("GEMINI_IMAGE_API_KEY") or os.environ.get("GEMINI_API_KEY")
    if not key:
        raise RuntimeError("Chưa có GEMINI_API_KEY")
    return key


def image_models() -> list[str]:
    """Model Gemini tạo được ảnh mà khoá này dùng được, ưu tiên bản Flash (nhanh, rẻ)."""
    preferred = [m for m in [os.environ.get("GEMINI_IMAGE_MODEL")] if m]
    try:
        resp = requests.get(API, headers={"x-goog-api-key": _key()}, params={"pageSize": 1000}, timeout=30)
        names = [m["name"].removeprefix("models/") for m in resp.json().get("models", [])
                 if "generateContent" in m.get("supportedGenerationMethods", [])]
    except (requests.RequestException, ValueError):
        names = []
    found = [n for n in names if "image" in n and "imagen" not in n and "tts" not in n]
    found = sorted(found, key=lambda n: ("flash" not in n, [-int(x) for x in re.findall(r"\d+", n)][:3]))
    return list(dict.fromkeys(preferred + found)) or ["gemini-2.5-flash-image"]


class QuotaError(RuntimeError):
    """Khoá Gemini không còn (hoặc không có) hạn mức tạo ảnh: dừng ngay, không thử lại."""


def _generate(model: str, prompt: str) -> bytes:
    body = {"contents": [{"role": "user", "parts": [{"text": prompt}]}],
            "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": "4:5"}}}
    for attempt in range(3):
        resp = requests.post(f"{API}/{model}:generateContent", headers={"x-goog-api-key": _key()},
                             json=body, timeout=120)
        if resp.status_code == 400 and "imageConfig" in body["generationConfig"] and "image" in resp.text.lower():
            body["generationConfig"].pop("imageConfig")  # model cũ chưa nhận tỉ lệ khung: tự cắt 4:5 sau
            continue
        if resp.status_code == 429 and re.search(r"quota|limit", resp.text, re.I) and \
                re.search(r"limit: 0|free_tier|billing|per day|PerDay", resp.text, re.I):
            raise QuotaError(f"{model}: hết hạn mức tạo ảnh ({resp.text[:300]})")
        if resp.status_code in (429, 500, 503) and attempt < 2:
            time.sleep(15 * (attempt + 1))
            continue
        data = resp.json()
        if resp.status_code >= 400:
            raise RuntimeError(f"{model}: HTTP {resp.status_code} {data.get('error', {}).get('message', '')[:200]}")
        for cand in data.get("candidates") or []:
            for part in cand.get("content", {}).get("parts", []):
                inline = part.get("inlineData") or part.get("inline_data")
                if inline and inline.get("data"):
                    return base64.b64decode(inline["data"])
        raise RuntimeError(f"{model}: không trả về ảnh ({data.get('promptFeedback') or 'không rõ'})")
    raise RuntimeError(f"{model}: lỗi tạm thời nhiều lần")


CF_MODEL = "@cf/black-forest-labs/flux-1-schnell"


def cloudflare_ready() -> bool:
    return bool(os.environ.get("CLOUDFLARE_ACCOUNT_ID") and os.environ.get("CLOUDFLARE_API_TOKEN"))


def _cloudflare(prompt: str) -> bytes:
    """Tạo ảnh bằng FLUX.1 schnell trên Cloudflare Workers AI (gói miễn phí 10.000 neuron/ngày)."""
    url = (f"https://api.cloudflare.com/client/v4/accounts/{os.environ['CLOUDFLARE_ACCOUNT_ID'].strip()}"
           f"/ai/run/{os.environ.get('CLOUDFLARE_IMAGE_MODEL', CF_MODEL)}")
    headers = {"Authorization": f"Bearer {os.environ['CLOUDFLARE_API_TOKEN'].strip()}"}
    # Tên tham số số bước khác nhau giữa các bản tài liệu: thử lần lượt, cuối cùng chỉ gửi prompt
    # FLUX schnell vẽ đẹp ở 4 bước (mức chuẩn của bản schnell); 8 bước tốn gần gấp đôi neurons
    bodies = [{"prompt": prompt, "steps": 4}, {"prompt": prompt, "num_steps": 4}, {"prompt": prompt}]
    last = ""
    for body in bodies:
        for attempt in range(3):
            resp = requests.post(url, headers=headers, json=body, timeout=120)
            if resp.status_code in (429, 500, 502, 503) and attempt < 2:
                time.sleep(10 * (attempt + 1))
                continue
            break
        if resp.status_code in (401, 403):
            raise QuotaError(f"Cloudflare từ chối token/Account ID (HTTP {resp.status_code}): {resp.text[:200]}")
        try:
            data = resp.json()
        except ValueError:
            data = {}
        if resp.status_code == 200 and data.get("success", True):
            result = data.get("result", data)
            image = result.get("image") if isinstance(result, dict) else None
            if image:
                return base64.b64decode(image)
        last = f"HTTP {resp.status_code} {resp.text[:300]}"
        if resp.status_code == 429 or "neuron" in resp.text.lower() and "limit" in resp.text.lower():
            raise QuotaError(f"Cloudflare hết hạn mức hôm nay: {last}")
    raise RuntimeError(f"Cloudflare không trả về ảnh: {last}")


def _to_portrait(data: bytes) -> bytes:
    """FLUX trả ảnh vuông: cắt giữa thành khung 4:5."""
    img = Image.open(io.BytesIO(data)).convert("RGB")
    out = io.BytesIO()
    ImageOps.fit(img, (img.height * 4 // 5, img.height), Image.LANCZOS).save(out, "JPEG", quality=95)
    return out.getvalue()


def generators() -> list[tuple[str, object]]:
    """Nguồn tạo nền theo thứ tự ưu tiên: Cloudflare (miễn phí) rồi Gemini (cần khoá có thanh toán)."""
    gens = []
    if cloudflare_ready():
        gens.append(("cloudflare flux-1-schnell", lambda prompt: _to_portrait(_cloudflare(prompt))))
    if os.environ.get("GEMINI_IMAGE_API_KEY") or not gens:
        for model in image_models()[:3]:
            gens.append((model, lambda prompt, m=model: _generate(m, prompt)))
    return gens


def _ask_gemini(data: bytes, prompt: str, schema: dict, side: int = 768) -> dict:
    """Hỏi Gemini về 1 ảnh; Gemini hết lượt / lỗi thì hỏi Gemma (dự phòng miễn phí, cùng khoá)."""
    try:
        return _ask_gemini_only(data, prompt, schema, side)
    except Exception as exc:  # noqa: BLE001 - lỗi gì cũng thử dự phòng; dự phòng lỗi nữa thì bên gọi tự xử lý
        print(f"Gemini không kiểm tra được ảnh ({exc}); hỏi Gemma.", flush=True)
        return free_ai.ask_image_json(data, prompt, schema, side)


def _ask_gemini_only(data: bytes, prompt: str, schema: dict, side: int = 768) -> dict:
    """Hỏi Gemini (khoá miễn phí, model chữ) về 1 ảnh, trả JSON theo schema. Thử lại khi máy chủ bận."""
    small = Image.open(io.BytesIO(data)).convert("RGB")
    small.thumbnail((side, side))
    buf = io.BytesIO()
    small.save(buf, "JPEG", quality=88)
    body = {"contents": [{"role": "user", "parts": [
        {"inline_data": {"mime_type": "image/jpeg", "data": base64.b64encode(buf.getvalue()).decode()}},
        {"text": prompt}]}],
        "generationConfig": {"responseMimeType": "application/json", "responseSchema": schema}}
    for attempt in range(4):
        model = gemini_quota.text_model(attempt)
        if model is None:
            raise RuntimeError("Gemini hết lượt miễn phí hôm nay")
        try:  # soát ảnh chỉ trả vài chữ JSON: quá 45 giây là máy chủ đang nghẽn, đổi model
            resp = requests.post(f"{API}/{model}:generateContent",
                                 headers={"x-goog-api-key": os.environ.get("GEMINI_API_KEY") or _key()},
                                 json=body, timeout=45)
        except requests.exceptions.RequestException as exc:
            gemini_quota.note_busy(model)
            if attempt < 3:
                print(f"Gemini '{model}' không phản hồi khi soát ảnh ({type(exc).__name__}), thử model khác.",
                      flush=True)
                continue
            raise
        if gemini_quota.mark(model, resp.status_code, resp.text):
            continue
        if resp.status_code in (429, 500, 503) and attempt < 3:
            gemini_quota.note_busy(model)
            time.sleep(4)
            continue
        resp.raise_for_status()
        parts = resp.json()["candidates"][0]["content"]["parts"]
        return json.loads("".join(p.get("text", "") for p in parts))
    raise RuntimeError("Gemini không trả lời")


def check_background(data: bytes, subject: str = "bag") -> dict:
    """Nhờ Gemini xem nền: giữa ảnh trống chưa, có túi/chữ không, có đúng góc từ trên xuống không."""
    keys = ("center_empty", "has_bag", "has_text", "top_down")
    schema = {"type": "OBJECT", "properties": {k: {"type": "BOOLEAN"} for k in keys}, "required": list(keys)}
    return _ask_gemini(data, SUBJECTS[subject]["check"] or CHECK_PROMPT, schema)


OTHER_PRODUCT_LINE = """
- other_product: true if, besides the one product described above, another hat, cap, bag, purse, basket or woven
  straw item is visible anywhere in the photo, even partly cut off at an edge or corner (it looks like a second
  product for sale)."""


def check_composite(data: bytes, subject: str = "bag") -> dict:
    """Nhờ Gemini xem ảnh đã ghép: túi có bị cắt mép, dính nền cũ, chụp nghiêng lệch với nền, hay trên nền
    lẫn một món hàng khác (nón/túi/giỏ ở góc ảnh) không."""
    keys = ("cut_edge", "leftover_background", "angle_mismatch", "other_product")
    schema = {"type": "OBJECT",
              "properties": {**{k: {"type": "BOOLEAN"} for k in keys}, "problem": {"type": "STRING"}},
              "required": [*keys, "problem"]}
    prompt = (SUBJECTS[subject]["composite"] or COMPOSITE_PROMPT).replace(
        "\n- problem:", OTHER_PRODUCT_LINE + "\n- problem:", 1)
    verdict = _ask_gemini(data, prompt, schema, side=1024)
    verdict["ok"] = not any(verdict.get(k) for k in keys)
    return verdict


def make_background(theme: str, rng: random.Random, tries: int = 3, subject: str = "bag",
                    strict: bool = False) -> tuple[bytes, str]:
    """Tạo 1 nền đạt yêu cầu (giữa trống, không túi, không chữ, từ trên xuống). Trả (ảnh, mô tả).

    strict=True (vẽ nền cất vào kho): chỉ nhận nền đã kiểm tra và đạt hẳn, không dùng nền gần đạt.
    """
    gens = generators()
    print(f"Nguồn tạo nền: {', '.join(name for name, _ in gens)}", flush=True)
    last = "không rõ"
    fallback = None  # nền không có túi/chữ nhưng giữa chưa thật trống: dùng nếu không có nền tốt hơn
    drop = SUBJECTS[subject]["drop"]  # bỏ đồ trang trí trùng loại sản phẩm (vd nón rơm khi ghép nón)
    options = [(surf, ", ".join(p for p in props.split(", ") if drop not in p)) for surf, props in SURFACES[theme]]
    rng.shuffle(options)
    for i in range(tries):
        surface, props = options[i % len(options)]
        prompt = (SUBJECTS[subject]["prompt"] or PROMPT).format(surface=surface, props=props)
        for n, (name, gen) in enumerate(gens):
            try:
                t0 = time.time()
                data = gen(prompt)
                print(f"Đã tạo nền bằng {name} ({time.time() - t0:.0f}s)", flush=True)
            except QuotaError as exc:
                last = str(exc)
                print(f"Tạo nền bằng {name}: {last}", flush=True)
                if n == len(gens) - 1:
                    raise
                continue
            except Exception as exc:
                last = str(exc)
                print(f"Tạo nền bằng {name} lỗi: {last}", flush=True)
                continue
            try:
                verdict = check_background(data, subject)
            except Exception as exc:  # không kiểm tra được thì vẫn dùng, ghép xong còn duyệt bằng mắt
                if strict:
                    raise RuntimeError(f"không kiểm tra được nền ({exc}), không cất vào kho")
                print(f"Không kiểm tra được nền ({exc}), vẫn dùng.", flush=True)
                return data, f"{theme}: {surface} ({name}, chưa kiểm tra)"
            if verdict.get("center_empty") and not verdict.get("has_bag") and not verdict.get("has_text") \
                    and verdict.get("top_down", True):
                return data, f"{theme}: {surface} ({name})"
            if not verdict.get("has_bag") and not verdict.get("has_text") and fallback is None:
                fallback = (data, f"{theme}: {surface} ({name}, giữa chưa thật trống)")
            last = f"nền chưa đạt {verdict}"
            print(f"Nền {name} chưa đạt ({verdict}), tạo lại.", flush=True)
            break
    if fallback and not strict:
        print("Dùng nền gần đạt nhất (không có túi/chữ).", flush=True)
        return fallback
    raise RuntimeError(f"Không tạo được nền đạt yêu cầu: {last}")

def _clean_edge(cut: Image.Image) -> Image.Image:
    """Bỏ quầng màu nền cũ ở viền (co mặt nạ 1px, làm mềm nhẹ). Không đụng tới phần trong của túi."""
    alpha = cut.getchannel("A").filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    out = cut.copy()
    out.putalpha(alpha)
    return out


def compose(cut: Image.Image, background: bytes, size: tuple[int, int] = SIZE, seed: int = 0,
            subject: str = "bag") -> bytes:
    """Đặt túi (RGBA đã tách nền) vào giữa nền, bóng đổ xuống dưới-phải theo ánh sáng từ trên-trái."""
    w, h = size
    bg = ImageOps.fit(Image.open(io.BytesIO(background)).convert("RGB"), size, Image.LANCZOS)
    obj = _clean_edge(cut)
    fw, fh = SUBJECTS[subject]["fit"]
    fit = min(w * fw / obj.width, h * fh / obj.height)
    obj = obj.resize((max(1, int(obj.width * fit)), max(1, int(obj.height * fit))), Image.LANCZOS)
    x, y = (w - obj.width) // 2, int(h * SUBJECTS[subject]["y"] - obj.height / 2)
    alpha = obj.getchannel("A")

    def layer(offset: tuple[int, int], blur: float, strength: float) -> np.ndarray:
        canvas = Image.new("L", size, 0)
        canvas.paste(alpha, (x + offset[0], y + offset[1]))
        return np.asarray(canvas.filter(ImageFilter.GaussianBlur(blur)), dtype=np.float32) / 255 * strength

    # Bóng: sát chân (tiếp xúc) + bóng mềm rộng. Nhân vào nền để giữ vân gỗ/vải bên dưới bóng.
    if subject == "hat":  # nón đặt trên mặt bàn nhìn ngang: bóng tiếp xúc sát dưới vành + bóng mềm lệch phải
        shade = 1 - np.clip(layer((3, 12), 7, 0.42) + layer((26, 20), 30, 0.26), 0, 0.6)
    else:
        shade = 1 - np.clip(layer((5, 7), 5, 0.38) + layer((22, 30), 32, 0.30), 0, 0.6)
    base = np.asarray(bg, dtype=np.float32) * shade[..., None]
    out = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), "RGB")
    out.paste(obj, (x, y), obj)

    # Hạt ảnh rất nhẹ phủ cả bức để túi và nền như cùng 1 lần chụp (không đổi màu túi)
    grain = np.random.default_rng(seed).normal(0, 2.2, (h, w, 1))
    final = np.clip(np.asarray(out, dtype=np.float32) + grain, 0, 255).astype(np.uint8)
    buf = io.BytesIO()
    Image.fromarray(final, "RGB").save(buf, "JPEG", quality=92)
    return buf.getvalue()


def cutouts(products: list[bytes]) -> list:
    """Tách nền tối đa 4 ảnh. Ảnh có hàng chạm mép ảnh gốc (bị khung cắt) bị bỏ: ghép ra sẽ cụt vành nón
    hoặc dây đeo bị cắt ngang (lỗi bài 20/12, 22/12). Không còn ảnh nào thì báo lỗi, bài đăng không có ảnh ghép."""
    import studio
    good, touching, last_err = [], [], None
    for data in products[:4]:
        try:
            src_size = ImageOps.exif_transpose(Image.open(io.BytesIO(data))).size
            # Vùng hàng lấy từ 2 model như ảnh nền trơn: cách 1 model + lấp lỗ/xoá lòng quai từng xoá mất miếng da
            # trắng ở 2 đầu quai túi đỏ nắp lon (bài 30/12, đầu quai như bị đứt). 2 model lệch nhau (ảnh khó)
            # thì dùng lại cách cũ: lấp sọc len trắng bị xoá nhầm, xoá nền cũ kẹt trong lòng quai.
            try:
                cut = studio.cutout(data, robust=True)
            except Exception:
                cut = studio.cutout(data, fill_holes=True)
            scale = min(1600 / max(src_size), 1)
            studio.check_mask(cut, (int(src_size[0] * scale), int(src_size[1] * scale)))
        except Exception as exc:
            last_err = exc
            continue
        (touching if cut.info.get("touches") else good).append(cut)
    if not good and not touching:
        raise ValueError(f"không tách được nền ảnh sản phẩm: {last_err}")
    if not good:
        raise ValueError("ảnh gốc nào cũng có hàng chạm mép khung, ảnh ghép sẽ bị cắt mép")
    return good


def pick_cutout(products: list[bytes]):
    """Ảnh tách nền tốt nhất theo thứ tự ưu tiên (giữ cho code cũ)."""
    return cutouts(products)[0]


def _compose_checked(cuts: list, background: bytes, label: str, seed: int, subject: str,
                     problems: list[str], trusted: bool = False) -> tuple[bytes, str] | None:
    """Ghép từng ảnh gốc lên 1 nền và nhờ AI soát; trả ảnh đạt đầu tiên, hoặc None nếu không ảnh nào đạt.
    trusted=True: người đã duyệt đúng ảnh ghép này (dựng lại y như cũ), không hỏi AI nữa."""
    for n, cut in enumerate(cuts):
        out = compose(cut, background, seed=seed, subject=subject)
        if trusted:
            return out, label
        try:
            verdict = check_composite(out, subject)
        except Exception as exc:  # không soát được thì KHÔNG đăng ảnh ghép chưa ai xem (dễ trông như ảnh dán)
            problems.append(f"không soát được ảnh ghép ({exc})")
            print(f"Không soát được ảnh ghép ({exc}), bỏ ảnh ghép này.", flush=True)
            return None
        if verdict["ok"]:
            return out, label + (f", ảnh gốc thứ {n + 1}" if n else "")
        problems.append(verdict.get("problem") or str(verdict))
        print(f"Ảnh ghép từ ảnh gốc thứ {n + 1} ({label}) chưa đạt: {problems[-1]}", flush=True)
        if verdict.get("other_product"):
            print("Nền này lẫn món hàng khác, bỏ nền (thử ảnh gốc khác cũng vậy).", flush=True)
            return None
    return None


def scene_image(product: bytes | list[bytes], theme: str, seed: int = 0, subject: str = "bag",
                backgrounds: list[tuple[bytes, str, str]] | None = None, keep=None,
                info: dict | None = None, trusted: bool = False) -> tuple[bytes, str]:
    """Ảnh ghép hoàn chỉnh từ ảnh sản phẩm thật (1 ảnh hoặc danh sách ảnh ưu tiên). Trả (JPEG, mô tả nền).

    - backgrounds: nền có sẵn trong kho [(ảnh, mô tả, khoá)], thử trước, không tốn lượt vẽ nền.
    - Kho không có / không nền nào ghép đạt: vẽ nền mới; keep(nền, mô tả) → khoá để cất nền mới vào kho.
    - info: nhận khoá của nền đã dùng (info["key"]) để đánh dấu đã dùng.
    Mỗi ảnh ghép được AI soát lại (cắt mép, dính nền cũ, chụp nghiêng). Ảnh gốc nào không đạt thì thử
    ảnh gốc khác trên cùng nền. Không ảnh nào đạt thì báo lỗi để bỏ qua.
    """
    cuts = cutouts(product if isinstance(product, list) else [product])[:3]
    problems: list[str] = []
    for background, label, key in backgrounds or []:
        if (got := _compose_checked(cuts, background, label, seed, subject, problems, trusted)) is not None:
            if info is not None:
                info["key"] = key
            return got
        if problems and problems[-1].startswith("không soát được"):
            raise RuntimeError(problems[-1])  # AI đang lỗi: thử nền khác cũng không soát được
    background, label = make_background(theme, random.Random(seed), subject=subject)
    key = None
    if keep:
        try:
            key = keep(background, label)
        except Exception as exc:
            print(f"Không cất được nền mới vào kho: {exc}", flush=True)
    if (got := _compose_checked(cuts, background, label, seed, subject, problems)) is not None:
        if info is not None:
            info["key"] = key
        return got
    raise RuntimeError("ảnh gốc chưa ghép đẹp được: " + " | ".join(problems))
