# Security Policy

## Reporting a Vulnerability

Please report security issues privately through GitHub's [Private Vulnerability Reporting](https://github.com/saahiyo/BloodMesh/security/advisories/new) instead of opening a public issue.

## Scope & Design Notes

- **Local-only execution:** Images dropped into the browser studio are processed entirely client-side inside a Web Worker; no photos are uploaded to a server.
- **FFI / WebAssembly boundary:** `package.blood` declares `ffi: Ffi { symbols: ["step", "generate"] }` solely to export the two pure WebAssembly functions called by the browser UI (`step` in `engine.blood` and `generate` in `generate.blood`). They operate only on caller-provided integer buffers with no filesystem, process, or network access.
- **Prebuilt WebAssembly binary:** `engine.wasm` is not committed to git. It is published as a GitHub Release asset with a SHA-256 checksum verified automatically by `pack.py`, and can be rebuilt from source using Blood 0.0.21.
