"""Tải vài ảnh có giấy phép tự do từ Wikimedia Commons để chạy demo.

Ví dụ: python fb_autopost/demo_fetch.py "knitted beanie" "fb_autopost/demo/Nón len/01 - Nón len đan tay"
"""

import re
import sys
from pathlib import Path

import requests

API = "https://commons.wikimedia.org/w/api.php"
HEADERS = {"User-Agent": "fb-autopost-demo/1.0 (https://github.com/Trung1159/tr_test)"}


def main() -> int:
    query, out_dir = sys.argv[1], Path(sys.argv[2])
    count = int(sys.argv[3]) if len(sys.argv) > 3 else 3
    out_dir.mkdir(parents=True, exist_ok=True)

    resp = requests.get(API, headers=HEADERS, timeout=60, params={
        "action": "query", "format": "json", "generator": "search",
        "gsrsearch": f"{query} filetype:bitmap", "gsrnamespace": 6, "gsrlimit": 30,
        "prop": "imageinfo", "iiprop": "url|mime|extmetadata|size", "iiurlwidth": 1280,
    })
    pages = sorted(resp.json().get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 0))

    credits, saved = [], 0
    for page in pages:
        info = (page.get("imageinfo") or [{}])[0]
        if info.get("mime") != "image/jpeg" or info.get("width", 0) < 600:
            continue
        data = requests.get(info.get("thumburl") or info["url"], headers=HEADERS, timeout=120).content
        saved += 1
        (out_dir / f"{saved}.jpg").write_bytes(data)
        meta = info.get("extmetadata", {})
        artist = re.sub(r"<[^>]+>", "", meta.get("Artist", {}).get("value", "không rõ")).strip()
        license_name = meta.get("LicenseShortName", {}).get("value", "không rõ")
        credits.append(f"{saved}.jpg: {page['title']} - {artist} - {license_name} - {info.get('descriptionurl')}")
        print(credits[-1])
        if saved >= count:
            break

    (out_dir / "CREDITS.txt").write_text("\n".join(credits) + "\n", encoding="utf-8")
    if not saved:
        raise SystemExit("Không tải được ảnh nào.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
