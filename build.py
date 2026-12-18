"""Bundle the offline explorer using only the Python standard library."""
from base64 import b64encode
import json
from pathlib import Path

root = Path(__file__).resolve().parent
data = {name: json.loads((root / (name + ".json")).read_text())
        for name in ("examples/input", "schema/input", "schema/snapshot", "schema/fields")}
data["sample"] = (root / "examples/check.py").read_text()
page = (root / "page.html.in").read_text()
for name in ("theme.css", "model.js", "app.js"):
    page = page.replace("@@" + name + "@@", (root / name).read_text())
page = page.replace("@@font@@", b64encode((root / "plex.woff2").read_bytes()).decode())
page = page.replace("@@bundle@@", json.dumps(data, ensure_ascii=True).replace("<", r"\u003c"))
(root / "index.html").write_text(page)
