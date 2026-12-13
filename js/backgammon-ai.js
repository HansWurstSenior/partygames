(() => {
'use strict';

// ============================================================================
// Partygames Backgammon AI (5 modular strength levels: 1..5)
// Evaluates complete legal turn sequences (2 or 4 dice) using positional
// features: pip count, made points, primes, blot danger, bar, anchors, bear-off.
// ============================================================================

const LEVEL_CFG = [
 null,
 // 1: Einsteiger
 { noise: 34, wPip: 0.25, wMade: 4,  wHome: 5,  wPrime: 3,  wBlot: 8,  wBarOpp: 14, wOff: 14, wAnchor: 4 },
 // 2: Locker
 { noise: 18, wPip: 0.35, wMade: 7,  wHome: 9,  wPrime: 7,  wBlot: 15, wBarOpp: 20, wOff: 18, wAnchor: 7 },
 // 3: Solide
 { noise: 7,  wPip: 0.45, wMade: 10, wHome: 13, wPrime: 12, wBlot: 22, wBarOpp: 26, wOff: 22, wAnchor: 11 },
 // 4: Stark
 { noise: 2,  wPip: 0.55, wMade: 12, wHome: 16, wPrime: 18, wBlot: 28, wBarOpp: 32, wOff: 26, wAnchor: 14 },
 // 5: Meister
 { noise: 0,  wPip: 0.62, wMade: 14, wHome: 19, wPrime: 24, wBlot: 34, wBarOpp: 38, wOff: 30, wAnchor: 17 }
];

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

function countDirectShots(state, sq, side) {
 const pts = state.points;
 const opp = -side;
 let shots = 0;
 const oppBar = opp === 1 ? state.bar.w : state.bar.b;
 if (oppBar > 0) {
  if (opp === 1 && sq >= 18) shots += 2;
  if (opp === -1 && sq <= 5) shots += 2;
 }
 for (let d = 1; d <= 6; d++) {
  const from = opp === 1 ? sq + d : sq - d;
  if (from >= 0 && from < 24) {
   const v = pts[from];
   if ((opp === 1 && v > 0) || (opp === -1 && v < 0)) shots += 1;
  }
 }
 return shots;
}

function evaluateBoard(state, side, cfg) {
 const pts = state.points;
 const opp = -side;
 const myBar = side === 1 ? state.bar.w : state.bar.b;
 const oppBar = side === 1 ? state.bar.b : state.bar.w;
 const myOff = side === 1 ? state.off.w : state.off.b;
 const oppOff = side === 1 ? state.off.b : state.off.w;

 const myPip = pipCount(state, side);
 const oppPip = pipCount(state, opp);
 const race = isPureRace(state);

 let score = (oppPip - myPip) * (race ? cfg.wPip * 2.1 : cfg.wPip);
 score += (myOff - oppOff) * cfg.wOff;
 score += oppBar * cfg.wBarOpp;
 score -= myBar * (cfg.wBarOpp * 1.15);

 let oppHomeMade = 0;
 let myHomeMade = 0;
 for (let k = 0; k < 6; k++) {
  const myIdx = side === 1 ? k : 23 - k;
  const oppIdx = side === 1 ? 23 - k : k;
  if (pts[myIdx] * side >= 2) myHomeMade++;
  if (pts[oppIdx] * opp >= 2) oppHomeMade++;
 }
 if (oppBar > 0) score += myHomeMade * 6;
 if (myBar > 0) score -= oppHomeMade * 7;

 let primeRun = 0;
 let maxPrime = 0;
 let myCheckersInHome = 0;

 for (let i = 0; i < 24; i++) {
  const v = pts[i] * side;
  const dist = side === 1 ? (i + 1) : (24 - i);
  if (v >= 2) {
   primeRun++;
   if (primeRun > maxPrime) maxPrime = primeRun;
   score += cfg.wMade;
   if (dist <= 6) {
    score += cfg.wHome;
    if (dist === 5 || dist === 4) score += 5;
    myCheckersInHome += v;
   } else if (dist === 7) {
    score += 7;
   } else if (dist >= 19 && dist <= 23) {
    score += cfg.wAnchor;
   }
   if (v > 4 && !race) score -= (v - 4) * 4;
  } else {
   primeRun = 0;
   if (v === 1) {
    if (dist <= 6) myCheckersInHome += 1;
    if (!race) {
     const direct = countDirectShots(state, i, side);
     const dangerMult = 1 + oppHomeMade * 0.22;
     const distWeight = 0.65 + (dist / 24) * 0.7;
     score -= (direct > 0 ? (cfg.wBlot * (0.65 + direct * 0.45)) : (cfg.wBlot * 0.25)) * dangerMult * distWeight;
    } else {
     score -= 1.5;
    }
   }
  }
 }

 if (!race && maxPrime >= 3) {
  score += (maxPrime - 2) * cfg.wPrime;
  if (maxPrime >= 5) score += cfg.wPrime * 1.2;
 }
 if (myBar === 0 && myCheckersInHome + myOff === 15) score += 24;

 return score;
}

function chooseTurn(state, side, legalTurns, level) {
 if (!Array.isArray(legalTurns) || !legalTurns.length) return [];
 if (legalTurns.length === 1) return legalTurns[0].moves;

 const lvl = resolveLevel(level);
 const cfg = LEVEL_CFG[lvl];

 const scored = legalTurns.map(t => ({
  moves: t.moves,
  score: evaluateBoard(t.endState, side, cfg) + (cfg.noise > 0 ? (Math.random() - 0.5) * cfg.noise * 2 : 0)
 }));
 scored.sort((a, b) => b.score - a.score);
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
 const cfg = LEVEL_CFG[5]; // Master evaluation for Coach
 const scored = legalTurns.map(t => ({
  moves: t.moves,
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
