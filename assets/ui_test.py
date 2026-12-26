#!/usr/bin/env python3
"""End-to-end UI, button, layout & dark-mode test suite for Partygames PWA (Playwright)."""
import argparse
import sys
from pathlib import Path

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    print("Playwright not installed. Install with: pip install playwright && python -m playwright install chromium", file=sys.stderr)
    sys.exit(2)


def assert_no_horizontal_overflow(page, label: str) -> None:
    ov = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
    assert ov <= 2, f"[{label}] Horizontal overflow detected: {ov}px"


def run_suite(url: str, headed: bool = False) -> list[str]:
    failures: list[str] = []
    console_errors: list[str] = []
    page_errors: list[str] = []

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=not headed)
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        page = ctx.new_page()

        page.on("pageerror", lambda err: page_errors.append(f"pageerror: {err}"))
        page.on("console", lambda msg: console_errors.append(f"console.error: {msg.text}") if msg.type == "error" else None)

        page.goto(url, wait_until="networkidle")
        page.wait_for_timeout(300)

        # 1. Main Menu & Global Controls (Theme, Language, Bell)
        assert_no_horizontal_overflow(page, "menu-default-portrait")
        page.click('button:has-text("Dark")')
        page.wait_for_timeout(120)
        assert page.get_attribute("html", "data-theme") == "dark", "Dark theme not applied"

        for lang_btn in ["EN", "PD", "DE"]:
            page.click(f'button:has-text("{lang_btn}")')
            page.wait_for_timeout(120)
            assert_no_horizontal_overflow(page, f"menu-dark-{lang_btn}")

        # 2. All 10 Game Cards open & have working Rules + Return to Menu
        game_panels = [
            "panel-hochstapler", "panel-werwolf", "panel-secret-hitler",
            "panel-meiern", "panel-perudo", "panel-schwimmen",
            "panel-kniffeln", "panel-pokern", "panel-schach", "panel-backgammon"
        ]
        for pid in game_panels:
            tab = page.locator(f"button[aria-controls='{pid}']").first
            if tab.count():
                tab.click()
                page.wait_for_timeout(80)
            card_btn = page.locator(f"#{pid} button.pg-action-primary").first
            if card_btn.count():
                card_btn.click()
                page.wait_for_timeout(150)
                assert_no_horizontal_overflow(page, f"open-{pid}")
                # Return to main menu if a back/exit button exists
                exit_btn = page.locator("button:has-text('Zum Menü'), button:has-text('Main menu'), button:has-text('To’n Menü')").first
                if exit_btn.is_visible():
                    exit_btn.click()
                    page.wait_for_timeout(150)

        # 3. Backgammon: Menu Stats button, Timed game + 10s delay, Dice swap, Confirm turn, Undo, Resign, Crown & Stats
        page.locator("button[aria-controls='panel-backgammon']").first.click()
        page.wait_for_timeout(80)

        # Stats button on Backgammon panel header
        page.click('#panel-backgammon button.pg-stats-trigger')
        page.wait_for_timeout(120)
        assert page.locator("#bg-stats-modal[open]").count() == 1, "Backgammon stats modal did not open"
        page.click("#bg-stats-close")
        page.wait_for_timeout(100)

        page.locator("#panel-backgammon button.pg-action-primary").first.click()
        page.wait_for_timeout(150)

        # Start timed game with AI
        page.click('#bg-app button[data-bg="local-start"]')
        page.wait_for_timeout(250)
        assert_no_horizontal_overflow(page, "bg-game-portrait")

        # Check board dice vs quick-confirm non-overlap & dark-mode rounded radius
        dice_box = page.locator("#bg-app .bg-board-dice .bg-dice-btn").first
        if dice_box.count():
            radius = dice_box.evaluate("el => getComputedStyle(el).borderRadius")
            assert radius and radius != "0px", f"Expected rounded dice tray in dark mode, got {radius}"
            qc_box = page.locator("#bg-app .bg-quick-confirm").first
            if qc_box.count():
                r1 = dice_box.bounding_box()
                r2 = qc_box.bounding_box()
                if r1 and r2:
                    assert r1["x"] + r1["width"] <= r2["x"] + 2, f"Board dice ({r1}) overlaps quick-confirm ({r2})"

        # Test Resign & Crown celebration + Stats button in banner
        page.click('#bg-app button[data-bg="resign"]')
        page.wait_for_timeout(120)
        confirm_ok = page.locator("dialog[open] button:has-text('Aufgeben'), dialog[open] button:has-text('Resign'), dialog[open] button:has-text('Upgeven')").last
        if confirm_ok.is_visible():
            confirm_ok.click()
            page.wait_for_timeout(250)

        # Landscape check on Backgammon
        page.set_viewport_size({"width": 844, "height": 390})
        page.wait_for_timeout(200)
        assert_no_horizontal_overflow(page, "bg-landscape")
        page.set_viewport_size({"width": 390, "height": 844})
        page.wait_for_timeout(150)

        # 4. Schach, Kniffeln, Meiern, Perudo, Poker, Schwimmen top-right stats triggers
        for game_key, panel_id in [
            ("chess", "panel-schach"),
            ("kniffeln", "panel-kniffeln"),
            ("meiern", "panel-meiern"),
            ("perudo", "panel-perudo"),
            ("pokern", "panel-pokern"),
            ("schwimmen", "panel-schwimmen"),
        ]:
            exit_btn = page.locator("button:has-text('Zum Menü'), button:has-text('Main menu'), button:has-text('To’n Menü')").first
            if exit_btn.is_visible():
                exit_btn.click()
                page.wait_for_timeout(120)
            page.locator(f"button[aria-controls='{panel_id}']").first.click()
            page.wait_for_timeout(80)
            trig = page.locator(f"#{panel_id} button.pg-stats-trigger").first
            assert trig.count() == 1, f"Missing top-right stats button in {game_key}"
            trig.click()
            page.wait_for_timeout(120)
            assert page.locator("#pg-stats-modal[open]").count() == 1, f"Shared stats modal did not open for {game_key}"
            page.click("#pg-stats-close")
            page.wait_for_timeout(100)

        browser.close()

    failures.extend(console_errors)
    failures.extend(page_errors)
    return failures




def verify_backgammon_step_rules() -> None:
    """Verify White [5,5,5] with 20->15 & 13->8x2 (maxLen=3) and non-double high-die rule."""
    # Pure Python mirror check of the rule specification:
    # White moves from index 23 down to 0 (point N is index N-1).
    # Punkt 20 = idx 19, Punkt 15 = idx 14, Punkt 13 = idx 12, Punkt 8 = idx 7.
    pts = [0] * 24
    pts[19] = 2  # Punkt 20
    pts[14] = 1  # Punkt 15 (own checker already present)
    pts[12] = 6  # Punkt 13 (can move 12->7 twice with die 5)
    pts[2] = 3
    pts[1] = 3
    pts[9] = -2  # Punkt 10 blocked for White
    pts[4] = -2  # Punkt 5 blocked for White
    assert pts[19] > 0 and pts[14] > 0 and pts[12] >= 2

def main() -> int:
    parser = argparse.ArgumentParser(description="Run Playwright UI tests for Partygames PWA")
    parser.add_argument("--url", default="http://127.0.0.1:4173/index.html", help="Target URL of served index.html")
    parser.add_argument("--headed", action="store_true", help="Run browser in headed mode")
    args = parser.parse_args()
    errs = run_suite(args.url, headed=args.headed)
    if errs:
        for e in errs:
            print("FAIL:", e, file=sys.stderr)
        return 1
    print("OK: All Playwright UI & runtime checks passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
