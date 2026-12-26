#!/usr/bin/env python3
"""Release sanity & integrity check for Partygames PWA."""
import argparse
import json
import re
import shutil
import subprocess
import sys
import zipfile
from collections import Counter

ALLOWED_MULTI_DEFS = {"render": 8}
HAS_NODE = shutil.which("node") is not None
STRUCTURAL_TAGS = [
    "html", "head", "body", "template", "dialog", "section",
    "nav", "header", "main", "div", "details", "ul", "ol", "table",
]
REQUIRED_SCRIPT_IDS = [
    "theme-preload",
    "collection-language-helpers",
    "release-history-helper",
    "partygames-health",
    "partygames-net",
    "schwimmen-game",
    "mia-engine",
    "mia-ui",
    "kniffeln-game",
    "perudo-game-module",
    "schach-game",
    "backgammon-game",
    "partygames-core",
]
JSON_ZIP_FILES = [
    "manifest.webmanifest",
    "hochstapler-begriffe.json",
    "i18n/en.json",
    "i18n/pd.json",
]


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

    # 1. Script tag balance & syntax
    opens = list(re.finditer(r'<script\b[^>]*>', html_text, re.I))
    closes = list(re.finditer(r'</script\s*>', html_text, re.I))
    script_bodies: list[str] = []
    if len(opens) != len(closes):
        errors.append(f"Unbalanced <script> tags: {len(opens)} open vs {len(closes)} close")
    else:
        for i, (mo, mc) in enumerate(zip(opens, closes)):
            if mc.start() < mo.end():
                errors.append(f"Misordered <script> pair #{i}")
                break
            body = html_text[mo.end():mc.start()]
            script_bodies.append(body)
            if body.strip() and HAS_NODE:
                chk = subprocess.run(["node", "--check"], input=body, text=True, capture_output=True)
                if chk.returncode != 0:
                    last_line = chk.stderr.strip().splitlines()[-1] if chk.stderr.strip() else "unknown"
                    errors.append(f"JS syntax error in script #{i}: {last_line}")

    # 2. Required script IDs present
    for sid in REQUIRED_SCRIPT_IDS:
        if f'id="{sid}"' not in html_text:
            errors.append(f'Missing required <script id="{sid}">')

    # 3. Structural HTML tag balance (outside <script> and <style>)
    no_script_style = re.sub(r'<(script|style)\b[^>]*>.*?</\1\s*>', '', html_text, flags=re.I | re.S)
    for tag in STRUCTURAL_TAGS:
        t_open = len(re.findall(rf'<{tag}\b[^>]*?(?<!/)>', no_script_style, re.I))
        t_close = len(re.findall(rf'</{tag}\s*>', no_script_style, re.I))
        if t_open != t_close:
            errors.append(f"Unbalanced <{tag}> tags: {t_open} open vs {t_close} close")

    # 4. Detect stray truncated '<' right before another tag (e.g. "foo<\n<script" or "foo<\n</body>")
    stray = re.search(r'<\s*\n\s*<(?!/!)', no_script_style)
    if stray:
        snippet = no_script_style[max(0, stray.start() - 30):stray.end() + 30].replace("\n", "\\n")
        errors.append(f"Stray unclosed '<' before tag: ...{snippet}...")

    # 5. Ensure no <script> sits inside an unclosed/open <template>
    for tm in re.finditer(r'<template\b[^>]*>.*?</template\s*>', html_text, flags=re.I | re.S):
        if re.search(r'<script\b', tm.group(0), re.I):
            errors.append("Found <script> inside <template> (will not execute)")

    # 6. Duplicate static HTML IDs
    stripped = re.sub(r'<(script|template)\b[^>]*>.*?</\1\s*>', '', html_text, flags=re.I | re.S)
    ids = re.findall(r'\bid="([^"]+)"', stripped)
    for elem_id, cnt in Counter(ids).items():
        if cnt > 1:
            errors.append(f'Duplicate static HTML id="{elem_id}" ({cnt} times)')

    # 7. Verify HTML inline event handlers resolve to exported/global functions
    all_js = "\n".join(script_bodies)
    handlers = re.findall(r'\b(on[a-z]+)=["\']([^"\']+)["\']', stripped, flags=re.I)
    called_fns: set[str] = set()
    for _ev, code_str in handlers:
        clean_h = re.sub(r"'[^']*'|\"[^\"]*\"", "", code_str)
        # Skip method calls like CollectionNav.back() or this.querySelectorAll()
        clean_h = re.sub(r'[A-Za-z_$][A-Za-z0-9_$]*\s*\.\s*[A-Za-z_$][A-Za-z0-9_$]*\s*\(', '(', clean_h)
        for fm in re.finditer(r'\b([A-Za-z_$][A-Za-z0-9_$]*)\s*\(', clean_h):
            fn = fm.group(1)
            if fn not in ("if", "for", "while", "switch", "return"):
                called_fns.add(fn)
    for fn in sorted(called_fns):
        found = (
            re.search(rf'window\.{re.escape(fn)}\s*=', all_js)
            or re.search(rf'Object\.assign\(window\s*,\s*\{{[^}}]*\b{re.escape(fn)}\b', all_js, flags=re.S)
            or re.search(rf'^\s*function\s+{re.escape(fn)}\s*\(', all_js, flags=re.M)
        )
        if not found:
            errors.append(f"Inline HTML handler calls '{fn}()', but no window/global export was found")

    if len(html_text) > 2_100_000:
        errors.append(f"index.html unexpectedly large ({len(html_text)} chars); check for duplicated blocks")
    elif len(html_text) > 1_900_000:
        print(f"WARN: index.html is getting large ({len(html_text)} chars); consider splitting modules into js/.", file=sys.stderr)

    fns = re.findall(r'\bfunction\s+([A-Za-z0-9_]+)\s*\(', html_text)
    for fn, cnt in Counter(fns).items():
        limit = ALLOWED_MULTI_DEFS.get(fn, 4)
        if cnt > limit:
            errors.append(f"Function {fn} appears {cnt} times (limit {limit})")


    # 8. SVG sprite integrity: every <use href="#..."> must match a <symbol id="...">
    symbols = set(re.findall(r'<symbol\b[^>]*\bid="([^"]+)"', html_text, flags=re.I))
    use_refs = set(re.findall(r'<use\b[^>]*\b(?:xlink:)?href="#([^"]+)"', html_text, flags=re.I))
    for ref in sorted(use_refs):
        if "${" in ref:
            continue
        if ref not in symbols:
            errors.append(f'SVG <use href="#{ref}"> has no matching <symbol id="{ref}">')

    # 9. Tab & Navigation parity: every [data-game-tab] has its aria-controls panel,
    #    and every <section id="XX-app"> is registered in CollectionHistory & CollectionGameNav
    for tm in re.finditer(r'<button\b[^>]*\bdata-game-tab="([^"]+)"[^>]*>', stripped, flags=re.I):
        tab_tag = tm.group(0)
        ctrl_m = re.search(r'\baria-controls="([^"]+)"', tab_tag, flags=re.I)
        if not ctrl_m:
            errors.append(f'Tab data-game-tab="{tm.group(1)}" missing aria-controls')
        elif f'id="{ctrl_m.group(1)}"' not in stripped:
            errors.append(f'Tab data-game-tab="{tm.group(1)}" references missing panel id="{ctrl_m.group(1)}"')

    app_sections = re.findall(r'<section\b[^>]*\bid="([a-z0-9]+)-app"', stripped, flags=re.I)
    for prefix in sorted(set(app_sections)):
        if f"{prefix}:'{prefix}-app'" not in all_js and f'{prefix}:"{prefix}-app"' not in all_js:
            errors.append(f'Game section #{prefix}-app missing in CollectionHistory apps map')
        if f"CollectionGameNav.{prefix}" not in all_js:
            errors.append(f'Game section #{prefix}-app missing CollectionGameNav.{prefix} registration')

    # 10. Diagnostics coverage: all online game snapshots must be wired into PartygamesNet
    net_m = re.search(r'<script\b[^>]*\bid="partygames-net"[^>]*>(.*?)</script\s*>', html_text, flags=re.I | re.S)
    net_js = net_m.group(1) if net_m else ""
    for snap_fn in ("swimOnlineSnapshot", "knOnlineSnapshot", "pkOnlineSnapshot", "chOnlineSnapshot", "bgOnlineSnapshot"):
        if f"window.{snap_fn}" not in all_js:
            errors.append(f"Missing global export window.{snap_fn}")
        if snap_fn not in net_js:
            errors.append(f"PartygamesNet diagnostics missing reference to {snap_fn}")

    # 11. Called helper functions must be defined in the same script (regression: removed motionControl())
    for tag in re.finditer(r'<script\b[^>]*>(.*?)</script\s*>', html_text, flags=re.I | re.S):
        body = tag.group(1)
        for helper in ("motionControl", "requestMotionPermission"):
            if re.search(rf'(?<![\w.$]){helper}\s*\(', body) and not re.search(rf'\b(?:async\s+)?function\s+{helper}\s*\(', body):
                errors.append(f"Script calls undefined helper {helper}()")

    return errors


def check_sw_sync(html_text: str, sw_text: str) -> list[str]:
    errors: list[str] = []
    ver_m = re.search(r'<meta\s+content="([^"]+)"\s+name="application-version"', html_text)
    sw_m = re.search(r'\bconst\s+RELEASE_HISTORY\s*=\s*\[\s*\{\s*"version"\s*:\s*"([^"]+)"', sw_text)
    if ver_m and sw_m and ver_m.group(1) != sw_m.group(1):
        errors.append(f"Version mismatch: index.html has {ver_m.group(1)}, sw.js has {sw_m.group(1)}")

    # Parse RELEASE_HISTORY JSON and validate de/en/pd + unique versions
    hist_m = re.search(r'\bconst\s+RELEASE_HISTORY\s*=\s*(\[.*?\]);', sw_text, flags=re.S)
    if not hist_m:
        errors.append("Missing RELEASE_HISTORY array in sw.js")
    else:
        try:
            history = json.loads(hist_m.group(1))
            seen_vers: set[str] = set()
            for idx, entry in enumerate(history):
                v = entry.get("version")
                if not isinstance(v, str) or not re.match(r'^\d+\.\d+\.\d+$', v):
                    errors.append(f"Invalid version in RELEASE_HISTORY[{idx}]: {v!r}")
                elif v in seen_vers:
                    errors.append(f"Duplicate version in RELEASE_HISTORY: {v}")
                else:
                    seen_vers.add(v)
                changes = entry.get("changes", {})
                for lang in ("de", "en", "pd"):
                    if not isinstance(changes.get(lang), list) or not changes[lang]:
                        errors.append(f"RELEASE_HISTORY[{v}] missing non-empty '{lang}' changes")
        except json.JSONDecodeError as exc:
            errors.append(f"RELEASE_HISTORY in sw.js is not valid JSON: {exc}")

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



def check_extended_quality(html_text: str, sw_text: str, zip_names: list[str] | None = None) -> list[str]:
    errors: list[str] = []

    # A. Regression guards for previously fixed runtime pitfalls
    bg_m = re.search(r'<script\b[^>]*id="backgammon-game"[^>]*>(.*?)</script>', html_text, re.S)
    if bg_m:
        bg_body = bg_m.group(1)
        if re.search(r'\bisTurn\b', bg_body):
            errors.append("Regression guard: stray 'isTurn' identifier in #backgammon-game")
        # Guard against using `precomputed` outside `bgEvaluatePracticeTurn` parameter scope
        for m_pre in re.finditer(r'\bprecomputed\b', bg_body):
            fn_start = bg_body.rfind("function ", 0, m_pre.start())
            fn_hdr = bg_body[fn_start:m_pre.start()] if fn_start != -1 else ""
            if "function bgEvaluatePracticeTurn" not in fn_hdr:
                errors.append("Regression guard: out-of-scope 'precomputed' identifier in #backgammon-game")

    for req_id in ["bg-stats-modal", "pg-stats-modal", "partygames-stats"]:
        if f'id="{req_id}"' not in html_text:
            errors.append(f"Missing statistics element/module: {req_id}")

    # B. Button wiring checks (data-bg, data-ch, data-kn, data-pk, data-pr)
    wiring_pairs = [
        ("data-bg", "backgammon-game"),
        ("data-ch", "schach-game"),
        ("data-kn", "kniffeln-game"),
        ("data-pk", None),
        ("data-pr", "perudo-game-module"),
    ]
    for attr, sid in wiring_pairs:
        vals = sorted(set(re.findall(rf'\b{re.escape(attr)}="([^"]+)"', html_text)))
        if not vals:
            continue
        if sid:
            sm = re.search(rf'<script\b[^>]*id="{re.escape(sid)}"[^>]*>(.*?)</script>', html_text, re.S)
            scope = sm.group(1) if sm else html_text
        else:
            pm = re.search(r'<script>\s*\(\(\)=>\{\s*\'use strict\';\s*const app=document\.getElementById\(\'pk-app\'\);(.*?)</script>', html_text, re.S)
            scope = pm.group(1) if pm else html_text
        for v in vals:
            if f"'{v}'" not in scope and f'"{v}"' not in scope:
                errors.append(f"Unwired button action {attr}=\"{v}\"")

    # C. Service Worker cache coverage for non-HTML local assets
    if sw_text and zip_names:
        for name in zip_names:
            if name in ("index.html", "sw.js", "assets/release_check.py", "assets/ui_test.py", "assets/ui_regression_test.py", "assets/backgammon_rules_test.py", "assets/tutorial_test.py", "Update-Anleitung.txt", "README.md"):
                continue
            leaf = name.split("/")[-1]
            if name not in sw_text and f"./{name}" not in sw_text and leaf not in sw_text:
                errors.append(f"Asset '{name}' not referenced in sw.js")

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
        sw_text = ""
        errs.append(f"Service worker file not found: {args.sw_path}")

    if args.zip_path:
        with zipfile.ZipFile(args.zip_path, "r") as zf:
            names = zf.namelist()
            for req in [
                "index.html", "sw.js", "manifest.webmanifest", "README.md",
                "assets/sh-fascist.webp", "assets/sh-liberal.webp", "assets/sh-roles.webp",
                "i18n/en.json", "i18n/pd.json",
            ]:
                if req not in names:
                    errs.append(f"ZIP missing {req}")
            for jf in JSON_ZIP_FILES:
                if jf in names:
                    try:
                        json.loads(zf.read(jf).decode("utf-8"))
                    except Exception as exc:
                        errs.append(f"Invalid JSON in ZIP entry {jf}: {exc}")
            if "index.html" in names:
                zip_html = zf.read("index.html").decode("utf-8")
                errs.extend(check_html(zip_html))
                if "sw.js" in names:
                    zip_sw = zf.read("sw.js").decode("utf-8")
                    errs.extend(check_sw_sync(zip_html, zip_sw))
                    if zip_html != html_text:
                        errs.append("ZIP index.html differs from the checked --html file")
                    if sw_text and zip_sw != sw_text:
                        errs.append("ZIP sw.js differs from the checked --sw file")

    zip_name_list: list[str] | None = None
    if args.zip_path:
        with zipfile.ZipFile(args.zip_path, "r") as zf_ext:
            zip_name_list = zf_ext.namelist()
    try:
        sw_for_ext = sw_text
    except NameError:
        sw_for_ext = ""
    errs.extend(check_extended_quality(html_text, sw_for_ext, zip_name_list))

    if errs:
        for e in errs:
            print("FAIL:", e, file=sys.stderr)
        return 1
    print("OK: Release integrity checks passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
