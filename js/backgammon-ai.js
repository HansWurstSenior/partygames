(() => {
'use strict';

// ============================================================================
// Partygames Backgammon AI v3 (7 Levels: 1..7 + Web Worker Support)
// Level 6 (Großmeister / Grandmaster):
// - Tournament Opening Book (all 15 non-double opening rolls)
// - Keith Count effective pip evaluation in pure races & cube decisions
// - Exact 36-combination hit probability (direct, combined, doubles, bar)
// - Builder/flexibility, containment/escape, blitz vs. holding-game awareness
// - Deep 2-Ply Expectiminimax across all 21 opponent rolls (up to 14 candidates,
//   750 ms budget, offloaded to Web Worker for zero UI lag)
// ============================================================================

const LEVEL_CFG = [
 null,
 // 1: Einsteiger
 { noise: 34, wPip: 0.25, wMade: 4,  wHome: 5,  wPrime: 3,  wBlot: 26,  wBarOpp: 14, wOff: 14, wAnchor: 4,  twoPly: false, topN: 1,  budgetMs: 40,  dblCap: 5,  useBook: false, useKeith: false },
 // 2: Locker
 { noise: 17, wPip: 0.36, wMade: 7,  wHome: 9,  wPrime: 7,  wBlot: 44,  wBarOpp: 20, wOff: 18, wAnchor: 7,  twoPly: false, topN: 1,  budgetMs: 40,  dblCap: 5,  useBook: false, useKeith: false },
 // 3: Solide
 { noise: 6,  wPip: 0.46, wMade: 10, wHome: 13, wPrime: 13, wBlot: 64,  wBarOpp: 27, wOff: 22, wAnchor: 11, twoPly: false, topN: 1,  budgetMs: 50,  dblCap: 5,  useBook: false, useKeith: false },
 // 4: Stark
 { noise: 1.5,wPip: 0.56, wMade: 12, wHome: 16, wPrime: 19, wBlot: 82,  wBarOpp: 34, wOff: 26, wAnchor: 14, twoPly: false, topN: 1,  budgetMs: 60,  dblCap: 5,  useBook: true,  useKeith: true  },
 // 5: Meister (expanded 2-Ply candidate search for doubles & containment)
 { noise: 0,  wPip: 0.65, wMade: 14.5, wHome: 21, wPrime: 26, wBlot: 102, wBarOpp: 42, wOff: 32, wAnchor: 18, twoPly: true,  topN: 12, budgetMs: 450, dblCap: 14, useBook: true,  useKeith: true  },
 // 6: Großmeister (Deep 2-Ply Expectiminimax, Opening Book, Keith Count, 900ms Worker)
 { noise: 0,  wPip: 0.68, wMade: 15, wHome: 22, wPrime: 28, wBlot: 108, wBarOpp: 44, wOff: 33, wAnchor: 19, twoPly: true,  topN: 18, budgetMs: 900, dblCap: 16, useBook: true,  useKeith: true  },
 // 7: Expert — level 6 search plus exact small bear-offs in the worker
 { noise: 0, wPip: 0.68, wMade: 15, wHome: 22, wPrime: 28, wBlot: 108, wBarOpp: 44, wOff: 33, wAnchor: 19, twoPly: true, topN: 18, budgetMs: 900, dblCap: 16, useBook: true, useKeith: true }
];

// All 21 distinct Backgammon dice rolls with exact probability weights (out of 36)
const ALL_21_ROLLS = [];
for (let d1 = 1; d1 <= 6; d1++) {
 for (let d2 = d1; d2 <= 6; d2++) {
  ALL_21_ROLLS.push({
   dice: d1 === d2 ? [d1, d1, d1, d1] : [d1, d2],
   weight: d1 === d2 ? (1 / 36) : (2 / 36)
  });
 }
}

// Tournament Opening Book (standard XG / GNU BG rollouts, 1-indexed White points: 24..1)
// Each entry maps "hi-lo" -> array of [fromPt1, toPt1] pairs
const OPENING_BOOK = {
 '3-1': [[8, 5], [6, 5]],     // Make the golden 5-point
 '6-1': [[13, 7], [8, 7]],    // Make the bar point (7)
 '4-2': [[8, 4], [6, 4]],     // Make the 4-point
 '5-3': [[8, 3], [6, 3]],     // Make the 3-point
 '6-5': [[24, 18], [18, 13]], // Lover's Leap (escape back checker)
 '6-4': [[24, 18], [18, 14]], // Run to 14
 '6-3': [[24, 18], [13, 10]], // Split & bring builder
 '6-2': [[24, 18], [13, 11]], // Split & bring builder
 '5-4': [[24, 20], [13, 8]],  // Split to 20 & bring builder to 8
 '5-2': [[24, 22], [13, 8]],  // Split to 22 & bring builder to 8
 '5-1': [[24, 23], [13, 8]],  // Split to 23 & bring builder to 8
 '4-3': [[24, 20], [13, 10]], // Split to 20 & bring builder to 10
 '4-1': [[24, 23], [13, 9]],  // Split to 23 & bring builder to 9
 '3-2': [[24, 21], [13, 11]], // Split to 21 & bring builder to 11
 '2-1': [[24, 23], [13, 11]]  // Split to 23 & bring builder to 11
};

function resolveLevel(lvl) {
 const n = Math.round(Number(lvl));
 return Number.isFinite(n) ? Math.max(1, Math.min(7, n)) : 3;
}

function isStartPosition(state) {
 if (state.bar.w !== 0 || state.bar.b !== 0 || state.off.w !== 0 || state.off.b !== 0) return false;
 const p = state.points;
 return p[23] === 2 && p[12] === 5 && p[7] === 3 && p[5] === 5
  && p[0] === -2 && p[11] === -5 && p[16] === -3 && p[18] === -5;
}

function lookupOpeningBook(state, side, legalTurns) {
 if (!isStartPosition(state) || !legalTurns.length) return null;
 const sample = legalTurns[0].moves;
 if (sample.length !== 2 || sample[0].die === sample[1].die) return null;
 const hi = Math.max(sample[0].die, sample[1].die);
 const lo = Math.min(sample[0].die, sample[1].die);
 const bookPairs = OPENING_BOOK[`${hi}-${lo}`];
 if (!bookPairs) return null;

 // Apply book pairs to build target end-state signature (mirrored if side === -1)
 const sim = {
  points: state.points.slice(),
  bar: { w: state.bar.w, b: state.bar.b },
  off: { w: state.off.w, b: state.off.b }
 };
 for (const [f1, t1] of bookPairs) {
  const fromIdx = side === 1 ? (f1 - 1) : (24 - f1);
  const toIdx = side === 1 ? (t1 - 1) : (24 - t1);
  if (sim.points[fromIdx] * side <= 0) return null;
  sim.points[fromIdx] -= side;
  sim.points[toIdx] += side;
 }
 const targetSig = stateSig(sim);
 const match = legalTurns.find(t => stateSig(t.endState) === targetSig);
 return match ? match.moves : null;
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

// Keith Count: tournament-standard effective pip count for pure races & cube decisions
function keithCount(state, side) {
 const pts = state.points;
 let k = pipCount(state, side);
 const c = pt => {
  const idx = side === 1 ? (pt - 1) : (24 - pt);
  const v = pts[idx] * side;
  return v > 0 ? v : 0;
 };
 const c1 = c(1), c2 = c(2), c3 = c(3), c4 = c(4), c5 = c(5), c6 = c(6);
 if (c1 > 1) k += (c1 - 1) * 2;
 if (c2 > 1) k += (c2 - 1);
 if (c3 > 3) k += (c3 - 3);
 if (c4 === 0) k += 1;
 if (c5 === 0) k += 1;
 if (c6 === 0) k += 1;
 return k;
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
 const isOpen = idx => idx >= 0 && idx < 24 && (pts[idx] * side < 2);

 if (oppBar > 0) {
  const entryDie = opp === 1 ? (24 - sq) : (sq + 1);
  let hits = 0;
  for (let d1 = 1; d1 <= 6; d1++) {
   for (let d2 = 1; d2 <= 6; d2++) {
    if (entryDie >= 1 && entryDie <= 6 && (d1 === entryDie || d2 === entryDie)) {
     hits++; continue;
    }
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

 const hasOpp = dist => {
  const from = opp === 1 ? (sq + dist) : (sq - dist);
  return from >= 0 && from < 24 && (pts[from] * opp > 0);
 };

 let anyNear = false;
 for (let d = 1; d <= 12; d++) { if (hasOpp(d)) { anyNear = true; break; } }
 if (!anyNear) return 0;

 let hits = 0;
 for (let d1 = 1; d1 <= 6; d1++) {
  for (let d2 = 1; d2 <= 6; d2++) {
   if (hasOpp(d1) || hasOpp(d2)) { hits++; continue; }
   const sum = d1 + d2;
   if (hasOpp(sum)) {
    const from = opp === 1 ? (sq + sum) : (sq - sum);
    const mid1 = opp === 1 ? (from - d1) : (from + d1);
    const mid2 = opp === 1 ? (from - d2) : (from + d2);
    if (isOpen(mid1) || isOpen(mid2)) { hits++; continue; }
   }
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

 // Terminal win/loss with gammon & backgammon equity
 if (myOff >= 15) {
  if (oppOff > 0) return 5000;
  let oppInMyHome = oppBar > 0;
  if (!oppInMyHome) {
   for (let k = 0; k < 6; k++) {
    const idx = side === 1 ? k : 23 - k;
    if (pts[idx] * opp > 0) { oppInMyHome = true; break; }
   }
  }
  return oppInMyHome ? 7200 : 6200;
 }
 if (oppOff >= 15) {
  if (myOff > 0) return -5000;
  let myInOppHome = myBar > 0;
  if (!myInOppHome) {
   for (let k = 0; k < 6; k++) {
    const idx = side === 1 ? 23 - k : k;
    if (pts[idx] * side > 0) { myInOppHome = true; break; }
   }
  }
  return myInOppHome ? -7200 : -6200;
 }

 const race = isPureRace(state);
 const myPip = (race && cfg.useKeith) ? keithCount(state, side) : pipCount(state, side);
 const oppPip = (race && cfg.useKeith) ? keithCount(state, opp) : pipCount(state, opp);

 let score = (oppPip - myPip) * (race ? cfg.wPip * 2.35 : cfg.wPip);
 score += (myOff - oppOff) * (race ? cfg.wOff * 1.4 : cfg.wOff);
 score += oppBar * cfg.wBarOpp;
 score -= myBar * (cfg.wBarOpp * 1.2);

 // Home board strength & closed-board awareness
 let oppHomeMade = 0;
 let myHomeMade = 0;
 for (let k = 0; k < 6; k++) {
  const myIdx = side === 1 ? k : 23 - k;
  const oppIdx = side === 1 ? 23 - k : k;
  if (pts[myIdx] * side >= 2) myHomeMade++;
  if (pts[oppIdx] * opp >= 2) oppHomeMade++;
 }
 if (oppBar > 0) {
  score += myHomeMade * myHomeMade * 2.6;
  if (myHomeMade === 6) score += 65; // Opponent closed out!
 }
 if (myBar > 0) {
  score -= oppHomeMade * oppHomeMade * 2.8;
  if (oppHomeMade === 6) score -= 70;
 }

 // Count back checkers & opponent's prime for containment/escape logic
 let oppCheckersBehindPrime = 0;
 let myBackCheckers = 0;
 let oppPrimeRun = 0, oppMaxPrime = 0;
 for (let i = 0; i < 24; i++) {
  const distMy = side === 1 ? (i + 1) : (24 - i);
  if (distMy <= 10 && pts[i] * opp > 0) oppCheckersBehindPrime += pts[i] * opp;
  if (distMy >= 19 && pts[i] * side > 0) myBackCheckers += pts[i] * side;
  if (pts[i] * opp >= 2) {
   oppPrimeRun++;
   if (oppPrimeRun > oppMaxPrime) oppMaxPrime = oppPrimeRun;
  } else {
   oppPrimeRun = 0;
  }
 }

 let primeRun = 0;
 let maxPrime = 0;
 let myCheckersInHome = 0;
 let blotCount = 0;
 let builderBonus = 0;

 // Check which key home/bar points are still open (useful for builder evaluation)
 const openKeyPts = [];
 if (!race) {
  for (const kp of [5, 4, 7, 3]) {
   const idx = side === 1 ? (kp - 1) : (24 - kp);
   if (pts[idx] * side < 2) openKeyPts.push(kp);
  }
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
    if (dist === 5) score += 9;       // Golden 5-point
    else if (dist === 4) score += 7;
    else if (dist === 3) score += 3.5;
    myCheckersInHome += v;
   } else if (dist === 7) {
    score += 10; // Bar point
   } else if (dist === 8) {
    score += 5.5;
   } else if (dist >= 19 && dist <= 23) {
    // Anchor value increases when behind in race (holding game / backgame)
    const holdBoost = (myPip > oppPip + 15) ? 1.35 : 1.0;
    score += (cfg.wAnchor + (dist === 20 ? 7 : (dist === 21 ? 4 : 0))) * holdBoost;
   }
   // Penalize burying checkers on 1/2 points early or over-stacking candlesticks (>4)
   if (!race && v > 4) score -= (v - 4) * 5.5;
   if (!race && dist === 1 && v >= 3 && oppCheckersBehindPrime === 0) score -= (v - 2) * 7;
   // Spare checkers (v >= 3) on points 6..13 act as builders for open key points
   if (!race && v >= 3 && dist >= 6 && dist <= 13) {
    for (let k = 0; k < openKeyPts.length; k++) {
     const d = dist - openKeyPts[k];
     if (d >= 1 && d <= 6) builderBonus += 2.2;
    }
   }
  } else {
   primeRun = 0;
   if (v === 1) {
    blotCount++;
    if (dist <= 6) myCheckersInHome += 1;
    if (!race) {
     const hitP = exactHitProb(state, i, side);
     const oppBoardDanger = 1 + oppHomeMade * 0.30;
     const pipLossWeight = 0.55 + (dist / 24) * 0.88;
     score -= (hitP * cfg.wBlot + (hitP === 0 ? 3.5 : 0)) * oppBoardDanger * pipLossWeight;
     // Direct builder bonus for safe outfield/midfield slots aimed at key points
     if (dist >= 6 && dist <= 13 && hitP < 0.28) {
      for (let k = 0; k < openKeyPts.length; k++) {
       const d = dist - openKeyPts[k];
       if (d >= 1 && d <= 6) builderBonus += 1.6;
      }
     }
    } else {
     if (dist <= 6) score -= 2.2;
    }
   }
  }
 }

 score += Math.min(24, builderBonus);

 // Multiple blots in contact compound danger
 if (!race && blotCount >= 3) {
  score -= (blotCount - 2) * 6;
 }

 // Containment penalty: trapped back checkers against strong opponent prime
 if (!race && myBackCheckers > 0 && oppMaxPrime >= 4) {
  score -= myBackCheckers * (oppMaxPrime - 3) * 8;
 }

 // Prime bonus scaled by whether opponent actually has checkers trapped behind it
 if (!race && maxPrime >= 3) {
  const trapFactor = oppCheckersBehindPrime > 0 || oppBar > 0 ? 1.35 : 0.58;
  score += (maxPrime - 2) * cfg.wPrime * trapFactor;
  if (maxPrime >= 4 && (oppCheckersBehindPrime > 0 || oppBar > 0)) score += cfg.wPrime * 0.75;
  if (maxPrime >= 5 && (oppCheckersBehindPrime > 0 || oppBar > 0)) score += cfg.wPrime * 1.65;
 }

 // Blitz / Gammon bonus when attacking with strong home board and opponent on bar
 if (!race && oppOff === 0 && oppBar > 0 && myHomeMade >= 4) {
  score += (myHomeMade - 3) * 14;
 }

 // Bear-off readiness, wastage & clean high-point clearing
 if (myBar === 0 && myCheckersInHome + myOff === 15) {
  score += 34;
  let highest = 0;
  let highCheckers = 0;
  for (let d = 6; d >= 1; d--) {
   const idx = side === 1 ? (d - 1) : (24 - d);
   const cnt = pts[idx] * side;
   if (cnt > 0) {
    if (!highest) highest = d;
    if (d >= 4) highCheckers += cnt;
   }
  }
  // Penalize empty points below highest occupied home point (wastage on non-exact bear-offs)
  for (let d = 1; d < highest; d++) {
   const idx = side === 1 ? (d - 1) : (24 - d);
   if (pts[idx] * side === 0) score -= 4.8;
  }
  // Encourage moving high-point checkers down or off cleanly rather than leaving stragglers
  if (highCheckers > 0 && myOff < 13) {
   score -= highCheckers * 2.4;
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
 let bestScore = -Infinity;
 let maxLen = 0;
 const isDouble = diceArr.length === 4;
 const dblCap = cfg.dblCap || 6;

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
   let ordered = steps;
   if (isDouble && steps.length > dblCap) {
    ordered = steps.slice().sort((a, b) => {
     const aOff = a.to === -1 ? 2 : 0;
     const bOff = b.to === -1 ? 2 : 0;
     const aHit = (a.to >= 0 && cur.points[a.to] * side === -1) ? 1.5 : 0;
     const bHit = (b.to >= 0 && cur.points[b.to] * side === -1) ? 1.5 : 0;
     const aProg = side === 1 ? (a.from - (a.to < 0 ? -1 : a.to)) : ((a.to < 0 ? 24 : a.to) - a.from);
     const bProg = side === 1 ? (b.from - (b.to < 0 ? -1 : b.to)) : ((b.to < 0 ? 24 : b.to) - b.from);
     return (bOff + bHit + bProg * 0.25) - (aOff + aHit + aProg * 0.25);
    });
   }
   const lim = isDouble && ordered.length > dblCap ? dblCap : ordered.length;
   for (let k = 0; k < lim; k++) {
    dfs(applyStepFast(cur, side, ordered[k]), nextRem, depth + 1);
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
 if ((side === 1 ? afterState.off.w : afterState.off.b) >= 15) return 7500;
 let expectedOpp = 0;
 for (let i = 0; i < ALL_21_ROLLS.length; i++) {
  const r = ALL_21_ROLLS[i];
  expectedOpp += r.weight * bestReplyScore1Ply(afterState, opp, r.dice, cfg);
 }
 return -expectedOpp;
}

function stateSig(st) {
 return st.points.join(',') + '|' + st.bar.w + ',' + st.bar.b + '|' + st.off.w + ',' + st.off.b;
}

const BEAROFF_MAX_CHECKERS = 4;
const LEVEL_7_ENDGAME_BUDGET_MS = 300;
const BEAROFF_CACHE_LIMIT = 50000;
const bearoffCache = new Map();
const BEAROFF_TIMEOUT = Symbol('bearoff timeout');

function encodeHome(st, side, base = 5) {
 let code = 0;
 let factor = 1;
 for (let i = 0; i < 6; i++) {
  const n = Math.max(0, st.points[side === 1 ? i : 23 - i] * side);
  code += n * factor;
  factor *= base;
 }
 return code;
}

// Normalized board: index 0 is the 1-point, base-5 digits are checker counts.
function bearoffChildren(code, dice, base = 5) {
 const powers = Array.from({ length: 6 }, (_, i) => base ** i);
 const counts = powers.map(power => Math.floor(code / power) % base);
 const results = new Set();
 let bestDepth = -1, bestDie = 0;
 function walk(value, remaining, depth, firstDie) {
  let highest = 5;
  while (highest >= 0 && !counts[highest]) highest--;
  let moved = false;
  for (let j = 0; highest >= 0 && j < remaining.length; j++) {
   const die = remaining[j];
   if (j && die === remaining[j - 1]) continue;
   const next = remaining.slice();
   next.splice(j, 1);
   for (let from = 0; from <= highest; from++) {
    if (!counts[from]) continue;
    const to = from - die;
    if (to < -1 && from !== highest) continue;
    moved = true;
    counts[from]--;
    if (to >= 0) counts[to]++;
    walk(value - powers[from] + (to >= 0 ? powers[to] : 0), next, depth + 1, firstDie || die);
    if (to >= 0) counts[to]--;
    counts[from]++;
   }
  }
  if (moved) return;
  const tie = depth === 1 ? firstDie : 0;
  if (depth > bestDepth || (depth === bestDepth && tie > bestDie)) {
   results.clear();
   bestDepth = depth;
   bestDie = tie;
  }
  if (depth === bestDepth && tie === bestDie) results.add(value);
 }
 walk(code, dice, 0, 0);
 return results;
}

// Probability the player on roll wins, assuming both maximize win probability.
function bearoffWin(onRoll, waiting, deadline) {
 if (!onRoll) return 1;
 if (!waiting) return 0;
 const key = onRoll * 15625 + waiting;
 const cached = bearoffCache.get(key);
 if (cached !== undefined) return cached;
 if (performance.now() >= deadline) throw BEAROFF_TIMEOUT;
 let probability = 0;
 for (const { dice, weight } of ALL_21_ROLLS) {
  if (performance.now() >= deadline) throw BEAROFF_TIMEOUT;
  let best = 0;
  for (const next of bearoffChildren(onRoll, dice)) {
   best = Math.max(best, 1 - bearoffWin(waiting, next, deadline));
   if (best === 1) break;
  }
  probability += weight * best;
 }
 if (bearoffCache.size >= BEAROFF_CACHE_LIMIT) {
  bearoffCache.delete(bearoffCache.keys().next().value);
 }
 probability = Math.min(1, probability);
 bearoffCache.set(key, probability);
 return probability;
}

function chooseBearoff(state, side, legalTurns, deadline) {
 if (state.bar.w || state.bar.b || 15 - state.off.w > BEAROFF_MAX_CHECKERS ||
     15 - state.off.b > BEAROFF_MAX_CHECKERS ||
     !canBearOffFast(state, side) || !canBearOffFast(state, -side)) return null;
 const waiting = encodeHome(state, -side);
 let bestMoves = null, best = -1;
 try {
  for (const turn of legalTurns) {
   const chance = 1 - bearoffWin(waiting, encodeHome(turn.endState, side), deadline);
   if (chance > best + 1e-12) {
    best = chance;
    bestMoves = turn.moves;
   }
   if (best >= 1) break;
  }
 } catch (error) {
  if (error !== BEAROFF_TIMEOUT) throw error;
  return null;
 }
 return bestMoves;
}

// Cubeless, fixed-stake estimate for home-board races with a live gammon.
function chooseGammonRace(state, side, legalTurns, cfg, deadline) {
 if ((state.off.w && state.off.b) || !canBearOffFast(state, side) ||
     !canBearOffFast(state, -side)) return null;
 const waiting = encodeHome(state, -side, 16);
 const unique = new Map();
 for (const turn of legalTurns) {
  const code = encodeHome(turn.endState, side, 16);
  if (!unique.has(code)) unique.set(code, { code, moves: turn.moves,
   rank: evaluateBoard(turn.endState, side, cfg), sum: 0 });
 }
 const candidates = [...unique.values()].sort((a, b) => b.rank - a.rank).slice(0, 8);
 if (candidates.length < 2) return candidates[0]?.moves || null;
 const rolloutCache = new Map();
 function advance(code, roll) {
  const key = code * 21 + roll;
  if (rolloutCache.has(key)) return rolloutCache.get(key);
  let bestCode = 0, bestScore = Infinity;
  for (const next of bearoffChildren(code, ALL_21_ROLLS[roll].dice, 16)) {
   let x = next, men = 0, pips = 0, shape = 0;
   for (let i = 1; i <= 6; i++, x >>>= 4) {
    const n = x & 15;
    men += n; pips += n * i; shape += n * i * i;
   }
   const score = men * 2 + pips + shape * 0.06;
   if (score < bestScore) { bestScore = score; bestCode = next; }
  }
  rolloutCache.set(key, bestCode);
  return bestCode;
 }
 const rolls = ALL_21_ROLLS.flatMap((r, i) => r.weight > 1 / 36 ? [i, i] : [i]);
 let seed = 0x9e3779b9, completed = 0;
 function roll() {
  seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
  return rolls[(seed >>> 0) % 36];
 }
 function hasBorneOff(code) {
  let men = 0;
  for (let i = 0; i < 6; i++, code >>>= 4) men += code & 15;
  return men < 15;
 }
 function sample(code, sequence) {
  let opponent = waiting;
  if (!code) return hasBorneOff(opponent) ? 1 : 2;
  for (let i = 0; i < sequence.length; ) {
   if (performance.now() >= deadline) return NaN;
   opponent = advance(opponent, sequence[i++]);
   if (!opponent) return hasBorneOff(code) ? -1 : -2;
   code = advance(code, sequence[i++]);
   if (!code) return hasBorneOff(opponent) ? 1 : 2;
  }
  return NaN;
 }
 for (; completed < 256 && performance.now() < deadline; completed++) {
  // At most 90 pips per player; every legal turn consumes at least one.
  const sequence = Array.from({ length: 180 }, roll);
  const values = candidates.map(c => sample(c.code, sequence));
  if (values.some(Number.isNaN)) break;
  candidates.forEach((c, i) => { c.sum += values[i]; });
 }
 if (completed < 32) return null;
 candidates.sort((a, b) => b.sum - a.sum || b.rank - a.rank);
 return candidates[0].moves;
}

function chooseTurn(state, side, legalTurns, level, inWorker = false) {
 if (!Array.isArray(legalTurns) || !legalTurns.length) return [];
 if (legalTurns.length === 1) return legalTurns[0].moves;

 const lvl = resolveLevel(level);
 const cfg = LEVEL_CFG[lvl];
 if (lvl === 7 && inWorker) {
  const deadline = performance.now() + LEVEL_7_ENDGAME_BUDGET_MS;
  const moves = chooseBearoff(state, side, legalTurns, deadline);
  if (moves) return moves;
  const gammonMoves = chooseGammonRace(state, side, legalTurns, cfg, deadline);
  if (gammonMoves) return gammonMoves;
 }

 // 1. Tournament Opening Book for Level 4..6
 if (cfg.useBook) {
  const bookMoves = lookupOpeningBook(state, side, legalTurns);
  if (bookMoves) return bookMoves;
 }

 // 2. 1-Ply Candidate Ranking
 const scored = legalTurns.map(t => ({
  moves: t.moves,
  endState: t.endState,
  score: evaluateBoard(t.endState, side, cfg) + (cfg.noise > 0 ? (Math.random() - 0.5) * cfg.noise * 2 : 0)
 }));
 scored.sort((a, b) => b.score - a.score);

 // 3. 2-Ply Expectiminimax across all 21 opponent rolls (Level 5 & Level 6)
 if (cfg.twoPly && scored.length > 1) {
  const startMs = Date.now();
  const topN = Math.min(cfg.topN || 6, scored.length);
  const budget = cfg.budgetMs || 180;
  for (let i = 0; i < topN; i++) {
   if (i > 1 && Date.now() - startMs > budget) break;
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
 const cfg = LEVEL_CFG[lvl];
 const race = isPureRace(state);
 if (race) {
  // Keith Count tournament doubling rule (add 1/7 penalty to leader -> double if ~3+ ahead, not too good)
  const myK = keithCount(state, side);
  const oppK = keithCount(state, -side);
  const lead = oppK - myK;
  const threshold = Math.max(3, Math.round(myK * 0.08));
  const tooGood = Math.max(10, Math.round(myK * 0.22));
  return lead >= threshold && lead <= tooGood && myK < 120;
 }
 const score = evaluateBoard(state, side, cfg);
 return score > 90 && score < 245;
}

function shouldAcceptDouble(state, side, level) {
 const lvl = resolveLevel(level);
 const cfg = LEVEL_CFG[lvl];
 const race = isPureRace(state);
 if (race) {
  const myK = keithCount(state, side);
  const oppK = keithCount(state, -side);
  const behind = myK - oppK;
  // Standard Keith take point (~11-12% of opponent's count)
  return behind <= Math.max(5, Math.round(oppK * 0.13));
 }
 const score = evaluateBoard(state, side, cfg);
 return score > -135;
}

function evaluateTurn(afterState, side, legalTurns) {
 if (!Array.isArray(legalTurns) || !legalTurns.length) return null;
 const cfg = LEVEL_CFG[6]; // Grandmaster evaluation for Coach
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
 const hintMoves = getHintTurn(legalTurns[0]?.endState ? { points: legalTurns[0].endState.points, bar: legalTurns[0].endState.bar, off: legalTurns[0].endState.off } : afterState, side, legalTurns);
 const hintSig = stateSig(legalTurns.find(t => t.moves === hintMoves)?.endState || afterState);
 const hintIdx = scored.findIndex(x => x.sig === hintSig);
 const hintScore = hintIdx >= 0 ? scored[hintIdx].score : best.score;
 const hintLoss = Math.max(0, best.score - hintScore);
 return {
  bestMoves: best.moves,
  hintMoves,
  hintLoss,
  bestScore: best.score,
  playedScore,
  loss,
  rank: idx >= 0 ? idx + 1 : scored.length,
  totalOptions: scored.length
 };
}

function getHintTurn(state, side, legalTurns) {
 return chooseTurn(state, side, legalTurns, 6);
}

// ============================================================================
// Dual-Mode Bootstrap: Web Worker vs. Window Global (non-blocking Level 6!)
// ============================================================================
if (typeof self !== 'undefined' && typeof window === 'undefined' && typeof self.postMessage === 'function') {
 self.onmessage = e => {
  const { id, state, side, legalTurns, level } = e.data || {};
  try {
   const moves = chooseTurn(state, side, legalTurns, level, true);
   self.postMessage({ id, moves });
  } catch (_) {
   self.postMessage({ id, moves: (legalTurns && legalTurns[0]?.moves) || [] });
  }
 };
 return;
}

let worker = null;
let workerDisabled = false;
let pendingId = 0;
let pendingReq = null;

function runMainThreadFallback(req) {
 setTimeout(() => {
  if (!pendingReq || pendingReq.id !== req.id) return;
  const moves = chooseTurn(req.state, req.side, req.legalTurns, req.level);
  if (pendingReq && pendingReq.id === req.id) {
   const fn = pendingReq.cb;
   pendingReq = null;
   fn(moves);
  }
 }, 35);
}

function ensureWorker() {
 if (workerDisabled || typeof Worker !== 'function') return null;
 if (worker) return worker;
 try {
  worker = new Worker('./js/backgammon-ai.js');
  worker.onmessage = e => {
   const { id, moves } = e.data || {};
   if (pendingReq && pendingReq.id === id) {
    const fn = pendingReq.cb;
    pendingReq = null;
    fn(moves);
   }
  };
  worker.onerror = () => {
   workerDisabled = true;
   try { worker?.terminate(); } catch (_) {}
   worker = null;
   if (pendingReq) runMainThreadFallback(pendingReq);
  };
  return worker;
 } catch (_) {
  workerDisabled = true;
  return null;
 }
}

function chooseTurnAsync(state, side, legalTurns, level, cb) {
 const id = ++pendingId;
 const req = { id, state, side, legalTurns, level, cb };
 pendingReq = req;
 const w = ensureWorker();
 if (w) {
  try {
   w.postMessage({ id, state, side, legalTurns, level });
   return id;
  } catch (_) {
   workerDisabled = true;
   try { w.terminate(); } catch (_) {}
   worker = null;
  }
 }
 runMainThreadFallback(req);
 return id;
}

function cancelAsync() {
 pendingId++;
 pendingReq = null;
}

window.PartygamesBackgammonAI = Object.freeze({
 chooseTurn,
 chooseTurnAsync,
 cancelAsync,
 shouldOfferDouble,
 shouldAcceptDouble,
 pipCount,
 keithCount,
 evaluateTurn,
 getHintTurn
});
})();
