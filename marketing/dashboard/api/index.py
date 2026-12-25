"""What Vercel runs: the same page server the Mac uses, with the live site's storage."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from dashboard import Page


class handler(Page):
    pass
