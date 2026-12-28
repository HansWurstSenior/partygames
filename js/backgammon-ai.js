(() => {
'use strict';

// ============================================================================
// Partygames Backgammon AI v3.6 (7 Levels: 1..7 + MET/Janowski Cube + Luck Engine + Worker)
// Level 6 (Experte / Expert) & Level 7 (Meister / Master):
// - Tournament Opening Book (all 15 non-double opening rolls)
// - Keith Count & symmetric EPC-7 effective pip evaluation in pure races & cube decisions
// - Exact 36-combination hit probability (direct, combined, doubles, bar)
// - Builder/flexibility, exact prime/containment, blitz/holding/backgame awareness
// - In-place 2-Ply Expectiminimax across all 21 opponent rolls (up to 26 candidates,
//   1100 ms budget on Level 7, offloaded to Web Worker for zero UI lag)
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
 // 5: Turnier (in-place 2-Ply candidate search for doubles & containment)
 { noise: 0,  wPip: 0.65, wMade: 14.5, wHome: 21, wPrime: 26, wBlot: 102, wBarOpp: 42, wOff: 32, wAnchor: 18, twoPly: true,  topN: 14, budgetMs: 550, dblCap: 16, useBook: true,  useKeith: true,  useEpc6: true  },
 // 6: Experte (Deep in-place 2-Ply Expectiminimax, Opening Book, Keith/EPC-7, 950ms Worker)
 { noise: 0,  wPip: 0.68, wMade: 15, wHome: 22, wPrime: 28, wBlot: 108, wBarOpp: 44, wOff: 33, wAnchor: 19, twoPly: true,  topN: 22, budgetMs: 950, dblCap: 18, useBook: true,  useKeith: true,  useEpc6: true  },
 // 7: Meister — expanded 2-Ply search plus exact bear-offs (<=4 exact 2-sided, <=7 1-sided PDF/EPC, gammon-aware race)
 { noise: 0,  wPip: 0.68, wMade: 15, wHome: 22, wPrime: 28, wBlot: 108, wBarOpp: 44, wOff: 33, wAnchor: 19, twoPly: true,  topN: 26, budgetMs: 1100, dblCap: 20, useBook: true,  useKeith: true,  useEpc6: true  }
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
 const bothEpc = race && cfg.useEpc6 && myOff >= 8 && oppOff >= 8 &&
  canBearOffFast(state, side) && canBearOffFast(state, opp);
 const myPip = bothEpc ? getEpc6(state, side) : (race && cfg.useKeith ? keithCount(state, side) : pipCount(state, side));
 const oppPip = bothEpc ? getEpc6(state, opp) : (race && cfg.useKeith ? keithCount(state, opp) : pipCount(state, opp));

 let score = (oppPip - myPip) * (race ? cfg.wPip * 2.35 : cfg.wPip);
 if (race) {
  // Only add mild bear-off bonus when a gammon is still live (never distort EPC-based bear-off selection)
  if (!bothEpc && (myOff === 0 || oppOff === 0)) {
   score += (myOff - oppOff) * (cfg.wOff * 0.25);
  }
 } else {
  score += (myOff - oppOff) * cfg.wOff;
 }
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
 let myAnchors = 0;
 // Furthest opponent checker index in side's coordinate sense (to detect guaranteed-safe blots)
 let oppBackIdx = -1;
 if (!race && oppBar === 0) {
  if (side === 1) {
   for (let i = 0; i < 24; i++) if (pts[i] < 0) { oppBackIdx = i; break; }
  } else {
   for (let i = 23; i >= 0; i--) if (pts[i] > 0) { oppBackIdx = i; break; }
  }
 }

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
    myAnchors++;
    // Anchor value increases when behind in race (holding game / backgame)
    const holdBoost = (myPip > oppPip + 15) ? 1.35 : 1.0;
    score += (cfg.wAnchor + (dist === 20 ? 7 : (dist === 21 ? 4 : 0))) * holdBoost;
   }
   // Penalize burying checkers on 1/2 points early or over-stacking candlesticks (>4)
   if (!race && v > 4) score -= (v - 4) * 5.5;
   if (!race && dist === 1 && v >= 3 && oppBar === 0) score -= (v - 2) * 7;
   if (!race && dist === 2 && v >= 4 && oppBar === 0) score -= (v - 3) * 4;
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
     const hasOppBehind = oppBar > 0 || (oppBackIdx >= 0 && (side === 1 ? oppBackIdx < i : oppBackIdx > i));
     const hitP = hasOppBehind ? exactHitProb(state, i, side) : 0;
     if (hasOppBehind) {
      const oppBoardDanger = 1 + oppHomeMade * 0.30;
      const pipLossWeight = 0.55 + (dist / 24) * 0.88;
      score -= (hitP * cfg.wBlot + (hitP === 0 ? 3.0 : 0)) * oppBoardDanger * pipLossWeight;
     }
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
 // Backgame bonus: holding 2+ deep anchors when far behind in the race keeps winning chances alive
 if (!race && myAnchors >= 2 && myPip > oppPip + 30) {
  score += 12 + Math.min(8, (myAnchors - 2) * 6);
 }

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

 // Bear-off readiness, wastage & clean high-point clearing (skip double-counting under exact EPC-7 or pure race Keith)
 if (myBar === 0 && myCheckersInHome + myOff === 15) {
  if (!race) {
   score += 34;
  } else if (!bothEpc) {
   score += 18;
   if (!cfg.useKeith) {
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
    for (let d = 1; d < highest; d++) {
     const idx = side === 1 ? (d - 1) : (24 - d);
     if (pts[idx] * side === 0) score -= 4.8;
    }
    if (highCheckers > 0 && myOff < 13) score -= highCheckers * 2.4;
   } else {
    // Keith already counts gaps on 4/5/6 and stacks on 1/2/3; add only a mild penalty for empty 1..3 points
    let highest = 0;
    for (let d = 6; d >= 1; d--) {
     const idx = side === 1 ? (d - 1) : (24 - d);
     if (pts[idx] * side > 0) { highest = d; break; }
    }
    for (let d = 1; d < Math.min(4, highest); d++) {
     const idx = side === 1 ? (d - 1) : (24 - d);
     if (pts[idx] * side === 0) score -= 1.8;
    }
   }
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
 if (step.to === -1) return 6.5 + (side === 1 ? (step.from + 1) : (24 - step.from)) * 0.15;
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
  const nL = side === 1 ? (step.to - 1) : (step.to + 1);
  const nR = side === 1 ? (step.to + 1) : (step.to - 1);
  if (nL >= 0 && nL < 24 && pts[nL] * side >= 2) p += 1.3;
  if (nR >= 0 && nR < 24 && pts[nR] * side >= 2) p += 1.3;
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
 // Single mutable working copy for in-place make/unmake (avoids per-step array/object allocations)
 const cur = {
  points: st.points.slice(),
  bar: { w: st.bar.w, b: st.bar.b },
  off: { w: st.off.w, b: st.off.b }
 };
 const pts = cur.points;
 const opp = -side;

 function makeStepInPlace(step) {
  let hit = false;
  if (step.from === -2) {
   if (side === 1) cur.bar.w--; else cur.bar.b--;
  } else {
   pts[step.from] -= side;
  }
  if (step.to === -1) {
   if (side === 1) cur.off.w++; else cur.off.b++;
  } else {
   if (pts[step.to] * side === -1) {
    hit = true;
    pts[step.to] = 0;
    if (side === 1) cur.bar.b++; else cur.bar.w++;
   }
   pts[step.to] += side;
  }
  return hit;
 }

 function unmakeStepInPlace(step, hit) {
  if (step.to === -1) {
   if (side === 1) cur.off.w--; else cur.off.b--;
  } else {
   pts[step.to] -= side;
   if (hit) {
    pts[step.to] = opp;
    if (side === 1) cur.bar.b--; else cur.bar.w--;
   }
  }
  if (step.from === -2) {
   if (side === 1) cur.bar.w++; else cur.bar.b++;
  } else {
   pts[step.from] += side;
  }
 }

 function considerLeaf(depth, firstDie) {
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

 function dfs(usedMask, depth, firstDie) {
  let sig = '';
  for (let i = 0; i < 24; i++) sig += String.fromCharCode(pts[i] + 64);
  sig += String.fromCharCode(cur.bar.w + 64, cur.bar.b + 64, cur.off.w + 64, cur.off.b + 64, usedMask + 32);
  if (seen.has(sig)) return;
  seen.add(sig);
  if (depth === diceArr.length) {
   considerLeaf(depth, firstDie);
   return;
  }
  let any = false;
  let lastDie = -1;
  for (let i = 0; i < diceArr.length; i++) {
   if (usedMask & (1 << i)) continue;
   const d = diceArr[i];
   if (d === lastDie) continue;
   lastDie = d;
   const steps = legalStepsFast(cur, side, d);
   if (!steps.length) continue;
   any = true;
   let ordered = steps;
   if (isDouble && steps.length > dblCap) {
    ordered = steps.map(step => ({ step, prio: stepPriority(cur, side, step) }))
     .sort((a, b) => b.prio - a.prio)
     .slice(0, dblCap)
     .map(x => x.step);
   }
   const nextMask = usedMask | (1 << i);
   const nextFirst = depth === 0 ? d : firstDie;
   for (let k = 0; k < ordered.length; k++) {
    const step = ordered[k];
    const hit = makeStepInPlace(step);
    dfs(nextMask, depth + 1, nextFirst);
    unmakeStepInPlace(step, hit);
   }
  }
  if (!any) considerLeaf(depth, firstDie);
 }

 dfs(0, 0, 0);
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
const LEVEL_7_ENDGAME_BUDGET_MS = 400;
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
 function countMenCode(code) {
  let men = 0;
  for (let i = 0; i < 6; i++, code >>>= 4) men += code & 15;
  return men;
 }
 function advance(code, roll, saveGammon) {
  const key = (code * 21 + roll) * 2 + (saveGammon ? 1 : 0);
  if (rolloutCache.has(key)) return rolloutCache.get(key);
  let bestCode = 0, bestScore = Infinity;
  for (const next of bearoffChildren(code, ALL_21_ROLLS[roll].dice, 16)) {
   let x = next, men = 0, pips = 0, shape = 0;
   for (let i = 1; i <= 6; i++, x >>>= 4) {
    const n = x & 15;
    men += n; pips += n * i; shape += n * i * i;
   }
   // When facing a serious gammon threat with 0 checkers off, strongly value bearing off the first checker
   const saveBonus = (saveGammon && men < 15) ? 4.0 : 0;
   const score = men * 2 + pips + shape * 0.06 - saveBonus;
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
  return countMenCode(code) < 15;
 }
 function sample(code, sequence) {
  let opponent = waiting;
  if (!code) return hasBorneOff(opponent) ? 1 : 2;
  for (let i = 0; i < sequence.length; ) {
   if (performance.now() >= deadline) return NaN;
   const myMen = countMenCode(code);
   const oppMen = countMenCode(opponent);
   opponent = advance(opponent, sequence[i++], oppMen === 15 && myMen <= 10);
   if (!opponent) return hasBorneOff(code) ? -1 : -2;
   const oppMenAfter = countMenCode(opponent);
   code = advance(code, sequence[i++], myMen === 15 && oppMenAfter <= 10);
   if (!code) return hasBorneOff(opponent) ? 1 : 2;
  }
  return NaN;
 }
 for (; completed < 512 && performance.now() < deadline; completed++) {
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


const BEAROFF6_MAX_CHECKERS = 7;
const BEAROFF6_BASE = 8;
const BEAROFF6_MAX_K = 19;
const BEAROFF6_STRIDE = BEAROFF6_MAX_K + 1;
let bearoff6Table = null;

function encodeHome7(st, side) {
 let code = 0, factor = 1;
 const pts = st.points;
 for (let i = 0; i < 6; i++) {
  const n = Math.max(0, pts[side === 1 ? i : (23 - i)] * side);
  code += n * factor;
  factor *= BEAROFF6_BASE;
 }
 return code;
}

function ensureBearoff6() {
 if (bearoff6Table) return bearoff6Table;
 const M = BEAROFF6_MAX_CHECKERS;
 const B = BEAROFF6_BASE;
 const powers = [1, B, B*B, B*B*B, B*B*B*B, B*B*B*B*B];
 const states = [];
 for (let c0 = 0; c0 <= M; c0++) {
  for (let c1 = 0; c1 <= M - c0; c1++) {
   for (let c2 = 0; c2 <= M - c0 - c1; c2++) {
    for (let c3 = 0; c3 <= M - c0 - c1 - c2; c3++) {
     for (let c4 = 0; c4 <= M - c0 - c1 - c2 - c3; c4++) {
      for (let c5 = 0; c5 <= M - c0 - c1 - c2 - c3 - c4; c5++) {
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
  const code = s.c0 + s.c1*powers[1] + s.c2*powers[2] + s.c3*powers[3] + s.c4*powers[4] + s.c5*powers[5];
  idxOf.set(code, i);
 }
 const expRolls = new Float64Array(nStates);
 const pdf = new Float64Array(nStates * BEAROFF6_STRIDE);
 pdf[0] = 1; // 0 checkers bears off in 0 rolls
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
  const code = s.c0 + s.c1*powers[1] + s.c2*powers[2] + s.c3*powers[3] + s.c4*powers[4] + s.c5*powers[5];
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

// ============================================================================
// Analytical Match Equity Table (1..11 away) & Janowski Cube Engine
// ============================================================================
const MET_MAX_AWAY = 11;
const MET_G_FRAC = 0.255;
const MET_BG_FRAC = 0.012;
const MET_BASE_EFF = 0.68;
const CUBE_EFF_RACE = 0.60;
const CUBE_EFF_CONTACT = 0.66;

const MET_TABLES = (() => {
 const maxA = MET_MAX_AWAY;
 const p1 = 1 - MET_G_FRAC - MET_BG_FRAC;
 const p2 = MET_G_FRAC;
 const p3 = MET_BG_FRAC;
 const eff = MET_BASE_EFF;
 const pre = Array.from({ length: maxA + 1 }, () => new Array(maxA + 1).fill(0.5));
 const cr = new Array(maxA + 1).fill(0.5);
 const post = new Array(maxA + 1).fill(0.5);

 function lookup(a, b, crPlayed, isCr) {
  if (a <= 0) return 1;
  if (b <= 0) return 0;
  if (a === 1 && b === 1) return 0.5;
  if (isCr) {
   if (a === 1) return cr[b];
   if (b === 1) return 1 - cr[a];
  }
  if (a === 1) return crPlayed ? post[b] : cr[b];
  if (b === 1) return crPlayed ? (1 - post[a]) : (1 - cr[a]);
  return pre[a][b];
 }

 function cubeless(a, b, stake, w, crPlayed, isCr) {
  const outcome = (da, db) => {
   const na = a - da, nb = b - db;
   if (na <= 0) return 1;
   if (nb <= 0) return 0;
   const nextCr = !crPlayed && !isCr && a > 1 && b > 1 && (na === 1 || nb === 1);
   return lookup(na, nb, crPlayed || isCr, nextCr);
  };
  const winV = p1 * outcome(stake, 0) + p2 * outcome(2 * stake, 0) + p3 * outcome(3 * stake, 0);
  const loseV = p1 * outcome(0, stake) + p2 * outcome(0, 2 * stake) + p3 * outcome(0, 3 * stake);
  return w * winV + (1 - w) * loseV;
 }

 // Crawford & Post-Crawford tables (index = trailer away count 2..11)
 for (let b = 2; b <= maxA; b++) {
  cr[b] = cubeless(1, b, 1, 0.5, false, true);
  if (b === 2) {
   post[b] = 0.5; // Exact Free Drop at 1-away / 2-away post-Crawford
  } else {
   const drop = post[b - 1];
   const lose1 = cubeless(1, b, 1, 0, true, false);
   const lose2 = cubeless(1, b, 2, 0, true, false);
   const wTp = Math.max(0.05, Math.min(0.5, (drop - lose2) / Math.max(1e-6, 1 - lose2)));
   const eDtNow = 0.5 + 0.5 * lose2;
   const eDead = 0.5 + 0.5 * lose1;
   const eLive = drop + (1 - drop) * (0.5 - wTp) / Math.max(1e-6, 1 - wTp);
   const eWait = (1 - eff) * eDead + eff * eLive;
   post[b] = Math.min(Math.max(drop, eDtNow), eWait);
  }
 }

 // Pre-Crawford symmetric DP table (a >= 2, b >= 2)
 for (let sum = 4; sum <= 2 * maxA; sum++) {
  for (let a = 2; a <= maxA; a++) {
   const b = sum - a;
   if (b < a || b > maxA) continue;
   if (a === b) { pre[a][b] = 0.5; continue; }
   const wDrop = lookup(a - 1, b, false, a - 1 === 1);
   const lDrop = lookup(a, b - 1, false, b - 1 === 1);
   const w2 = cubeless(a, b, 2, 1, false, false);
   const l2 = cubeless(a, b, 2, 0, false, false);
   const span = Math.max(1e-6, w2 - l2);
   const wCp = Math.max(0.55, Math.min(0.95, (wDrop - l2) / span));
   const wTp = Math.min(0.45, Math.max(0.05, (lDrop - l2) / span));
   const eDead = cubeless(a, b, 1, 0.5, false, false);
   const eLive = lDrop + (wDrop - lDrop) * (0.5 - wTp) / Math.max(1e-6, wCp - wTp);
   const val = Math.max(0.5, Math.min(0.999, (1 - eff) * eDead + eff * eLive));
   pre[a][b] = val;
   pre[b][a] = 1 - val;
  }
 }
 return { pre, cr, post };
})();

function getMatchEquity(myAway, oppAway, opts = null) {
 const a = Math.round(Number(myAway));
 const b = Math.round(Number(oppAway));
 if (!Number.isFinite(a) || !Number.isFinite(b)) return 0.5;
 if (a <= 0) return 1;
 if (b <= 0) return 0;
 if (a === 1 && b === 1) return 0.5;
 const isCr = !!(opts && opts.crawford);
 const crPlayed = !!(opts && opts.crawfordPlayed);
 const ca = Math.min(MET_MAX_AWAY, a);
 const cb = Math.min(MET_MAX_AWAY, b);
 if (isCr) {
  if (a === 1) return MET_TABLES.cr[cb];
  if (b === 1) return 1 - MET_TABLES.cr[ca];
 }
 if (a === 1) return crPlayed ? MET_TABLES.post[cb] : MET_TABLES.cr[cb];
 if (b === 1) return crPlayed ? (1 - MET_TABLES.post[ca]) : (1 - MET_TABLES.cr[ca]);
 if (a <= MET_MAX_AWAY && b <= MET_MAX_AWAY) return MET_TABLES.pre[a][b];
 const z = (b - a) / (2 * Math.sqrt(a + b));
 return 1 / (1 + Math.exp(-1.7 * z));
}

function normalCdf(z) {
 // Abramowitz & Stegun 7.1.26 approximation (max error < 1.5e-7)
 const sign = z < 0 ? -1 : 1;
 const x = Math.abs(z) / Math.SQRT2;
 const t = 1 / (1 + 0.3275911 * x);
 const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
 return 0.5 * (1 + sign * y);
}

function normalizeMatchCtx(state, side, matchCtx) {
 const ctx = matchCtx || state?.matchCtx || null;
 const rawTarget = Number(ctx?.matchTarget);
 const isMoney = !Number.isFinite(rawTarget) || rawTarget <= 1;
 const cubeVal = Math.max(1, Math.round(Number(ctx?.cubeVal ?? state?.cubeVal) || 1));
 const cubeOwnerRaw = ctx?.cubeOwner ?? state?.cubeOwner ?? null;
 const myCol = side === 1 ? 'w' : 'b';
 const cubeOwnerRole = !cubeOwnerRaw ? 'center' : (cubeOwnerRaw === myCol ? 'offerer' : 'responder');
 const crawford = !isMoney && !!ctx?.crawfordGame;
 const crawfordPlayed = !isMoney && !!ctx?.crawfordPlayed;
 const useJacoby = isMoney && !!(ctx?.useJacoby ?? state?.useJacoby);
 if (isMoney) {
  return { isMoney: true, myAway: 0, oppAway: 0, cubeVal, cubeOwner: cubeOwnerRaw, cubeOwnerRole, crawford: false, crawfordPlayed: false, useJacoby };
 }
 const myScore = Number(side === 1 ? ctx?.scores?.w : ctx?.scores?.b) || 0;
 const oppScore = Number(side === 1 ? ctx?.scores?.b : ctx?.scores?.w) || 0;
 return {
  isMoney: false,
  myAway: Math.max(1, Math.round(rawTarget) - myScore),
  oppAway: Math.max(1, Math.round(rawTarget) - oppScore),
  cubeVal,
  cubeOwner: cubeOwnerRaw,
  cubeOwnerRole,
  crawford,
  crawfordPlayed,
  useJacoby: false
 };
}

function raceCountsForCube(state, side, cfg) {
 const myOff = side === 1 ? state.off.w : state.off.b;
 const oppOff = side === 1 ? state.off.b : state.off.w;
 const useEpc = !!(cfg.useEpc6 && myOff >= 8 && oppOff >= 8 &&
  canBearOffFast(state, side) && canBearOffFast(state, -side));
 if (useEpc) return { myK: getEpc6(state, side), oppK: getEpc6(state, -side) };
 return { myK: keithCount(state, side), oppK: keithCount(state, -side) };
}

function boardGammonFeatures(state, side) {
 const pts = state.points;
 const opp = -side;
 const myBar = side === 1 ? state.bar.w : state.bar.b;
 const oppBar = side === 1 ? state.bar.b : state.bar.w;
 const myOff = side === 1 ? state.off.w : state.off.b;
 const oppOff = side === 1 ? state.off.b : state.off.w;
 let myHome = 0, oppHome = 0, myBack = 0, oppBack = 0;
 for (let k = 0; k < 6; k++) {
  const myH = side === 1 ? k : (23 - k);
  const opH = side === 1 ? (23 - k) : k;
  const vMyH = pts[myH] * side;
  const vOpH = pts[opH] * side;
  if (vMyH >= 2) myHome++;
  else if (vMyH < 0) oppBack += -vMyH;
  if (vOpH <= -2) oppHome++;
  else if (vOpH > 0) myBack += vOpH;
 }
 let myPrime = 0, oppPrime = 0, myRun = 0, oppRun = 0;
 for (let d = 1; d <= 24; d++) {
  const idx = side === 1 ? (d - 1) : (24 - d);
  const v = pts[idx] * side;
  if (v >= 2) { myRun++; if (myRun > myPrime) myPrime = myRun; } else myRun = 0;
  if (v <= -2) { oppRun++; if (oppRun > oppPrime) oppPrime = oppRun; } else oppRun = 0;
 }
 return { myBar, oppBar, myOff, oppOff, myHome, oppHome, myBack, oppBack, myPrime, oppPrime };
}

function estimateOutcomeProbs(state, offererSide, cfg) {
 const opp = -offererSide;
 const myOff = offererSide === 1 ? state.off.w : state.off.b;
 const oppOff = offererSide === 1 ? state.off.b : state.off.w;
 if (myOff >= 15) {
  const mult = terminalWinScore(state, offererSide);
  const isBg = mult >= 7200 ? 1 : 0;
  const isG = mult >= 6200 ? 1 : 0;
  return { winProb: 1, gammonWin: isG, bgWin: isBg, gammonLoss: 0, bgLoss: 0, isPureRace: isPureRace(state) };
 }
 if (oppOff >= 15) {
  const mult = terminalWinScore(state, opp);
  const isBg = mult >= 7200 ? 1 : 0;
  const isG = mult >= 6200 ? 1 : 0;
  return { winProb: 0, gammonWin: 0, bgWin: 0, gammonLoss: isG, bgLoss: isBg, isPureRace: isPureRace(state) };
 }

 const race = isPureRace(state);
 if (race) {
  let winProb;
  const bothBear6 = myOff >= 8 && oppOff >= 8 && canBearOffFast(state, offererSide) && canBearOffFast(state, opp);
  if (bothBear6) {
   const t = ensureBearoff6();
   const onIdx = t.idxOf.get(encodeHome7(state, offererSide));
   const waitIdx = t.idxOf.get(encodeHome7(state, opp));
   if (onIdx !== undefined && waitIdx !== undefined) {
    winProb = bearoff6WinProb(t, onIdx, waitIdx);
   }
  }
  const { myK, oppK } = raceCountsForCube(state, offererSide, cfg);
  if (winProb === undefined) {
   const z = (oppK - myK + 4.08) / (1.504 * Math.sqrt(Math.max(10, myK + oppK)));
   winProb = normalCdf(z);
  }
  winProb = Math.max(0.001, Math.min(0.999, winProb));
  let gammonWin = 0, gammonLoss = 0;
  const lead = oppK - myK;
  if (oppOff === 0 && lead > 28) {
   gammonWin = winProb * Math.min(0.58, (lead - 28) / 55);
  }
  if (myOff === 0 && -lead > 28) {
   gammonLoss = (1 - winProb) * Math.min(0.58, (-lead - 28) / 55);
  }
  return { winProb, gammonWin, bgWin: 0, gammonLoss, bgLoss: 0, isPureRace: true };
 }

 const rawScore = evaluateBoard(state, offererSide, cfg);
 // +12 score bias represents the offerer's immediate on-roll advantage in contact play
 const winProb = Math.max(0.005, Math.min(0.995, 1 / (1 + Math.exp(-(rawScore + 12) / 125))));
 const f = boardGammonFeatures(state, offererSide);
 let gammonWin = 0, bgWin = 0, gammonLoss = 0, bgLoss = 0;
 if (f.oppOff === 0) {
  let gRate = 0.19;
  if (f.myHome >= 4) gRate += (f.myHome - 3) * 0.07;
  if (f.oppBar > 0) gRate += Math.min(2, f.oppBar) * 0.12;
  if (f.myOff > 0) gRate += f.myOff * 0.025;
  if (f.oppBack > 0) gRate += Math.min(3, f.oppBack) * 0.04;
  if (f.myPrime >= 4) gRate += (f.myPrime - 3) * 0.06;
  gRate = Math.min(0.78, gRate);
  gammonWin = winProb * gRate;
  if (f.oppBar > 0 || f.oppBack > 0) {
   const bgShare = Math.min(0.28, 0.04 + 0.05 * f.oppBar + 0.04 * Math.min(3, f.oppBack) + (f.myHome >= 5 ? 0.04 : 0));
   bgWin = gammonWin * bgShare;
  }
 }
 if (f.myOff === 0) {
  let glRate = 0.19;
  if (f.oppHome >= 4) glRate += (f.oppHome - 3) * 0.07;
  if (f.myBar > 0) glRate += Math.min(2, f.myBar) * 0.12;
  if (f.oppOff > 0) glRate += f.oppOff * 0.025;
  if (f.myBack > 0) glRate += Math.min(3, f.myBack) * 0.04;
  if (f.oppPrime >= 4) glRate += (f.oppPrime - 3) * 0.06;
  glRate = Math.min(0.78, glRate);
  gammonLoss = (1 - winProb) * glRate;
  if (f.myBar > 0 || f.myBack > 0) {
   const bglShare = Math.min(0.28, 0.04 + 0.05 * f.myBar + 0.04 * Math.min(3, f.myBack) + (f.oppHome >= 5 ? 0.04 : 0));
   bgLoss = gammonLoss * bglShare;
  }
 }
 return { winProb, gammonWin, bgWin, gammonLoss, bgLoss, isPureRace: false };
}

function cubeOutcomeTable(m, stake) {
 if (m.isMoney) {
  const gOn = !(m.useJacoby && stake === 1);
  return {
   w1: stake, w2: gOn ? 2 * stake : stake, w3: gOn ? 3 * stake : stake,
   l1: -stake, l2: gOn ? -2 * stake : -stake, l3: gOn ? -3 * stake : -stake
  };
 }
 const res = (da, db) => {
  const na = m.myAway - da, nb = m.oppAway - db;
  if (na <= 0) return 1;
  if (nb <= 0) return 0;
  const nextCr = !m.crawfordPlayed && !m.crawford && m.myAway > 1 && m.oppAway > 1 && (na === 1 || nb === 1);
  return getMatchEquity(na, nb, { crawford: nextCr, crawfordPlayed: m.crawfordPlayed || m.crawford });
 };
 return {
  w1: res(stake, 0), w2: res(2 * stake, 0), w3: res(3 * stake, 0),
  l1: res(0, stake), l2: res(0, 2 * stake), l3: res(0, 3 * stake)
 };
}

// Evaluates a cube position strictly from `offererSide`'s POV (assumed to be on roll).
function evaluateCubeDecision(state, offererSide, level = 6, matchCtx = null) {
 const cfg = LEVEL_CFG[level == null ? 6 : resolveLevel(level)];
 const m = normalizeMatchCtx(state, offererSide, matchCtx);
 const probs = estimateOutcomeProbs(state, offererSide, cfg);
 const pWin = probs.winProb;
 const lTot = Math.max(0, 1 - pWin);
 const gwR = pWin > 1e-6 ? Math.max(0, (probs.gammonWin - probs.bgWin) / pWin) : 0;
 const bgwR = pWin > 1e-6 ? Math.max(0, probs.bgWin / pWin) : 0;
 const swR = Math.max(0, 1 - gwR - bgwR);
 const glR = lTot > 1e-6 ? Math.max(0, (probs.gammonLoss - probs.bgLoss) / lTot) : 0;
 const bglR = lTot > 1e-6 ? Math.max(0, probs.bgLoss / lTot) : 0;
 const slR = Math.max(0, 1 - glR - bglR);

 const o1 = cubeOutcomeTable(m, m.cubeVal);
 const o2 = cubeOutcomeTable(m, m.cubeVal * 2);
 const o4 = cubeOutcomeTable(m, m.cubeVal * 4);
 const blendW = o => swR * o.w1 + gwR * o.w2 + bgwR * o.w3;
 const blendL = o => slR * o.l1 + glR * o.l2 + bglR * o.l3;

 const eDrop = o1.w1;
 const lDrop1 = o1.l1;
 const W1 = blendW(o1), L1 = blendL(o1);
 const W2 = blendW(o2), L2 = blendL(o2);
 const W4 = blendW(o4), L4 = blendL(o4);
 const eDead1 = pWin * W1 + lTot * L1;
 const eDead2 = pWin * W2 + lTot * L2;

 const baseEff = probs.isPureRace ? CUBE_EFF_RACE : CUBE_EFF_CONTACT;
 const respCanRecube = (m.cubeVal * 2 < 64) && (m.isMoney || m.oppAway > m.cubeVal * 2);
 const offCanRecube = (m.cubeVal * 2 < 64) && (m.isMoney || m.myAway > m.cubeVal * 2);
 let effDt = respCanRecube ? baseEff : 0;
 if (!m.isMoney && m.myAway <= m.cubeVal * 2 && m.oppAway > m.cubeVal * 2 && respCanRecube) {
  effDt = Math.max(effDt, 0.85);
 }

 const span2 = Math.max(1e-6, W2 - L2);
 const cpDead = Math.max(0.05, Math.min(0.99, (eDrop - L2) / span2));
 const tpDead = Math.max(0.01, Math.min(0.95, (lDrop1 - L2) / span2));

 let eqDoubleTake, cpOfferer;
 if (effDt > 0) {
  const pOffDrop4 = Math.max(0.01, Math.min(0.9, (o2.l1 - L4) / Math.max(1e-6, W4 - L4)));
  const edtAt = p => {
   const ed = p * W2 + (1 - p) * L2;
   const el = p <= pOffDrop4 ? o2.l1 : (o2.l1 + (W2 - o2.l1) * (p - pOffDrop4) / Math.max(1e-6, 1 - pOffDrop4));
   return Math.min(ed, (1 - effDt) * ed + effDt * el);
  };
  eqDoubleTake = edtAt(pWin);
  let lo = 0, hi = 1;
  for (let i = 0; i < 30; i++) {
   const mid = 0.5 * (lo + hi);
   if (edtAt(mid) < eDrop) lo = mid; else hi = mid;
  }
  cpOfferer = 0.5 * (lo + hi);
 } else {
  eqDoubleTake = eDead2;
  cpOfferer = cpDead;
 }

 const effNd = (respCanRecube || offCanRecube) ? baseEff : 0;
 let eqNoDouble;
 if (m.cubeOwnerRole === 'center') {
  let tpSelf = tpDead;
  if (effNd > 0 && respCanRecube) {
   const pRespDrop4 = Math.max(0.1, Math.min(0.99, (o2.w1 - L4) / Math.max(1e-6, W4 - L4)));
   const edtRespAt = p => {
    const ed = p * W2 + (1 - p) * L2;
    const el = p >= pRespDrop4 ? o2.w1 : (L2 + (o2.w1 - L2) * p / Math.max(1e-6, pRespDrop4));
    return (1 - effNd) * ed + effNd * el;
   };
   let lo = 0, hi = 1;
   for (let i = 0; i < 30; i++) {
    const mid = 0.5 * (lo + hi);
    if (edtRespAt(mid) < lDrop1) lo = mid; else hi = mid;
   }
   tpSelf = 0.5 * (lo + hi);
  }
  const eLiveNd = pWin <= tpSelf
   ? lDrop1
   : (pWin >= cpOfferer ? eDrop : (lDrop1 + (eDrop - lDrop1) * (pWin - tpSelf) / Math.max(1e-6, cpOfferer - tpSelf)));
  eqNoDouble = Math.max(eDead1, (1 - effNd) * eDead1 + effNd * eLiveNd);
 } else {
  const eLiveNd = pWin >= cpOfferer
   ? eDrop
   : (L1 + (eDrop - L1) * pWin / Math.max(1e-6, cpOfferer));
  eqNoDouble = effNd > 0 ? Math.max(eDead1, (1 - effNd) * eDead1 + effNd * eLiveNd) : eDead1;
 }

 const canDouble = !m.crawford && m.cubeVal < 64 && m.cubeOwnerRole !== 'responder' && (m.isMoney || m.myAway > m.cubeVal);
 const eqAfterDouble = Math.min(eqDoubleTake, eDrop);
 let action = 'no-double';
 if (canDouble) {
  if (eqNoDouble > eDrop && eqDoubleTake > eDrop) action = 'too-good';
  else if (eqAfterDouble >= eqNoDouble) action = 'double';
 }
 const takeAction = eqDoubleTake <= eDrop ? 'take' : 'drop';
 const matchEquity = m.isMoney ? null : getMatchEquity(m.myAway, m.oppAway, { crawford: m.crawford, crawfordPlayed: m.crawfordPlayed });

 return {
  canDouble,
  action,
  takeAction,
  eqNoDouble,
  eqDoubleTake,
  eqDrop: eDrop,
  edge: eqAfterDouble - eqNoDouble,
  tp: 1 - cpOfferer,
  cp: cpOfferer,
  winProb: pWin,
  gammonWin: probs.gammonWin,
  gammonLoss: probs.gammonLoss,
  bgWin: probs.bgWin,
  bgLoss: probs.bgLoss,
  isPureRace: probs.isPureRace,
  isMoney: m.isMoney,
  matchEquity
 };
}

function shouldOfferDouble(state, side, level, matchCtx = null) {
 const lvl = resolveLevel(level);
 if (lvl <= 1) return false;
 const res = evaluateCubeDecision(state, side, lvl, matchCtx);
 if (!res.canDouble || res.action !== 'double') return false;
 if (lvl === 2) return res.edge >= (res.isMoney ? 0.06 : 0.015);
 if (lvl === 3) return res.edge >= (res.isMoney ? 0.03 : 0.008);
 return true;
}

function shouldAcceptDouble(state, side, level, matchCtx = null) {
 const lvl = resolveLevel(level);
 // Responder is `side`; evaluate strictly from offerer's POV (`-side`) who is on roll!
 const offererRes = evaluateCubeDecision(state, -side, lvl, matchCtx);
 return offererRes.takeAction === 'take';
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
  } catch (err) {
   const error = String(err && err.message || err);
   if (cmd === 'luck') self.postMessage({ id, cmd: 'luck', result: null, error });
   else self.postMessage({ id, cmd: 'move', moves: (legalTurns && legalTurns[0]?.moves) || [], error });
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
   catch (err) {
    try { window.PartygamesAppDiagLog?.log('bg-ai-error', { src: 'fallback', cmd: 'luck', msg: String(err && err.message || err) }); } catch (_) {}
    req.cb(null);
   }
  } else {
   try { req.cb(chooseTurn(req.state, req.side, req.legalTurns, req.level)); }
   catch (err) {
    try { window.PartygamesAppDiagLog?.log('bg-ai-error', { src: 'fallback', cmd: 'move', msg: String(err && err.message || err) }); } catch (_) {}
    req.cb((req.legalTurns && req.legalTurns[0]?.moves) || []);
   }
  }
 }, req.cmd === 'luck' ? 60 : 35);
}

function ensureWorker() {
 if (workerDisabled || typeof Worker !== 'function') return null;
 if (worker) return worker;
 try {
  worker = new Worker('./js/backgammon-ai.js');
  worker.onmessage = e => {
   const { id, cmd, moves, result, error } = e.data || {};
   const req = pendingMap.get(id);
   if (!req) return;
   if (error) { try { window.PartygamesAppDiagLog?.log('bg-ai-error', { src: 'worker', cmd, msg: String(error) }); } catch (_) {} }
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

function cancelAsync(terminateWorker = false) {
 for (const [k, v] of pendingMap.entries()) { if (terminateWorker || v.cmd === 'move') pendingMap.delete(k); }
 if (terminateWorker && worker) { try { worker.terminate(); } catch (_) {} worker = null; }
}

window.PartygamesBackgammonAI = Object.freeze({
 chooseTurn,
 chooseTurnAsync,
 cancelAsync,
 getMatchEquity,
 evaluateCubeDecision,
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
