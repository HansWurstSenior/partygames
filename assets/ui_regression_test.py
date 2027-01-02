#!/usr/bin/env python3
"""Fast browser regression tests: all 10 games at 320/390px dark mode, learning-menu contrast, Secret Hitler art dialog, PD exit label and update.html."""
import argparse
import sys
from urllib.parse import urljoin
from playwright.sync_api import sync_playwright

APP_LAUNCHERS = [
    ("panel-hochstapler", "#btn-hochstapler", "#hs-app"),
    ("panel-werwolf", "#btn-werwolf", "#ww-app"),
    ("panel-secret-hitler", "#btn-secret-hitler", "#sh-app"),
    ("panel-meiern", "#btn-meiern", "#mx-app"),
    ("panel-perudo", "#btn-perudo-open", "#pr-app"),
    ("panel-schwimmen", "#btn-schwimmen-local", "#screen-setup-local"),
    ("panel-kniffeln", "#btn-kniffeln-digital", "#kn-app"),
    ("panel-pokern", "#btn-pokern-local", "#pk-app"),
    ("panel-schach", "#btn-schach-local", "#ch-app"),
    ("panel-backgammon", "#btn-backgammon-local", "#bg-app"),
]

JS_CONTRAST = """
(sel) => {
  const parse = c => c.match(/[\\d.]+/g).map(Number);
  const lum = ([r,g,b]) => [r,g,b].map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
    .reduce((s,v,i) => s + v * [.2126,.7152,.0722][i], 0);
  const bg = el => { for (; el; el = el.parentElement) { const c = parse(getComputedStyle(el).backgroundColor);
    if (c.length < 4 || c[3] > .9) return c; } return [255,255,255]; };
  return [...document.querySelectorAll(sel)].filter(e => e.offsetParent && e.textContent.trim()).map(e => {
    const f = parse(getComputedStyle(e).color), b = bg(e), L1 = lum(f), L2 = lum(b);
    return { text: e.textContent.trim().slice(0, 40), ratio: (Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05) };
  });
}
"""


def wait_menu_ready(page, timeout: int = 3000) -> None:
    page.wait_for_selector("#screen-menu:not([inert]):not(.hidden)", timeout=timeout)


def wait_language(page, lang: str, timeout: int = 5000) -> None:
    page.wait_for_function("(expected) => window.gameLanguage === expected", arg=lang, timeout=timeout)


def run(url: str, headed: bool) -> list[str]:
    failures, errors = [], []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=not headed)
        for width in (320, 390):
            ctx = browser.new_context(viewport={"width": width, "height": 800}, is_mobile=True, has_touch=True)
            page = ctx.new_page()
            page.on("pageerror", lambda e, w=width: errors.append(f"pageerror@{w}px: {e}"))
            page.on("console", lambda m, w=width: errors.append(f"console.error@{w}px: {m.text}") if m.type == "error" else None)

            page.goto(url, wait_until="domcontentloaded")
            wait_menu_ready(page, timeout=10000)
            page.evaluate("document.documentElement.setAttribute('data-theme','dark')")

            # 1. All 10 games launch, show a heading, have no horizontal overflow and return cleanly
            for panel_id, btn_sel, app_sel in APP_LAUNCHERS:
                page.evaluate("(pid) => document.querySelector(`button[aria-controls='${pid}']`)?.click()", panel_id)
                page.wait_for_timeout(40)
                page.evaluate("(sel) => document.querySelector(sel)?.click()", btn_sel)
                if app_sel == "#screen-setup-local":
                    page.wait_for_selector("#screen-setup-local:not(.hidden)", timeout=3000)
                else:
                    page.wait_for_selector(f"{app_sel}:not([hidden])", timeout=3000)
                if not page.locator(f"{app_sel} h1, {app_sel} h2").count():
                    failures.append(f"{app_sel} opened without a heading at {width}px")
                ov = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
                if ov > 2:
                    failures.append(f"{app_sel} horizontal overflow {ov}px at {width}px")
                if app_sel == "#screen-setup-local":
                    page.evaluate("window.swimmingReturnToMenu?.()")
                else:
                    page.evaluate("(sel) => document.querySelector(`${sel} button[id$='-exit']`)?.click()", app_sel)
                wait_menu_ready(page)

            # 2. Backgammon & Schach learning-menu contrast checks
            page.evaluate("window.openBackgammon('tutorial')")
            page.wait_for_selector('#bg-app [data-bg="learn-open-beg"]', timeout=3000)
            for item in page.evaluate(JS_CONTRAST, "#bg-app .bg-learn-btn .bg-learn-title, #bg-app .bg-learn-btn .bg-learn-sub"):
                if item["ratio"] < 4.5:
                    failures.append(f"Backgammon learn text contrast {item['ratio']:.2f}:1 at {width}px: {item['text']}")
            page.evaluate("document.getElementById('bg-exit')?.click()")
            wait_menu_ready(page)

            page.evaluate("window.openSchach('tutorial')")
            page.wait_for_selector('#ch-app [data-ch="learn-open-beg"]', timeout=3000)
            for item in page.evaluate(JS_CONTRAST, "#ch-app .ch-learn-btn .ch-learn-title, #ch-app .ch-learn-btn .ch-learn-sub"):
                if item["ratio"] < 4.5:
                    failures.append(f"Schach learn text contrast {item['ratio']:.2f}:1 at {width}px: {item['text']}")
            page.evaluate("document.getElementById('ch-exit')?.click()")
            wait_menu_ready(page)

            # 3. Secret Hitler rules & art dialog image loading (sheets live inside collapsed <details>)
            page.evaluate("window.openSecretHitlerRules?.()")
            page.wait_for_selector("#sh-app details > summary", timeout=3000)
            page.click("#sh-app details > summary")
            page.wait_for_selector('#sh-app [data-sh="art-fascistSheet"]', timeout=3000)
            for art_act, art_file in (
                ("art-fascistSheet", "sh-fascist.webp"),
                ("art-liberalSheet", "sh-liberal.webp"),
                ("art-roleSheet", "sh-roles.webp"),
            ):
                page.click(f'#sh-app [data-sh="{art_act}"]')
                page.wait_for_selector("#sh-art-dialog[open]", timeout=3000)
                page.wait_for_function(
                    "(fname) => { const img = document.getElementById('sh-art-large'); return img && (img.getAttribute('src') || '').endsWith(fname) && img.complete && img.naturalWidth > 0; }",
                    arg=art_file,
                    timeout=5000,
                )
                page.click("#sh-art-close")
                page.wait_for_selector("#sh-art-dialog:not([open])", state="attached", timeout=3000)
            page.evaluate("document.getElementById('sh-exit')?.click()")
            wait_menu_ready(page)

            # 4. Plattdeutsch exit label consistency in Kniffeln (async i18n load)
            page.evaluate("window.setLanguage?.('pd')")
            wait_language(page, "pd")
            page.wait_for_timeout(80)
            page.evaluate("window.openKniffeln('digital')")
            page.wait_for_selector("#kn-app:not([hidden])", timeout=3000)
            kn_exit_txt = page.locator("#kn-exit").inner_text().strip()
            if kn_exit_txt != "To’n Menü":
                failures.append(f"kn-exit PD label mismatch at {width}px: got {kn_exit_txt!r}, expected 'To’n Menü'")
            page.evaluate("document.getElementById('kn-exit')?.click()")
            wait_menu_ready(page)
            page.evaluate("window.setLanguage?.('de')")
            wait_language(page, "de")
            page.wait_for_timeout(60)

            # 5. update.html basic structure & layout check
            update_url = urljoin(url, "update.html")
            page.goto(update_url, wait_until="domcontentloaded")
            page.wait_for_selector("#check", timeout=5000)
            for sel in ("#check", "#apply", "#status", "#back"):
                if not page.locator(sel).count():
                    failures.append(f"update.html missing {sel} at {width}px")
            if not page.locator("#apply").is_disabled():
                failures.append(f"update.html #apply should start disabled at {width}px")
            ov = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
            if ov > 2:
                failures.append(f"update.html horizontal overflow {ov}px at {width}px")

            ctx.close()
        browser.close()
    return failures + errors


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default="http://127.0.0.1:4173/index.html")
    ap.add_argument("--headed", action="store_true")
    args = ap.parse_args()
    problems = run(args.url, args.headed)
    for item in problems:
        print("FAIL:", item, file=sys.stderr)
    if not problems:
        print("OK: UI regression checks passed.")
    return int(bool(problems))


if __name__ == "__main__":
    sys.exit(main())
