#!/usr/bin/env python3
"""End-to-end UI, gameplay, dialog, lobby-badge, layout & dark-mode test suite for Partygames PWA (Playwright)."""
import argparse
import sys

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    print("Playwright not installed. Install with: pip install playwright && python -m playwright install chromium", file=sys.stderr)
    sys.exit(2)


def assert_no_horizontal_overflow(page, label: str) -> None:
    ov = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
    assert ov <= 2, f"[{label}] Horizontal overflow detected: {ov}px"


def wait_menu_ready(page, timeout: int = 3000) -> None:
    page.wait_for_selector("#screen-menu:not([inert]):not(.hidden)", timeout=timeout)


def wait_language(page, lang: str, timeout: int = 5000) -> None:
    page.wait_for_function("(expected) => window.gameLanguage === expected", arg=lang, timeout=timeout)


def click_exit_to_menu(page, exit_sel: str | None = None, confirm_ok: bool = True) -> None:
    if exit_sel:
        exit_btn = page.locator(exit_sel).first
        exit_btn.wait_for(state="visible", timeout=3000)
        exit_btn.click()
    else:
        if page.locator("#screen-menu:not([inert]):not(.hidden)").count():
            return
        exit_btn = page.locator(
            "button:has-text('Zum Menü'):visible, button:has-text('Main menu'):visible, button:has-text('To’n Menü'):visible"
        ).first
        if exit_btn.count() and exit_btn.is_visible():
            exit_btn.click()
    page.wait_for_timeout(120)
    cfm = page.locator("#pg-confirm-dialog[open]")
    if confirm_ok and cfm.count():
        page.locator("#pg-cfm-ok").click()
    wait_menu_ready(page)


def open_menu_tab(page, panel_id: str) -> None:
    wait_menu_ready(page)
    tab = page.locator(f"button[aria-controls='{panel_id}']").first
    if tab.count():
        tab.click()
        page.wait_for_timeout(80)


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

        # 1. Main Menu & Global Controls (Theme, Language)
        assert_no_horizontal_overflow(page, "menu-default-portrait")
        page.click("#theme-dark")
        page.wait_for_timeout(120)
        assert page.get_attribute("html", "data-theme") == "dark", "Dark theme not applied"

        for lang_sel, lang_code in [("#lang-en", "en"), ("#lang-pd", "pd"), ("#lang-de", "de")]:
            page.click(lang_sel)
            wait_language(page, lang_code)
            page.wait_for_timeout(120)
            assert_no_horizontal_overflow(page, f"menu-dark-{lang_code.upper()}")

        # 2. All 10 Game Cards open cleanly & return to Menu
        game_panels = [
            ("panel-hochstapler", "#hs-exit"),
            ("panel-werwolf", "#ww-exit"),
            ("panel-secret-hitler", "#sh-exit"),
            ("panel-meiern", "#mx-exit"),
            ("panel-perudo", "#pr-exit"),
            ("panel-schwimmen", '#screen-setup-local button[onclick="swimmingReturnToMenu()"]'),
            ("panel-kniffeln", "#kn-exit"),
            ("panel-pokern", "#pk-exit"),
            ("panel-schach", "#ch-exit"),
            ("panel-backgammon", "#bg-exit"),
        ]
        for pid, exit_sel in game_panels:
            open_menu_tab(page, pid)
            card_btn = page.locator(f"#{pid} button.pg-action-primary").first
            if card_btn.count():
                card_btn.click()
                page.wait_for_timeout(150)
                assert_no_horizontal_overflow(page, f"open-{pid}")
                click_exit_to_menu(page, exit_sel)

        # 3. Backgammon: Menu Stats button, Timed game, Dice tray check, Resign & Landscape
        open_menu_tab(page, "panel-backgammon")
        page.click("#panel-backgammon button.pg-stats-trigger")
        page.wait_for_timeout(120)
        assert page.locator("#bg-stats-modal[open]").count() == 1, "Backgammon stats modal did not open"
        page.click("#bg-stats-close")
        page.wait_for_timeout(100)

        page.locator("#panel-backgammon button.pg-action-primary").first.click()
        page.wait_for_selector('#bg-app [data-bg="local-start"]', timeout=3000)
        page.click('#bg-app button[data-bg="local-start"]')
        page.wait_for_selector('#bg-app button[data-bg="resign"]', timeout=3000)
        page.wait_for_timeout(250)
        assert_no_horizontal_overflow(page, "bg-game-portrait")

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

        page.click('#bg-app button[data-bg="resign"]')
        page.wait_for_selector("#bg-resign-modal[open]", timeout=3000)
        page.click('#bg-resign-modal[open] button[data-bg-res="3"]')
        page.wait_for_selector("#bg-resign-modal:not([open])", state="attached", timeout=3000)
        page.wait_for_timeout(800)

        page.set_viewport_size({"width": 844, "height": 390})
        page.wait_for_timeout(200)
        assert_no_horizontal_overflow(page, "bg-landscape")
        page.set_viewport_size({"width": 390, "height": 844})
        page.wait_for_timeout(150)
        click_exit_to_menu(page, "#bg-exit")

        # 4. Schwimmen: local start, rules modal, pass screen, starter/action controls & leave confirm
        open_menu_tab(page, "panel-schwimmen")
        page.click("#btn-schwimmen-local")
        page.wait_for_selector("#screen-setup-local:not(.hidden)", timeout=3000)
        assert_no_horizontal_overflow(page, "swim-setup-local")
        page.locator('#screen-setup-local button[onclick="openGameRules()"]').first.click()
        page.wait_for_selector("#modal-game-rules:not(.hidden)", timeout=3000)
        page.click("#btn-close-game-rules")
        page.wait_for_selector("#modal-game-rules.hidden", state="attached", timeout=3000)
        page.click('#screen-setup-local button[onclick="startLocalGame()"]')
        page.wait_for_selector("#screen-game:not(.hidden)", timeout=3000)
        page.wait_for_timeout(150)
        reveal_btn = page.locator('#screen-pass button[onclick="revealHand()"]')
        if reveal_btn.is_visible():
            reveal_btn.click()
            page.wait_for_selector("#screen-pass.hidden", state="attached", timeout=3000)
            page.wait_for_timeout(120)
        starter_keep = page.locator("#starter-keep")
        if starter_keep.is_visible():
            starter_keep.click()
            page.wait_for_selector("#starter-choice.hidden", state="attached", timeout=3000)
            page.wait_for_timeout(150)
        if reveal_btn.is_visible():
            reveal_btn.click()
            page.wait_for_selector("#screen-pass.hidden", state="attached", timeout=3000)
            page.wait_for_timeout(120)
        if not page.locator("#modal-round-end:not(.hidden)").count():
            assert page.locator("#btn-pass").is_visible() and page.locator("#btn-knock").is_visible(), "Schwimmen action buttons missing"
            assert page.locator("#btn-smart-swap").is_visible(), "Schwimmen smart-swap button missing"
        assert_no_horizontal_overflow(page, "swim-game")
        click_exit_to_menu(page, '#screen-game button[onclick="swimmingReturnToMenu()"]')

        # 5. Kniffeln: style modal, start, roll, non-zero score pick & exit confirmation
        open_menu_tab(page, "panel-kniffeln")
        page.click("#btn-kniffeln-digital")
        page.wait_for_selector('#kn-app [data-kn="start"]', timeout=3000)
        page.locator('#kn-app [data-kn="open-style"]').first.click()
        page.wait_for_selector("#kn-style-modal[open]", timeout=3000)
        page.click("#kn-style-close")
        page.wait_for_selector("#kn-style-modal:not([open])", state="attached", timeout=3000)
        page.click('#kn-app [data-kn="start"]')
        page.wait_for_selector('#kn-app [data-kn="roll"]', timeout=3000)
        assert_no_horizontal_overflow(page, "kn-game")
        page.click('#kn-app [data-kn="roll"]')
        page.wait_for_selector("#kn-app button[data-kn-pick]:not([disabled])", timeout=5000)
        non_zero_pick = page.locator("#kn-app button[data-kn-pick]:not(.kn-zero):not([disabled])")
        if non_zero_pick.count():
            non_zero_pick.first.click()
        else:
            page.locator("#kn-app button[data-kn-pick]:not([disabled])").first.click()
        page.wait_for_timeout(120)
        if page.locator("#pg-confirm-dialog[open]").count():
            page.click("#pg-cfm-ok")
            page.wait_for_selector("#pg-confirm-dialog:not([open])", state="attached", timeout=3000)
        page.wait_for_timeout(200)
        page.click("#kn-exit")
        page.wait_for_selector("#pg-confirm-dialog[open]", timeout=3000)
        page.click("#pg-cfm-ok")
        wait_menu_ready(page)

        # 6. Pokern: local start, human action button & exit confirmation
        open_menu_tab(page, "panel-pokern")
        page.click("#btn-pokern-local")
        page.wait_for_selector('#pk-app [data-pk="local-start"]', timeout=3000)
        page.click('#pk-app [data-pk="local-start"]')
        page.wait_for_selector(
            '#pk-app [data-pk="act-fold"], #pk-app [data-pk="act-check"], #pk-app [data-pk="act-call"], #pk-app [data-pk="act-raise"]',
            timeout=8000,
        )
        assert_no_horizontal_overflow(page, "pk-game")
        page.click("#pk-exit")
        page.wait_for_selector("#pg-confirm-dialog[open]", timeout=3000)
        page.click("#pg-cfm-ok")
        wait_menu_ready(page)

        # 7. Schach: style modal, local start, move e2->e4 & exit confirmation
        open_menu_tab(page, "panel-schach")
        page.click("#btn-schach-local")
        page.wait_for_selector('#ch-app [data-ch="local-start"]', timeout=3000)
        page.locator('#ch-app [data-ch="open-style"]').first.click()
        page.wait_for_selector("#ch-style-modal[open]", timeout=3000)
        page.click("#ch-style-close")
        page.wait_for_selector("#ch-style-modal:not([open])", state="attached", timeout=3000)
        page.click('#ch-app [data-ch="local-start"]')
        sq_e2 = page.locator('#ch-app button[data-ch="sq"][data-r="6"][data-c="4"]')
        sq_e4 = page.locator('#ch-app button[data-ch="sq"][data-r="4"][data-c="4"]')
        sq_e2.wait_for(timeout=3000)
        assert_no_horizontal_overflow(page, "ch-game")
        assert sq_e2.locator("svg").count() == 1, "Expected white pawn SVG on e2"
        sq_e2.click()
        page.wait_for_timeout(80)
        sq_e4.click()
        page.wait_for_timeout(180)
        assert sq_e4.locator("svg").count() == 1 and sq_e2.locator("svg").count() == 0, "Pawn move e2->e4 did not update board"
        page.click("#ch-exit")
        page.wait_for_selector("#pg-confirm-dialog[open]", timeout=3000)
        page.click("#pg-cfm-ok")
        wait_menu_ready(page)

        # 8. Online lobby footer badges outside the box (all 5 online games)
        online_lobbies = [
            ("schwimmen", "panel-schwimmen", "#btn-schwimmen-online", "#screen-setup-internet", '#screen-setup-internet button[onclick="swimmingReturnToMenu()"]'),
            ("kniffeln", "panel-kniffeln", "#btn-kniffeln-online", "#kn-app", "#kn-exit"),
            ("pokern", "panel-pokern", "#btn-pokern-online", "#pk-app", "#pk-exit"),
            ("schach", "panel-schach", "#btn-schach-online", "#ch-app", "#ch-exit"),
            ("backgammon", "panel-backgammon", "#btn-backgammon-online", "#bg-app", "#bg-exit"),
        ]
        for key, panel_id, btn_sel, root_sel, exit_sel in online_lobbies:
            open_menu_tab(page, panel_id)
            page.click(btn_sel)
            page.wait_for_selector(f"{root_sel} .pg-lobby-footer-row [data-pg-turn-status]", timeout=4000)
            assert page.locator(f"{root_sel} .online-pin-diag-row .online-inline-diag-btn").count() == 0, f"Diag button left in PIN row for {key}"
            assert page.locator(f"{root_sel} .pg-lobby-footer-row .online-inline-diag-btn").is_visible(), f"Diag button missing in footer row for {key}"
            assert_no_horizontal_overflow(page, f"online-lobby-{key}")
            click_exit_to_menu(page, exit_sel)

        # 9. Shared top-right stats triggers
        for game_key, panel_id in [
            ("chess", "panel-schach"),
            ("kniffeln", "panel-kniffeln"),
            ("meiern", "panel-meiern"),
            ("perudo", "panel-perudo"),
            ("pokern", "panel-pokern"),
            ("schwimmen", "panel-schwimmen"),
        ]:
            if not page.locator("#screen-menu:not([inert]):not(.hidden)").count():
                click_exit_to_menu(page)
            open_menu_tab(page, panel_id)
            trig = page.locator(f"#{panel_id} button.pg-stats-trigger").first
            assert trig.count() == 1, f"Missing top-right stats button in {game_key}"
            trig.click()
            page.wait_for_timeout(120)
            assert page.locator("#pg-stats-modal[open]").count() == 1, f"Shared stats modal did not open for {game_key}"
            page.click("#pg-stats-close")
            page.wait_for_selector("#pg-stats-modal:not([open])", state="attached", timeout=3000)

        browser.close()

    failures.extend(console_errors)
    failures.extend(page_errors)
    return failures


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
