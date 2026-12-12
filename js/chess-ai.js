(() => {
'use strict';

// Material values in centipawns
const VAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 20000 };

// Piece-Square Tables (from White's perspective, row 0 = rank 8, row 7 = rank 1)
const PST = {
 P: [
   0,  0,  0,  0,  0,  0,  0,  0,
  50, 50, 50, 50, 50, 50, 50, 50,
  10, 10, 20, 30, 30, 20, 10, 10,
   5,  5, 10, 25, 25, 10,  5,  5,
   0,  0,  0, 22, 22,  0,  0,  0,
   5, -5,-10,  0,  0,-10, -5,  5,
   5, 10, 10,-20,-20, 10, 10,  5,
   0,  0,  0,  0,  0,  0,  0,  0
 ],
 N: [
 -50,-40,-30,-30,-30,-30,-40,-50,
 -40,-20,  0,  0,  0,  0,-20,-40,
 -30,  0, 10, 15, 15, 10,  0,-30,
 -30,  5, 15, 20, 20, 15,  5,-30,
 -30,  0, 15, 20, 20, 15,  0,-30,
 -30,  5, 10, 15, 15, 10,  5,-30,
 -40,-20,  0,  5,  5,  0,-20,-40,
 -50,-40,-30,-30,-30,-30,-40,-50
 ],
 B: [
 -20,-10,-10,-10,-10,-10,-10,-20,
 -10,  0,  0,  0,  0,  0,  0,-10,
 -10,  0,  5, 10, 10,  5,  0,-10,
 -10,  5,  5, 10, 10,  5,  5,-10,
 -10,  0, 10, 10, 10, 10,  0,-10,
 -10, 10, 10, 10, 10, 10, 10,-10,
 -10,  5,  0,  0,  0,  0,  5,-10,
 -20,-10,-10,-10,-10,-10,-10,-20
 ],
 R: [
   0,  0,  0,  0,  0,  0,  0,  0,
   5, 10, 10, 10, 10, 10, 10,  5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
   0,  0,  0,  5,  5,  0,  0,  0
 ],
 Q: [
 -20,-10,-10, -5, -5,-10,-10,-20,
 -10,  0,  0,  0,  0,  0,  0,-10,
 -10,  0,  5,  5,  5,  5,  0,-10,
  -5,  0,  5,  5,  5,  5,  0, -5,
   0,  0,  5,  5,  5,  5,  0, -5,
 -10,  5,  5,  5,  5,  5,  0,-10,
 -10,  0,  5,  0,  0,  0,  0,-10,
 -20,-10,-10, -5, -5,-10,-10,-20
 ],
 K_MID: [
 -30,-40,-40,-50,-50,-40,-40,-30,
 -30,-40,-40,-50,-50,-40,-40,-30,
 -30,-40,-40,-50,-50,-40,-40,-30,
 -30,-40,-40,-50,-50,-40,-40,-30,
 -20,-30,-30,-40,-40,-30,-30,-20,
 -10,-20,-20,-20,-20,-20,-20,-10,
  20, 20,  0,  0,  0,  0, 20, 20,
  20, 30, 10,  0,  0, 10, 30, 20
 ],
 K_END: [
 -50,-40,-30,-20,-20,-30,-40,-50,
 -30,-20,-10,  0,  0,-10,-20,-30,
 -30,-10, 20, 30, 30, 20,-10,-30,
 -30,-10, 30, 40, 40, 30,-10,-30,
 -30,-10, 30, 40, 40, 30,-10,-30,
 -30,-10, 20, 30, 30, 20,-10,-30,
 -30,-30,  0,  0,  0,  0,-30,-30,
 -50,-30,-30,-30,-30,-30,-30,-50
 ]
};

function evaluate(st) {
 const board = st.board;
 let score = 0;
 let wBishops = 0, bBishops = 0;
 let nonPawnMat = 0;

 for (let r = 0; r < 8; r++) {
  for (let c = 0; c < 8; c++) {
   const p = board[r][c];
   if (!p) continue;
   const t = p[1];
   if (t !== 'P' && t !== 'K') nonPawnMat += VAL[t];
  }
 }
 const isEndgame = nonPawnMat <= 2600;

 for (let r = 0; r < 8; r++) {
  for (let c = 0; c < 8; c++) {
   const p = board[r][c];
   if (!p) continue;
   const isW = p[0] === 'w';
   const t = p[1];
   const idx = isW ? (r * 8 + c) : ((7 - r) * 8 + c);
   const table = t === 'K' ? (isEndgame ? PST.K_END : PST.K_MID) : PST[t];
   const v = VAL[t] + table[idx];
   score += isW ? v : -v;
   if (t === 'B') { if (isW) wBishops++; else bBishops++; }
  }
 }
 if (wBishops >= 2) score += 30;
 if (bBishops >= 2) score -= 30;

 return st.turn === 'w' ? score : -score;
}

function orderMoves(st, moves) {
 const board = st.board;
 return moves.slice().sort((a, b) => {
  const sa = moveHeuristic(board, a);
  const sb = moveHeuristic(board, b);
  return sb - sa;
 });
}

function moveHeuristic(board, mv) {
 let s = 0;
 const victim = board[mv.tr][mv.tc];
 const attacker = board[mv.fr][mv.fc];
 if (victim) s += 10 * VAL[victim[1]] - (attacker ? VAL[attacker[1]] : 0);
 if (mv.enPassant) s += 900;
 if (mv.promo) s += VAL[mv.promo] * 8;
 if (mv.castle) s += 60;
 return s;
}

function chooseMove(st, level, helpers) {
 const { allLegalMoves, applyRawMove, isInCheck, isInsufficientMaterial } = helpers;
 const moves = allLegalMoves(st);
 if (!moves.length) return null;
 if (moves.length === 1) return moves[0];

 const lvl = level === 'easy' || level === 'hard' ? level : 'medium';
 const startMs = Date.now();
 const timeLimitMs = lvl === 'hard' ? 850 : (lvl === 'medium' ? 400 : 150);
 let timedOut = false;
 let nodes = 0;

 function quiesce(node, alpha, beta, qDepth) {
  nodes++;
  if ((nodes & 255) === 0 && Date.now() - startMs > timeLimitMs) {
   timedOut = true;
   return evaluate(node);
  }
  const standPat = evaluate(node);
  if (standPat >= beta) return beta;
  if (alpha < standPat) alpha = standPat;
  if (qDepth <= 0) return alpha;

  const caps = orderMoves(node, allLegalMoves(node).filter(m => m.capture || m.promo));
  for (const mv of caps) {
   const next = applyRawMove(node, mv);
   const score = -quiesce(next, -beta, -alpha, qDepth - 1);
   if (timedOut) return alpha;
   if (score >= beta) return beta;
   if (score > alpha) alpha = score;
  }
  return alpha;
 }

 function negamax(node, depth, alpha, beta, ply) {
  nodes++;
  if ((nodes & 255) === 0 && Date.now() - startMs > timeLimitMs) {
   timedOut = true;
   return evaluate(node);
  }
  if (node.halfmove >= 100 || isInsufficientMaterial(node.board)) return 0;

  const legal = allLegalMoves(node);
  if (!legal.length) {
   return isInCheck(node.board, node.turn) ? (-100000 + ply) : 0;
  }
  if (depth <= 0) {
   return lvl === 'hard' ? quiesce(node, alpha, beta, 3) : evaluate(node);
  }

  const ordered = orderMoves(node, legal);
  let best = -Infinity;
  for (const mv of ordered) {
   const next = applyRawMove(node, mv);
   const score = -negamax(next, depth - 1, -beta, -alpha, ply + 1);
   if (timedOut) return best === -Infinity ? evaluate(node) : best;
   if (score > best) best = score;
   if (score > alpha) alpha = score;
   if (alpha >= beta) break;
  }
  return best;
 }

 const maxDepth = lvl === 'hard' ? 3 : (lvl === 'medium' ? 2 : 1);
 const orderedRoot = orderMoves(st, moves);
 let bestMove = orderedRoot[0];
 let scoredMoves = [];

 for (let d = 1; d <= maxDepth; d++) {
  timedOut = false;
  const curScored = [];
  let alpha = -Infinity;
  const beta = Infinity;
  let iterBest = orderedRoot[0];
  let iterBestScore = -Infinity;

  for (const mv of orderedRoot) {
   const next = applyRawMove(st, mv);
   const score = -negamax(next, d - 1, -beta, -alpha, 1);
   if (timedOut && d > 1) break;
   curScored.push({ mv, score });
   if (score > iterBestScore) {
    iterBestScore = score;
    iterBest = mv;
   }
   if (score > alpha) alpha = score;
  }

  if (!timedOut || d === 1) {
   bestMove = iterBest;
   scoredMoves = curScored;
   // Sort root moves for next deeper iteration
   scoredMoves.sort((a, b) => b.score - a.score);
   orderedRoot.length = 0;
   for (const item of scoredMoves) orderedRoot.push(item.mv);
   if (iterBestScore > 90000) break; // Found forced mate
  }
  if (Date.now() - startMs > timeLimitMs * 0.7) break;
 }

 if (!scoredMoves.length) return bestMove;
 scoredMoves.sort((a, b) => b.score - a.score);

 if (lvl === 'easy') {
  // Human-like casual play: occasionally pick among wider window of moves
  const topScore = scoredMoves[0].score;
  const windowCp = Math.random() < 0.25 ? 240 : 120;
  const pool = scoredMoves.filter(x => x.score >= topScore - windowCp);
  return pool[Math.floor(Math.random() * pool.length)].mv;
 }
 if (lvl === 'medium') {
  // Slight variety among nearly equal top moves
  const topScore = scoredMoves[0].score;
  const pool = scoredMoves.filter(x => x.score >= topScore - 25);
  return pool[Math.floor(Math.random() * pool.length)].mv;
 }
 return scoredMoves[0].mv;
}

window.PartygamesChessAI = Object.freeze({ chooseMove });
})();
