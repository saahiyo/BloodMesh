"""Build the offline-capable studio and its Cloudflare Pages assets."""
import base64
import shutil
from pathlib import Path

root = Path(__file__).resolve().parent
dist = root / "dist"
dist.mkdir(exist_ok=True)
html = (root / "studio.html").read_text(encoding="utf8")
html = html.replace("<!-- GENERATOR -->", (root / "generate.html").read_text(encoding="utf8"))
html = html.replace("/* GENERATOR_JS */", (root / "generate.js").read_text(encoding="utf8"))
media = {"WASM_DATA": "engine.wasm", "PHOTO_DATA": "sample.jpg"}
media.update({f"PHOTO{i}_DATA": f"photo{i}.jpg" for i in [1, 3, 5, 6]})
for token, name in media.items():
    assert html.count(token) == 1, token
    html = html.replace(token, base64.b64encode((root / name).read_bytes()).decode())

(dist / "index.html").write_text(html, encoding="utf8")
for asset in ("card.png", "icon.svg"):
    shutil.copyfile(root / "docs" / asset, dist / asset)
