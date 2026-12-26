(() => {
'use strict';

// ============================================================================
// Partygames Backgammon AI v3.4 (7 Levels: 1..7 + Luck Engine + Web Worker Support)
// Level 6 (Experte / Expert) & Level 7 (Meister / Master):
// - Tournament Opening Book (all 15 non-double opening rolls)
// - Keith Count & EPC-6 effective pip evaluation in pure races & cube decisions
// - Exact 36-combination hit probability (direct, combined, doubles, bar)
// - Builder/flexibility, exact prime/containment, blitz vs. holding-game awareness
// - Deep 2-Ply Expectiminimax across all 21 opponent rolls (up to 18 candidates,
//   900 ms budget, offloaded to Web Worker for zero UI lag)
// ============================================================================

const LEVEL_CFG = [
 null,
 // 1: Einsteiger
 { noise: 34, wPip: 0.25, wMade: 4,  wHome: 5,  wPrime: 3,  wBlot: 26,  wBarOpp: 14, wOff: 14, wAnchor: 4,  twoPly: false, topN: 1,  budgetMs: 40,  dblCap: 5,  useBook: false, useKeith: false, useEpc6: false },
 // 2: Locker
 { noise: 17, wPip: 0.36, wMade: 7,  wHome: 9,  wPrime: 7,  wBlot: 44,  wBarOpp: 20, wOff: 18, wAnchor: 7,  twoPly: false, topN: 1,  budgetMs: 40,  dblCap: 5,  useBook: false, useKeith: false, useEpc6: false },
 // 3: Solide
 { noise: 6,  wPip: 0.46, wMade: 10, wHome: 13, wPrime: 13, wBlot: 64,  wBarOpp: 27, wOff: 22, wAnchor: 11, twoPly: false, topN: 1,  budgetMs: 50,  dblCap: 5,  useBook: false, useKeith: false, useEpc6: false },
 // 4: Stark
 { noise: 1.5,wPip: 0.56, wMade: 12, wHome: 16, wPrime: 19, wBlot: 82,  wBarOpp: 34, wOff: 26, wAnchor: 14, twoPly: false, topN: 1,  budgetMs: 60,  dblCap: 5,  useBook: true,  useKeith: true,  useEpc6: false },
 // 5: Turnier (expanded 2-Ply candidate search for doubles & containment)
 { noise: 0,  wPip: 0.65, wMade: 14.5, wHome: 21, wPrime: 26, wBlot: 102, wBarOpp: 42, wOff: 32, wAnchor: 18, twoPly: true,  topN: 12, budgetMs: 450, dblCap: 14, useBook: true,  useKeith: true,  useEpc6: true  },
 // 6: Experte (Deep 2-Ply Expectiminimax, Opening Book, Keith/EPC-6, 900ms Worker)
 { noise: 0,  wPip: 0.68, wMade: 15, wHome: 22, wPrime: 28, wBlot: 108, wBarOpp: 44, wOff: 33, wAnchor: 19, twoPly: true,  topN: 18, budgetMs: 900, dblCap: 16, useBook: true,  useKeith: true,  useEpc6: true  },
 // 7: Meister — level 6 search plus exact bear-offs (<=4 exact 2-sided, <=6 1-sided PDF/EPC)
 { noise: 0,  wPip: 0.68, wMade: 15, wHome: 22, wPrime: 28, wBlot: 108, wBarOpp: 44, wOff: 33, wAnchor: 19, twoPly: true,  topN: 18, budgetMs: 900, dblCap: 16, useBook: true,  useKeith: true,  useEpc6: true  }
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
// Accounts for bar re-entry + board hits (including doubles up to 24 pips away).
function exactHitProb(state, sq, side) {
 const pts = state.points;
 const opp = -side;
 const oppBar = opp === 1 ? state.bar.w : state.bar.b;
 const dir = side;
 const maxDist = opp === 1 ? (23 - sq) : sq;
 let oppMask = 0, openMask = 0;
 for (let d = 1; d <= maxDist; d++) {
  const from = sq - dir * d;
  const v = pts[from] * side;
  if (v < 0) oppMask |= (1 << (d - 1));
  if (v < 2) openMask |= (1 << (d - 1));
 }
 const canHitDist = (d) => d >= 1 && d <= maxDist && ((oppMask >>> (d - 1)) & 1) !== 0;
 const isOpenDist = (d) => d >= 1 && d <= maxDist && ((openMask >>> (d - 1)) & 1) !== 0;
 const isOpenIdx = (idx) => idx >= 0 && idx < 24 && (pts[idx] * side < 2);

 if (oppBar > 0) {
  const entryDie = opp === 1 ? (24 - sq) : (sq + 1);
  let hits = 0;
  for (let d1 = 1; d1 <= 6; d1++) {
   const e1 = opp === 1 ? (24 - d1) : (d1 - 1);
   const e1Open = isOpenIdx(e1);
   for (let d2 = d1; d2 <= 6; d2++) {
    const w = d1 === d2 ? 1 : 2;
    if (d1 === d2) {
     if (!e1Open) continue;
     if (d1 === entryDie) { hits += w; continue; }
     const rem = 4 - oppBar;
     if (rem <= 0) continue;
     let hit = false;
     let sIdx = e1;
     for (let k = 1; k <= rem; k++) {
      sIdx += dir * d1;
      if (sIdx === sq) { hit = true; break; }
      if (!isOpenIdx(sIdx)) break;
     }
     if (!hit) {
      for (let k = 1; k <= rem; k++) {
       const dk = k * d1;
       if (canHitDist(dk)) { hit = true; break; }
       if (!isOpenDist(dk)) break;
      }
     }
     if (hit) hits += w;
    } else {
     if (d1 === entryDie || d2 === entryDie) { hits += w; continue; }
     if (oppBar === 1) {
      const e2 = opp === 1 ? (24 - d2) : (d2 - 1);
      const e2Open = isOpenIdx(e2);
      if (e1Open && ((e1 + dir * d2) === sq || canHitDist(d2))) { hits += w; continue; }
      if (e2Open && ((e2 + dir * d1) === sq || canHitDist(d1))) { hits += w; continue; }
     }
    }
   }
  }
  return hits / 36;
 }

 if (!oppMask) return 0;
 let hits = 0;
 for (let d1 = 1; d1 <= 6; d1++) {
  const h1 = canHitDist(d1);
  const o1 = isOpenDist(d1);
  for (let d2 = d1; d2 <= 6; d2++) {
   const w = d1 === d2 ? 1 : 2;
   if (h1 || canHitDist(d2)) { hits += w; continue; }
   if (d1 !== d2) {
    if ((o1 || isOpenDist(d2)) && canHitDist(d1 + d2)) hits += w;
   } else if (o1) {
    const d2x = d1 * 2, d3x = d1 * 3, d4x = d1 * 4;
    if (canHitDist(d2x) || (isOpenDist(d2x) && (canHitDist(d3x) || (isOpenDist(d3x) && canHitDist(d4x))))) {
     hits += w;
    }
   }
  }
 }
 return hits / 36;
}

function terminalWinScore(state, winnerSide) {
 const loser = -winnerSide;
 const loserOff = loser === 1 ? state.off.w : state.off.b;
 if (loserOff > 0) return 5000;
 const loserBar = loser === 1 ? state.bar.w : state.bar.b;
 if (loserBar > 0) return 7200;
 const pts = state.points;
 for (let k = 0; k < 6; k++) {
  const idx = winnerSide === 1 ? k : (23 - k);
  if (pts[idx] * loser > 0) return 7200;
 }
 return 6200;
}

function evaluateBoard(state, side, cfg) {
 const pts = state.points;
 const opp = -side;
 const myBar = side === 1 ? state.bar.w : state.bar.b;
 const oppBar = side === 1 ? state.bar.b : state.bar.w;
 const myOff = side === 1 ? state.off.w : state.off.b;
 const oppOff = side === 1 ? state.off.b : state.off.w;

 // Terminal win/loss with gammon & backgammon equity
 if (myOff >= 15) return terminalWinScore(state, side);
 if (oppOff >= 15) return -terminalWinScore(state, opp);

 const race = isPureRace(state);
 const myPip = race
  ? ((cfg.useEpc6 && myOff >= 9 && canBearOffFast(state, side)) ? getEpc6(state, side) : (cfg.useKeith ? keithCount(state, side) : pipCount(state, side)))
  : pipCount(state, side);
 const oppPip = race
  ? ((cfg.useEpc6 && oppOff >= 9 && canBearOffFast(state, opp)) ? getEpc6(state, opp) : (cfg.useKeith ? keithCount(state, opp) : pipCount(state, opp)))
  : pipCount(state, opp);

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

 // Build exact prime segments (in side's distance coords 1..24: side moves 24->1, opp moves 1->24)
 // so containment bonuses/penalties only fire when checkers are actually trapped behind that prime.
 let myPrimes = null, oppPrimes = null;
 if (!race) {
  let myRunStart = 0, myRunLen = 0, oppRunStart = 0, oppRunLen = 0;
  for (let dist = 1; dist <= 25; dist++) {
   const idx = dist <= 24 ? (side === 1 ? (dist - 1) : (24 - dist)) : -1;
   const val = idx >= 0 ? pts[idx] * side : 0;
   if (val >= 2) {
    if (myRunLen === 0) myRunStart = dist;
    myRunLen++;
   } else if (myRunLen > 0) {
    if (myRunLen >= 3) (myPrimes || (myPrimes = [])).push(myRunStart, dist - 1, myRunLen);
    myRunLen = 0;
   }
   if (val <= -2) {
    if (oppRunLen === 0) oppRunStart = dist;
    oppRunLen++;
   } else if (oppRunLen > 0) {
    if (oppRunLen >= 3) (oppPrimes || (oppPrimes = [])).push(oppRunStart, dist - 1, oppRunLen);
    oppRunLen = 0;
   }
  }
 }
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
   if (!race && dist === 1 && v >= 3 && oppBar === 0) score -= (v - 2) * 7;
   // Spare checkers (v >= 3) on points 6..13 act as builders for open key points
   if (!race && v >= 3 && dist >= 6 && dist <= 13) {
    for (let k = 0; k < openKeyPts.length; k++) {
     const d = dist - openKeyPts[k];
     if (d >= 1 && d <= 6) builderBonus += 2.2;
    }
   }
  } else {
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

 // Exact prime & containment evaluation: only count checkers truly behind each prime
 if (!race && oppPrimes) {
  let worstPen = 0;
  for (let p = 0; p < oppPrimes.length; p += 3) {
   const backD = oppPrimes[p + 1], len = oppPrimes[p + 2];
   if (len < 4) continue;
   let trapped = myBar;
   for (let d = backD + 1; d <= 24; d++) {
    const idx = side === 1 ? (d - 1) : (24 - d);
    const v = pts[idx] * side;
    if (v > 0) trapped += v;
   }
   if (trapped > 0) {
    const mult = len >= 6 ? 15 : (len === 5 ? 11.5 : 8);
    const pen = trapped * (len - 3) * mult;
    if (pen > worstPen) worstPen = pen;
   }
  }
  score -= worstPen;
 }

 if (!race && myPrimes) {
  let bestPrimeBonus = 0;
  for (let p = 0; p < myPrimes.length; p += 3) {
   const frontD = myPrimes[p], len = myPrimes[p + 2];
   let trapped = oppBar;
   for (let d = 1; d < frontD; d++) {
    const idx = side === 1 ? (d - 1) : (24 - d);
    const v = pts[idx] * opp;
    if (v > 0) trapped += v;
   }
   let bonus;
   if (trapped > 0) {
    const trapFactor = 1.35 + Math.min(0.45, (trapped - 1) * 0.12);
    bonus = (len - 2) * cfg.wPrime * trapFactor;
    if (len >= 4) bonus += cfg.wPrime * 0.75;
    if (len >= 5) bonus += cfg.wPrime * 1.65;
    if (len >= 6) bonus += cfg.wPrime * 2.85;
   } else {
    bonus = (len - 2) * cfg.wPrime * 0.48;
   }
   if (bonus > bestPrimeBonus) bestPrimeBonus = bonus;
  }
  score += bestPrimeBonus;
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

function fastStateSig(st, rem) {
 const pts = st.points;
 let s = '';
 for (let i = 0; i < 24; i++) s += String.fromCharCode(pts[i] + 64);
 s += String.fromCharCode(st.bar.w + 64, st.bar.b + 64, st.off.w + 64, st.off.b + 64);
 for (let i = 0; i < rem.length; i++) s += rem[i];
 return s;
}

function stepPriority(cur, side, step) {
 if (step.from === -2) return 10 + (step.to >= 0 && cur.points[step.to] * side === -1 ? 4 : 0);
 if (step.to === -1) return 6.5;
 const pts = cur.points;
 const fromCnt = pts[step.from] * side;
 const toVal = pts[step.to] * side;
 const distFrom = side === 1 ? (step.from + 1) : (24 - step.from);
 const distTo = side === 1 ? (step.to + 1) : (24 - step.to);
 let p = 0;
 if (toVal === -1) p += distTo <= 6 ? 6.0 : 4.2;           // Hit blot (extra in home board)
 if (toVal === 1) {                                         // Make a new point
  p += distTo <= 6 ? 5.8 : 4.0;
  if (distTo === 5 || distTo === 4) p += 1.2;
  else if (distTo === 7 || distTo === 8) p += 1.0;
  else if (distTo === 20 || distTo === 21) p += 1.1;
 } else if (toVal >= 2) {
  if (fromCnt === 1) p += 2.2;                              // Save loose blot
  if (distTo <= 2 && toVal >= 2) p -= 0.7;                  // Avoid burying on 1/2-point
 }
 if (fromCnt === 2) p -= distFrom >= 19 ? 0.5 : 2.1;        // Discourage breaking made points
 else if (fromCnt >= 3) p += 0.9;                           // Prefer unstacking spares
 if (distFrom >= 19 && distTo < 19) p += 1.5;               // Escape back checker
 return p;
}

function bestReplyScore1Ply(st, side, diceArr, cfg) {
 let bestScore = -Infinity;
 let maxLen = 0;
 let bestFirstDie = 0;
 const isDouble = diceArr.length === 4;
 const dblCap = cfg.dblCap || 6;
 const seen = new Set();

 function considerLeaf(cur, depth, firstDie) {
  if (depth < maxLen) return;
  if (depth === 1 && maxLen === 1 && firstDie < bestFirstDie) return;
  const sc = evaluateBoard(cur, side, cfg);
  if (depth > maxLen || (depth === 1 && maxLen === 1 && firstDie > bestFirstDie)) {
   maxLen = depth;
   bestFirstDie = depth === 1 ? firstDie : 0;
   bestScore = sc;
  } else if (sc > bestScore) {
   bestScore = sc;
  }
 }

 function dfs(cur, rem, depth, firstDie) {
  const sig = fastStateSig(cur, rem);
  if (seen.has(sig)) return;
  seen.add(sig);
  if (!rem.length) {
   considerLeaf(cur, depth, firstDie);
   return;
  }
  let any = false;
  let lastDie = -1;
  for (let i = 0; i < rem.length; i++) {
   const d = rem[i];
   if (d === lastDie) continue;
   lastDie = d;
   const steps = legalStepsFast(cur, side, d);
   if (!steps.length) continue;
   any = true;
   const nextRem = rem.slice();
   nextRem.splice(i, 1);
   let ordered = steps;
   if (isDouble && steps.length > dblCap) {
    ordered = steps.map(step => ({ step, prio: stepPriority(cur, side, step) }))
     .sort((a, b) => b.prio - a.prio)
     .slice(0, dblCap)
     .map(x => x.step);
   }
   const nextFirst = depth === 0 ? d : firstDie;
   for (let k = 0; k < ordered.length; k++) {
    dfs(applyStepFast(cur, side, ordered[k]), nextRem, depth + 1, nextFirst);
   }
  }
  if (!any) considerLeaf(cur, depth, firstDie);
 }

 dfs(st, diceArr, 0, 0);
 return bestScore === -Infinity ? evaluateBoard(st, side, cfg) : bestScore;
}

function expectiminimax2Ply(afterState, side, cfg) {
 const opp = -side;
 if ((side === 1 ? afterState.off.w : afterState.off.b) >= 15) return terminalWinScore(afterState, side);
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


const BEAROFF6_MAX_CHECKERS = 6;
const BEAROFF6_MAX_K = 16;
const BEAROFF6_STRIDE = BEAROFF6_MAX_K + 1;
let bearoff6Table = null;

function encodeHome7(st, side) {
 let code = 0, factor = 1;
 const pts = st.points;
 for (let i = 0; i < 6; i++) {
  const n = Math.max(0, pts[side === 1 ? i : (23 - i)] * side);
  code += n * factor;
  factor *= 7;
 }
 return code;
}

function ensureBearoff6() {
 if (bearoff6Table) return bearoff6Table;
 const states = [];
 for (let c0 = 0; c0 <= 6; c0++) {
  for (let c1 = 0; c1 <= 6 - c0; c1++) {
   for (let c2 = 0; c2 <= 6 - c0 - c1; c2++) {
    for (let c3 = 0; c3 <= 6 - c0 - c1 - c2; c3++) {
     for (let c4 = 0; c4 <= 6 - c0 - c1 - c2 - c3; c4++) {
      for (let c5 = 0; c5 <= 6 - c0 - c1 - c2 - c3 - c4; c5++) {
       const men = c0 + c1 + c2 + c3 + c4 + c5;
       const pips = c0 + 2*c1 + 3*c2 + 4*c3 + 5*c4 + 6*c5;
       states.push({ c0, c1, c2, c3, c4, c5, men, pips });
      }
     }
    }
   }
  }
 }
 states.sort((a, b) => a.men - b.men || a.pips - b.pips);
 const nStates = states.length;
 const idxOf = new Map();
 for (let i = 0; i < nStates; i++) {
  const s = states[i];
  const code = s.c0 + s.c1*7 + s.c2*49 + s.c3*343 + s.c4*2401 + s.c5*16807;
  idxOf.set(code, i);
 }
 const expRolls = new Float64Array(nStates);
 const pdf = new Float64Array(nStates * BEAROFF6_STRIDE);
 pdf[0] = 1; // 0 checkers bears off in 0 rolls
 const powers = [1, 7, 49, 343, 2401, 16807];
 const counts = new Int8Array(6);

 function walkChildren(code, dice, outSet) {
  let bestDepth = -1, bestDie = 0;
  function walk(val, remIdx, usedMask, remLen, depth, firstDie) {
   let highest = 5;
   while (highest >= 0 && counts[highest] === 0) highest--;
   let moved = false;
   if (highest >= 0) {
    let lastDie = -1;
    for (let j = 0; j < remLen; j++) {
     if ((usedMask & (1 << j)) !== 0) continue;
     const die = dice[j];
     if (die === lastDie) continue;
     lastDie = die;
     const nextMask = usedMask | (1 << j);
     for (let from = 0; from <= highest; from++) {
      if (counts[from] === 0) continue;
      const to = from - die;
      if (to < -1 && from !== highest) continue;
      moved = true;
      counts[from]--;
      if (to >= 0) counts[to]++;
      walk(val - powers[from] + (to >= 0 ? powers[to] : 0), remIdx, nextMask, remLen, depth + 1, firstDie || die);
      if (to >= 0) counts[to]--;
      counts[from]++;
     }
    }
   }
   if (moved) return;
   const tie = depth === 1 ? firstDie : 0;
   if (depth > bestDepth || (depth === 1 && bestDepth === 1 && tie > bestDie)) {
    outSet.length = 0;
    bestDepth = depth;
    bestDie = tie;
   }
   if (depth === bestDepth && tie === bestDie) {
    const ci = idxOf.get(val);
    if (ci !== undefined && outSet.indexOf(ci) < 0) outSet.push(ci);
   }
  }
  walk(code, 0, 0, dice.length, 0, 0);
 }

 const childBuf = [];
 for (let si = 1; si < nStates; si++) {
  const s = states[si];
  const code = s.c0 + s.c1*7 + s.c2*49 + s.c3*343 + s.c4*2401 + s.c5*16807;
  counts[0] = s.c0; counts[1] = s.c1; counts[2] = s.c2;
  counts[3] = s.c3; counts[4] = s.c4; counts[5] = s.c5;
  let ev = 1;
  const dstOff = si * BEAROFF6_STRIDE;
  for (let r = 0; r < ALL_21_ROLLS.length; r++) {
   const roll = ALL_21_ROLLS[r];
   childBuf.length = 0;
   walkChildren(code, roll.dice, childBuf);
   let bestCi = childBuf[0];
   let bestEv = expRolls[bestCi];
   for (let k = 1; k < childBuf.length; k++) {
    const ci = childBuf[k];
    if (expRolls[ci] < bestEv) { bestEv = expRolls[ci]; bestCi = ci; }
   }
   ev += roll.weight * bestEv;
   const srcOff = bestCi * BEAROFF6_STRIDE;
   for (let k = 0; k < BEAROFF6_MAX_K; k++) {
    pdf[dstOff + k + 1] += roll.weight * pdf[srcOff + k];
   }
  }
  expRolls[si] = ev;
 }
 bearoff6Table = { idxOf, expRolls, pdf };
 return bearoff6Table;
}

function getEpc6(state, side) {
 const t = ensureBearoff6();
 const idx = t.idxOf.get(encodeHome7(state, side));
 if (idx === undefined) return keithCount(state, side);
 return t.expRolls[idx] * (49 / 6);
}

function bearoff6WinProb(t, onIdx, waitIdx) {
 if (onIdx === 0) return 1;
 if (waitIdx === 0) return 0;
 const onOff = onIdx * BEAROFF6_STRIDE;
 const wOff = waitIdx * BEAROFF6_STRIDE;
 let cumW = 0, wp = 0;
 for (let k = 1; k <= BEAROFF6_MAX_K; k++) {
  cumW += t.pdf[wOff + k - 1];
  wp += t.pdf[onOff + k] * (1 - cumW);
 }
 return wp;
}

function chooseBearoff6(state, side, legalTurns) {
 if (state.bar.w || state.bar.b || 15 - state.off.w > BEAROFF6_MAX_CHECKERS ||
     15 - state.off.b > BEAROFF6_MAX_CHECKERS ||
     !canBearOffFast(state, side) || !canBearOffFast(state, -side)) return null;
 const t = ensureBearoff6();
 const waitIdx = t.idxOf.get(encodeHome7(state, -side));
 if (waitIdx === undefined) return null;
 let bestMoves = null, best = -1;
 for (const turn of legalTurns) {
  const myIdx = t.idxOf.get(encodeHome7(turn.endState, side));
  if (myIdx === undefined) return null;
  const chance = 1 - bearoff6WinProb(t, waitIdx, myIdx);
  if (chance > best + 1e-12) {
   best = chance;
   bestMoves = turn.moves;
  }
  if (best >= 1) break;
 }
 return bestMoves;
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
  const moves6 = chooseBearoff6(state, side, legalTurns);
  if (moves6) return moves6;
  const gammonMoves = chooseGammonRace(state, side, legalTurns, cfg, deadline);
  if (gammonMoves) return gammonMoves;
 } else if (lvl >= 6) {
  const moves6 = chooseBearoff6(state, side, legalTurns);
  if (moves6) return moves6;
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

function normalizeMatchCtx(state, side, matchCtx) {
 const ctx = matchCtx || state?.matchCtx || null;
 if (!ctx || !Number.isFinite(Number(ctx.matchTarget)) || Number(ctx.matchTarget) <= 1) return null;
 const target = Number(ctx.matchTarget);
 const myScore = Number(side === 1 ? ctx.scores?.w : ctx.scores?.b) || 0;
 const oppScore = Number(side === 1 ? ctx.scores?.b : ctx.scores?.w) || 0;
 const cubeVal = Math.max(1, Number(ctx.cubeVal || state?.cubeVal) || 1);
 const cubeOwner = ctx.cubeOwner ?? state?.cubeOwner ?? null;
 const crawford = !!ctx.crawfordGame;
 return {
  myAway: Math.max(1, target - myScore),
  oppAway: Math.max(1, target - oppScore),
  cubeVal,
  cubeOwner,
  crawford
 };
}

function raceCountsForCube(state, side, cfg) {
 const myOff = side === 1 ? state.off.w : state.off.b;
 const oppOff = side === 1 ? state.off.b : state.off.w;
 const useEpc = !!(cfg.useEpc6 && myOff >= 9 && oppOff >= 9 &&
  canBearOffFast(state, side) && canBearOffFast(state, -side));
 if (useEpc) return { myK: getEpc6(state, side), oppK: getEpc6(state, -side) };
 return { myK: keithCount(state, side), oppK: keithCount(state, -side) };
}

function shouldOfferDouble(state, side, level, matchCtx = null) {
 const lvl = resolveLevel(level);
 if (lvl <= 1) return false;
 const cfg = LEVEL_CFG[lvl];
 const myCol = side === 1 ? 'w' : 'b';
 const m = normalizeMatchCtx(state, side, matchCtx);
 if (m) {
  if (m.crawford) return false;
  if (m.cubeOwner && m.cubeOwner !== myCol) return false;
  if (m.myAway <= m.cubeVal) return false;
 }
 const race = isPureRace(state);
 const oppWinDead = !!(m && m.oppAway <= m.cubeVal * 2);
 const gammonLive = (side === 1 ? state.off.b : state.off.w) === 0;
 if (race) {
  const { myK, oppK } = raceCountsForCube(state, side, cfg);
  const lead = oppK - myK;
  let threshold = Math.max(3, Math.round(myK * 0.08));
  let tooGood = Math.max(10, Math.round(myK * 0.22));
  if (m) {
   if (oppWinDead) {
    threshold = Math.max(2, Math.round(myK * 0.06));
    tooGood = gammonLive ? (tooGood + 4) : 999;
   } else {
    const diff = m.oppAway - m.myAway;
    if (diff >= 2) { threshold = Math.max(2, threshold - 2); tooGood += 4; }
    else if (diff <= -2) { threshold += 3; }
   }
  }
  return lead >= threshold && lead <= tooGood && myK < 120;
 }
 const score = evaluateBoard(state, side, cfg);
 if (oppWinDead && !gammonLive) return score > 25;
 let low = 90, high = 245;
 if (m) {
  if (oppWinDead && gammonLive) { low = 45; high = 420; }
  else if (m.myAway - m.oppAway >= 3) { low = 65; high = 290; }
 }
 return score > low && score < high;
}

function shouldAcceptDouble(state, side, level, matchCtx = null) {
 const lvl = resolveLevel(level);
 const cfg = LEVEL_CFG[lvl];
 const m = normalizeMatchCtx(state, side, matchCtx);
 const race = isPureRace(state);
 const bothAtMatchPoint = !!(m && m.myAway <= m.cubeVal * 2 && m.oppAway <= m.cubeVal * 2);
 const onlyIAmAtMatchPoint = !!(m && m.myAway <= m.cubeVal * 2 && m.oppAway > m.cubeVal * 2);
 if (race) {
  const { myK, oppK } = raceCountsForCube(state, side, cfg);
  const behind = myK - oppK;
  let takePct = 0.13;
  if (bothAtMatchPoint) takePct = 0.17;
  else if (onlyIAmAtMatchPoint) takePct = 0.11;
  else if (m && m.oppAway <= m.cubeVal * 2) takePct = 0.18;
  return behind <= Math.max(5, Math.round(oppK * takePct));
 }
 const score = evaluateBoard(state, side, cfg);
 let cutoff = -135;
 if (bothAtMatchPoint) {
  cutoff = -220;
 } else if (onlyIAmAtMatchPoint) {
  cutoff = -115;
 } else if (m) {
  const gammonLive = (side === 1 ? state.off.w : state.off.b) === 0;
  if (gammonLive && m.myAway <= m.cubeVal * 4) cutoff = -185;
  else if (m.oppAway <= m.cubeVal * 2) cutoff = -195;
 }
 return score > cutoff;
}

function evaluateTurn(afterState, side, legalTurns, beforeState = null, includeHint = false) {
 if (!Array.isArray(legalTurns) || !legalTurns.length) return null;
 const cfg = LEVEL_CFG[6]; // Expert 1-ply evaluation for non-blocking turn review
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
 let hintMoves = best.moves;
 let hintLoss = 0;
 if (includeHint) {
  hintMoves = getHintTurn(beforeState || afterState, side, legalTurns);
  const hintSig = stateSig(legalTurns.find(t => t.moves === hintMoves)?.endState || afterState);
  const hintIdx = scored.findIndex(x => x.sig === hintSig);
  const hintScore = hintIdx >= 0 ? scored[hintIdx].score : best.score;
  hintLoss = Math.max(0, best.score - hintScore);
 }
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

const LUCK_CFG = {
 ...LEVEL_CFG[6],
 dblCap: 10
};

const OPENING_15_ROLLS = ALL_21_ROLLS.filter(r => r.dice.length === 2);

function clampEvalForLuck(sc) {
 if (!Number.isFinite(sc)) return 0;
 if (sc >= 4000) return 400;
 if (sc <= -4000) return -400;
 return Math.max(-400, Math.min(400, sc));
}

function computeRollLuck(state, side, dicePair, isOpening = false) {
 if (!state || !Array.isArray(dicePair) || dicePair.length < 2) {
  return { rawDelta: 0, luck: 0, actualScore: 0, expectedScore: 0 };
 }
 const d1 = Number(dicePair[0]) || 1;
 const d2 = Number(dicePair[1]) || 1;
 const actualDice = d1 === d2 ? [d1, d1, d1, d1] : [d1, d2];
 const actualRaw = bestReplyScore1Ply(state, side, actualDice, LUCK_CFG);
 const actualScore = clampEvalForLuck(actualRaw);

 const rolls = isOpening ? OPENING_15_ROLLS : ALL_21_ROLLS;
 let expectedScore = 0;
 for (let i = 0; i < rolls.length; i++) {
  const r = rolls[i];
  const w = isOpening ? (1 / OPENING_15_ROLLS.length) : r.weight;
  const rDice = r.dice;
  const sameNonDbl = actualDice.length === 2 && rDice.length === 2 &&
   ((rDice[0] === actualDice[0] && rDice[1] === actualDice[1]) ||
    (rDice[0] === actualDice[1] && rDice[1] === actualDice[0]));
  const sameDbl = actualDice.length === 4 && rDice.length === 4 && rDice[0] === actualDice[0];
  const sc = (sameNonDbl || sameDbl)
   ? actualScore
   : clampEvalForLuck(bestReplyScore1Ply(state, side, rDice, LUCK_CFG));
  expectedScore += w * sc;
 }
 const rawDelta = actualScore - expectedScore;
 const luck = Math.round((rawDelta / 100) * 100) / 100;
 return {
  rawDelta: Math.round(rawDelta * 10) / 10,
  luck: luck || 0,
  actualScore: Math.round(actualScore * 10) / 10,
  expectedScore: Math.round(expectedScore * 10) / 10
 };
}

// Dual-Mode Bootstrap: Web Worker vs. Window Global (non-blocking moves & luck!)
// ============================================================================
if (typeof self !== 'undefined' && typeof window === 'undefined' && typeof self.postMessage === 'function') {
 self.onmessage = e => {
  const { id, cmd, state, side, legalTurns, level, dicePair, isOpening } = e.data || {};
  try {
   if (cmd === 'luck') {
    const result = computeRollLuck(state, side, dicePair, !!isOpening);
    self.postMessage({ id, cmd: 'luck', result });
   } else {
    const moves = chooseTurn(state, side, legalTurns, level, true);
    self.postMessage({ id, cmd: 'move', moves });
   }
  } catch (_) {
   if (cmd === 'luck') self.postMessage({ id, cmd: 'luck', result: null });
   else self.postMessage({ id, cmd: 'move', moves: (legalTurns && legalTurns[0]?.moves) || [] });
  }
 };
 return;
}

let worker = null;
let workerDisabled = false;
let pendingId = 0;
const pendingMap = new Map();

function runMainThreadFallback(req) {
 setTimeout(() => {
  if (!pendingMap.has(req.id)) return;
  pendingMap.delete(req.id);
  if (req.cmd === 'luck') {
   try { req.cb(computeRollLuck(req.state, req.side, req.dicePair, !!req.isOpening)); }
   catch (_) { req.cb(null); }
  } else {
   req.cb(chooseTurn(req.state, req.side, req.legalTurns, req.level));
  }
 }, req.cmd === 'luck' ? 60 : 35);
}

function ensureWorker() {
 if (workerDisabled || typeof Worker !== 'function') return null;
 if (worker) return worker;
 try {
  worker = new Worker('./js/backgammon-ai.js');
  worker.onmessage = e => {
   const { id, cmd, moves, result } = e.data || {};
   const req = pendingMap.get(id);
   if (!req) return;
   pendingMap.delete(id);
   req.cb(cmd === 'luck' ? result : moves);
  };
  worker.onerror = () => {
   workerDisabled = true;
   try { worker?.terminate(); } catch (_) {}
   worker = null;
   for (const req of Array.from(pendingMap.values())) runMainThreadFallback(req);
  };
  return worker;
 } catch (_) {
  workerDisabled = true;
  return null;
 }
}

function dispatchWorker(req) {
 pendingMap.set(req.id, req);
 const w = ensureWorker();
 if (w) {
  try {
   if (req.cmd === 'luck') {
    w.postMessage({ id: req.id, cmd: 'luck', state: req.state, side: req.side, dicePair: req.dicePair, isOpening: !!req.isOpening });
   } else {
    w.postMessage({ id: req.id, cmd: 'move', state: req.state, side: req.side, legalTurns: req.legalTurns, level: req.level });
   }
   return req.id;
  } catch (_) {
   workerDisabled = true;
   try { w.terminate(); } catch (_) {}
   worker = null;
  }
 }
 runMainThreadFallback(req);
 return req.id;
}

function chooseTurnAsync(state, side, legalTurns, level, cb) {
 for (const [k, v] of pendingMap.entries()) { if (v.cmd === 'move') pendingMap.delete(k); }
 return dispatchWorker({ id: ++pendingId, cmd: 'move', state, side, legalTurns, level, cb });
}

function computeRollLuckAsync(state, side, dicePair, isOpening, cb) {
 return dispatchWorker({ id: ++pendingId, cmd: 'luck', state, side, dicePair, isOpening: !!isOpening, cb });
}

function cancelAsync() {
 for (const [k, v] of pendingMap.entries()) { if (v.cmd === 'move') pendingMap.delete(k); }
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
 getHintTurn,
 computeRollLuck,
 computeRollLuckAsync
});
})();
