(() => {
'use strict';

// ============================================================================
// Partygames Backgammon AI v2 (5 levels + 2-Ply Expectiminimax on Level 5)
// Exact 36-roll hit probability, prime/containment evaluation, bear-off
// optimization, and 2-ply expected equity search for low error-rate play.
// ============================================================================

const LEVEL_CFG = [
 null,
 // 1: Einsteiger
 { noise: 34, wPip: 0.25, wMade: 4,  wHome: 5,  wPrime: 3,  wBlot: 26,  wBarOpp: 14, wOff: 14, wAnchor: 4,  twoPly: false },
 // 2: Locker
 { noise: 17, wPip: 0.36, wMade: 7,  wHome: 9,  wPrime: 7,  wBlot: 44,  wBarOpp: 20, wOff: 18, wAnchor: 7,  twoPly: false },
 // 3: Solide
 { noise: 6,  wPip: 0.46, wMade: 10, wHome: 13, wPrime: 13, wBlot: 64,  wBarOpp: 27, wOff: 22, wAnchor: 11, twoPly: false },
 // 4: Stark
 { noise: 1.5,wPip: 0.56, wMade: 12, wHome: 16, wPrime: 19, wBlot: 82,  wBarOpp: 34, wOff: 26, wAnchor: 14, twoPly: false },
 // 5: Meister (2-Ply Expectiminimax, zero noise)
 { noise: 0,  wPip: 0.64, wMade: 14, wHome: 20, wPrime: 25, wBlot: 98,  wBarOpp: 40, wOff: 31, wAnchor: 17, twoPly: true }
];

// All 21 distinct Backgammon dice rolls with their exact probability weights (out of 36)
const ALL_21_ROLLS = [];
for (let d1 = 1; d1 <= 6; d1++) {
 for (let d2 = d1; d2 <= 6; d2++) {
  ALL_21_ROLLS.push({
   dice: d1 === d2 ? [d1, d1, d1, d1] : [d1, d2],
   weight: d1 === d2 ? (1 / 36) : (2 / 36)
  });
 }
}

function resolveLevel(lvl) {
 const n = Math.round(Number(lvl));
 return Number.isFinite(n) ? Math.max(1, Math.min(5, n)) : 3;
}

function pipCount(state, side) {
 const pts = state.points;
 let pips = (side === 1 ? state.bar.w : state.bar.b) * 25;
 for (let i = 0; i < 24; i++) {
  const v = pts[i];
  if (side === 1 && v > 0) pips += v * (i + 1);
  else if (side === -1 && v < 0) pips += (-v) * (24 - i);
 }
 return pips;
}

function isPureRace(state) {
 if (state.bar.w > 0 || state.bar.b > 0) return false;
 let maxW = -1, minB = 24;
 for (let i = 0; i < 24; i++) {
  if (state.points[i] > 0 && i > maxW) maxW = i;
  if (state.points[i] < 0 && i < minB) minB = i;
 }
 return maxW < minB;
}

// Exact probability (0..1) that opponent hits a blot at `sq` on the very next roll (36 combos)
function exactHitProb(state, sq, side) {
 const pts = state.points;
 const opp = -side;
 const oppBar = opp === 1 ? state.bar.w : state.bar.b;

 // Helper: can opponent reach `target` from `from` using a single die `d`?
 const isOpen = idx => idx >= 0 && idx < 24 && (pts[idx] * side < 2);

 if (oppBar > 0) {
  // Opponent MUST enter from bar first
  const entryDie = opp === 1 ? (24 - sq) : (sq + 1);
  let hits = 0;
  for (let d1 = 1; d1 <= 6; d1++) {
   for (let d2 = 1; d2 <= 6; d2++) {
    // Direct entry hit
    if (entryDie >= 1 && entryDie <= 6 && (d1 === entryDie || d2 === entryDie)) {
     hits++; continue;
    }
    // Only 1 checker on bar: enter with one die, then hit `sq` with the other
    if (oppBar === 1) {
     const e1 = opp === 1 ? (24 - d1) : (d1 - 1);
     const e2 = opp === 1 ? (24 - d2) : (d2 - 1);
     if (isOpen(e1) && (opp === 1 ? e1 - d2 : e1 + d2) === sq) { hits++; continue; }
     if (isOpen(e2) && (opp === 1 ? e2 - d1 : e2 + d1) === sq) { hits++; continue; }
     if (d1 === d2 && isOpen(e1)) {
      const s2 = opp === 1 ? e1 - d1 : e1 + d1;
      const s3 = opp === 1 ? s2 - d1 : s2 + d1;
      const s4 = opp === 1 ? s3 - d1 : s3 + d1;
      if (s2 === sq || (isOpen(s2) && s3 === sq) || (isOpen(s2) && isOpen(s3) && s4 === sq)) { hits++; continue; }
     }
    }
   }
  }
  return hits / 36;
 }

 // No opponent checker on bar: check direct (1..6) and combined (2..12) shots
 // Pre-check which distances 1..12 have an opponent checker
 const hasOpp = dist => {
  const from = opp === 1 ? (sq + dist) : (sq - dist);
  return from >= 0 && from < 24 && (pts[from] * opp > 0);
 };

 // Quick exit if no opponent checker within 12 pips
 let anyNear = false;
 for (let d = 1; d <= 12; d++) { if (hasOpp(d)) { anyNear = true; break; } }
 if (!anyNear) return 0;

 let hits = 0;
 for (let d1 = 1; d1 <= 6; d1++) {
  for (let d2 = 1; d2 <= 6; d2++) {
   // Direct 1-die hit
   if (hasOpp(d1) || hasOpp(d2)) { hits++; continue; }
   // 2-die combined hit (d1 + d2)
   const sum = d1 + d2;
   if (hasOpp(sum)) {
    const from = opp === 1 ? (sq + sum) : (sq - sum);
    const mid1 = opp === 1 ? (from - d1) : (from + d1);
    const mid2 = opp === 1 ? (from - d2) : (from + d2);
    if (isOpen(mid1) || isOpen(mid2)) { hits++; continue; }
   }
   // 3-die or 4-die hit on doubles
   if (d1 === d2) {
    const d3 = d1 * 3;
    if (d3 <= 12 && hasOpp(d3)) {
     const from = opp === 1 ? (sq + d3) : (sq - d3);
     const m1 = opp === 1 ? (from - d1) : (from + d1);
     const m2 = opp === 1 ? (m1 - d1) : (m1 + d1);
     if (isOpen(m1) && isOpen(m2)) { hits++; continue; }
    }
    const d4 = d1 * 4;
    if (d4 <= 12 && hasOpp(d4)) {
     const from = opp === 1 ? (sq + d4) : (sq - d4);
     const m1 = opp === 1 ? (from - d1) : (from + d1);
     const m2 = opp === 1 ? (m1 - d1) : (m1 + d1);
     const m3 = opp === 1 ? (m2 - d1) : (m2 + d1);
     if (isOpen(m1) && isOpen(m2) && isOpen(m3)) { hits++; continue; }
    }
   }
  }
 }
 return hits / 36;
}

function evaluateBoard(state, side, cfg) {
 const pts = state.points;
 const opp = -side;
 const myBar = side === 1 ? state.bar.w : state.bar.b;
 const oppBar = side === 1 ? state.bar.b : state.bar.w;
 const myOff = side === 1 ? state.off.w : state.off.b;
 const oppOff = side === 1 ? state.off.b : state.off.w;

 if (myOff >= 15) return 5000 + (oppOff === 0 ? 1200 : 0);
 if (oppOff >= 15) return -5000 - (myOff === 0 ? 1200 : 0);

 const myPip = pipCount(state, side);
 const oppPip = pipCount(state, opp);
 const race = isPureRace(state);

 let score = (oppPip - myPip) * (race ? cfg.wPip * 2.25 : cfg.wPip);
 score += (myOff - oppOff) * (race ? cfg.wOff * 1.35 : cfg.wOff);
 score += oppBar * cfg.wBarOpp;
 score -= myBar * (cfg.wBarOpp * 1.18);

 // Home board strength
 let oppHomeMade = 0;
 let myHomeMade = 0;
 for (let k = 0; k < 6; k++) {
  const myIdx = side === 1 ? k : 23 - k;
  const oppIdx = side === 1 ? 23 - k : k;
  if (pts[myIdx] * side >= 2) myHomeMade++;
  if (pts[oppIdx] * opp >= 2) oppHomeMade++;
 }
 if (oppBar > 0) score += myHomeMade * myHomeMade * 2.2;
 if (myBar > 0) score -= oppHomeMade * oppHomeMade * 2.4;

 let primeRun = 0;
 let maxPrime = 0;
 let myCheckersInHome = 0;
 let oppCheckersBehindPrime = 0;

 // Count opponent back checkers for prime value
 for (let i = 0; i < 24; i++) {
  const distMy = side === 1 ? (i + 1) : (24 - i);
  if (distMy <= 10 && pts[i] * opp > 0) oppCheckersBehindPrime += pts[i] * opp;
 }

 for (let i = 0; i < 24; i++) {
  const v = pts[i] * side;
  const dist = side === 1 ? (i + 1) : (24 - i); // 1..6 own home, 19..24 opp home
  if (v >= 2) {
   primeRun++;
   if (primeRun > maxPrime) maxPrime = primeRun;
   score += cfg.wMade;
   if (dist <= 6) {
    score += cfg.wHome;
    if (dist === 5) score += 8;       // Golden 5-point
    else if (dist === 4) score += 6;
    else if (dist === 3) score += 3;
    myCheckersInHome += v;
   } else if (dist === 7) {
    score += 9; // Bar point
   } else if (dist === 8) {
    score += 5;
   } else if (dist >= 19 && dist <= 23) {
    score += cfg.wAnchor + (dist === 20 ? 6 : 0); // 20-point is the best defensive anchor
   }
   // Penalize burying checkers on 1/2 points early or over-stacking (>4)
   if (!race && v > 4) score -= (v - 4) * 5;
   if (!race && dist === 1 && v >= 3) score -= (v - 2) * 6;
  } else {
   primeRun = 0;
   if (v === 1) {
    if (dist <= 6) myCheckersInHome += 1;
    if (!race) {
     const hitP = exactHitProb(state, i, side);
     const oppBoardDanger = 1 + oppHomeMade * 0.28;
     const pipLossWeight = 0.55 + (dist / 24) * 0.85;
     score -= (hitP * cfg.wBlot + (hitP === 0 ? 3.5 : 0)) * oppBoardDanger * pipLossWeight;
    } else {
     // Pure race bear-off smoothness: slight penalty for gaps on high home points
     if (dist <= 6) score -= 2.2;
    }
   }
  }
 }

 // Prime bonus scaled by whether opponent actually has checkers trapped behind it
 if (!race && maxPrime >= 3) {
  const trapFactor = oppCheckersBehindPrime > 0 || oppBar > 0 ? 1.25 : 0.55;
  score += (maxPrime - 2) * cfg.wPrime * trapFactor;
  if (maxPrime >= 5 && (oppCheckersBehindPrime > 0 || oppBar > 0)) score += cfg.wPrime * 1.4;
 }

 // Bear-off readiness & wastage optimization
 if (myBar === 0 && myCheckersInHome + myOff === 15) {
  score += 28;
  // Penalize empty points below occupied points during bear-off
  let highest = 0;
  for (let d = 6; d >= 1; d--) {
   const idx = side === 1 ? (d - 1) : (24 - d);
   if (pts[idx] * side > 0) { highest = d; break; }
  }
  for (let d = 1; d < highest; d++) {
   const idx = side === 1 ? (d - 1) : (24 - d);
   if (pts[idx] * side === 0) score -= 3.5;
  }
 }

 return score;
}

// ============================================================================
// Fast internal move generator for 2-Ply Expectiminimax lookahead
// ============================================================================
function canBearOffFast(st, side) {
 if ((side === 1 ? st.bar.w : st.bar.b) > 0) return false;
 const pts = st.points;
 if (side === 1) {
  for (let i = 6; i < 24; i++) if (pts[i] > 0) return false;
  return true;
 }
 for (let i = 0; i < 18; i++) if (pts[i] < 0) return false;
 return true;
}

function legalStepsFast(st, side, die) {
 const pts = st.points;
 const myBar = side === 1 ? st.bar.w : st.bar.b;
 const out = [];
 if (myBar > 0) {
  const to = side === 1 ? (24 - die) : (die - 1);
  if (pts[to] * side >= -1) out.push({ from: -2, to, die });
  return out;
 }
 const canOff = canBearOffFast(st, side);
 for (let i = 0; i < 24; i++) {
  if (pts[i] * side <= 0) continue;
  const to = side === 1 ? (i - die) : (i + die);
  if (to >= 0 && to < 24) {
   if (pts[to] * side >= -1) out.push({ from: i, to, die });
  } else if (canOff) {
   const exact = side === 1 ? (i + 1 === die) : (24 - i === die);
   if (exact) {
    out.push({ from: i, to: -1, die });
   } else {
    let higher = false;
    if (side === 1) { for (let h = i + 1; h <= 5; h++) if (pts[h] > 0) { higher = true; break; } }
    else { for (let h = 18; h < i; h++) if (pts[h] < 0) { higher = true; break; } }
    if (!higher) out.push({ from: i, to: -1, die });
   }
  }
 }
 return out;
}

function applyStepFast(st, side, step) {
 const next = {
  points: st.points.slice(),
  bar: { w: st.bar.w, b: st.bar.b },
  off: { w: st.off.w, b: st.off.b }
 };
 if (step.from === -2) {
  if (side === 1) next.bar.w--; else next.bar.b--;
 } else {
  next.points[step.from] -= side;
 }
 if (step.to === -1) {
  if (side === 1) next.off.w++; else next.off.b++;
 } else {
  if (next.points[step.to] * side === -1) {
   next.points[step.to] = 0;
   if (side === 1) next.bar.b++; else next.bar.w++;
  }
  next.points[step.to] += side;
 }
 return next;
}

function bestReplyScore1Ply(st, side, diceArr, cfg) {
 // Find the maximum 1-ply score achievable by `side` for `diceArr`
 let bestScore = -Infinity;
 let maxLen = 0;
 const isDouble = diceArr.length === 4;

 function dfs(cur, rem, depth) {
  if (!rem.length) {
   if (depth > maxLen) { maxLen = depth; bestScore = evaluateBoard(cur, side, cfg); }
   else if (depth === maxLen) {
    const sc = evaluateBoard(cur, side, cfg);
    if (sc > bestScore) bestScore = sc;
   }
   return;
  }
  const tried = new Set();
  let any = false;
  for (let i = 0; i < rem.length; i++) {
   const d = rem[i];
   if (tried.has(d)) continue;
   tried.add(d);
   const steps = legalStepsFast(cur, side, d);
   if (!steps.length) continue;
   any = true;
   const nextRem = rem.slice();
   nextRem.splice(i, 1);
   // On doubles, cap branching slightly per ply to keep 2-ply ultra fast
   const lim = isDouble && steps.length > 5 ? 5 : steps.length;
   for (let k = 0; k < lim; k++) {
    dfs(applyStepFast(cur, side, steps[k]), nextRem, depth + 1);
   }
  }
  if (!any) {
   if (depth > maxLen) { maxLen = depth; bestScore = evaluateBoard(cur, side, cfg); }
   else if (depth === maxLen) {
    const sc = evaluateBoard(cur, side, cfg);
    if (sc > bestScore) bestScore = sc;
   }
  }
 }

 dfs(st, diceArr, 0);
 return bestScore === -Infinity ? evaluateBoard(st, side, cfg) : bestScore;
}

function expectiminimax2Ply(afterState, side, cfg) {
 const opp = -side;
 // If game already won on this move, return immediate win score
 if ((side === 1 ? afterState.off.w : afterState.off.b) >= 15) return 6000;
 let expectedOpp = 0;
 for (let i = 0; i < ALL_21_ROLLS.length; i++) {
  const r = ALL_21_ROLLS[i];
  expectedOpp += r.weight * bestReplyScore1Ply(afterState, opp, r.dice, cfg);
 }
 // Negate opponent's expected score from our perspective
 return -expectedOpp;
}

function chooseTurn(state, side, legalTurns, level) {
 if (!Array.isArray(legalTurns) || !legalTurns.length) return [];
 if (legalTurns.length === 1) return legalTurns[0].moves;

 const lvl = resolveLevel(level);
 const cfg = LEVEL_CFG[lvl];

 const scored = legalTurns.map(t => ({
  moves: t.moves,
  endState: t.endState,
  score: evaluateBoard(t.endState, side, cfg) + (cfg.noise > 0 ? (Math.random() - 0.5) * cfg.noise * 2 : 0)
 }));
 scored.sort((a, b) => b.score - a.score);

 // Level 5 (Meister): refine top candidates using 2-ply Expectiminimax across all 21 rolls
 if (cfg.twoPly && scored.length > 1) {
  const startMs = Date.now();
  const topN = Math.min(6, scored.length);
  for (let i = 0; i < topN; i++) {
   if (i > 0 && Date.now() - startMs > 180) break;
   scored[i].score2 = expectiminimax2Ply(scored[i].endState, side, cfg);
  }
  const refined = scored.slice(0, topN).filter(x => typeof x.score2 === 'number');
  if (refined.length) {
   refined.sort((a, b) => b.score2 - a.score2);
   return refined[0].moves;
  }
 }

 return scored[0].moves;
}

function shouldOfferDouble(state, side, level) {
 const lvl = resolveLevel(level);
 if (lvl <= 1) return false;
 const myPip = pipCount(state, side);
 const oppPip = pipCount(state, -side);
 const race = isPureRace(state);
 if (race && oppPip > myPip + 14 && myPip < 110) return true;
 const score = evaluateBoard(state, side, LEVEL_CFG[lvl]);
 return score > 95 && score < 240;
}

function shouldAcceptDouble(state, side, level) {
 const lvl = resolveLevel(level);
 const score = evaluateBoard(state, side, LEVEL_CFG[lvl]);
 return score > -135;
}

function stateSig(st) {
 return st.points.join(',') + '|' + st.bar.w + ',' + st.bar.b + '|' + st.off.w + ',' + st.off.b;
}

function evaluateTurn(afterState, side, legalTurns) {
 if (!Array.isArray(legalTurns) || !legalTurns.length) return null;
 const cfg = LEVEL_CFG[5];
 const scored = legalTurns.map(t => ({
  moves: t.moves,
  endState: t.endState,
  sig: stateSig(t.endState),
  score: evaluateBoard(t.endState, side, cfg)
 }));
 scored.sort((a, b) => b.score - a.score);
 const best = scored[0];
 const targetSig = stateSig(afterState);
 const idx = scored.findIndex(x => x.sig === targetSig);
 const playedScore = idx >= 0 ? scored[idx].score : evaluateBoard(afterState, side, cfg);
 const loss = Math.max(0, best.score - playedScore);
 return {
  bestMoves: best.moves,
  bestScore: best.score,
  playedScore,
  loss,
  rank: idx >= 0 ? idx + 1 : scored.length,
  totalOptions: scored.length
 };
}

function getHintTurn(state, side, legalTurns) {
 return chooseTurn(state, side, legalTurns, 5);
}

window.PartygamesBackgammonAI = Object.freeze({
 chooseTurn,
 shouldOfferDouble,
 shouldAcceptDouble,
 pipCount,
 evaluateTurn,
 getHintTurn
});
})();
