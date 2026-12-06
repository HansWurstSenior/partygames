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


def extract_function_body(code: str, fn_name: str) -> str:
    m = re.search(rf'\bfunction\s+{re.escape(fn_name)}\s*\([^)]*\)\s*\{{', code)
    if not m:
        return ""
    depth = 1
    idx = m.end()
    quote = None
    while idx < len(code) and depth > 0:
        ch = code[idx]
        if quote:
            if ch == "\\" and idx + 1 < len(code):
                idx += 2
                continue
            if ch == quote:
                quote = None
        else:
            if ch in ("'", '"', "`"):
                quote = ch
            elif ch == "{":
                depth += 1
            elif ch == "}":
                depth -= 1
        idx += 1
    return re.sub(r"\s+", " ", code[m.start():idx]).strip()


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

    stripped = re.sub(r'<(script|template)\b[^>]*>.*?</\1\s*>', '', html_text, flags=re.I | re.S)
    ids = re.findall(r'\bid="([^"]+)"', stripped)
    for elem_id, cnt in Counter(ids).items():
        if cnt > 1:
            errors.append(f'Duplicate static HTML id="{elem_id}" ({cnt} times)')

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
                    last_line = chk.stderr.strip().splitlines()[-1] if chk.stderr.strip() else "unknown"
                    errors.append(f"JS syntax error in script #{i}: {last_line}")

    if len(html_text) > 1_800_000:
        errors.append(f"index.html unexpectedly large ({len(html_text)} chars); check for duplicated blocks")

    fns = re.findall(r'\bfunction\s+([A-Za-z0-9_]+)\s*\(', html_text)
    for fn, cnt in Counter(fns).items():
        limit = ALLOWED_MULTI_DEFS.get(fn, 4)
        if cnt > limit:
            errors.append(f"Function {fn} appears {cnt} times (limit {limit})")

    return errors


def check_sw_sync(html_text: str, sw_text: str) -> list[str]:
    errors: list[str] = []
    ver_m = re.search(r'<meta\s+content="([^"]+)"\s+name="application-version"', html_text)
    sw_m = re.search(r'\bconst\s+RELEASE_HISTORY\s*=\s*\[\s*\{\s*"version"\s*:\s*"([^"]+)"', sw_text)
    if ver_m and sw_m and ver_m.group(1) != sw_m.group(1):
        errors.append(f"Version mismatch: index.html has {ver_m.group(1)}, sw.js has {sw_m.group(1)}")

    html_parser = extract_function_body(html_text, "parseExtra")
    sw_parser = extract_function_body(sw_text, "parseExtra")
    if html_parser and sw_parser and html_parser != sw_parser:
        errors.append("parseExtra() implementation differs between index.html and sw.js")

    if HAS_NODE:
        chk = subprocess.run(["node", "--check"], input=sw_text, text=True, capture_output=True)
        if chk.returncode != 0:
            last_line = chk.stderr.strip().splitlines()[-1] if chk.stderr.strip() else "unknown"
            errors.append(f"JS syntax error in sw.js: {last_line}")

    return errors


def main() -> int:
    parser = argparse.ArgumentParser(description="Verify Partygames release build.")
    parser.add_argument("--zip", dest="zip_path", help="Optional release ZIP to inspect")
    parser.add_argument("--html", dest="html_path", default="index.html", help="Path to index.html")
    parser.add_argument("--sw", dest="sw_path", default="sw.js", help="Path to sw.js")
    args = parser.parse_args()

    if not HAS_NODE:
        print("INFO: 'node' not found in PATH; running static syntax & structure checks only.")

    with open(args.html_path, "r", encoding="utf-8") as f:
        html_text = f.read()

    errs = check_html(html_text)
    try:
        with open(args.sw_path, "r", encoding="utf-8") as f:
            sw_text = f.read()
        errs.extend(check_sw_sync(html_text, sw_text))
    except FileNotFoundError:
        pass

    if args.zip_path:
        with zipfile.ZipFile(args.zip_path, "r") as zf:
            names = zf.namelist()
            for req in ["index.html", "sw.js", "manifest.webmanifest", "README.md", "assets/sh-fascist.webp", "assets/sh-liberal.webp", "assets/sh-roles.webp", "i18n/en.json", "i18n/pd.json"]:
                if req not in names:
                    errs.append(f"ZIP missing {req}")
            if "index.html" in names:
                zip_html = zf.read("index.html").decode("utf-8")
                errs.extend(check_html(zip_html))
                if "sw.js" in names:
                    zip_sw = zf.read("sw.js").decode("utf-8")
                    errs.extend(check_sw_sync(zip_html, zip_sw))

    if errs:
        for e in errs:
            print("FAIL:", e, file=sys.stderr)
        return 1
    print("OK: Release integrity checks passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
