#!/usr/bin/env python3
"""Setzt die Teile aus web/teile/ zu einer einzigen Datei web/index.html zusammen."""
from pathlib import Path
w = Path(__file__).parent / "web"
(w / "index.html").write_text("".join(p.read_text() for p in sorted((w / "teile").iterdir())))
print("web/index.html gebaut,", (w / "index.html").stat().st_size, "Bytes")
