"""Workflow fb-daily-post.yml khớp với autopost.py: công cụ nào chọn được cũng có lệnh chạy và cờ dòng lệnh."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WF = (ROOT.parent / ".github" / "workflows" / "fb-daily-post.yml").read_text(encoding="utf-8")
SRC = (ROOT / "autopost.py").read_text(encoding="utf-8")


def test_moi_cong_cu_deu_co_lenh_chay():
    options = re.search(r'options: \[(.*?)\]', WF).group(1)
    tools = [t.strip().strip('"') for t in options.split(",")]
    handled = set(re.findall(r'inputs\.tool \}\}" = "(\w+)"', WF))
    missing = [t for t in tools if t != "none" and t not in handled]
    assert not missing, f"công cụ chọn được nhưng workflow không chạy gì: {missing}"


def test_moi_co_trong_workflow_deu_co_trong_autopost():
    flags = set(re.findall(r"autopost\.py (--[\w-]+)", WF))
    missing = [f for f in flags if f'"{f}"' not in SRC]
    assert not missing, f"workflow gọi cờ autopost.py không có: {missing}"
