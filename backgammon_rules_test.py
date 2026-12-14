#!/usr/bin/env python3
"""Backgammon rule regression tests. Runs the real functions from index.html in Node."""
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
var selectedFrom, pendingSteps, turnBackup, coachHintStep, diceRollAnim, diceRollAnimTimer;
const L = x => x, buzz = () => {}, bgRender = () => {}, bgIsAiTurn = () => false, bgMaybeAutoBearOff = () => {}, bgMaybeAutoRoll = () => {};
const rolls = [4, 4, 2, 5]; var bgRollDie = () => rolls.shift();
g = bgMakeNewGame({ mode: 'local' }); a.equal(bgCanOfferDoubleNow(), false); bgDoRoll();
a.equal(g.turn, 'b'); a.deepEqual(g.remDice, [2, 5]); a.equal(g.phase, 'move'); a.equal(g.openingPending, false);
console.log('Backgammon rule tests passed');
"""


def extract_function(code: str, name: str) -> str:
    m = re.search(rf"^(?:async\s+)?function {re.escape(name)}\(", code, re.M)
    if not m:
        raise AssertionError(f"Function {name} not found")
    return code[m.start():code.index("\n}", m.end()) + 2]


def main() -> int:
    parser = argparse.ArgumentParser(description="Run Backgammon rule regression tests")
    parser.add_argument("--html", default="index.html")
    args = parser.parse_args()
    if not shutil.which("node"):
        print("FAIL: node is required", file=sys.stderr)
        return 2
    html = Path(args.html).read_text(encoding="utf-8")
    m = re.search(r'<script\b[^>]*id="backgammon-game"[^>]*>(.*?)</script>', html, re.S)
    if not m:
        print("FAIL: backgammon-game script not found", file=sys.stderr)
        return 1
    body = m.group(1)
    code = "\n".join(extract_function(body, n) for n in FUNCTIONS if re.search(rf"^function {n}\(", body, re.M))
    code = re.sub(r"^function bgRollDie\(.*?^}\n", "", code, flags=re.M | re.S)
    result = subprocess.run(["node"], input=code + TESTS, text=True, capture_output=True)
    sys.stdout.write(result.stdout)
    if result.returncode:
        print("FAIL:", result.stderr.strip()[:2000], file=sys.stderr)
    return result.returncode


if __name__ == "__main__":
    sys.exit(main())
