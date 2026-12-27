#!/usr/bin/env python3
"""Fast browser regression tests: game launch, dark-mode contrast and Backgammon learning menu."""
import argparse, sys
from playwright.sync_api import sync_playwright

GAMES = [("btn-hochstapler", "#hs-app"), ("btn-meiern", "#mx-app"), ("btn-perudo-open", "#pr-app")]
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

def run(url: str, headed: bool) -> list[str]:
    failures, errors = [], []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=not headed)
        for width in (320, 390):
            ctx = browser.new_context(viewport={"width": width, "height": 800}, is_mobile=True, has_touch=True)
            page = ctx.new_page()
            page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
            page.goto(url, wait_until="domcontentloaded")
            page.wait_for_selector("#screen-menu", timeout=10000)
            page.evaluate("document.documentElement.setAttribute('data-theme','dark')")
            for btn, app in GAMES:
                page.evaluate(f"document.getElementById('{btn}').click()")
                page.wait_for_selector(f"{app}:not([hidden])", timeout=3000)
                if not page.locator(f"{app} h2").count():
                    failures.append(f"{app} opened without a setup heading at {width}px")
                page.evaluate(f"document.querySelector('{app} .collection-game-exit, {app} button[id$=\"-exit\"]')?.click()")
                page.wait_for_timeout(100)
            page.evaluate("window.openBackgammon('tutorial')")
            page.wait_for_selector('#bg-app [data-bg="learn-open-beg"]', timeout=3000)
            for item in page.evaluate(JS_CONTRAST, "#bg-app .bg-learn-btn .bg-learn-title, #bg-app .bg-learn-btn .bg-learn-sub"):
                if item["ratio"] < 4.5:
                    failures.append(f"Backgammon learn text contrast {item['ratio']:.2f}:1 at {width}px: {item['text']}")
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
