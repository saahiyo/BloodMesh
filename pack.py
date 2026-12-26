"""Build the offline-capable studio and its Cloudflare Pages assets."""
import base64
import hashlib
import shutil
import urllib.request
from pathlib import Path

WASM_VERSION = "v0.4.0"
WASM_URL = (
    f"https://github.com/saahiyo/BloodMesh/releases/download/{WASM_VERSION}/engine.wasm"
)
WASM_SHA256 = "48c23b3a6b7afd4913a8f843f6897c9accb2f479c466daaa79dfefe77c083a00"


def ensure_wasm(root: Path) -> None:
    wasm = root / "engine.wasm"
    if wasm.exists():
        return
    print(f"Downloading engine.wasm ({WASM_VERSION})...")
    with urllib.request.urlopen(WASM_URL) as resp:
        data = resp.read()
    digest = hashlib.sha256(data).hexdigest()
    if digest != WASM_SHA256:
        raise ValueError(
            f"SHA-256 mismatch for engine.wasm: expected {WASM_SHA256}, got {digest}"
        )
    wasm.write_bytes(data)


root = Path(__file__).resolve().parent
ensure_wasm(root)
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
