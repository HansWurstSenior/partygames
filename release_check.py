#!/usr/bin/env python3
"""Release sanity & integrity check for Partygames PWA."""
import argparse
import re
import shutil
import subprocess
import sys
import zipfile
from collections import Counter

ALLOWED_MULTI_DEFS = {"render": 8}
HAS_NODE = shutil.which("node") is not None

def check_html(html_text: str) -> list[str]:
    errors: list[str] = []
    ver_m = re.search(r'<meta\s+content="([^"]+)"\s+name="application-version"', html_text)
    if not ver_m:
        errors.append("Missing application-version meta tag")
        ver = ""
    else:
        ver = ver_m.group(1)

    if ver and f"<title>Partygames {ver} " not in html_text:
        errors.append(f"Title does not match version {ver}")
    if ver and f'id="collection-version-label">v{ver} ' not in html_text:
        errors.append(f"Version label does not match version {ver}")

    opens = list(re.finditer(r'<script\b[^>]*>', html_text, re.I))
    closes = list(re.finditer(r'</script\s*>', html_text, re.I))
    if len(opens) != len(closes):
        errors.append(f"Unbalanced <script> tags: {len(opens)} open vs {len(closes)} close")
    else:
        for i, (mo, mc) in enumerate(zip(opens, closes)):
            if mc.start() < mo.end():
                errors.append(f"Misordered <script> pair #{i}")
                break
            body = html_text[mo.end():mc.start()]
            if body.strip() and HAS_NODE:
                chk = subprocess.run(["node", "--check"], input=body, text=True, capture_output=True)
                if chk.returncode != 0:
                    errors.append(f"JS syntax error in script #{i}: {chk.stderr.strip().splitlines()[-1] if chk.stderr.strip() else 'unknown'}")

    if len(html_text) > 1_800_000:
        errors.append(f"index.html unexpectedly large ({len(html_text)} chars); check for duplicated blocks")

    fns = re.findall(r'\bfunction\s+([A-Za-z0-9_]+)\s*\(', html_text)
    for fn, cnt in Counter(fns).items():
        limit = ALLOWED_MULTI_DEFS.get(fn, 4)
        if cnt > limit:
            errors.append(f"Function {fn} appears {cnt} times (limit {limit})")

    return errors

def main() -> int:
    parser = argparse.ArgumentParser(description="Verify Partygames release build.")
    parser.add_argument("--zip", dest="zip_path", help="Optional release ZIP to inspect")
    parser.add_argument("--html", dest="html_path", default="index.html", help="Path to index.html")
    args = parser.parse_args()

    with open(args.html_path, "r", encoding="utf-8") as f:
        html_text = f.read()

    errs = check_html(html_text)
    if args.zip_path:
        with zipfile.ZipFile(args.zip_path, "r") as zf:
            names = zf.namelist()
            for req in ["index.html", "sw.js", "manifest.webmanifest", "README.md"]:
                if req not in names:
                    errs.append(f"ZIP missing {req}")
            if "index.html" in names:
                zip_html = zf.read("index.html").decode("utf-8")
                errs.extend(check_html(zip_html))

    if errs:
        for e in errs:
            print("FAIL:", e, file=sys.stderr)
        return 1
    print("OK: Release integrity checks passed.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
