"""Dự phòng miễn phí khi các model Gemini hết lượt hoặc quá tải.

Thứ tự: Gemma (model mở của Google, dùng chung GEMINI_API_KEY nhưng hạn mức riêng)
→ Cloudflare Workers AI (dùng chung CLOUDFLARE_ACCOUNT_ID/CLOUDFLARE_API_TOKEN với ảnh nền,
10.000 neurons/ngày, mỗi lần viết caption tốn vài trăm).

Các model này không có chế độ trả JSON theo khuôn như Gemini, nên dặn khuôn trong lời nhắc,
rồi tự tách và kiểm tra JSON trong câu trả lời.
"""
from __future__ import annotations

import base64
import io
import json
import os
import re
import time

import requests
from PIL import Image

import gemini_quota

GEMINI_API = "https://generativelanguage.googleapis.com/v1beta/models"
GEMMA_FALLBACK = ["gemma-3-27b-it", "gemma-3-12b-it"]
CF_TEXT_MODELS = [
    "@cf/meta/llama-4-scout-17b-16e-instruct",
    "@cf/google/gemma-3-12b-it",
    "@cf/mistralai/mistral-small-3.1-24b-instruct",
]
CF_IMAGE_SIDE = 768
CF_MAX_IMAGES = 3

_KINDS = {"string": "chuỗi", "integer": "số nguyên", "number": "số", "boolean": "true/false", "array": "mảng",
          "object": "object"}


def _kind(spec: dict) -> str:
    t = str(spec.get("type", "string")).lower()
    if t == "array":
        return f"mảng {_KINDS.get(str(spec.get('items', {}).get('type', 'string')).lower(), 'chuỗi')}"
    return _KINDS.get(t, "chuỗi")


def describe(schema: dict) -> str:
    """Lời dặn trả về đúng 1 JSON object theo schema (nhận cả schema kiểu Claude lẫn kiểu Gemini)."""
    keys = ", ".join(f'"{k}" ({_kind(v)})' for k, v in schema["properties"].items())
    return ("ĐỊNH DẠNG TRẢ LỜI: chỉ trả về DUY NHẤT 1 JSON object hợp lệ, không markdown, không giải thích, "
            f"có đủ các khoá: {keys}. Xuống dòng trong chuỗi viết là \\n.")


def extract_json(text: str, schema: dict) -> str:
    """Tách JSON object đầu tiên trong câu trả lời, kiểm tra đủ khoá bắt buộc; trả về chuỗi JSON."""
    text = re.sub(r"^```(?:json)?\s*|\s*```$", "", (text or "").strip())
    start, end = text.find("{"), text.rfind("}")
    if start < 0 or end <= start:
        raise ValueError("không có JSON trong câu trả lời")
    try:
        data = json.loads(text[start:end + 1], strict=False)
    except json.JSONDecodeError:
        # model nhỏ hay viết thêm chữ hoặc JSON thứ hai sau object đầu ("Extra data"): lấy object đầu tiên
        data, _ = json.JSONDecoder(strict=False).raw_decode(text[start:])
    if not isinstance(data, dict):
        raise ValueError("JSON không phải object")
    missing = [k for k in schema.get("required", []) if k not in data]
    for k in list(missing):
        if _kind(schema["properties"].get(k, {})).startswith("mảng"):
            data[k] = []
            missing.remove(k)
    if missing:
        raise ValueError(f"thiếu khoá {missing}")
    for k, spec in schema["properties"].items():  # model nhỏ hay trả "false"/"8" dạng chuỗi
        t, v = str(spec.get("type", "")).lower(), data.get(k)
        if t == "boolean" and isinstance(v, str):
            data[k] = v.strip().lower() in ("true", "yes", "có", "1")
        elif t == "integer" and isinstance(v, str) and re.fullmatch(r"\s*-?\d+\s*", v):
            data[k] = int(v)
    return json.dumps(data, ensure_ascii=False)


def _small(b64: str, side: int) -> str:
    img = Image.open(io.BytesIO(base64.b64decode(b64))).convert("RGB")
    img.thumbnail((side, side))
    out = io.BytesIO()
    img.save(out, "JPEG", quality=82)
    return base64.b64encode(out.getvalue()).decode()


def gemma_models() -> list[str]:
    """Các model Gemma khoá này dùng được, model lớn trước."""
    try:
        resp = requests.get(f"{GEMINI_API}", headers={"x-goog-api-key": os.environ["GEMINI_API_KEY"]},
                            params={"pageSize": 1000}, timeout=30)
        names = [m["name"].removeprefix("models/") for m in resp.json().get("models", [])
                 if m["name"].removeprefix("models/").startswith("gemma-")
                 and "generateContent" in m.get("supportedGenerationMethods", [])]
    except (requests.exceptions.RequestException, ValueError, KeyError):
        names = []

    def size(name: str) -> float:
        m = re.search(r"-e?(\d+(?:\.\d+)?)b", name)
        return float(m.group(1)) if m else 0

    names = sorted(names, key=size, reverse=True) or GEMMA_FALLBACK
    return gemini_quota.usable([n for n in names if n not in gemini_quota.DAY_OUT][:2])


def write_gemma(images_b64: list[str], prompt: str, system: str, schema: dict, label: str = "caption") -> str | None:
    if not os.environ.get("GEMINI_API_KEY"):
        return None
    for model in gemma_models():
        with_images = True
        for attempt in range(3):
            parts = [{"text": f"{system}\n\n{describe(schema)}"}]
            if with_images:
                for number, data in enumerate(images_b64, start=1):
                    parts.append({"text": f"Ảnh {number}:"})
                    parts.append({"inline_data": {"mime_type": "image/jpeg", "data": data}})
            parts.append({"text": f"{prompt}\n\n{describe(schema)}"})
            body = {"contents": [{"role": "user", "parts": parts}],
                    "generationConfig": {"temperature": 0.8, "maxOutputTokens": 8192}}
            try:
                resp = requests.post(f"{GEMINI_API}/{model}:generateContent",
                                     headers={"x-goog-api-key": os.environ["GEMINI_API_KEY"]}, json=body, timeout=180)
            except requests.exceptions.RequestException as exc:
                print(f"Gemma '{model}' không phản hồi ({type(exc).__name__}), thử model khác.", flush=True)
                gemini_quota.note_busy(model)
                break
            if gemini_quota.mark(model, resp.status_code, resp.text):
                break
            if resp.status_code == 400 and with_images and images_b64:
                print(f"Gemma '{model}' không nhận ảnh ({resp.text[:160]}), thử chỉ gửi chữ.", flush=True)
                with_images = False
                continue
            if resp.status_code == 429 or resp.status_code >= 500:
                gemini_quota.note_busy(model)
                if gemini_quota.busy(model) or attempt:
                    print(f"Gemma '{model}' quá tải (HTTP {resp.status_code}), thử model khác.", flush=True)
                    break
                print(f"Gemma '{model}' tạm thời lỗi (HTTP {resp.status_code}), thử lại sau 10 giây.", flush=True)
                time.sleep(10)
                continue
            if resp.status_code >= 400:
                print(f"Gemma '{model}' lỗi HTTP {resp.status_code}: {resp.text[:200]}", flush=True)
                break
            try:
                cand = resp.json()["candidates"][0]
                text = "".join(p.get("text", "") for p in cand["content"]["parts"])
                out = extract_json(text, schema)
            except (KeyError, IndexError, ValueError) as exc:
                print(f"Gemma '{model}' trả lời chưa đúng khuôn ({exc}), thử lại.", flush=True)
                continue
            print(f"{label.capitalize()} do Gemma '{model}' viết (dự phòng miễn phí).", flush=True)
            return out
    return None


def _cf_ready() -> bool:
    return bool(os.environ.get("CLOUDFLARE_ACCOUNT_ID") and os.environ.get("CLOUDFLARE_API_TOKEN"))


def write_cloudflare(images_b64: list[str], prompt: str, system: str, schema: dict,
                     label: str = "caption") -> str | None:
    if not _cf_ready():
        return None
    account = os.environ["CLOUDFLARE_ACCOUNT_ID"].strip()
    headers = {"Authorization": f"Bearer {os.environ['CLOUDFLARE_API_TOKEN'].strip()}"}
    small = [_small(b, CF_IMAGE_SIDE) for b in images_b64[:CF_MAX_IMAGES]]
    for model in CF_TEXT_MODELS:
        with_images = bool(small)
        for attempt in range(3):
            if with_images:
                content: object = [{"type": "text", "text": f"{prompt}\n\n{describe(schema)}"}] + [
                    {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{b}"}} for b in small]
            else:
                content = f"{prompt}\n\n{describe(schema)}"
            body = {"messages": [{"role": "system", "content": f"{system}\n\n{describe(schema)}"},
                                 {"role": "user", "content": content}],
                    "max_tokens": 4096, "temperature": 0.8}
            try:
                resp = requests.post(f"https://api.cloudflare.com/client/v4/accounts/{account}/ai/run/{model}",
                                     headers=headers, json=body, timeout=180)
            except requests.exceptions.RequestException as exc:
                print(f"Cloudflare '{model}' không phản hồi ({type(exc).__name__}).", flush=True)
                continue
            text = resp.text
            if resp.status_code == 429 or (resp.status_code >= 400 and "neuron" in text.lower()
                                           and "limit" in text.lower()):
                print(f"Cloudflare Workers AI đã hết hạn mức miễn phí hôm nay ({text[:160]}).", flush=True)
                return None
            if resp.status_code in (401, 403):
                print(f"Cloudflare từ chối token (HTTP {resp.status_code}).", flush=True)
                return None
            if resp.status_code >= 400 and with_images:
                print(f"Cloudflare '{model}' không nhận ảnh (HTTP {resp.status_code}: {text[:160]}), thử chỉ gửi chữ.",
                      flush=True)
                with_images = False
                continue
            if resp.status_code >= 500:
                time.sleep(10)
                continue
            if resp.status_code >= 400:
                print(f"Cloudflare '{model}' lỗi HTTP {resp.status_code}: {text[:200]}", flush=True)
                break
            try:
                result = resp.json().get("result") or {}
                answer = result.get("response")
                if isinstance(answer, (dict, list)):
                    answer = json.dumps(answer, ensure_ascii=False)
                out = extract_json(str(answer or ""), schema)
            except ValueError as exc:
                print(f"Cloudflare '{model}' trả lời chưa đúng khuôn ({exc}), thử lại.", flush=True)
                continue
            print(f"{label.capitalize()} do Cloudflare '{model}' viết (dự phòng miễn phí).", flush=True)
            return out
    return None


def write_free(images_b64: list[str], prompt: str, system: str, schema: dict, label: str = "caption",
               cloudflare: bool = True) -> str:
    """Thử Gemma rồi Cloudflare; trả về chuỗi JSON hoặc báo lỗi nếu cả hai đều không được."""
    steps = [("Gemma", write_gemma)] + ([("Cloudflare", write_cloudflare)] if cloudflare else [])
    for name, fn in steps:
        print(f"Thử dự phòng miễn phí: {name}...", flush=True)
        if (out := fn(images_b64, prompt, system, schema, label)) is not None:
            return out
    raise RuntimeError("Gemini và các model dự phòng miễn phí đều không viết được")


def ask_image_json(data: bytes, prompt: str, schema: dict, side: int = 768) -> dict:
    """Hỏi về 1 ảnh (kiểm tra nền / ảnh ghép) bằng Gemma; trả về dict theo schema.

    Không dùng Cloudflare ở đây để không ăn vào hạn mức dành cho việc tạo ảnh nền.
    """
    img = Image.open(io.BytesIO(data)).convert("RGB")
    img.thumbnail((side, side))
    buf = io.BytesIO()
    img.save(buf, "JPEG", quality=88)
    b64 = base64.b64encode(buf.getvalue()).decode()
    system = "Bạn là người kiểm tra ảnh sản phẩm, trả lời ngắn gọn và trung thực theo đúng khuôn JSON."
    return json.loads(write_free([b64], prompt, system, schema, label="kết quả kiểm tra ảnh", cloudflare=False))
