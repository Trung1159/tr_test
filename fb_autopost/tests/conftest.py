import sys
from pathlib import Path

# Cho test import thẳng các module trong fb_autopost (autopost, fact_guard, reel...)
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
