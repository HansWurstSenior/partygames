#!/usr/bin/env python3
"""Backgammon rule regression tests. Runs the real functions from index.html (or js/backgammon-game.js) in Node."""
import argparse, re, shutil, subprocess, sys
from pathlib import Path

FUNCTIONS = ["bgSideNum", "bgOppCol", "bgCanBearOff", "bgCloneBoardState", "bgLegalStepsForDie", "bgApplyStep",
             "bgStateSig", "bgComputeLegalTurns", "bgMaxFollowUpLen", "bgAllowedFirstSteps", "triedOrSeen",
             "bgWinMultiplier", "bgStartPoints", "bgMakeNewGame", "bgCanOfferDoubleNow", "bgDoRoll"]

CUBE_TESTS = r"""
const a = require('node:assert/strict');
const AI = window.PartygamesBackgammonAI;
a.equal(typeof AI.getMatchEquity, 'function', 'getMatchEquity export missing');
a.equal(typeof AI.evaluateCubeDecision, 'function', 'evaluateCubeDecision export missing');

// 1. MET symmetry, diagonal, bounds & Free Drop (1-away vs 2-away post-Crawford)
for (let i = 1; i <= 11; i++) {
  a.equal(AI.getMatchEquity(i, i), 0.5, `diagonal ${i}-${i} must be 0.5`);
  for (let j = i + 1; j <= 11; j++) {
    const pre = AI.getMatchEquity(i, j);
    const inv = AI.getMatchEquity(j, i);
    a.ok(pre > 0.5 && pre < 1, `MET(${i},${j}) out of (0.5,1): ${pre}`);
    a.ok(Math.abs((pre + inv) - 1) < 1e-9, `MET symmetry failed at (${i},${j})`);
  }
}
a.equal(AI.getMatchEquity(1, 2, { crawfordPlayed: true }), 0.5, 'Free Drop 1a-2a post-Crawford must be 0.5');
a.ok(AI.getMatchEquity(1, 2, { crawford: true }) > 0.65, 'Crawford leader 1a-2a must be well above 0.5');
a.ok(AI.getMatchEquity(2, 5) > AI.getMatchEquity(2, 3), 'MET must increase as opponent is farther away');

// 2. Crawford & cube ownership blocks
const startPos = {
  points: [-2,0,0,0,0,5, 0,3,0,0,0,-5, 5,0,0,0,-3,0, -5,0,0,0,0,2],
  bar: { w: 0, b: 0 }, off: { w: 0, b: 0 }
};
const crCtx = { matchTarget: 5, scores: { w: 4, b: 0 }, cubeVal: 1, cubeOwner: null, crawfordGame: true, crawfordPlayed: false };
a.equal(AI.evaluateCubeDecision(startPos, -1, 6, crCtx).canDouble, false, 'Crawford must block doubling');
a.equal(AI.shouldOfferDouble(startPos, -1, 6, crCtx), false, 'shouldOfferDouble must respect Crawford');
const ownCtx = { matchTarget: 1, scores: { w: 0, b: 0 }, cubeVal: 2, cubeOwner: 'w' };
a.equal(AI.evaluateCubeDecision(startPos, -1, 6, ownCtx).canDouble, false, 'Non-owner cannot double');

// 3. Level 1 AI never doubles
const moneyCtx = { matchTarget: 1, scores: { w: 0, b: 0 }, cubeVal: 1, cubeOwner: null, useJacoby: false };
a.equal(AI.shouldOfferDouble(startPos, 1, 1, moneyCtx), false, 'Level 1 must never double');

// 4. Pure race & bearoff6 reuse + exact offerer-on-roll inversion check
const makeRace = (wPts, bPts) => {
  const pts = Array(24).fill(0);
  let wSum = 0, bSum = 0;
  for (const [pt, n] of wPts) { pts[pt - 1] += n; wSum += n; }
  for (const [pt, n] of bPts) { pts[24 - pt] -= n; bSum += n; }
  return { points: pts, bar: { w: 0, b: 0 }, off: { w: 15 - wSum, b: 15 - bSum } };
};
// Equal 60-pip race (~60% for player on roll, no double!)
const eqRace = makeRace([[6, 5], [5, 4], [4, 2], [2, 1]], [[6, 5], [5, 4], [4, 2], [2, 1]]);
const eqRes = AI.evaluateCubeDecision(eqRace, 1, 6, moneyCtx);
a.equal(eqRes.isPureRace, true);
a.equal(eqRes.action, 'no-double', 'Equal race should not be doubled');
a.ok(eqRes.tp > 0.19 && eqRes.tp < 0.23, `Money race live TP should be ~20-22%, got ${eqRes.tp}`);
// Inversion check: responder (`-1`) facing offerer (`1`) in a clearly losing race (`w` on roll with big lead)
const bigLeadRace = makeRace([[4, 3], [3, 3], [2, 2], [1, 2]], [[6, 3], [5, 3], [4, 3], [3, 2], [2, 2]]);
const leadRes = AI.evaluateCubeDecision(bigLeadRace, 1, 6, moneyCtx);
a.equal(leadRes.isPureRace, true);
a.equal(leadRes.takeAction, 'drop', 'Responder facing crushing bear-off lead must drop');
a.equal(AI.shouldAcceptDouble(bigLeadRace, -1, 6, moneyCtx), false, 'shouldAcceptDouble must invert offerer-on-roll POV');

// Exact bear-off6 (<= 6 checkers per side): symmetric race gives offerer > 50%
const bo6 = makeRace([[3, 2], [2, 2], [1, 2]], [[3, 2], [2, 2], [1, 2]]);
const bo6Res = AI.evaluateCubeDecision(bo6, 1, 6, moneyCtx);
a.ok(bo6Res.winProb > 0.60, `On-roll symmetric 6-checker bearoff must strongly favor offerer, got ${bo6Res.winProb}`);
a.equal(bo6Res.gammonWin, 0, 'No gammons when both sides have borne off checkers');

// Borderline inversion test: white on roll with ~78% win chance (take/drop boundary) -> responder ~22%
const midLead = makeRace([[6, 5], [5, 4], [4, 2]], [[6, 6], [5, 4], [4, 2]]);
const midOffer = AI.evaluateCubeDecision(midLead, 1, 6, moneyCtx);
a.equal(AI.shouldAcceptDouble(midLead, -1, 6, moneyCtx), midOffer.takeAction === 'take', 'shouldAcceptDouble must match offerer evaluation');

// 5. Jacoby rule suppresses gammon equity on centered 1-cube no-double (vs non-Jacoby too-good)
const gammonHeavy = {
  points: [2,1,0,0,0,0, 0,0,0,0,0,0, 0,0,0,0,0,0, 0,-2,-3,-3,-3,-3],
  bar: { w: 0, b: 1 }, off: { w: 12, b: 0 }
};
const noJac = AI.evaluateCubeDecision(gammonHeavy, 1, 6, { matchTarget: 1, scores: { w: 0, b: 0 }, cubeVal: 1, useJacoby: false });
const withJac = AI.evaluateCubeDecision(gammonHeavy, 1, 6, { matchTarget: 1, scores: { w: 0, b: 0 }, cubeVal: 1, useJacoby: true });
a.ok(noJac.eqNoDouble > withJac.eqNoDouble + 0.3, `Jacoby must lower 1-cube no-double equity when gammons are live (${noJac.eqNoDouble} vs ${withJac.eqNoDouble})`);
a.equal(noJac.action, 'too-good', `Expected too-good without Jacoby, got ${noJac.action}`);
a.equal(withJac.action, 'double', `Expected double with Jacoby on 1-cube, got ${withJac.action}`);

// 6. Asymmetric match scores & Post-Crawford Free Drop
// At 5a-2a (trailer doubling 2-away leader): leader drops to Crawford (69.7%), so TP drops to ~20% (< money TP).
const trailer5a2aCtx = { matchTarget: 5, scores: { w: 0, b: 3 }, cubeVal: 1, cubeOwner: null, crawfordGame: false, crawfordPlayed: false };
const trailer5a2aRes = AI.evaluateCubeDecision(eqRace, 1, 6, trailer5a2aCtx);
a.ok(trailer5a2aRes.tp > 0.17 && trailer5a2aRes.tp < 0.24, `5a-2a leader TP should be ~20%, got ${trailer5a2aRes.tp}`);
// At 2a-5a (leader doubling 5-away trailer): trailer risks losing the match to 2 pts, so TP rises above 5a-2a.
const leader2a5aCtx = { matchTarget: 5, scores: { w: 3, b: 0 }, cubeVal: 1, cubeOwner: null, crawfordGame: false, crawfordPlayed: false };
const leader2a5aRes = AI.evaluateCubeDecision(eqRace, 1, 6, leader2a5aCtx);
a.ok(leader2a5aRes.tp > trailer5a2aRes.tp + 0.03, `2a-5a trailer TP (${leader2a5aRes.tp}) must exceed 5a-2a leader TP (${trailer5a2aRes.tp})`);
// Post-Crawford 2a trailer vs 1a leader: Free Drop gives exact TP = 0.50.
const postCrCtx = { matchTarget: 5, scores: { w: 4, b: 3 }, cubeVal: 1, cubeOwner: null, crawfordGame: false, crawfordPlayed: true };
const postCrRes = AI.evaluateCubeDecision(eqRace, -1, 6, postCrCtx);
a.equal(postCrRes.action, 'double', 'Post-Crawford 2a trailer should double even race');
a.equal(postCrRes.takeAction, 'drop', 'Post-Crawford 1a leader gets free drop at 50%');
a.ok(Math.abs(postCrRes.tp - 0.5) < 1e-4, `Free drop TP must be 0.5, got ${postCrRes.tp}`);
// 7. Cube-review edge calculations (missed double, wrong double, wrong take, wrong drop)
a.ok(midOffer.action === 'double' && (Math.min(midOffer.eqDoubleTake, midOffer.eqDrop) - midOffer.eqNoDouble) >= 0.04, 'midLead must produce measurable missed-double edge');
a.ok(eqRes.action === 'no-double' && (eqRes.eqNoDouble - Math.min(eqRes.eqDoubleTake, eqRes.eqDrop)) >= 0.04, 'eqRace premature double must produce measurable wrong-double loss');
a.ok(leadRes.takeAction === 'drop' && (leadRes.eqDoubleTake - leadRes.eqDrop) >= 0.04, 'bigLeadRace take must produce measurable wrong-take loss');
a.ok(midOffer.takeAction === 'take' && (midOffer.eqDrop - midOffer.eqDoubleTake) >= 0.04, 'midLead drop must produce measurable wrong-drop loss');
console.log('Backgammon MET/Cube tests passed');
"""

TESTS = r"""
const a = require('node:assert/strict');
var selectedFrom, pendingSteps, turnBackup, coachHintStep, coachHintUsed, diceRollAnim, diceRollAnimTimer;
var bgOnline = null, cfgMoveSpeed = 'normal';
const bgMakeToken = () => '0123456789abcdef01234567';
const L = x => x, buzz = () => {}, bgRender = () => {}, bgIsAiTurn = () => false, bgMaybeAutoBearOff = () => {}, bgMaybeAutoRoll = () => {};
const bgScheduleRollLuck = () => {}, bgMaybeRecordMissedDouble = () => {}, bgRecordTurnSteps = () => {}, bgRecordMatEvent = () => {}, bgPlaySfx = () => {};
const bgBroadcastState = () => {}, bgScheduleAiTurn = () => {}, bgMaybeAutoSkipNoMoves = () => {};
const rolls = [4, 4, 2, 5]; var bgRollDie = () => rolls.shift();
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
g = bgMakeNewGame({ mode: 'local', matchTarget: 1, useCube: true, scores: { w: 0, b: 0 } });
g.openingPending = false; a.equal(bgCanOfferDoubleNow(), true, 'Single game with cube must allow doubling');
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
    ai_path = Path(args.html).parent / "js" / "backgammon-ai.js"
    if not ai_path.is_file():
        print(f"FAIL: {ai_path} not found", file=sys.stderr)
        return 1
    ai_harness = "global.window={};global.localStorage={getItem(){return null},setItem(){}};\n" + ai_path.read_text(encoding="utf-8") + CUBE_TESTS
    ai_res = subprocess.run(["node"], input=ai_harness, text=True, capture_output=True)
    sys.stdout.write(ai_res.stdout)
    if ai_res.returncode:
        print("FAIL:", ai_res.stderr.strip()[:2000], file=sys.stderr)
    return ai_res.returncode


if __name__ == "__main__":
    sys.exit(main())
