"""Sao chép 1 thư mục Drive công khai (đệ quy) về máy, bỏ qua thư mục/đuôi file không cần.

Dùng trong GitHub Actions để lấy mã nguồn thư viện style (Remotion) từ Drive mà
không kéo theo node_modules hay ảnh sản phẩm cũ.

    python drive_mirror.py <folder_id_hoặc_link> <thư_mục_đích> [--skip tên ...] [--skip-ext .png ...]
"""

import argparse
import sys
from pathlib import Path

import requests

import autopost

DEFAULT_SKIP = {"node_modules", ".remotion", "out", "build", "dist", ".git", ".cache"}
DEFAULT_SKIP_EXT = {".ds_store"}


def mirror(drive, folder_id: str, dest: Path, skip: set[str], skip_ext: set[str], depth: int = 0) -> int:
    count = 0
    dest.mkdir(parents=True, exist_ok=True)
    for item in drive.list_children(folder_id):
        name = item["name"].strip()
        if name.lower() in skip:
            print(f"{'  ' * depth}- bỏ qua {name}/")
            continue
        if item["mimeType"] == autopost.FOLDER_MIME:
            print(f"{'  ' * depth}{name}/")
            count += mirror(drive, item["id"], dest / name, skip, skip_ext, depth + 1)
            continue
        if Path(name).suffix.lower() in skip_ext or name.lower() in skip_ext:
            continue
        data = download(item)
        (dest / name).write_bytes(data)
        count += 1
    return count


def download(item: dict) -> bytes:
    for url in autopost.PublicDrive.DOWNLOAD_URLS:
        resp = requests.get(url.format(id=item["id"]), timeout=120)
        is_page = "text/html" in resp.headers.get("Content-Type", "") and b"accounts.google.com" in resp.content[:20000]
        if resp.status_code == 200 and not is_page:
            return resp.content
    raise RuntimeError(f"Không tải được '{item['name']}' ({item['id']}).")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("folder")
    ap.add_argument("dest", type=Path)
    ap.add_argument("--skip", nargs="*", default=[])
    ap.add_argument("--skip-ext", nargs="*", default=[])
    args = ap.parse_args()
    skip = DEFAULT_SKIP | {s.lower() for s in args.skip}
    skip_ext = DEFAULT_SKIP_EXT | {s.lower() for s in args.skip_ext}
    n = mirror(autopost.PublicDrive(), autopost.folder_id_from(args.folder), args.dest, skip, skip_ext)
    print(f"Đã tải {n} file vào {args.dest}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
