#!/usr/bin/env python3
"""Backgammon rule regression tests. Runs the real functions from index.html (or js/backgammon-game.js) in Node."""
import argparse, re, shutil, subprocess, sys
from pathlib import Path

FUNCTIONS = ["bgSideNum", "bgOppCol", "bgCanBearOff", "bgCloneBoardState", "bgLegalStepsForDie", "bgApplyStep",
             "bgStateSig", "bgComputeLegalTurns", "bgMaxFollowUpLen", "bgAllowedFirstSteps", "triedOrSeen",
             "bgWinMultiplier", "bgStartPoints", "bgMakeNewGame", "bgCanOfferDoubleNow", "bgDoRoll"]

TESTS = r"""
const a = require('node:assert/strict');
const empty = () => ({ points: Array(24).fill(0), bar: { w: 0, b: 0 }, off: { w: 0, b: 0 } });
let s = empty(); s.points[0] = 1; s.off.w = 14;
for (const dice of [[1, 6], [6, 1]]) {
  a.equal(bgAllowedFirstSteps(s, 'w', dice)[0].die, 6, 'higher die must be playable first');
  a.equal(bgComputeLegalTurns(s, 'w', dice)[0].moves[0].die, 6, 'turn generator must keep the higher die');
}
s = empty(); s.bar.w = 1; s.off.w = 14; s.points[17] = -2; s.points[22] = -2;
a.deepEqual(bgAllowedFirstSteps(s, 'w', [1, 6]).map(x => x.die), [6], 'bar entry must follow compulsory dice');
s = empty(); s.points[5] = 1; s.points[2] = 1; s.off.w = 13;
a.equal(bgLegalStepsForDie(s, 'w', 4).some(x => x.to === 'off'), false, 'no overshoot while a higher checker exists');
s.points[5] = 0; a.equal(bgLegalStepsForDie(s, 'w', 4)[0].to, 'off', 'highest checker may bear off with a larger die');
s = empty(); a.equal(bgWinMultiplier(s, 'w'), 2); s.bar.b = 1; a.equal(bgWinMultiplier(s, 'w'), 3); s.off.b = 1; a.equal(bgWinMultiplier(s, 'w'), 1);
let g = bgMakeNewGame({ mode: 'local', matchTarget: 5, useCube: true, scores: { w: 4, b: 0 } });
a.equal(g.crawfordGame, true); g.openingPending = false; g.turn = 'b'; a.equal(bgCanOfferDoubleNow(), false);
g = bgMakeNewGame({ mode: 'local', matchTarget: 5, useCube: true, scores: { w: 4, b: 0 }, crawfordPlayed: true });
g.openingPending = false; g.turn = 'b'; a.equal(bgCanOfferDoubleNow(), true); g.turn = 'w'; a.equal(bgCanOfferDoubleNow(), false);
var selectedFrom, pendingSteps, turnBackup, coachHintStep, coachHintUsed, diceRollAnim, diceRollAnimTimer;
var bgOnline = null;
const bgMakeToken = () => '0123456789abcdef01234567';
const L = x => x, buzz = () => {}, bgRender = () => {}, bgIsAiTurn = () => false, bgMaybeAutoBearOff = () => {}, bgMaybeAutoRoll = () => {};
const bgScheduleRollLuck = () => {}, bgRecordTurnSteps = () => {}, bgRecordMatEvent = () => {}, bgPlaySfx = () => {};
const bgBroadcastState = () => {}, bgScheduleAiTurn = () => {}, bgMaybeAutoSkipNoMoves = () => {};
const rolls = [4, 4, 2, 5]; var bgRollDie = () => rolls.shift();
g = bgMakeNewGame({ mode: 'local' }); a.equal(bgCanOfferDoubleNow(), false); bgDoRoll();
a.equal(g.turn, 'b'); a.deepEqual(g.remDice, [2, 5]); a.equal(g.phase, 'move'); a.equal(g.openingPending, false);
clearTimeout(diceRollAnimTimer);
console.log('Backgammon rule tests passed');
"""


def extract_function(code: str, name: str) -> str:
    """Brace-, string-, template- and comment-aware JS function extractor."""
    m = re.search(rf"\b(?:async\s+)?function\s+{re.escape(name)}\s*\([^)]*\)\s*\{{", code)
    if not m:
        raise AssertionError(f"Function {name} not found")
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
    if depth != 0:
        raise AssertionError(f"Unclosed braces while extracting {name}")
    return code[m.start():idx]


def load_backgammon_source(html_path: Path) -> str:
    html = html_path.read_text(encoding="utf-8")
    m = re.search(r'<script\b[^>]*id="backgammon-game"[^>]*>(.*?)</script>', html, re.S)
    if m and m.group(1).strip():
        return m.group(1)
    ext = html_path.parent / "js" / "backgammon-game.js"
    if ext.is_file():
        return ext.read_text(encoding="utf-8")
    raise SystemExit("FAIL: backgammon-game script not found in HTML or js/backgammon-game.js")


def main() -> int:
    parser = argparse.ArgumentParser(description="Run Backgammon rule regression tests")
    parser.add_argument("--html", default="index.html")
    args = parser.parse_args()
    if not shutil.which("node"):
        print("FAIL: node is required", file=sys.stderr)
        return 2
    body = load_backgammon_source(Path(args.html))
    code = "\n".join(extract_function(body, n) for n in FUNCTIONS if re.search(rf"\bfunction\s+{re.escape(n)}\s*\(", body))
    if re.search(r"\bfunction\s+bgRollDie\s*\(", body):
        code = code.replace(extract_function(body, "bgRollDie"), "")
    result = subprocess.run(["node"], input=code + TESTS, text=True, capture_output=True)
    sys.stdout.write(result.stdout)
    if result.returncode:
        print("FAIL:", result.stderr.strip()[:2000], file=sys.stderr)
    return result.returncode


if __name__ == "__main__":
    sys.exit(main())
