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
from pathlib import Path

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
    "hochstapler-game",
    "werwolf-game",
    "secret-hitler-game",
    "meiern-engine",
    "meiern-game",
    "kniffeln-game",
    "perudo-game",
    "pokern-game",
    "schach-game",
    "backgammon-game",
    "partygames-core",
]
EXTERNAL_GAME_FILES = (
    "js/backgammon-game.js",
    "js/schwimmen-game.js",
    "js/kniffeln-game.js",
    "js/pokern-game.js",
    "js/schach-game.js",
    "js/hochstapler-game.js",
    "js/werwolf-game.js",
    "js/secret-hitler-game.js",
    "js/meiern-engine.js",
    "js/meiern-game.js",
    "js/perudo-game.js",
)
JSON_ZIP_FILES = [
    "manifest.webmanifest",
    "hochstapler-begriffe.json",
    "i18n/en.json",
    "i18n/pd.json",
]
NON_SHELL_FILES = {
    "index.html",
    "sw.js",
    "hochstapler-begriffe.json",
    "assets/release_check.py",
    "assets/ui_test.py",
    "assets/ui_regression_test.py",
    "assets/backgammon_rules_test.py",
    "assets/tutorial_test.py",
    "Update-Anleitung.txt",
    "README.md",
}


def extract_meta_version(html_text: str) -> str:
    """Extract application-version meta content regardless of attribute order."""
    for tag_m in re.finditer(r'<meta\b[^>]*>', html_text, re.I):
        tag = tag_m.group(0)
        if re.search(r'\bname\s*=\s*["\']application-version["\']', tag, re.I):
            cm = re.search(r'\bcontent\s*=\s*["\']([^"\']+)["\']', tag, re.I)
            if cm:
                return cm.group(1).strip()
    return ""


def extract_function_body(code: str, fn_name: str) -> str:
    """Extract a JS function body handling strings, templates, and comments."""
    m = re.search(rf'\b(?:async\s+)?function\s+{re.escape(fn_name)}\s*\([^)]*\)\s*\{{', code)
    if not m:
        return ""
    depth = 1
    idx = m.end()
    n = len(code)
    state = "code"
    while idx < n and depth > 0:
        ch = code[idx]
        nxt = code[idx + 1] if idx + 1 < n else ""
        if state == "code":
            if ch == "/" and nxt == "/":
                state = "line"
                idx += 2
                continue
            if ch == "/" and nxt == "*":
                state = "block"
                idx += 2
                continue
            if ch == "'":
                state = "sq"
            elif ch == '"':
                state = "dq"
            elif ch == "`":
                state = "bt"
            elif ch == "{":
                depth += 1
            elif ch == "}":
                depth -= 1
        elif state == "line":
            if ch == "\n":
                state = "code"
        elif state == "block":
            if ch == "*" and nxt == "/":
                state = "code"
                idx += 2
                continue
        elif state == "sq":
            if ch == "\\" and idx + 1 < n:
                idx += 2
                continue
            if ch == "'":
                state = "code"
        elif state == "dq":
            if ch == "\\" and idx + 1 < n:
                idx += 2
                continue
            if ch == '"':
                state = "code"
        elif state == "bt":
            if ch == "\\" and idx + 1 < n:
                idx += 2
                continue
            if ch == "`":
                state = "code"
        idx += 1
    return re.sub(r"\s+", " ", code[m.start():idx]).strip()


def find_script_by_id(html_text: str, script_id: str) -> str:
    m = re.search(rf'<script\b[^>]*\bid="{re.escape(script_id)}"[^>]*>(.*?)</script\s*>', html_text, re.I | re.S)
    return m.group(1) if m else ""


def find_poker_script(html_text: str) -> str:
    for m in re.finditer(r'<script\b[^>]*>(.*?)</script\s*>', html_text, re.I | re.S):
        body = m.group(1)
        if "window.openPokern" in body and "PK_ROOM_PREFIX" in body:
            return body
    return ""


def parse_sw_shell_entries(sw_text: str) -> set[str]:
    m = re.search(r'\bconst\s+SHELL\s*=\s*\[(.*?)\];', sw_text, re.S)
    if not m:
        return set()
    raw = re.sub(r'//[^\n]*', '', m.group(1))
    entries = set()
    for s in re.findall(r"['\"]([^'\"]+)['\"]", raw):
        norm = s.strip()
        if norm.startswith("./"):
            norm = norm[2:]
        entries.add(norm)
    return entries


def format_node_error(stderr: str) -> str:
    lines = [ln.strip() for ln in stderr.strip().splitlines() if ln.strip()]
    if not lines:
        return "unknown"
    for ln in lines:
        if any(tok in ln for tok in ("SyntaxError:", "ReferenceError:", "TypeError:", "Error:")):
            loc = next((x for x in lines if "[stdin]:" in x or ".js:" in x), "")
            return f"{ln} ({loc})" if loc and loc not in ln else ln
    return lines[0]


def check_html(html_text: str, external_js: dict[str, str] | None = None) -> list[str]:
    errors: list[str] = []
    ver = extract_meta_version(html_text)
    if not ver:
        errors.append("Missing application-version meta tag")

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
                    last_line = format_node_error(chk.stderr)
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

    # 4. Detect stray truncated '<' right before another tag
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
    all_js = "\n".join(script_bodies + list((external_js or {}).values()))
    handlers = re.findall(r'\b(on[a-z]+)=["\']([^"\']+)["\']', stripped, flags=re.I)
    called_fns: set[str] = set()
    for _ev, code_str in handlers:
        clean_h = re.sub(r"'[^']*'|\"[^\"]*\"", "", code_str)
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

    # 8. SVG sprite integrity
    symbols = set(re.findall(r'<symbol\b[^>]*\bid="([^"]+)"', html_text, flags=re.I))
    use_refs = set(re.findall(r'<use\b[^>]*\b(?:xlink:)?href="#([^"]+)"', html_text, flags=re.I))
    for ref in sorted(use_refs):
        if "${" in ref:
            continue
        if ref not in symbols:
            errors.append(f'SVG <use href="#{ref}"> has no matching <symbol id="{ref}">')

    # 9. Tab & Navigation parity
    for tm in re.finditer(r'<button\b[^>]*\bdata-game-tab="([^"]+)"[^>]*>', stripped, flags=re.I):
        tab_tag = tm.group(0)
        ctrl_m = re.search(r'\baria-controls="([^"]+)"', tab_tag, flags=re.I)
        if not ctrl_m:
            errors.append(f'Tab data-game-tab="{tm.group(1)}" missing aria-controls')
        elif f'id="{ctrl_m.group(1)}"' not in stripped:
            errors.append(f'Tab data-game-tab="{tm.group(1)}" references missing panel id="{ctrl_m.group(1)}"')

    nav_js = ""
    for sb in script_bodies:
        if "class CollectionHistory" in sb:
            nav_js = sb
            break
    if nav_js:
        for dlg_id in sorted(set(re.findall(r'<dialog\b[^>]*\bid="([^"]+)"', stripped, flags=re.I))):
            if f"'{dlg_id}'" not in nav_js and f'"{dlg_id}"' not in nav_js:
                errors.append(f'Dialog #{dlg_id} missing from CollectionNav.within()')

    app_sections = re.findall(r'<section\b[^>]*\bid="([a-z0-9]+)-app"', stripped, flags=re.I)
    for prefix in sorted(set(app_sections)):
        if f"{prefix}:'{prefix}-app'" not in all_js and f'{prefix}:"{prefix}-app"' not in all_js:
            errors.append(f'Game section #{prefix}-app missing in CollectionHistory apps map')
        if f"CollectionGameNav.{prefix}" not in all_js:
            errors.append(f'Game section #{prefix}-app missing CollectionGameNav.{prefix} registration')

    # 10. Diagnostics coverage & online protocol/prefix parity
    net_js = find_script_by_id(html_text, "partygames-net")
    for snap_fn in ("swimOnlineSnapshot", "knOnlineSnapshot", "pkOnlineSnapshot", "chOnlineSnapshot", "bgOnlineSnapshot"):
        if f"window.{snap_fn}" not in all_js:
            errors.append(f"Missing global export window.{snap_fn}")
        if snap_fn not in net_js:
            errors.append(f"PartygamesNet diagnostics missing reference to {snap_fn}")

    kp_m = re.search(r'\bconst\s+KNOWN_PREFIXES\s*=\s*\[(.*?)\];', net_js, re.S)
    known_prefixes = set(re.findall(r"['\"]([^'\"]+)['\"]", kp_m.group(1))) if kp_m else set()
    bg_mod_js = find_script_by_id(html_text, "backgammon-game") or (external_js or {}).get("js/backgammon-game.js", "")
    swim_mod_js = find_script_by_id(html_text, "schwimmen-game") or (external_js or {}).get("js/schwimmen-game.js", "")
    kn_mod_js = find_script_by_id(html_text, "kniffeln-game") or (external_js or {}).get("js/kniffeln-game.js", "")
    pk_mod_js = find_script_by_id(html_text, "pokern-game") or find_poker_script(html_text) or (external_js or {}).get("js/pokern-game.js", "")
    ch_mod_js = find_script_by_id(html_text, "schach-game") or (external_js or {}).get("js/schach-game.js", "")
    module_specs = [
        ("schwimmen", swim_mod_js, "ROOM_PREFIX", "ONLINE_PROTOCOL"),
        ("kniffeln", kn_mod_js, "KN_ROOM_PREFIX", "KN_PROTOCOL"),
        ("pokern", pk_mod_js, "PK_ROOM_PREFIX", "PK_PROTOCOL"),
        ("schach", ch_mod_js, "CH_ROOM_PREFIX", "CH_PROTOCOL"),
        ("backgammon", bg_mod_js, "BG_ROOM_PREFIX", "BG_PROTOCOL"),
    ]
    diag_proto_m = re.search(r'\bconst\s+diagProtocol\s*=([^;\n]+);', net_js)
    diag_proto_expr = diag_proto_m.group(1) if diag_proto_m else ""
    for game_name, mod_js, pref_const, proto_const in module_specs:
        pm = re.search(rf'\bconst\s+{pref_const}\s*=\s*[\'"]([^\'"]+)[\'"]', mod_js)
        if pm and pm.group(1) not in known_prefixes:
            errors.append(f"KNOWN_PREFIXES in #partygames-net missing {game_name} prefix '{pm.group(1)}'")
        pr_m = re.search(rf'\bconst\s+{proto_const}\s*=\s*(\d+)', mod_js)
        if pr_m and game_name != "schwimmen" and diag_proto_expr and pr_m.group(1) not in diag_proto_expr:
            errors.append(f"diagProtocol in #partygames-net missing {game_name} protocol {pr_m.group(1)}")

    # 11. Called helper functions must be defined in the same script
    for tag in re.finditer(r'<script\b[^>]*>(.*?)</script\s*>', html_text, flags=re.I | re.S):
        body = tag.group(1)
        for helper in ("motionControl", "requestMotionPermission"):
            if re.search(rf'(?<![\w.$]){helper}\s*\(', body) and not re.search(rf'\b(?:async\s+)?function\s+{helper}\s*\(', body):
                errors.append(f"Script calls undefined helper {helper}()")

    return errors


def check_sw_sync(html_text: str, sw_text: str, external_js: dict[str, str] | None = None) -> list[str]:
    errors: list[str] = []
    html_ver = extract_meta_version(html_text)
    sw_m = re.search(r'\bconst\s+RELEASE_HISTORY\s*=\s*\[\s*\{\s*"version"\s*:\s*"([^"]+)"', sw_text)
    if html_ver and sw_m and html_ver != sw_m.group(1):
        errors.append(f"Version mismatch: index.html has {html_ver}, sw.js has {sw_m.group(1)}")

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

    hs_ext = (external_js or {}).get("js/hochstapler-game.js", "")
    hs_parser = extract_function_body(hs_ext, "parseExtra") or extract_function_body(html_text, "parseExtra")
    sw_parser = extract_function_body(sw_text, "parseExtra")
    if hs_parser and sw_parser and hs_parser != sw_parser:
        errors.append("parseExtra() implementation differs between js/hochstapler-game.js (or index.html) and sw.js")

    if HAS_NODE:
        chk = subprocess.run(["node", "--check"], input=sw_text, text=True, capture_output=True)
        if chk.returncode != 0:
            last_line = format_node_error(chk.stderr)
            errors.append(f"JS syntax error in sw.js: {last_line}")

    return errors


def check_i18n_pair(en_data: object, pd_data: object) -> list[str]:
    errors: list[str] = []
    for label, obj in (("i18n/en.json", en_data), ("i18n/pd.json", pd_data)):
        if not isinstance(obj, dict):
            errors.append(f"{label} must be a JSON object")
            continue
        for k, v in obj.items():
            if not isinstance(k, str) or not k or not isinstance(v, str):
                errors.append(f"{label} has invalid entry: {k!r} -> {type(v).__name__}")
                break
    if isinstance(en_data, dict) and isinstance(pd_data, dict):
        only_en = len(set(en_data) - set(pd_data))
        only_pd = len(set(pd_data) - set(en_data))
        if only_en or only_pd:
            print(f"INFO: i18n key difference (en={len(en_data)}, pd={len(pd_data)}, only_en={only_en}, only_pd={only_pd}).")
    return errors


def check_extended_quality(html_text: str, sw_text: str, zip_names: list[str] | None = None, external_js: dict[str, str] | None = None) -> list[str]:
    errors: list[str] = []

    bg_body = find_script_by_id(html_text, "backgammon-game") or (external_js or {}).get("js/backgammon-game.js", "")
    if bg_body:
        if re.search(r'\bisTurn\b', bg_body):
            errors.append("Regression guard: stray 'isTurn' identifier in #backgammon-game")
        for m_pre in re.finditer(r'\bprecomputed\b', bg_body):
            fn_start = bg_body.rfind("function ", 0, m_pre.start())
            fn_hdr = bg_body[fn_start:m_pre.start()] if fn_start != -1 else ""
            if "function bgEvaluatePracticeTurn" not in fn_hdr:
                errors.append("Regression guard: out-of-scope 'precomputed' identifier in #backgammon-game")

    for req_id in ["bg-stats-modal", "pg-stats-modal", "partygames-stats"]:
        if f'id="{req_id}"' not in html_text:
            errors.append(f"Missing statistics element/module: {req_id}")

    hs_scope = (
        find_script_by_id(html_text, "hochstapler-game")
        or (external_js or {}).get("js/hochstapler-game.js", "")
        or next((m.group(1) for m in re.finditer(r'<script\b[^>]*>(.*?)</script\s*>', html_text, re.I | re.S) if "EXTRA_URL=" in m.group(1) and "window.openHochstapler" in m.group(1)), "")
    )
    ww_scope = (
        find_script_by_id(html_text, "werwolf-game")
        or (external_js or {}).get("js/werwolf-game.js", "")
        or next((m.group(1) for m in re.finditer(r'<script\b[^>]*>(.*?)</script\s*>', html_text, re.I | re.S) if "toggleWerwolfRules" in m.group(1) and "window.openWerwolf" in m.group(1)), "")
    )
    sh_scope = (
        find_script_by_id(html_text, "secret-hitler-game")
        or (external_js or {}).get("js/secret-hitler-game.js", "")
        or next((m.group(1) for m in re.finditer(r'<script\b[^>]*>(.*?)</script\s*>', html_text, re.I | re.S) if "class SHGame" in m.group(1) and "window.openSecretHitler" in m.group(1)), "")
    )
    wiring_pairs = [
        ("data-bg", bg_body),
        ("data-ch", find_script_by_id(html_text, "schach-game") or (external_js or {}).get("js/schach-game.js", "")),
        ("data-kn", find_script_by_id(html_text, "kniffeln-game") or (external_js or {}).get("js/kniffeln-game.js", "")),
        ("data-pk", find_script_by_id(html_text, "pokern-game") or find_poker_script(html_text) or (external_js or {}).get("js/pokern-game.js", "")),
        ("data-pr", find_script_by_id(html_text, "perudo-game") or (external_js or {}).get("js/perudo-game.js", "")),
        ("data-mx", find_script_by_id(html_text, "meiern-game") or (external_js or {}).get("js/meiern-game.js", "")),
        ("data-hs", hs_scope),
        ("data-ww", ww_scope),
        ("data-sh", sh_scope),
    ]
    for attr, scope in wiring_pairs:
        vals = sorted(set(v for v in re.findall(rf'\b{re.escape(attr)}="([^"]+)"', html_text) if "${" not in v and "'+" not in v and '"+' not in v))
        if not vals:
            continue
        target_scope = scope or html_text
        for v in vals:
            if f"'{v}'" not in target_scope and f'"{v}"' not in target_scope:
                errors.append(f"Unwired button action {attr}=\"{v}\"")

    if sw_text and zip_names:
        shell_entries = parse_sw_shell_entries(sw_text)
        for name in zip_names:
            if name in NON_SHELL_FILES:
                continue
            if shell_entries:
                if name not in shell_entries:
                    errors.append(f"Asset '{name}' not listed in sw.js SHELL array")
            else:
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

    html_path_obj = Path(args.html_path)
    html_text = html_path_obj.read_text(encoding="utf-8")
    ext_js_local: dict[str, str] = {}
    for ext_rel in EXTERNAL_GAME_FILES:
        ext_local = html_path_obj.parent / ext_rel
        if ext_local.is_file():
            ext_js_local[ext_rel] = ext_local.read_text(encoding="utf-8")
    errs = check_html(html_text, ext_js_local)
    try:
        sw_text = Path(args.sw_path).read_text(encoding="utf-8")
        errs.extend(check_sw_sync(html_text, sw_text, ext_js_local))
    except FileNotFoundError:
        sw_text = ""
        errs.append(f"Service worker file not found: {args.sw_path}")

    zip_name_list: list[str] | None = None
    if args.zip_path:
        with zipfile.ZipFile(args.zip_path, "r") as zf:
            names = zf.namelist()
            zip_name_list = names
            for req in [
                "index.html", "sw.js", "manifest.webmanifest", "README.md",
                "assets/sh-fascist.webp", "assets/sh-liberal.webp", "assets/sh-roles.webp",
                "i18n/en.json", "i18n/pd.json",
            ]:
                if req not in names:
                    errs.append(f"ZIP missing {req}")
            parsed_json: dict[str, object] = {}
            for jf in JSON_ZIP_FILES:
                if jf in names:
                    try:
                        parsed_json[jf] = json.loads(zf.read(jf).decode("utf-8"))
                    except Exception as exc:
                        errs.append(f"Invalid JSON in ZIP entry {jf}: {exc}")
            if "i18n/en.json" in parsed_json and "i18n/pd.json" in parsed_json:
                errs.extend(check_i18n_pair(parsed_json["i18n/en.json"], parsed_json["i18n/pd.json"]))
            if HAS_NODE:
                for js_name in sorted(n for n in names if (n.startswith("js/") and n.endswith(".js")) or n == "ice-config.js"):
                    js_src = zf.read(js_name).decode("utf-8")
                    chk = subprocess.run(["node", "--check"], input=js_src, text=True, capture_output=True)
                    if chk.returncode != 0:
                        last_line = format_node_error(chk.stderr)
                        errs.append(f"JS syntax error in {js_name}: {last_line}")
            if "index.html" in names:
                zip_html = zf.read("index.html").decode("utf-8")
                zip_ext_js = {r: zf.read(r).decode("utf-8") for r in EXTERNAL_GAME_FILES if r in names}
                errs.extend(check_html(zip_html, zip_ext_js))
                if "sw.js" in names:
                    zip_sw = zf.read("sw.js").decode("utf-8")
                    errs.extend(check_sw_sync(zip_html, zip_sw, zip_ext_js))
                    if zip_html != html_text:
                        errs.append("ZIP index.html differs from the checked --html file")
                    if sw_text and zip_sw != sw_text:
                        errs.append("ZIP sw.js differs from the checked --sw file")

    if HAS_NODE and not args.zip_path:
        local_js_targets = []
        js_dir = html_path_obj.parent / "js"
        if js_dir.is_dir():
            local_js_targets.extend(sorted(js_dir.glob("*.js")))
        ice_local = html_path_obj.parent / "ice-config.js"
        if ice_local.is_file():
            local_js_targets.append(ice_local)
        for js_file in local_js_targets:
            chk = subprocess.run(["node", "--check", str(js_file)], text=True, capture_output=True)
            if chk.returncode != 0:
                last_line = format_node_error(chk.stderr)
                rel_js = f"js/{js_file.name}" if js_file.parent == js_dir else js_file.name
                errs.append(f"JS syntax error in {rel_js}: {last_line}")

    errs.extend(check_extended_quality(html_text, sw_text, zip_name_list, ext_js_local))

    if errs:
        for e in errs:
            print("FAIL:", e, file=sys.stderr)
        return 1
    print("OK: Release integrity checks passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
