(() => {
'use strict';

// ============================================================================
// Partygames Chess AI v3.8 (10 modular levels: 1..10, ~450 to ~2,050+ Elo, Online Rapid scale)
// Runs as a Web Worker for non-blocking search, with automatic main-thread
// fallback (e.g. file:// or restricted environments).
// ============================================================================

// Piece codes: 0 empty; White: 1=P,2=N,3=B,4=R,5=Q,6=K; Black: -1..-6
const EMPTY = 0, WP = 1, WN = 2, WB = 3, WR = 4, WQ = 5, WK = 6;
const BP = -1, BN = -2, BB = -3, BR = -4, BQ = -5, BK = -6;
const VAL = [0, 100, 320, 330, 500, 900, 20000];
const PROMO_CHARS = ['', '', 'N', 'B', 'R', 'Q'];
const FILES = 'abcdefgh';
const N_OFF = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
const O_DIR = [[-1,0],[1,0],[0,-1],[0,1]];
const D_DIR = [[-1,-1],[-1,1],[1,-1],[1,1]];
const Q_DIR = [[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]];
const EVAL_W_PAWN_FILES = new Int8Array(8);
const EVAL_B_PAWN_FILES = new Int8Array(8);
const MATE_THRESHOLD = 90000;
const toTTScore = (sc, ply) => sc > MATE_THRESHOLD ? sc + ply : (sc < -MATE_THRESHOLD ? sc - ply : sc);
const fromTTScore = (sc, ply) => sc > MATE_THRESHOLD ? sc - ply : (sc < -MATE_THRESHOLD ? sc + ply : sc);

// Piece-Square Tables (White perspective, index 0 = a8, 63 = h1)
const PST_P = [
   0,  0,  0,  0,  0,  0,  0,  0,
  50, 50, 50, 50, 50, 50, 50, 50,
  12, 12, 22, 32, 32, 22, 12, 12,
   6,  6, 12, 26, 26, 12,  6,  6,
   0,  0,  4, 24, 24,  4,  0,  0,
   5, -4, -8,  2,  2, -8, -4,  5,
   5, 10, 10,-20,-20, 10, 10,  5,
   0,  0,  0,  0,  0,  0,  0,  0
];
const PST_N = [
 -50,-40,-30,-30,-30,-30,-40,-50,
 -40,-20,  0,  2,  2,  0,-20,-40,
 -30,  2, 12, 16, 16, 12,  2,-30,
 -30,  6, 16, 22, 22, 16,  6,-30,
 -30,  2, 16, 22, 22, 16,  2,-30,
 -30,  6, 12, 16, 16, 12,  6,-30,
 -40,-20,  0,  5,  5,  0,-20,-40,
 -50,-40,-30,-30,-30,-30,-40,-50
];
const PST_B = [
 -20,-10,-10,-10,-10,-10,-10,-20,
 -10,  2,  0,  0,  0,  0,  2,-10,
 -10,  0,  8, 12, 12,  8,  0,-10,
 -10,  6,  6, 12, 12,  6,  6,-10,
 -10,  2, 12, 12, 12, 12,  2,-10,
 -10, 10, 10, 10, 10, 10, 10,-10,
 -10,  6,  0,  2,  2,  0,  6,-10,
 -20,-10,-10,-10,-10,-10,-10,-20
];
const PST_R = [
   0,  0,  2,  4,  4,  2,  0,  0,
   6, 12, 12, 12, 12, 12, 12,  6,
  -4,  0,  0,  0,  0,  0,  0, -4,
  -4,  0,  0,  0,  0,  0,  0, -4,
  -4,  0,  0,  0,  0,  0,  0, -4,
  -4,  0,  0,  0,  0,  0,  0, -4,
  -4,  0,  0,  0,  0,  0,  0, -4,
   0,  0,  2,  8,  8,  4,  0,  0
];
const PST_Q = [
 -20,-10,-10, -5, -5,-10,-10,-20,
 -10,  0,  0,  0,  0,  0,  0,-10,
 -10,  0,  6,  6,  6,  6,  0,-10,
  -5,  0,  6,  6,  6,  6,  0, -5,
   0,  0,  6,  6,  6,  6,  0, -5,
 -10,  5,  6,  6,  6,  6,  0,-10,
 -10,  0,  5,  0,  0,  0,  0,-10,
 -20,-10,-10, -5, -5,-10,-10,-20
];
const PST_K_MID = [
 -30,-40,-40,-50,-50,-40,-40,-30,
 -30,-40,-40,-50,-50,-40,-40,-30,
 -30,-40,-40,-50,-50,-40,-40,-30,
 -30,-40,-40,-50,-50,-40,-40,-30,
 -20,-30,-30,-40,-40,-30,-30,-20,
 -10,-20,-20,-20,-20,-20,-20,-10,
  20, 22,  0,  0,  0,  0, 22, 20,
  20, 32, 12,  0,  0, 12, 32, 20
];
const PST_K_END = [
 -50,-40,-30,-20,-20,-30,-40,-50,
 -30,-20,-10,  0,  0,-10,-20,-30,
 -30,-10, 20, 30, 30, 20,-10,-30,
 -30,-10, 30, 40, 40, 30,-10,-30,
 -30,-10, 30, 40, 40, 30,-10,-30,
 -30,-10, 20, 30, 30, 20,-10,-30,
 -30,-30,  0,  0,  0,  0,-30,-30,
 -50,-30,-30,-30,-30,-30,-30,-50
];
const PST = [null, PST_P, PST_N, PST_B, PST_R, PST_Q, PST_K_MID];

// ============================================================================
// Compact Opening Book (FEN prefix -> UCI moves)
// ============================================================================
const OPENING_BOOK = {
 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -': ['e2e4','d2d4','g1f3','c2c4'],
 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3': ['e7e5','c7c5','e7e6','c7c6'],
 'rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq d3': ['d7d5','g8f6','e7e6'],
 'rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R b KQkq -': ['d7d5','g8f6','c7c5'],
 'rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR b KQkq c3': ['e7e5','g8f6','c7c5'],
 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6': ['g1f3','f1c4','b1c3'],
 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq -': ['b8c6','g8f6'],
 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -': ['f1b5','f1c4','d2d4'],
 'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq -': ['a7a6','g8f6'],
 'r1bqkbnr/1ppp1ppp/p1n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq -': ['b5a4','b5c6'],
 'r1bqkbnr/1ppp1ppp/p1n5/4p3/B3P3/5N2/PPPP1PPP/RNBQK2R b KQkq -': ['g8f6','d7d6'],
 'r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQK2R w KQkq -': ['e1g1','d2d3'],
 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq -': ['f8c5','g8f6'],
 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq -': ['c2c3','d2d3','e1g1'],
 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq -': ['d2d3','b1c3','f3g5'],
 'r1bqkbnr/pppp1ppp/2n5/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R b KQkq d3': ['e5d4'],
 'r1bqkbnr/pppp1ppp/2n5/8/3pP3/5N2/PPP2PPP/RNBQKB1R w KQkq -': ['f3d4'],
 'rnbqkb1r/pppp1ppp/5n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -': ['f3e5','b1c3'],
 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq c6': ['g1f3','b1c3','c2c3'],
 'rnbqkbnr/pp1ppppp/8/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq -': ['d7d6','b8c6','e7e6'],
 'rnbqkbnr/pp2pppp/3p4/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -': ['d2d4','f1b5'],
 'rnbqkbnr/pp2pppp/3p4/2p5/3PP3/5N2/PPP2PPP/RNBQKB1R b KQkq d3': ['c5d4'],
 'rnbqkbnr/pp2pppp/3p4/8/3pP3/5N2/PPP2PPP/RNBQKB1R w KQkq -': ['f3d4'],
 'rnbqkbnr/pp2pppp/3p4/8/3NP3/8/PPP2PPP/RNBQKB1R b KQkq -': ['g8f6'],
 'rnbqkb1r/pp2pppp/3p1n2/8/3NP3/8/PPP2PPP/RNBQKB1R w KQkq -': ['b1c3'],
 'r1bqkbnr/pp1ppppp/2n5/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -': ['d2d4','f1b5'],
 'rnbqkbnr/pppp1ppp/4p3/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -': ['d2d4'],
 'rnbqkbnr/pppp1ppp/4p3/8/3PP3/8/PPP2PPP/RNBQKBNR b KQkq d3': ['d7d5'],
 'rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq d6': ['b1c3','b1d2','e4e5'],
 'rnbqkbnr/pp1ppppp/2p5/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -': ['d2d4'],
 'rnbqkbnr/pp1ppppp/2p5/8/3PP3/8/PPP2PPP/RNBQKBNR b KQkq d3': ['d7d5'],
 'rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq d6': ['b1c3','e4e5','e4d5'],
 'rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq d6': ['c2c4','g1f3','c1f4'],
 'rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq c3': ['e7e6','c7c6','d5c4'],
 'rnbqkbnr/ppp2ppp/4p3/3p4/2PP4/8/PP2PPPP/RNBQKBNR w KQkq -': ['b1c3','g1f3'],
 'rnbqkbnr/pp2pppp/2p5/3p4/2PP4/8/PP2PPPP/RNBQKBNR w KQkq -': ['g1f3','b1c3'],
 'rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq -': ['c2c4','g1f3','c1f4'],
 'rnbqkb1r/pppppppp/5n2/8/2PP4/8/PP2PPPP/RNBQKBNR b KQkq c3': ['e7e6','g7g6'],
 'rnbqkb1r/pppp1ppp/4pn2/8/2PP4/8/PP2PPPP/RNBQKBNR w KQkq -': ['b1c3','g1f3'],
 'rnbqkb1r/pppppp1p/5np1/8/2PP4/8/PP2PPPP/RNBQKBNR w KQkq -': ['b1c3','g1f3'],
 'rnbqkb1r/pppppp1p/5np1/8/2PP4/2N5/PP2PPPP/R1BQKBNR b KQkq -': ['f8g7','d7d5'],
 'r1bqkb1r/pppp1ppp/2n2n2/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq -': ['e1g1'],
 'r1bqkb1r/pppp1ppp/2n2n2/1B2p3/4P3/5N2/PPPP1PPP/RNBQ1RK1 b kq -': ['f6e4'],
 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R b KQkq -': ['g8f6'],
 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R b KQkq -': ['f8c5'],
 'r1bqkb1r/pppp1ppp/2n2n2/4p1N1/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq -': ['d7d5'],
 'r1bqkbnr/pppp1ppp/2n5/8/3NP3/8/PPP2PPP/RNBQKB1R b KQkq -': ['g8f6'],
 'rnbqkb1r/pppp1ppp/5n2/4N3/4P3/8/PPPP1PPP/RNBQKB1R b KQkq -': ['d7d6'],
 'rnbqkb1r/ppp2ppp/3p1n2/4N3/4P3/8/PPPP1PPP/RNBQKB1R w KQkq -': ['e5f3'],
 'rnbqkb1r/ppp2ppp/3p1n2/8/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq -': ['f6e4'],
 'r1bqkbnr/pp1ppppp/2n5/2p5/3PP3/5N2/PPP2PPP/RNBQKB1R b KQkq d3': ['c5d4'],
 'r1bqkbnr/pp1ppppp/2n5/8/3pP3/5N2/PPP2PPP/RNBQKB1R w KQkq -': ['f3d4'],
 'r1bqkbnr/pp1ppppp/2n5/8/3NP3/8/PPP2PPP/RNBQKB1R b KQkq -': ['g8f6'],
 'rnbqkbnr/pp1p1ppp/4p3/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -': ['d2d4'],
 'rnbqkbnr/pp1p1ppp/4p3/2p5/3PP3/5N2/PPP2PPP/RNBQKB1R b KQkq d3': ['c5d4'],
 'rnbqkbnr/pp1p1ppp/4p3/8/3pP3/5N2/PPP2PPP/RNBQKB1R w KQkq -': ['f3d4'],
 'rnbqkbnr/pp1p1ppp/4p3/8/3NP3/8/PPP2PPP/RNBQKB1R b KQkq -': ['b8c6'],
 'rnbqkbnr/pp1ppppp/8/2p5/4P3/2P5/PP1P1PPP/RNBQKBNR b KQkq -': ['d7d5'],
 'rnbqkbnr/pp2pppp/8/2pp4/4P3/2P5/PP1P1PPP/RNBQKBNR w KQkq d6': ['e4d5'],
 'rnbqkbnr/pp2pppp/8/2pP4/8/2P5/PP1P1PPP/RNBQKBNR b KQkq -': ['d8d5'],
 'rnb1kbnr/pp2pppp/8/2pq4/8/2P5/PP1P1PPP/RNBQKBNR w KQkq -': ['d2d4'],
 'rnb1kbnr/pp2pppp/8/2pq4/3P4/2P5/PP3PPP/RNBQKBNR b KQkq d3': ['g8f6'],
 'rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq -': ['c7c5'],
 'rnbqkbnr/pp3ppp/4p3/2ppP3/3P4/8/PPP2PPP/RNBQKBNR w KQkq c6': ['c2c3'],
 'rnbqkbnr/pp3ppp/4p3/2ppP3/3P4/2P5/PP3PPP/RNBQKBNR b KQkq -': ['b8c6'],
 'rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/2N5/PPP2PPP/R1BQKBNR b KQkq -': ['g8f6','f8b4'],
 'rnbqkb1r/ppp2ppp/4pn2/3p4/3PP3/2N5/PPP2PPP/R1BQKBNR w KQkq -': ['e4e5'],
 'rnbqkb1r/ppp2ppp/4pn2/3pP3/3P4/2N5/PPP2PPP/R1BQKBNR b KQkq -': ['f6d7'],
 'rnbqk1nr/ppp2ppp/4p3/3p4/1b1PP3/2N5/PPP2PPP/R1BQKBNR w KQkq -': ['e4e5'],
 'rnbqk1nr/ppp2ppp/4p3/3pP3/1b1P4/2N5/PPP2PPP/R1BQKBNR b KQkq -': ['c7c5'],
 'rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPPN1PPP/R1BQKBNR b KQkq -': ['g8f6'],
 'rnbqkb1r/ppp2ppp/4pn2/3p4/3PP3/8/PPPN1PPP/R1BQKBNR w KQkq -': ['e4e5'],
 'rnbqkb1r/ppp2ppp/4pn2/3pP3/3P4/8/PPPN1PPP/R1BQKBNR b KQkq -': ['f6d7'],
 'rnbqkbnr/pp2pppp/2p5/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq -': ['c8f5'],
 'rn1qkbnr/pp2pppp/2p5/3pPb2/3P4/8/PPP2PPP/RNBQKBNR w KQkq -': ['g1f3'],
 'rn1qkbnr/pp2pppp/2p5/3pPb2/3P4/5N2/PPP2PPP/RNBQKB1R b KQkq -': ['e7e6'],
 'rnbqkbnr/pp2pppp/2p5/3p4/3PP3/2N5/PPP2PPP/R1BQKBNR b KQkq -': ['d5e4'],
 'rnbqkbnr/pp2pppp/2p5/8/3Pp3/2N5/PPP2PPP/R1BQKBNR w KQkq -': ['c3e4'],
 'rnbqkbnr/pp2pppp/2p5/8/3PN3/8/PPP2PPP/R1BQKBNR b KQkq -': ['c8f5'],
 'rnbqkbnr/pp2pppp/2p5/3P4/3P4/8/PPP2PPP/RNBQKBNR b KQkq -': ['c6d5'],
 'rnbqkbnr/pp2pppp/8/3p4/3P4/8/PPP2PPP/RNBQKBNR w KQkq -': ['f1d3'],
 'rnbqkbnr/pp2pppp/8/3p4/3P4/3B4/PPP2PPP/RNBQK1NR b KQkq -': ['b8c6'],
 'rnbqkbnr/ppp2ppp/4p3/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR b KQkq -': ['g8f6'],
 'rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq -': ['c1g5'],
 'rnbqkb1r/ppp2ppp/4pn2/3p2B1/2PP4/2N5/PP2PPPP/R2QKBNR b KQkq -': ['f8e7'],
 'rnbqkbnr/ppp2ppp/4p3/3p4/2PP4/5N2/PP2PPPP/RNBQKB1R b KQkq -': ['g8f6'],
 'rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/5N2/PP2PPPP/RNBQKB1R w KQkq -': ['b1c3','g2g3'],
 'rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/2N2N2/PP2PPPP/R1BQKB1R b KQkq -': ['f8e7'],
 'rnbqkbnr/pp2pppp/2p5/3p4/2PP4/5N2/PP2PPPP/RNBQKB1R b KQkq -': ['g8f6'],
 'rnbqkb1r/pp2pppp/2p2n2/3p4/2PP4/5N2/PP2PPPP/RNBQKB1R w KQkq -': ['b1c3'],
 'rnbqkb1r/pp2pppp/2p2n2/3p4/2PP4/2N2N2/PP2PPPP/R1BQKB1R b KQkq -': ['d5c4'],
 'rnbqkbnr/pp2pppp/2p5/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR b KQkq -': ['g8f6'],
 'rnbqkb1r/pp2pppp/2p2n2/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq -': ['e2e3'],
 'rnbqkb1r/pp2pppp/2p2n2/3p4/2PP4/2N1P3/PP3PPP/R1BQKBNR b KQkq -': ['e7e6'],
 'rnbqkbnr/ppp1pppp/8/8/2pP4/8/PP2PPPP/RNBQKBNR w KQkq -': ['g1f3'],
 'rnbqkbnr/ppp1pppp/8/8/2pP4/5N2/PP2PPPP/RNBQKB1R b KQkq -': ['g8f6'],
 'rnbqkb1r/ppp1pppp/5n2/8/2pP4/5N2/PP2PPPP/RNBQKB1R w KQkq -': ['e2e3'],
 'rnbqkb1r/ppp1pppp/5n2/8/2pP4/4PN2/PP3PPP/RNBQKB1R b KQkq -': ['e7e6'],
 'rnbqkbnr/ppp1pppp/8/3p4/3P1B2/8/PPP1PPPP/RN1QKBNR b KQkq -': ['g8f6'],
 'rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/8/PPP1PPPP/RN1QKBNR w KQkq -': ['e2e3'],
 'rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/4P3/PPP2PPP/RN1QKBNR b KQkq -': ['e7e6','c7c5'],
 'rnbqkb1r/ppp2ppp/4pn2/3p4/3P1B2/4P3/PPP2PPP/RN1QKBNR w KQkq -': ['g1f3'],
 'rnbqkb1r/ppp2ppp/4pn2/3p4/3P1B2/4PN2/PPP2PPP/RN1QKB1R b KQkq -': ['c7c5'],
 'rnbqkb1r/pppppppp/5n2/8/3P1B2/8/PPP1PPPP/RN1QKBNR b KQkq -': ['d7d5'],
 'rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/8/PPP1PPPP/RN1QKBNR w KQkq d6': ['e2e3'],
 'rnbqkb1r/pp2pppp/5n2/2pp4/3P1B2/4P3/PPP2PPP/RN1QKBNR w KQkq c6': ['c2c3'],
 'rnbqkb1r/pp2pppp/5n2/2pp4/3P1B2/2P1P3/PP3PPP/RN1QKBNR b KQkq -': ['b8c6'],
 'rnbqk2r/ppppppbp/5np1/8/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq -': ['e2e4'],
 'rnbqk2r/ppppppbp/5np1/8/2PPP3/2N5/PP3PPP/R1BQKBNR b KQkq e3': ['d7d6'],
 'rnbqkb1r/ppp1pp1p/5np1/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq d6': ['c4d5'],
 'rnbqkb1r/ppp1pp1p/5np1/3P4/3P4/2N5/PP2PPPP/R1BQKBNR b KQkq -': ['f6d5'],
 'rnbqkb1r/pppp1ppp/4pn2/8/2PP4/2N5/PP2PPPP/R1BQKBNR b KQkq -': ['f8b4'],
 'rnbqk2r/pppp1ppp/4pn2/8/1bPP4/2N5/PP2PPPP/R1BQKBNR w KQkq -': ['e2e3'],
 'rnbqk2r/pppp1ppp/4pn2/8/1bPP4/2N1P3/PP3PPP/R1BQKBNR b KQkq -': ['e8g8'],
 'rnbqkb1r/pppp1ppp/4pn2/8/2PP4/5N2/PP2PPPP/RNBQKB1R b KQkq -': ['d7d5'],
 'rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/5N2/PP2PPPP/RNBQKB1R w KQkq d6': ['b1c3'],
 'rnbqkbnr/pppp1ppp/8/4p3/2P5/8/PP1PPPPP/RNBQKBNR w KQkq e6': ['b1c3'],
 'rnbqkbnr/pppp1ppp/8/4p3/2P5/2N5/PP1PPPPP/R1BQKBNR b KQkq -': ['g8f6'],
 'rnbqkb1r/pppp1ppp/5n2/4p3/2P5/2N5/PP1PPPPP/R1BQKBNR w KQkq -': ['g1f3'],
 'rnbqkb1r/pppp1ppp/5n2/4p3/2P5/2N2N2/PP1PPPPP/R1BQKB1R b KQkq -': ['b8c6'],
 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2P5/2N2N2/PP1PPPPP/R1BQKB1R w KQkq -': ['g2g3'],
 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2P5/2N2NP1/PP1PPP1P/R1BQKB1R b KQkq -': ['d7d5'],
 'rnbqkbnr/ppp1pppp/8/3p4/8/5N2/PPPPPPPP/RNBQKB1R w KQkq d6': ['d2d4'],
 'rnbqkbnr/ppp1pppp/8/3p4/3P4/5N2/PPP1PPPP/RNBQKB1R b KQkq d3': ['g8f6'],
 'rnbqkb1r/ppp1pppp/5n2/3p4/3P4/5N2/PPP1PPPP/RNBQKB1R w KQkq -': ['c2c4'],
 'rnbqkb1r/ppp1pppp/5n2/3p4/2PP4/5N2/PP2PPPP/RNBQKB1R b KQkq c3': ['e7e6'],
 'rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/5NP1/PP2PP1P/RNBQKB1R b KQkq -': ['f8e7'],
 'rnbqkbnr/pp1ppppp/8/2p5/3PP3/8/PPP2PPP/RNBQKBNR b KQkq d3': ['c5d4'],
 'rnbqkbnr/pp1ppppp/8/8/3QP3/8/PPP2PPP/RNB1KBNR b KQkq -': ['b8c6'],
 'r1bqkbnr/pp1ppppp/2n5/8/4P3/4Q3/PPP2PPP/RNB1KBNR b KQkq -': ['g8f6'],
 'r1bqkbnr/pp1ppppp/2n5/8/Q3P3/8/PPP2PPP/RNB1KBNR b KQkq -': ['g8f6'],
 'rnbqkbnr/pp1ppppp/8/8/3pP3/2P5/PP3PPP/RNBQKBNR b KQkq -': ['d4c3'],
 'rnbqkbnr/pp1ppppp/8/8/4P3/2N5/PP3PPP/R1BQKBNR b KQkq -': ['b8c6','d7d6'],
 'rnbqkbnr/pp1ppppp/8/8/3pP3/5N2/PPP2PPP/RNBQKB1R b KQkq -': ['b8c6','d7d6','e7e6'],
 'rnbqkbnr/pp1ppppp/8/2p5/2B1P3/8/PPPP1PPP/RNBQK1NR b KQkq -': ['e7e6','b8c6'],
 'rnbqkbnr/pp1ppppp/8/2p5/4P3/2N5/PPPP1PPP/R1BQKBNR b KQkq -': ['b8c6','d7d6'],
 'r1bqkbnr/pp1ppppp/2n5/2p5/4P3/2N2N2/PPPP1PPP/R1BQKB1R b KQkq -': ['e7e6','d7d6','g7g6'],
 'r1bqkbnr/pp1ppppp/2n5/2p5/4P3/2N3P1/PPPP1P1P/R1BQKBNR b KQkq -': ['g7g6'],
 'rnbqkbnr/pppppppp/8/8/5P2/8/PPPPP1PP/RNBQKBNR b KQkq f3': ['d7d5','e7e5'],
 'rnbqkbnr/ppp1pppp/8/3p4/5P2/8/PPPPP1PP/RNBQKBNR w KQkq d6': ['g1f3','e2e3'],
 'rnbqkbnr/pppp1ppp/8/4p3/5P2/8/PPPPP1PP/RNBQKBNR w KQkq e6': ['f4e5','e2e4'],
 'rnbqkbnr/pppp1ppp/8/4P3/8/8/PPPPP1PP/RNBQKBNR b KQkq -': ['d7d6'],
 'rnbqkbnr/ppp2ppp/3P4/8/8/8/PPPPP1PP/RNBQKBNR b KQkq -': ['f8d6'],
 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq d6': ['e4d5'],
 'rnb1kbnr/ppp1pppp/8/3q4/8/8/PPPP1PPP/RNBQKBNR w KQkq -': ['b1c3'],
 'rnb1kbnr/ppp1pppp/8/3q4/8/2N5/PPPP1PPP/R1BQKBNR b KQkq -': ['d5a5','d5d6'],
 'rnbqkb1r/ppp1pppp/5n2/3P4/8/8/PPPP1PPP/RNBQKBNR w KQkq -': ['d2d4','c2c4'],
 'rnbqkbnr/pppp1ppp/8/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR b KQkq -': ['b8c6'],
 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq -': ['g7g6'],
 'r1bqkbnr/pppp1p1p/2n3p1/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq -': ['g8f6'],
 'r1bqkbnr/pppp1ppp/2n5/4p2Q/4P3/5N2/PPPP1PPP/RNB1KB1R b KQkq -': ['g8f6'],
 'rnbqkbnr/pppp1ppp/8/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR b KQkq -': ['g8f6','f8c5'],
 'rnbqkb1r/pppp1ppp/5n2/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR w KQkq -': ['d2d3','b1c3','g1f3'],
 'rnbqk1nr/pppp1ppp/8/2b1p3/2B1P3/8/PPPP1PPP/RNBQK1NR w KQkq -': ['g1f3','c2c3','d2d3'],
 'rnbqkbnr/pppp1ppp/8/4p3/4P3/2N5/PPPP1PPP/R1BQKBNR b KQkq -': ['g8f6','b8c6'],
 'rnbqkb1r/pppp1ppp/5n2/4p3/4P3/2N5/PPPP1PPP/R1BQKBNR w KQkq -': ['f2f4','f1c4','g1f3'],
 'rnbqkbnr/pppp1ppp/8/4p3/4PP2/8/PPPP2PP/RNBQKBNR b KQkq f3': ['e5f4','d7d5'],
 'rnbqkbnr/pppp1ppp/8/8/4Pp2/8/PPPP2PP/RNBQKBNR w KQkq -': ['g1f3','f1c4'],
 'rnbqkbnr/pppp1ppp/8/4p3/3PP3/8/PPP2PPP/RNBQKBNR b KQkq d3': ['e5d4'],
 'rnbqkbnr/pppp1ppp/8/8/3pP3/8/PPP2PPP/RNBQKBNR w KQkq -': ['d1d4','g1f3'],
 'rnbqkbnr/ppp1pppp/3p4/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -': ['d2d4'],
 'rnbqkb1r/ppp1pppp/3p1n2/8/3PP3/8/PPP2PPP/RNBQKBNR w KQkq -': ['b1c3'],
 'rnbqkb1r/ppp1pppp/3p1n2/8/3PP3/2N5/PPP2PPP/R1BQKBNR b KQkq -': ['g7g6','e7e5'],
 'rnbqkbnr/pppppp1p/6p1/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -': ['d2d4'],
 'rnbqk1nr/ppppppbp/6p1/8/3PP3/8/PPP2PPP/RNBQKBNR w KQkq -': ['b1c3','g1f3'],
 'rnbqkbnr/ppp2ppp/3p4/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -': ['d2d4'],
 'rnbqkbnr/ppp2ppp/3p4/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R b KQkq d3': ['e5d4','b8d7'],
 'rnbqkbnr/pppppppp/8/8/8/4P3/PPPP1PPP/RNBQKBNR b KQkq -': ['d7d5','e7e5'],
 'rnbqkbnr/pppppppp/8/8/8/6P1/PPPPPP1P/RNBQKBNR b KQkq -': ['d7d5','e7e5'],
 'rnbqkbnr/pppppppp/8/8/8/1P6/P1PPPPPP/RNBQKBNR b KQkq -': ['e7e5','d7d5'],
 'rnbqkbnr/pppppppp/8/8/8/2N5/PPPPPPPP/R1BQKBNR b KQkq -': ['d7d5','e7e5'],
 'rnbqkbnr/ppppp1pp/8/5p2/3P4/8/PPP1PPPP/RNBQKBNR w KQkq f6': ['c2c4','g1f3','g2g3'],
 'rnbqkbnr/pppppp1p/6p1/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq -': ['c2c4','e2e4'],
 'rnbqkb1r/pp1ppppp/5n2/2p5/2PP4/8/PP2PPPP/RNBQKBNR w KQkq c6': ['d4d5'],
 'rnbqkb1r/pp1ppppp/5n2/2pP4/2P5/8/PP2PPPP/RNBQKBNR b KQkq -': ['e7e6','g7g6'],
 'rnbqkbnr/ppp1pppp/8/3p4/3P4/4P3/PPP2PPP/RNBQKBNR b KQkq -': ['g8f6','c7c5'],
 'rnbqkbnr/ppp1pppp/8/3p4/3P4/2N5/PPP1PPPP/R1BQKBNR b KQkq -': ['g8f6','c7c6'],
 'rnbqkb1r/ppp1pppp/5n2/3p4/3P4/4PN2/PPP2PPP/RNBQKB1R b KQkq -': ['c7c5','e7e6'],
 'rnbqk2r/ppp1ppbp/3p1np1/8/2PPP3/2N5/PP3PPP/R1BQKBNR w KQkq -': ['g1f3','f2f3'],
 'rnbqk2r/ppp1ppbp/3p1np1/8/2PPP3/2N2N2/PP3PPP/R1BQKB1R b KQkq -': ['e8g8'],
 'rnbqk2r/ppp1bppp/4pn2/3p2B1/2PP4/2N5/PP2PPPP/R2QKBNR w KQkq -': ['e2e3'],
 'rnbqkb1r/pp2pppp/2p2n2/8/2pP4/2N2N2/PP2PPPP/R1BQKB1R w KQkq -': ['a2a4'],
 'rnbqk2r/ppp1bppp/4pn2/3p4/2PP4/2N2N2/PP2PPPP/R1BQKB1R w KQkq -': ['c1g5','c1f4'],
 'rnbq1rk1/pppp1ppp/4pn2/8/1bPP4/2N1P3/PP3PPP/R1BQKBNR w KQ -': ['f1d3','g1f3'],
 'rnbqkbnr/ppp2ppp/4p3/3P4/3P4/8/PPP2PPP/RNBQKBNR b KQkq -': ['e6d5'],
 'rnbqkbnr/pp1ppppp/2p5/8/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq -': ['d7d5']
};

// ============================================================================
// Zobrist Hashing (2x32-bit deterministic PRNG) & Transposition Table
// ============================================================================
let seed = 0x9e3779b9;
function rand32() {
 seed = (seed + 0x6d2b79f5) | 0;
 let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
 t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
 return (t ^ (t >>> 14)) >>> 0;
}

const Z_HI = new Uint32Array(13 * 64);
const Z_LO = new Uint32Array(13 * 64);
for (let i = 0; i < 13 * 64; i++) { Z_HI[i] = rand32(); Z_LO[i] = rand32(); }
const Z_SIDE_HI = rand32(), Z_SIDE_LO = rand32();
const Z_CASTLE_HI = new Uint32Array(16), Z_CASTLE_LO = new Uint32Array(16);
for (let i = 0; i < 16; i++) { Z_CASTLE_HI[i] = rand32(); Z_CASTLE_LO[i] = rand32(); }
const Z_EP_HI = new Uint32Array(9), Z_EP_LO = new Uint32Array(9);
for (let i = 0; i < 9; i++) { Z_EP_HI[i] = rand32(); Z_EP_LO[i] = rand32(); }

const TT_SIZE = 262144;
const TT_MASK = TT_SIZE - 1;
const ttKeyHi = new Uint32Array(TT_SIZE);
const ttKeyLo = new Uint32Array(TT_SIZE);
const ttDepth = new Int8Array(TT_SIZE);
const ttFlag  = new Uint8Array(TT_SIZE); // 0=empty, 1=exact, 2=lower, 3=upper
const ttGen   = new Uint8Array(TT_SIZE);
const ttScore = new Int32Array(TT_SIZE);
const ttMove  = new Int32Array(TT_SIZE);
let ttGeneration = 1;

function advanceTTGeneration() {
 ttGeneration = (ttGeneration + 1) & 255;
 if (ttGeneration === 0) { ttFlag.fill(0); ttGen.fill(0); ttGeneration = 1; }
}

// Move bit-packing: from(6) | to(6)<<6 | promo(3)<<12 | flags(3)<<15
// flags: 1=capture, 2=ep, 4=castleK, 5=castleQ
const mkMove = (from, to, promo, flags) => from | (to << 6) | (promo << 12) | (flags << 15);
const mvFrom  = m => m & 63;
const mvTo    = m => (m >>> 6) & 63;
const mvPromo = m => (m >>> 12) & 7;
const mvFlags = m => (m >>> 15) & 7;

// ============================================================================
// Fast Standalone Chess Position & Move Generator
// ============================================================================
function parseFEN(fen) {
 const parts = String(fen).trim().split(/\s+/);
 const b = new Int8Array(64);
 const map = { P:1, N:2, B:3, R:4, Q:5, K:6, p:-1, n:-2, b:-3, r:-4, q:-5, k:-6 };
 const rows = parts[0].split('/');
 for (let r = 0; r < 8; r++) {
  let c = 0;
  for (const ch of rows[r]) {
   if (ch >= '1' && ch <= '8') c += Number(ch);
   else b[r * 8 + c++] = map[ch] || 0;
  }
 }
 const turn = parts[1] === 'b' ? -1 : 1;
 const cr = parts[2] || '-';
 let castle = 0;
 if (cr.includes('K')) castle |= 1;
 if (cr.includes('Q')) castle |= 2;
 if (cr.includes('k')) castle |= 4;
 if (cr.includes('q')) castle |= 8;
 let ep = -1;
 if (parts[3] && parts[3] !== '-' && parts[3].length === 2) {
  const fc = FILES.indexOf(parts[3][0]);
  const fr = 8 - Number(parts[3][1]);
  if (fc >= 0 && fr >= 0 && fr < 8) ep = fr * 8 + fc;
 }
 const halfmove = parseInt(parts[4] || '0', 10) || 0;
 const pos = { b, turn, castle, ep, halfmove, keyHi: 0, keyLo: 0 };
 computeHash(pos);
 return pos;
}

function computeHash(pos) {
 let hi = 0, lo = 0;
 const b = pos.b;
 for (let sq = 0; sq < 64; sq++) {
  const p = b[sq];
  if (p) {
   const idx = (p + 6) * 64 + sq;
   hi ^= Z_HI[idx]; lo ^= Z_LO[idx];
  }
 }
 if (pos.turn === -1) { hi ^= Z_SIDE_HI; lo ^= Z_SIDE_LO; }
 hi ^= Z_CASTLE_HI[pos.castle]; lo ^= Z_CASTLE_LO[pos.castle];
 const epIdx = pos.ep >= 0 ? (pos.ep & 7) : 8;
 hi ^= Z_EP_HI[epIdx]; lo ^= Z_EP_LO[epIdx];
 pos.keyHi = hi >>> 0; pos.keyLo = lo >>> 0;
}

function isAttacked(b, sq, bySign) {
 const r = sq >>> 3, c = sq & 7;
 // Pawns
 const pr = r + bySign;
 if (pr >= 0 && pr < 8) {
  const p = bySign;
  if (c > 0 && b[pr * 8 + c - 1] === p) return true;
  if (c < 7 && b[pr * 8 + c + 1] === p) return true;
 }
 // Knights
 const kn = bySign * 2;
 for (let i = 0; i < 8; i++) {
  const nr = r + N_OFF[i][0], nc = c + N_OFF[i][1];
  if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr * 8 + nc] === kn) return true;
 }
 // King
 const kg = bySign * 6;
 for (let dr = -1; dr <= 1; dr++) {
  const nr = r + dr;
  if (nr < 0 || nr > 7) continue;
  for (let dc = -1; dc <= 1; dc++) {
   if (!dr && !dc) continue;
   const nc = c + dc;
   if (nc >= 0 && nc < 8 && b[nr * 8 + nc] === kg) return true;
  }
 }
 // Orthogonal (R / Q)
 const rk = bySign * 4, qn = bySign * 5;
 for (let i = 0; i < 4; i++) {
  const dr = O_DIR[i][0], dc = O_DIR[i][1];
  let nr = r + dr, nc = c + dc;
  while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
   const p = b[nr * 8 + nc];
   if (p) { if (p === rk || p === qn) return true; break; }
   nr += dr; nc += dc;
  }
 }
 // Diagonal (B / Q)
 const bs = bySign * 3;
 for (let i = 0; i < 4; i++) {
  const dr = D_DIR[i][0], dc = D_DIR[i][1];
  let nr = r + dr, nc = c + dc;
  while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
   const p = b[nr * 8 + nc];
   if (p) { if (p === bs || p === qn) return true; break; }
   nr += dr; nc += dc;
  }
 }
 return false;
}

function findKingSq(b, sign) {
 const k = sign * 6;
 for (let i = 0; i < 64; i++) if (b[i] === k) return i;
 return -1;
}

function makeMove(pos, mv, updateHash = true) {
 const b = pos.b;
 const from = mvFrom(mv), to = mvTo(mv), promo = mvPromo(mv), flags = mvFlags(mv);
 const piece = b[from];
 const cap = b[to];
 const oldCastle = pos.castle;
 const oldEp = pos.ep;
 const turn = pos.turn;
 const undo = {
  from, to, piece, cap, flags,
  castle: oldCastle, ep: oldEp, halfmove: pos.halfmove,
  keyHi: pos.keyHi, keyLo: pos.keyLo
 };
 const placed = promo ? (turn * promo) : piece;
 let hi = pos.keyHi, lo = pos.keyLo;
 if (updateHash) {
  const oldEpIdx = oldEp >= 0 ? (oldEp & 7) : 8;
  hi ^= Z_EP_HI[oldEpIdx] ^ Z_CASTLE_HI[oldCastle];
  lo ^= Z_EP_LO[oldEpIdx] ^ Z_CASTLE_LO[oldCastle];
  const fIdx = (piece + 6) * 64 + from;
  const tIdx = (placed + 6) * 64 + to;
  hi ^= Z_HI[fIdx] ^ Z_HI[tIdx];
  lo ^= Z_LO[fIdx] ^ Z_LO[tIdx];
 }

 b[from] = EMPTY;
 if (flags === 2) { // en passant
  const epCapSq = (from & 56) | (to & 7);
  if (updateHash) {
   const epIdx = (-turn + 6) * 64 + epCapSq;
   hi ^= Z_HI[epIdx]; lo ^= Z_LO[epIdx];
  }
  b[epCapSq] = EMPTY;
 } else if (cap !== EMPTY && updateHash) {
  const cIdx = (cap + 6) * 64 + to;
  hi ^= Z_HI[cIdx]; lo ^= Z_LO[cIdx];
 }
 b[to] = placed;

 if (flags === 4) { // O-O
  const rBase = from & 56, rook = turn * 4;
  b[rBase + 5] = rook;
  b[rBase + 7] = EMPTY;
  if (updateHash) {
   const rBaseIdx = (rook + 6) * 64 + rBase;
   hi ^= Z_HI[rBaseIdx + 7] ^ Z_HI[rBaseIdx + 5];
   lo ^= Z_LO[rBaseIdx + 7] ^ Z_LO[rBaseIdx + 5];
  }
 } else if (flags === 5) { // O-O-O
  const rBase = from & 56, rook = turn * 4;
  b[rBase + 3] = rook;
  b[rBase] = EMPTY;
  if (updateHash) {
   const rBaseIdx = (rook + 6) * 64 + rBase;
   hi ^= Z_HI[rBaseIdx] ^ Z_HI[rBaseIdx + 3];
   lo ^= Z_LO[rBaseIdx] ^ Z_LO[rBaseIdx + 3];
  }
 }

 // Update castling rights
 let c = oldCastle;
 if (c) {
  if (from === 60 || to === 60) c &= ~3;
  if (from === 4  || to === 4)  c &= ~12;
  if (from === 63 || to === 63) c &= ~1;
  if (from === 56 || to === 56) c &= ~2;
  if (from === 7  || to === 7)  c &= ~4;
  if (from === 0  || to === 0)  c &= ~8;
 }
 pos.castle = c;

 // Update en passant square
 const absP = piece < 0 ? -piece : piece;
 const newEp = (absP === 1 && Math.abs(to - from) === 16) ? ((from + to) >>> 1) : -1;
 pos.ep = newEp;

 pos.halfmove = (absP === 1 || cap !== EMPTY || flags === 2) ? 0 : (pos.halfmove + 1);
 pos.turn = -turn;
 if (updateHash) {
  const newEpIdx = newEp >= 0 ? (newEp & 7) : 8;
  hi ^= Z_EP_HI[newEpIdx] ^ Z_CASTLE_HI[c] ^ Z_SIDE_HI;
  lo ^= Z_EP_LO[newEpIdx] ^ Z_CASTLE_LO[c] ^ Z_SIDE_LO;
  pos.keyHi = hi >>> 0;
  pos.keyLo = lo >>> 0;
 }
 return undo;
}

function unmakeMove(pos, undo) {
 const b = pos.b;
 pos.turn = -pos.turn;
 pos.castle = undo.castle;
 pos.ep = undo.ep;
 pos.halfmove = undo.halfmove;
 pos.keyHi = undo.keyHi;
 pos.keyLo = undo.keyLo;

 b[undo.from] = undo.piece;
 b[undo.to] = undo.cap;
 if (undo.flags === 2) {
  const epCapSq = (undo.from & 56) | (undo.to & 7);
  b[epCapSq] = -pos.turn;
 } else if (undo.flags === 4) {
  const rBase = undo.from & 56;
  b[rBase + 7] = pos.turn * 4;
  b[rBase + 5] = EMPTY;
 } else if (undo.flags === 5) {
  const rBase = undo.from & 56;
  b[rBase] = pos.turn * 4;
  b[rBase + 3] = EMPTY;
 }
}

function generateLegalMoves(pos, capturesOnly = false) {
 const b = pos.b, side = pos.turn, opp = -side;
 const pseudo = [];

 for (let sq = 0; sq < 64; sq++) {
  const p = b[sq];
  if (!p || (p > 0 ? 1 : -1) !== side) continue;
  const absP = p < 0 ? -p : p;
  const r = sq >>> 3, c = sq & 7;

  if (absP === 1) { // Pawn
   const dir = side === 1 ? -1 : 1;
   const startR = side === 1 ? 6 : 1;
   const promoR = side === 1 ? 0 : 7;
   const r1 = r + dir;
   if (r1 >= 0 && r1 < 8) {
    const sq1 = r1 * 8 + c;
    if (!capturesOnly && b[sq1] === EMPTY) {
     if (r1 === promoR) {
      pseudo.push(mkMove(sq, sq1, 5, 0), mkMove(sq, sq1, 4, 0), mkMove(sq, sq1, 3, 0), mkMove(sq, sq1, 2, 0));
     } else {
      pseudo.push(mkMove(sq, sq1, 0, 0));
      if (r === startR) {
       const sq2 = (r + 2 * dir) * 8 + c;
       if (b[sq2] === EMPTY) pseudo.push(mkMove(sq, sq2, 0, 0));
      }
     }
    } else if (capturesOnly && r1 === promoR && b[sq1] === EMPTY) {
     pseudo.push(mkMove(sq, sq1, 5, 0));
    }
    for (let dc = -1; dc <= 1; dc += 2) {
     const nc = c + dc;
     if (nc < 0 || nc > 7) continue;
     const tSq = r1 * 8 + nc;
     const t = b[tSq];
     if (t && (t > 0 ? 1 : -1) === opp) {
      if (r1 === promoR) {
       pseudo.push(mkMove(sq, tSq, 5, 1), mkMove(sq, tSq, 4, 1), mkMove(sq, tSq, 3, 1), mkMove(sq, tSq, 2, 1));
      } else {
       pseudo.push(mkMove(sq, tSq, 0, 1));
      }
     } else if (pos.ep === tSq) {
      pseudo.push(mkMove(sq, tSq, 0, 2));
     }
    }
   }
  } else if (absP === 2) { // Knight
   for (let i = 0; i < 8; i++) {
    const nr = r + N_OFF[i][0], nc = c + N_OFF[i][1];
    if (nr < 0 || nr > 7 || nc < 0 || nc > 7) continue;
    const tSq = nr * 8 + nc, t = b[tSq];
    if (!t) { if (!capturesOnly) pseudo.push(mkMove(sq, tSq, 0, 0)); }
    else if ((t > 0 ? 1 : -1) === opp) pseudo.push(mkMove(sq, tSq, 0, 1));
   }
  } else if (absP === 3 || absP === 4 || absP === 5) { // Sliders
   const dirs = absP === 3 ? D_DIR : (absP === 4 ? O_DIR : Q_DIR);
   for (let i = 0; i < dirs.length; i++) {
    let nr = r + dirs[i][0], nc = c + dirs[i][1];
    while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
     const tSq = nr * 8 + nc, t = b[tSq];
     if (!t) { if (!capturesOnly) pseudo.push(mkMove(sq, tSq, 0, 0)); }
     else { if ((t > 0 ? 1 : -1) === opp) pseudo.push(mkMove(sq, tSq, 0, 1)); break; }
     nr += dirs[i][0]; nc += dirs[i][1];
    }
   }
  } else if (absP === 6) { // King
   for (let dr = -1; dr <= 1; dr++) {
    const nr = r + dr;
    if (nr < 0 || nr > 7) continue;
    for (let dc = -1; dc <= 1; dc++) {
     if (!dr && !dc) continue;
     const nc = c + dc;
     if (nc < 0 || nc > 7) continue;
     const tSq = nr * 8 + nc, t = b[tSq];
     if (!t) { if (!capturesOnly) pseudo.push(mkMove(sq, tSq, 0, 0)); }
     else if ((t > 0 ? 1 : -1) === opp) pseudo.push(mkMove(sq, tSq, 0, 1));
    }
   }
   if (!capturesOnly) {
    const homeR = side === 1 ? 7 : 0;
    const base = homeR * 8;
    if (sq === base + 4 && !isAttacked(b, base + 4, opp)) {
     const canK = side === 1 ? (pos.castle & 1) : (pos.castle & 4);
     const canQ = side === 1 ? (pos.castle & 2) : (pos.castle & 8);
     if (canK && b[base + 7] === side * 4 && !b[base + 5] && !b[base + 6]
      && !isAttacked(b, base + 5, opp) && !isAttacked(b, base + 6, opp)) {
      pseudo.push(mkMove(base + 4, base + 6, 0, 4));
     }
     if (canQ && b[base] === side * 4 && !b[base + 1] && !b[base + 2] && !b[base + 3]
      && !isAttacked(b, base + 3, opp) && !isAttacked(b, base + 2, opp)) {
      pseudo.push(mkMove(base + 4, base + 2, 0, 5));
     }
    }
   }
  }
 }

 const legal = [];
 for (let i = 0; i < pseudo.length; i++) {
  const mv = pseudo[i];
  const undo = makeMove(pos, mv, false);
  const kSq = findKingSq(pos.b, side);
  if (kSq >= 0 && !isAttacked(pos.b, kSq, opp)) legal.push(mv);
  unmakeMove(pos, undo);
 }
 return legal;
}

function isInsufficient(b) {
 let knights = 0, bishops = 0, bSqCol = -1;
 for (let i = 0; i < 64; i++) {
  const p = b[i];
  if (!p) continue;
  const a = p < 0 ? -p : p;
  if (a === 6) continue;
  if (a === 1 || a === 4 || a === 5) return false;
  if (a === 2) {
   knights++;
   if (knights > 1 || bishops > 0) return false;
  } else if (a === 3) {
   bishops++;
   if (knights > 0 || bishops > 2) return false;
   const col = ((i >>> 3) + (i & 7)) & 1;
   if (bSqCol === -1) bSqCol = col;
   else if (bSqCol !== col) return false;
  }
 }
 return true;
}

// ============================================================================
// Static Exchange Evaluation (SEE) & Non-Pawn Helpers
// ============================================================================
const SEARCH_INF = 150000;

function hasNonPawnMat(b, side) {
 for (let sq = 0; sq < 64; sq++) {
  const p = b[sq];
  if (!p) continue;
  if (side > 0 ? (p >= 2 && p <= 5) : (p <= -2 && p >= -5)) return true;
 }
 return false;
}

function nonPawnTotal(b) {
 let total = 0;
 for (let sq = 0; sq < 64; sq++) {
  const p = b[sq];
  if (!p) continue;
  const a = p < 0 ? -p : p;
  if (a > 1 && a < 6) total += VAL[a];
 }
 return total;
}

function findLeastValuableAttacker(b, sq, bySign) {
 const r = sq >>> 3, c = sq & 7;
 // 1. Pawns
 const pr = r + bySign;
 if (pr >= 0 && pr < 8) {
  if (c > 0 && b[pr * 8 + c - 1] === bySign) return pr * 8 + c - 1;
  if (c < 7 && b[pr * 8 + c + 1] === bySign) return pr * 8 + c + 1;
 }
 // 2. Knights
 const kn = bySign * 2;
 for (let i = 0; i < 8; i++) {
  const nr = r + N_OFF[i][0], nc = c + N_OFF[i][1];
  if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr * 8 + nc] === kn) return nr * 8 + nc;
 }
 // 3. Bishops
 const bs = bySign * 3;
 for (let i = 0; i < 4; i++) {
  const dr = D_DIR[i][0], dc = D_DIR[i][1];
  let nr = r + dr, nc = c + dc;
  while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
   const p = b[nr * 8 + nc];
   if (p) { if (p === bs) return nr * 8 + nc; break; }
   nr += dr; nc += dc;
  }
 }
 // 4. Rooks
 const rk = bySign * 4;
 for (let i = 0; i < 4; i++) {
  const dr = O_DIR[i][0], dc = O_DIR[i][1];
  let nr = r + dr, nc = c + dc;
  while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
   const p = b[nr * 8 + nc];
   if (p) { if (p === rk) return nr * 8 + nc; break; }
   nr += dr; nc += dc;
  }
 }
 // 5. Queen
 const qn = bySign * 5;
 for (let i = 0; i < 8; i++) {
  const dr = Q_DIR[i][0], dc = Q_DIR[i][1];
  let nr = r + dr, nc = c + dc;
  while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
   const p = b[nr * 8 + nc];
   if (p) { if (p === qn) return nr * 8 + nc; break; }
   nr += dr; nc += dc;
  }
 }
 // 6. King
 const kg = bySign * 6;
 for (let dr = -1; dr <= 1; dr++) {
  const nr = r + dr;
  if (nr < 0 || nr > 7) continue;
  for (let dc = -1; dc <= 1; dc++) {
   if (!dr && !dc) continue;
   const nc = c + dc;
   if (nc >= 0 && nc < 8 && b[nr * 8 + nc] === kg) return nr * 8 + nc;
  }
 }
 return -1;
}

function seeCapture(pos, mv) {
 const flags = mvFlags(mv);
 if (flags !== 1 && flags !== 2) return 0;
 const b = pos.b;
 const from = mvFrom(mv), to = mvTo(mv), promo = mvPromo(mv);
 const attPiece = b[from];
 const placed = promo ? (pos.turn * promo) : attPiece;
 const capPiece = flags === 2 ? -pos.turn : b[to];
 const epSq = flags === 2 ? ((from & 56) | (to & 7)) : -1;
 const gain = new Int32Array(32);
 gain[0] = VAL[Math.abs(capPiece)] + (promo ? (VAL[promo] - VAL[1]) : 0);

 const savedSq = [];
 const savedVal = [];
 const pushSave = sq => { savedSq.push(sq); savedVal.push(b[sq]); };

 pushSave(from); b[from] = EMPTY;
 if (epSq >= 0) { pushSave(epSq); b[epSq] = EMPTY; }
 pushSave(to); b[to] = placed;

 let side = -pos.turn;
 let onSqVal = VAL[Math.abs(placed)];
 let d = 0;

 while (d < 30) {
  const aSq = findLeastValuableAttacker(b, to, side);
  if (aSq < 0) break;
  const aPiece = b[aSq];
  const aAbs = aPiece < 0 ? -aPiece : aPiece;
  pushSave(aSq); b[aSq] = EMPTY;
  pushSave(to); b[to] = aPiece;
  if (aAbs === 6 && findLeastValuableAttacker(b, to, -side) >= 0) {
   // King capture would leave king attacked (illegal)
   break;
  }
  d++;
  gain[d] = onSqVal - gain[d - 1];
  onSqVal = VAL[aAbs];
  side = -side;
  if (aAbs === 6) break;
 }

 for (let i = savedSq.length - 1; i >= 0; i--) b[savedSq[i]] = savedVal[i];
 while (d > 0) {
  gain[d - 1] = -Math.max(-gain[d - 1], gain[d]);
  d--;
 }
 return gain[0];
}

// ============================================================================
// Tapered Positional Evaluation (MG/EG Interpolation, Mobility, Passed Pawns, King Safety)
// ============================================================================
const PASSED_MG = [0, 95, 62, 36, 20, 12, 6, 0];
const PASSED_EG = [0, 145, 102, 68, 42, 26, 16, 0];
const MG_PHASE_VAL = [0, 0, 3, 3, 5, 9, 0];
const TOTAL_MG_PHASE = 24;

function countMobility(b, sq, a, isW) {
 const r = sq >>> 3, c = sq & 7;
 const ownSign = isW ? 1 : -1;
 let mob = 0;
 if (a === 2) {
  for (let i = 0; i < 8; i++) {
   const nr = r + N_OFF[i][0], nc = c + N_OFF[i][1];
   if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr * 8 + nc] * ownSign <= 0) mob++;
  }
  return mob - 4;
 }
 if (a === 3 || a === 4 || a === 5) {
  const dirs = a === 3 ? D_DIR : (a === 4 ? O_DIR : Q_DIR);
  for (let i = 0; i < dirs.length; i++) {
   const dr = dirs[i][0], dc = dirs[i][1];
   let nr = r + dr, nc = c + dc;
   while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
    const p = b[nr * 8 + nc];
    if (!p) { mob++; }
    else { if (p * ownSign < 0) mob++; break; }
    nr += dr; nc += dc;
   }
  }
  return a === 3 ? (mob - 6) : (a === 4 ? (mob - 7) : (mob - 12));
 }
 return 0;
}

function evaluate(pos, detailed) {
 const b = pos.b;
 let mgScore = 0, egScore = 0;
 let wB = 0, bB = 0, phase = 0;
 let wNonP = 0, bNonP = 0;
 let wKingSq = -1, bKingSq = -1;
 let wRooksOpen = 0, bRooksOpen = 0;
 const wPawnFiles = EVAL_W_PAWN_FILES;
 const bPawnFiles = EVAL_B_PAWN_FILES;
 wPawnFiles.fill(0); bPawnFiles.fill(0);

 for (let sq = 0; sq < 64; sq++) {
  const p = b[sq];
  if (!p) continue;
  const a = p < 0 ? -p : p;
  phase += MG_PHASE_VAL[a];
  if (a === 1) { if (p > 0) wPawnFiles[sq & 7]++; else bPawnFiles[sq & 7]++; }
  else if (a === 6) { if (p > 0) wKingSq = sq; else bKingSq = sq; }
  else { if (p > 0) wNonP += VAL[a]; else bNonP += VAL[a]; }
 }
 if (phase > TOTAL_MG_PHASE) phase = TOTAL_MG_PHASE;
 const egWeight = (TOTAL_MG_PHASE - phase) / TOTAL_MG_PHASE;
 const mgWeight = 1 - egWeight;

 for (let sq = 0; sq < 64; sq++) {
  const p = b[sq];
  if (!p) continue;
  const isW = p > 0;
  const a = isW ? p : -p;
  const r = sq >>> 3, c = sq & 7;
  const pIdx = isW ? sq : ((7 - r) * 8 + c);
  const baseVal = VAL[a];
  let mgV = baseVal + (a === 6 ? PST_K_MID[pIdx] : PST[a][pIdx]);
  let egV = baseVal + (a === 6 ? PST_K_END[pIdx] : PST[a][pIdx]);

  if (a === 3) { if (isW) wB++; else bB++; }

  if (detailed) {
   if (a >= 2 && a <= 5) {
    const mob = countMobility(b, sq, a, isW);
    const mobScale = a === 2 ? 4.5 : (a === 3 ? 5.0 : (a === 4 ? 2.5 : 1.5));
    mgV += mob * mobScale;
    egV += mob * mobScale * 0.85;
    if (a === 2 && ((isW && r >= 2 && r <= 4) || (!isW && r >= 3 && r <= 5))) {
     const ownP = isW ? 1 : -1;
     const oppP = -ownP;
     const supR = isW ? (r + 1) : (r - 1);
     const defended = supR >= 0 && supR < 8 && ((c > 0 && b[supR * 8 + c - 1] === ownP) || (c < 7 && b[supR * 8 + c + 1] === ownP));
     if (defended) {
      let attackedByPawn = false;
      const step = isW ? -1 : 1;
      for (let rr = r + step; rr >= 0 && rr < 8; rr += step) {
       if ((c > 0 && b[rr * 8 + c - 1] === oppP) || (c < 7 && b[rr * 8 + c + 1] === oppP)) { attackedByPawn = true; break; }
      }
      if (!attackedByPawn) { mgV += 24; egV += 16; }
     }
    }
   }
   if (a === 1) {
    const ownF = isW ? wPawnFiles : bPawnFiles;
    if (ownF[c] > 1) { mgV -= 12; egV -= 18; }
    const hasLeft = c > 0 && ownF[c - 1] > 0;
    const hasRight = c < 7 && ownF[c + 1] > 0;
    if (!hasLeft && !hasRight) { mgV -= 12; egV -= 16; }
    const supR = isW ? (r + 1) : (r - 1);
    const ownP = isW ? 1 : -1;
    const protectedPawn = supR >= 0 && supR < 8 && ((c > 0 && b[supR * 8 + c - 1] === ownP) || (c < 7 && b[supR * 8 + c + 1] === ownP));
    if (protectedPawn) { mgV += 8; egV += 12; }
    let passed = true;
    const startR = isW ? r - 1 : r + 1;
    const step = isW ? -1 : 1;
    const oppP = -ownP;
    for (let rr = startR; rr >= 0 && rr < 8; rr += step) {
     if (b[rr * 8 + c] === oppP || (c > 0 && b[rr * 8 + c - 1] === oppP) || (c < 7 && b[rr * 8 + c + 1] === oppP)) {
      passed = false; break;
     }
    }
    if (passed) {
     const rankFromPromo = isW ? r : (7 - r);
     let pBonusMg = PASSED_MG[rankFromPromo] + (protectedPawn ? 10 : 0);
     let pBonusEg = PASSED_EG[rankFromPromo] + (protectedPawn ? 18 : 0);
     if ((c > 0 && b[sq - 1] === ownP) || (c < 7 && b[sq + 1] === ownP)) {
      pBonusEg += 16;
     }
     const ownR = isW ? 4 : -4;
     for (let rr = r - step; rr >= 0 && rr < 8; rr -= step) {
      if (b[rr * 8 + c] === ownR) { pBonusMg += 14; pBonusEg += 24; break; }
     }
     if (wKingSq >= 0 && bKingSq >= 0) {
      const targetSq = isW ? c : (56 + c);
      const myK = isW ? wKingSq : bKingSq;
      const opK = isW ? bKingSq : wKingSq;
      const myDist = Math.max(Math.abs((myK >>> 3) - (targetSq >>> 3)), Math.abs((myK & 7) - (targetSq & 7)));
      const opDist = Math.max(Math.abs((opK >>> 3) - (targetSq >>> 3)), Math.abs((opK & 7) - (targetSq & 7)));
      pBonusEg += (opDist - myDist) * 4;
     }
     mgV += pBonusMg;
     egV += pBonusEg;
    }
   } else if (a === 4) {
    const ownF = isW ? wPawnFiles : bPawnFiles;
    const oppF = isW ? bPawnFiles : wPawnFiles;
    if (ownF[c] === 0) {
     const openBonus = oppF[c] === 0 ? 22 : 12;
     mgV += openBonus; egV += openBonus * 0.7;
     if (isW) wRooksOpen++; else bRooksOpen++;
    }
    if ((isW && r === 1) || (!isW && r === 6)) { mgV += 18; egV += 26; }
   }
  }

  if (isW) { mgScore += mgV; egScore += egV; }
  else { mgScore -= mgV; egScore -= egV; }
 }

 if (wB >= 2) { mgScore += 30; egScore += 42; }
 if (bB >= 2) { mgScore -= 30; egScore -= 42; }

 if (detailed && mgWeight > 0.15) {
  let shield = 0;
  if (wKingSq >= 56) {
   const kc = wKingSq & 7;
   if (kc >= 5 || kc <= 2) {
    for (let dc = -1; dc <= 1; dc++) {
     const sc = kc + dc;
     if (sc >= 0 && sc < 8) {
      if (b[48 + sc] === WP) shield += 12;
      else if (b[40 + sc] === WP) shield += 6;
     }
    }
   }
  }
  if (bKingSq >= 0 && bKingSq < 8) {
   const kc = bKingSq & 7;
   if (kc >= 5 || kc <= 2) {
    for (let dc = -1; dc <= 1; dc++) {
     const sc = kc + dc;
     if (sc >= 0 && sc < 8) {
      if (b[8 + sc] === BP) shield -= 12;
      else if (b[16 + sc] === BP) shield -= 6;
     }
    }
   }
  }
  mgScore += shield;
  if (wKingSq >= 56) {
   const kc = wKingSq & 7;
   if (kc >= 5 || kc <= 2) {
    for (let dc = -1; dc <= 1; dc++) {
     const sc = kc + dc;
     if (sc >= 0 && sc < 8 && wPawnFiles[sc] === 0) mgScore -= bPawnFiles[sc] === 0 ? 16 : 9;
    }
   }
  }
  if (bKingSq >= 0 && bKingSq < 8) {
   const kc = bKingSq & 7;
   if (kc >= 5 || kc <= 2) {
    for (let dc = -1; dc <= 1; dc++) {
     const sc = kc + dc;
     if (sc >= 0 && sc < 8 && bPawnFiles[sc] === 0) mgScore += wPawnFiles[sc] === 0 ? 16 : 9;
    }
   }
  }
  const wRingAtk = countRingAttacks(b, bKingSq, 1);
  const bRingAtk = countRingAttacks(b, wKingSq, -1);
  if (wRingAtk >= 2) mgScore += (wRingAtk - 1) * (wRingAtk - 1) * 9;
  if (bRingAtk >= 2) mgScore -= (bRingAtk - 1) * (bRingAtk - 1) * 9;
 }
 if (detailed) {
  if (wRooksOpen >= 2) { mgScore += 14; egScore += 10; }
  if (bRooksOpen >= 2) { mgScore -= 14; egScore -= 10; }
  const tempoMg = 12, tempoEg = 8;
  if (pos.turn === 1) { mgScore += tempoMg; egScore += tempoEg; }
  else { mgScore -= tempoMg; egScore -= tempoEg; }
 }

 // Endgame Mop-Up: drive the lone/outmatched king toward the edge and close in with own king.
 if (detailed && wKingSq >= 0 && bKingSq >= 0) {
  const wMop = (wNonP >= 450 && bNonP === 0 && egScore >= 400)
   || (wNonP - bNonP >= 500 && bNonP <= 330 && egScore >= 450);
  const bMop = !wMop && ((bNonP >= 450 && wNonP === 0 && egScore <= -400)
   || (bNonP - wNonP >= 500 && wNonP <= 330 && egScore <= -450));
  if (wMop || bMop) {
   const lSq = wMop ? bKingSq : wKingSq;
   const lr = lSq >>> 3, lc = lSq & 7;
   const dR = lr < 3 ? (3 - lr) : (lr > 4 ? (lr - 4) : 0);
   const dC = lc < 3 ? (3 - lc) : (lc > 4 ? (lc - 4) : 0);
   const cmd = dR + dC;
   const kDist = Math.abs((wKingSq >>> 3) - (bKingSq >>> 3)) + Math.abs((wKingSq & 7) - (bKingSq & 7));
   const mopBonus = cmd * 12 + (14 - kDist) * 5;
   egScore += wMop ? mopBonus : -mopBonus;
  }
 }

 const score = Math.round(mgScore * mgWeight + egScore * egWeight);
 return pos.turn === 1 ? (score || 0) : (-score || 0);
}
// ============================================================================
// Search Engine (Iterative Deepening + Alpha-Beta + TT + Killers + Quiescence)
// ============================================================================
function toMoveObj(mv) {
 const fr = mvFrom(mv) >>> 3, fc = mvFrom(mv) & 7;
 const tr = mvTo(mv) >>> 3, tc = mvTo(mv) & 7;
 const promo = PROMO_CHARS[mvPromo(mv)] || '';
 return { fr, fc, tr, tc, promo };
}

function uciToMove(legal, uci) {
 const fc = FILES.indexOf(uci[0]), fr = 8 - Number(uci[1]);
 const tc = FILES.indexOf(uci[2]), tr = 8 - Number(uci[3]);
 const from = fr * 8 + fc, to = tr * 8 + tc;
 const pr = uci[4] ? PROMO_CHARS.indexOf(uci[4].toUpperCase()) : 0;
 for (let i = 0; i < legal.length; i++) {
  if (mvFrom(legal[i]) === from && mvTo(legal[i]) === to && mvPromo(legal[i]) === (pr > 0 ? pr : 0)) return legal[i];
 }
 return 0;
}

const AI_LEVELS = [
 null,
 // 1: Anfänger (~450 Elo)
 { maxDepth: 1, qDepth: 0, bookProb: 0.00, detailedEval: false, useTT: false, checkExt: false, usePVS: false, useNMP: false, useLMR: false, useSEE: false, timeLimitMs: 120,  noiseCp: 260, blunderChance: 0.35 },
 // 2: Einsteiger (~600 Elo)
 { maxDepth: 1, qDepth: 0, bookProb: 0.00, detailedEval: false, useTT: false, checkExt: false, usePVS: false, useNMP: false, useLMR: false, useSEE: false, timeLimitMs: 150,  noiseCp: 160, blunderChance: 0.20 },
 // 3: Locker (~750 Elo)
 { maxDepth: 1, qDepth: 0, bookProb: 0.20, detailedEval: false, useTT: false, checkExt: false, usePVS: false, useNMP: false, useLMR: false, useSEE: false, timeLimitMs: 200,  noiseCp: 80,  blunderChance: 0.08 },
 // 4: Gelegenheit (~925 Elo)
 { maxDepth: 2, qDepth: 1, bookProb: 0.45, detailedEval: false, useTT: true,  checkExt: false, usePVS: false, useNMP: false, useLMR: false, useSEE: false, timeLimitMs: 320,  noiseCp: 45,  blunderChance: 0.02 },
 // 5: Solide (~1.125 Elo)
 { maxDepth: 3, qDepth: 2, bookProb: 0.65, detailedEval: true,  useTT: true,  checkExt: false, usePVS: false, useNMP: false, useLMR: false, useSEE: true,  timeLimitMs: 480,  noiseCp: 12,  blunderChance: 0.00 },
 // 6: Fortgeschritten (~1.425 Elo)
 { maxDepth: 4, qDepth: 3, bookProb: 0.85, detailedEval: true,  useTT: true,  checkExt: true,  usePVS: true,  useNMP: false, useLMR: false, useSEE: true,  timeLimitMs: 950,  noiseCp: 0,   blunderChance: 0.00 },
 // 7: Verein (~1.575 Elo)
 { maxDepth: 4, qDepth: 4, bookProb: 0.90, detailedEval: true,  useTT: true,  checkExt: true,  usePVS: true,  useNMP: true,  useLMR: true,  useSEE: true,  timeLimitMs: 1050, noiseCp: 0,   blunderChance: 0.00 },
 // 8: Stark (~1.750 Elo)
 { maxDepth: 5, qDepth: 5, bookProb: 0.95, detailedEval: true,  useTT: true,  checkExt: true,  usePVS: true,  useNMP: true,  useLMR: true,  useSEE: true,  timeLimitMs: 1350, noiseCp: 0,   blunderChance: 0.00 },
 // 9: Experte (~1.850 Elo)
 { maxDepth: 8, qDepth: 6, bookProb: 1.00, detailedEval: true,  useTT: true,  checkExt: true,  usePVS: true,  useNMP: true,  useLMR: true,  useSEE: true,  timeLimitMs: 1650, noiseCp: 0,   blunderChance: 0.00 },
 // 10: Meister (~2.000+ Elo)
 { maxDepth: 11, qDepth: 6, bookProb: 1.00, detailedEval: true,  useTT: true,  checkExt: true,  usePVS: true,  useNMP: true,  useLMR: true,  useSEE: true,  timeLimitMs: 2200, noiseCp: 0,   blunderChance: 0.00 }
];

function resolveLevelNum(level) {
 if (typeof level === 'string') {
  if (level === 'easy') return 2;
  if (level === 'medium') return 5;
  if (level === 'hard') return 7;
  if (level === 'master') return 10;
 }
 const n = Math.round(Number(level));
 return Number.isFinite(n) ? Math.max(1, Math.min(10, n)) : 5;
}

function buildRepHistory(repKeys) {
 const hiArr = [];
 const loArr = [];
 if (!repKeys) return { hi: new Uint32Array(0), lo: new Uint32Array(0), len: 0 };
 const pushFen = (fenKey, count) => {
  if (!fenKey || count < 1 || typeof fenKey !== 'string') return;
  try {
   const parts = fenKey.trim().split(/\s+/);
   if (parts.length < 4) return;
   const hp = parseFEN(parts.slice(0, 4).join(' ') + ' 0 1');
   hiArr.push(hp.keyHi);
   loArr.push(hp.keyLo);
  } catch (_) {}
 };
 if (Array.isArray(repKeys)) {
  for (let i = 0; i < repKeys.length; i++) {
   const item = repKeys[i];
   if (typeof item === 'string') pushFen(item, 1);
   else if (Array.isArray(item)) pushFen(item[0], Number(item[1]) || 0);
  }
 } else if (typeof repKeys === 'object') {
  for (const [k, v] of Object.entries(repKeys)) pushFen(k, Number(v) || 0);
 }
 return { hi: Uint32Array.from(hiArr), lo: Uint32Array.from(loArr), len: hiArr.length };
}

function hasClearRay(b, r1, c1, r2, c2) {
 const dr = r2 > r1 ? 1 : (r2 < r1 ? -1 : 0);
 const dc = c2 > c1 ? 1 : (c2 < c1 ? -1 : 0);
 let r = r1 + dr, c = c1 + dc;
 while (r !== r2 || c !== c2) {
  if (b[r * 8 + c] !== EMPTY) return false;
  r += dr; c += dc;
 }
 return true;
}

function countRingAttacks(b, kingSq, bySign) {
 if (kingSq < 0) return 0;
 const kr = kingSq >>> 3, kc = kingSq & 7;
 let attackers = 0;
 for (let sq = 0; sq < 64; sq++) {
  const p = b[sq];
  if (!p || (p > 0 ? 1 : -1) !== bySign) continue;
  const a = p < 0 ? -p : p;
  if (a < 2 || a > 5) continue;
  const r = sq >>> 3, c = sq & 7;
  if (a === 2) {
   // Knight attacks any square in the king's 3x3 ring (or king directly)
   let hits = false;
   for (let i = 0; i < 8; i++) {
    const nr = r + N_OFF[i][0], nc = c + N_OFF[i][1];
    if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && Math.abs(nr - kr) <= 1 && Math.abs(nc - kc) <= 1) {
     hits = true; break;
    }
   }
   if (hits) attackers++;
   continue;
  }
  // Sliders: directly adjacent piece always threatens the king ring
  if (Math.abs(r - kr) <= 1 && Math.abs(c - kc) <= 1) { attackers++; continue; }
  // Direct unblocked ray to king or immediate adjacent square on same line/diagonal
  let hits = false;
  if ((a === 4 || a === 5) && (Math.abs(r - kr) <= 1 || Math.abs(c - kc) <= 1)) {
   const tr = Math.abs(r - kr) <= 1 ? r : kr;
   const tc = Math.abs(c - kc) <= 1 ? c : kc;
   if ((tr !== r || tc !== c) && (tr === r || tc === c) && hasClearRay(b, r, c, tr, tc)) hits = true;
  }
  if (!hits && (a === 3 || a === 5)) {
   for (let dr = -1; dr <= 1 && !hits; dr++) {
    const tr = kr + dr;
    if (tr < 0 || tr > 7) continue;
    for (let dc = -1; dc <= 1; dc++) {
     const tc = kc + dc;
     if (tc < 0 || tc > 7 || (tr === r && tc === c)) continue;
     if (Math.abs(r - tr) === Math.abs(c - tc) && hasClearRay(b, r, c, tr, tc)) { hits = true; break; }
    }
   }
  }
  if (hits) attackers++;
 }
 return attackers;
}

const LMR_TABLE = Array.from({ length: 64 }, (_, d) => {
 const row = new Int8Array(64);
 for (let m = 0; m < 64; m++) {
  if (d >= 3 && m >= 3) row[m] = Math.max(1, Math.min(3, Math.floor(0.75 + Math.log(d) * Math.log(m) / 2.25)));
 }
 return row;
});

function searchBestMove(fen, level, repKeys = null, diagOut = null) {
 const startMs = Date.now();
 const lvlNum = resolveLevelNum(level);
 const cfg = AI_LEVELS[lvlNum];
 const pos = parseFEN(fen);
 const rootMoves = generateLegalMoves(pos, false);
 if (!rootMoves.length) return null;
 if (rootMoves.length === 1) {
  if (diagOut) Object.assign(diagOut, { level: lvlNum, book: false, depth: 0, maxDepth: cfg.maxDepth, nodes: 0, ms: Date.now() - startMs, timedOut: false, topScore: null, chosenUci: moveToUci(rootMoves[0]), chosenScore: null, poolSize: 1, totalMoves: 1, noiseWin: 0 });
  return toMoveObj(rootMoves[0]);
 }

 // Opening book lookup according to level book probability
 const bookKey = String(fen).trim().split(/\s+/).slice(0, 4).join(' ');
 const bookMoves = OPENING_BOOK[bookKey];
 if (bookMoves && cfg.bookProb > 0 && Math.random() < cfg.bookProb) {
  const validBook = bookMoves.map(u => uciToMove(rootMoves, u)).filter(Boolean);
  if (validBook.length) {
   const chosen = validBook[Math.floor(Math.random() * validBook.length)];
   if (diagOut) Object.assign(diagOut, { level: lvlNum, book: true, depth: 0, maxDepth: cfg.maxDepth, nodes: 0, ms: Date.now() - startMs, timedOut: false, topScore: null, chosenUci: moveToUci(chosen), chosenScore: null, poolSize: validBook.length, totalMoves: rootMoves.length, noiseWin: 0 });
   return toMoveObj(chosen);
  }
 }

 const detailedEval = cfg.detailedEval;
 const useQuiesce = cfg.qDepth > 0;
 const qMaxDepth = cfg.qDepth;
 const useTT = cfg.useTT;
 const usePVS = !!cfg.usePVS;
 const useNMP = !!cfg.useNMP;
 const useLMR = !!cfg.useLMR;
 const useSEE = !!cfg.useSEE;
 const maxDepth = cfg.maxDepth;
 const timeLimitMs = cfg.timeLimitMs;

 if (useTT) advanceTTGeneration();
 const killers = Array.from({ length: 64 }, () => [0, 0]);
 const historyTbl = new Int32Array(64 * 64);
 const counterMoves = new Int32Array(64 * 64);

 const repHist = buildRepHistory(repKeys);
 const pathHi = new Uint32Array(128);
 const pathLo = new Uint32Array(128);
 const pathMoves = new Int32Array(128);
 pathHi[0] = pos.keyHi;
 pathLo[0] = pos.keyLo;
 pathMoves[0] = 0;
 let pathLen = 1;

 function isRepetition() {
  if (pos.halfmove < 2) return false;
  const minIdx = Math.max(0, pathLen - 1 - pos.halfmove);
  for (let p = pathLen - 3; p >= minIdx; p -= 2) {
   if (pathHi[p] === pos.keyHi && pathLo[p] === pos.keyLo) return true;
  }
  for (let h = 0; h < repHist.len; h++) {
   if (repHist.hi[h] === pos.keyHi && repHist.lo[h] === pos.keyLo) return true;
  }
  return false;
 }

 let timedOut = false;
 let anyTimeout = false;
 let completedDepth = 0;
 let nodes = 0;
 const noiseWin = (cfg.noiseCp > 0)
  ? ((cfg.blunderChance > 0 && Math.random() < cfg.blunderChance) ? Math.round(cfg.noiseCp * 1.8) : cfg.noiseCp)
  : 0;

 function scoreMove(mv, ttBest, ply) {
  if (mv === ttBest) return 1000000;
  const flags = mvFlags(mv);
  const promo = mvPromo(mv);
  let s = 0;
  if (flags === 1 || flags === 2) {
   const vic = flags === 2 ? 1 : Math.abs(pos.b[mvTo(mv)]);
   const att = Math.abs(pos.b[mvFrom(mv)]);
   const mvv = VAL[vic] * 10 - VAL[att];
   if (useSEE && !promo && seeCapture(pos, mv) < 0) return -50000 + mvv;
   s += 100000 + mvv;
  }
  if (promo) s += 80000 + VAL[promo] * 8;
  if (s === 0) {
   if (ply < 64) {
    if (killers[ply][0] === mv) return 50000;
    if (killers[ply][1] === mv) return 45000;
   }
   if (ply > 0 && pathLen >= 2) {
    const prevMv = pathMoves[pathLen - 1];
    if (prevMv && counterMoves[prevMv & 4095] === mv) return 32000;
   }
   if (flags === 4 || flags === 5) s += 5000;
   s += historyTbl[(mvFrom(mv) << 6) | mvTo(mv)];
  }
  return s;
 }

 function sortMoves(moves, ttBest, ply) {
  const scores = new Int32Array(moves.length);
  for (let i = 0; i < moves.length; i++) scores[i] = scoreMove(moves[i], ttBest, ply);
  for (let i = 1; i < moves.length; i++) {
   const m = moves[i], sc = scores[i];
   let j = i - 1;
   while (j >= 0 && scores[j] < sc) { moves[j + 1] = moves[j]; scores[j + 1] = scores[j]; j--; }
   moves[j + 1] = m; scores[j + 1] = sc;
  }
  return scores;
 }

 function quiesce(alpha, beta, qDepth, ply) {
  nodes++;
  if ((nodes & 511) === 0 && Date.now() - startMs > timeLimitMs) { timedOut = true; return 0; }
  const kSq = findKingSq(pos.b, pos.turn);
  const inCheck = kSq >= 0 && isAttacked(pos.b, kSq, -pos.turn);
  if (!inCheck) {
   const standPat = evaluate(pos, detailedEval);
   if (standPat >= beta) return beta;
   if (standPat > alpha) alpha = standPat;
   if (qDepth <= 0) return alpha;
   const caps = generateLegalMoves(pos, true);
   if (!caps.length) return alpha;
   const useDelta = useSEE && nonPawnTotal(pos.b) > 600;
   const capScores = sortMoves(caps, 0, ply < 64 ? ply : 63);
   for (let i = 0; i < caps.length; i++) {
    const mv = caps[i];
    const flags = mvFlags(mv);
    const promo = mvPromo(mv);
    if (useSEE && !promo && (flags === 1 || flags === 2)) {
     if (capScores[i] < 0) break; // Losing captures (SEE < 0) sorted to tail
     if (useDelta) {
      const vicVal = flags === 2 ? VAL[1] : VAL[Math.abs(pos.b[mvTo(mv)])];
      if (standPat + vicVal + 220 < alpha) continue;
     }
    }
    const undo = makeMove(pos, mv);
    const sc = -quiesce(-beta, -alpha, qDepth - 1, ply + 1);
    unmakeMove(pos, undo);
    if (timedOut) return alpha;
    if (sc >= beta) return beta;
    if (sc > alpha) alpha = sc;
   }
   return alpha;
  }
  const evasions = generateLegalMoves(pos, false);
  if (!evasions.length) return -100000 + ply;
  if (qDepth <= -2 || ply >= 60) return evaluate(pos, detailedEval);
  sortMoves(evasions, 0, ply < 64 ? ply : 63);
  for (let i = 0; i < evasions.length; i++) {
   const undo = makeMove(pos, evasions[i]);
   const sc = -quiesce(-beta, -alpha, qDepth - 1, ply + 1);
   unmakeMove(pos, undo);
   if (timedOut) return alpha;
   if (sc >= beta) return beta;
   if (sc > alpha) alpha = sc;
  }
  return alpha;
 }

 function negamax(depth, alpha, beta, ply, allowNull) {
  nodes++;
  if ((nodes & 511) === 0 && Date.now() - startMs > timeLimitMs) { timedOut = true; return 0; }
  if (pos.halfmove >= 100 || isInsufficient(pos.b)) return 0;
  if (ply > 0 && isRepetition()) return 0;

  const depthOrig = depth;
  const alphaOrig = alpha;
  const pvNode = (beta - alpha) > 1;
  let ttBest = 0;
  const ttIdx = pos.keyLo & TT_MASK;
  if (useTT && ttFlag[ttIdx] !== 0 && ttKeyHi[ttIdx] === pos.keyHi && ttKeyLo[ttIdx] === pos.keyLo) {
   ttBest = ttMove[ttIdx];
   if (!pvNode && pos.halfmove < 80 && ttDepth[ttIdx] >= depthOrig) {
    const fl = ttFlag[ttIdx], sc = fromTTScore(ttScore[ttIdx], ply);
    if (fl === 1) return sc;
    if (fl === 2 && sc > alpha) alpha = sc;
    else if (fl === 3 && sc < beta) beta = sc;
    if (alpha >= beta) return sc;
   }
  }

  const kSq = findKingSq(pos.b, pos.turn);
  const inCheck = kSq >= 0 && isAttacked(pos.b, kSq, -pos.turn);
  const ext = (cfg.checkExt && inCheck && ply < 12) ? 1 : 0;
  const searchDepth = depthOrig + ext;
  if (searchDepth <= 0) {
   if (!inCheck) return useQuiesce ? quiesce(alpha, beta, qMaxDepth, ply) : evaluate(pos, detailedEval);
   const evasions = generateLegalMoves(pos, false);
   if (!evasions.length) return -100000 + ply;
   return useQuiesce ? quiesce(alpha, beta, qMaxDepth, ply) : evaluate(pos, detailedEval);
  }

  const staticEval = (!inCheck && !pvNode && (useNMP || useLMR) && searchDepth <= 3) ? evaluate(pos, detailedEval) : -SEARCH_INF;

  // Reverse Futility Pruning (Static Null Move) on shallow non-PV nodes
  if (useNMP && !pvNode && !inCheck && searchDepth <= 3 && beta < MATE_THRESHOLD && beta > -MATE_THRESHOLD
      && staticEval - 115 * searchDepth >= beta) {
   return staticEval;
  }

  // Null-Move Pruning with verification search in low-material endgames
  if (useNMP && allowNull && !pvNode && !inCheck && searchDepth >= 3 && ply > 0
      && beta < MATE_THRESHOLD && beta > -MATE_THRESHOLD && hasNonPawnMat(pos.b, pos.turn) && pathLen < 126) {
   const R = searchDepth >= 6 ? 3 : 2;
   const oldEp = pos.ep, oldHm = pos.halfmove, oldHi = pos.keyHi, oldLo = pos.keyLo;
   const oldEpIdx = oldEp >= 0 ? (oldEp & 7) : 8;
   pos.turn = -pos.turn;
   pos.ep = -1;
   pos.halfmove = oldHm + 1;
   pos.keyHi = (oldHi ^ Z_SIDE_HI ^ Z_EP_HI[oldEpIdx] ^ Z_EP_HI[8]) >>> 0;
   pos.keyLo = (oldLo ^ Z_SIDE_LO ^ Z_EP_LO[oldEpIdx] ^ Z_EP_LO[8]) >>> 0;
   pathHi[pathLen] = pos.keyHi; pathLo[pathLen] = pos.keyLo; pathMoves[pathLen] = 0; pathLen++;
   const nmpSc = -negamax(searchDepth - 1 - R, -beta, -beta + 1, ply + 1, false);
   pathLen--;
   pos.turn = -pos.turn;
   pos.ep = oldEp;
   pos.halfmove = oldHm;
   pos.keyHi = oldHi;
   pos.keyLo = oldLo;
   if (timedOut) return 0;
   if (nmpSc >= beta) {
    if (searchDepth >= 6 && nonPawnTotal(pos.b) <= 1000) {
     const vSc = negamax(searchDepth - 1 - R, beta - 1, beta, ply, false);
     if (timedOut) return 0;
     if (vSc >= beta) return vSc >= MATE_THRESHOLD ? beta : vSc;
    } else {
     return nmpSc >= MATE_THRESHOLD ? beta : nmpSc;
    }
   }
  }

  const legal = generateLegalMoves(pos, false);
  if (!legal.length) return inCheck ? (-100000 + ply) : 0;

  sortMoves(legal, ttBest, ply);

  let best = -SEARCH_INF;
  let bestMv = legal[0];
  const k0 = ply < 64 ? killers[ply][0] : 0;
  const k1 = ply < 64 ? killers[ply][1] : 0;
  const canFutility = useLMR && !pvNode && !inCheck && searchDepth <= 2 && alpha > -MATE_THRESHOLD && beta < MATE_THRESHOLD;
  const quietTried = [];

  for (let i = 0; i < legal.length; i++) {
   const mv = legal[i];
   const isQuiet = mvFlags(mv) === 0 && !mvPromo(mv);
   const doFutilityCheck = canFutility && isQuiet && best > -MATE_THRESHOLD && mv !== k0 && mv !== k1;
   const undo = makeMove(pos, mv);
   const oppKSqF = (doFutilityCheck || (useLMR && searchDepth >= 3 && i >= 3 && !inCheck && isQuiet && mv !== k0 && mv !== k1))
    ? findKingSq(pos.b, pos.turn) : -1;
   const givesCheckMv = oppKSqF >= 0 && isAttacked(pos.b, oppKSqF, -pos.turn);
   if (doFutilityCheck && !givesCheckMv) {
    if (i >= 4 + searchDepth * searchDepth) { unmakeMove(pos, undo); break; }
    if (staticEval + 130 * searchDepth <= alpha) { unmakeMove(pos, undo); continue; }
   }
   if (pathLen < 127) { pathHi[pathLen] = pos.keyHi; pathLo[pathLen] = pos.keyLo; pathMoves[pathLen] = mv; }
   pathLen++;

   let sc;
   if (!usePVS || i === 0) {
    sc = -negamax(searchDepth - 1, -beta, -alpha, ply + 1, true);
   } else {
    let reduced = false;
    if (useLMR && searchDepth >= 3 && i >= 3 && !inCheck && isQuiet && mv !== k0 && mv !== k1) {
     if (!givesCheckMv) {
      const hVal = historyTbl[(mvFrom(mv) << 6) | mvTo(mv)];
      let R = LMR_TABLE[searchDepth < 64 ? searchDepth : 63][i < 64 ? i : 63];
      if (pvNode || hVal > 4000) R = R > 1 ? R - 1 : 1;
      const redDepth = searchDepth - 1 - R > 1 ? searchDepth - 1 - R : 1;
      sc = -negamax(redDepth, -alpha - 1, -alpha, ply + 1, true);
      reduced = true;
     }
    }
    if (!reduced || (sc > alpha && !timedOut)) {
     sc = -negamax(searchDepth - 1, -alpha - 1, -alpha, ply + 1, true);
    }
    if (sc > alpha && sc < beta && !timedOut) {
     sc = -negamax(searchDepth - 1, -beta, -alpha, ply + 1, true);
    }
   }

   pathLen--;
   unmakeMove(pos, undo);
   if (timedOut) return best === -SEARCH_INF ? evaluate(pos, detailedEval) : best;
   if (sc > best) { best = sc; bestMv = mv; }
   if (sc > alpha) alpha = sc;
   if (alpha >= beta) {
    if (isQuiet && ply < 64) {
     if (killers[ply][0] !== mv) { killers[ply][1] = killers[ply][0]; killers[ply][0] = mv; }
     if (ply > 0 && pathLen >= 2) {
      const prevMv = pathMoves[pathLen - 1];
      if (prevMv) counterMoves[prevMv & 4095] = mv;
     }
     const bonus = searchDepth * searchDepth;
     const hIdx = (mvFrom(mv) << 6) | mvTo(mv);
     const curH = historyTbl[hIdx] + bonus;
     historyTbl[hIdx] = curH > 16000 ? 16000 : curH;
     const malus = Math.max(1, bonus >> 1);
     for (let qi = 0; qi < quietTried.length; qi++) {
      const qh = (mvFrom(quietTried[qi]) << 6) | mvTo(quietTried[qi]);
      const nv = historyTbl[qh] - malus;
      historyTbl[qh] = nv < -16000 ? -16000 : nv;
     }
    }
    break;
   }
   if (isQuiet) quietTried.push(mv);
  }

  if (useTT && !timedOut && (ttFlag[ttIdx] === 0 || ttGen[ttIdx] !== ttGeneration || depthOrig >= ttDepth[ttIdx])) {
   ttKeyHi[ttIdx] = pos.keyHi;
   ttKeyLo[ttIdx] = pos.keyLo;
   ttDepth[ttIdx] = depthOrig;
   ttScore[ttIdx] = toTTScore(best, ply);
   ttMove[ttIdx] = bestMv;
   ttFlag[ttIdx] = best <= alphaOrig ? 3 : (best >= beta ? 2 : 1);
   ttGen[ttIdx] = ttGeneration;
  }
  return best;
 }

 sortMoves(rootMoves, 0, 0);
 let bestMove = rootMoves[0];
 let scoredMoves = [];
 let prevScore = 0;

 function searchRootIteration(d, initAlpha, initBeta) {
  const curScored = [];
  let alpha = initAlpha;
  const beta = initBeta;
  let iterBest = rootMoves[0];
  let iterBestScore = -SEARCH_INF;
  for (let i = 0; i < rootMoves.length; i++) {
   const mv = rootMoves[i];
   const undo = makeMove(pos, mv);
   pathHi[1] = pos.keyHi; pathLo[1] = pos.keyLo; pathMoves[1] = mv; pathLen = 2;
   let sc;
   let exact = true;
   if (i === 0) {
    sc = -negamax(d - 1, -beta, -alpha, 1, true);
   } else if (noiseWin > 0) {
    // Keep exact scores for every move within [iterBestScore - noiseWin, +inf).
    // Fail-low moves return <= floorAlpha (< iterBestScore - noiseWin) and are flagged exact=false
    // so they can NEVER tie with top and sneak into the random noise pool!
    const floorAlpha = iterBestScore > -SEARCH_INF ? Math.max(initAlpha, iterBestScore - noiseWin - 1) : initAlpha;
    if (usePVS) {
     sc = -negamax(d - 1, -floorAlpha - 1, -floorAlpha, 1, true);
     if (sc > floorAlpha && sc < beta && !timedOut) {
      sc = -negamax(d - 1, -beta, -floorAlpha, 1, true);
     }
    } else {
     sc = -negamax(d - 1, -beta, -floorAlpha, 1, true);
    }
    if (sc <= floorAlpha) exact = false;
   } else {
    if (!usePVS) {
     sc = -negamax(d - 1, -beta, -alpha, 1, true);
    } else {
     sc = -negamax(d - 1, -alpha - 1, -alpha, 1, true);
     if (sc > alpha && sc < beta && !timedOut) {
      sc = -negamax(d - 1, -beta, -alpha, 1, true);
     }
    }
    if (sc <= alpha) exact = false;
   }
   pathLen = 1;
   unmakeMove(pos, undo);
   if (timedOut && d > 1) break;
   curScored.push({ mv, score: (exact || i === 0) ? sc : (noiseWin > 0 ? Math.min(sc, iterBestScore - noiseWin - 1) : -SEARCH_INF + 1), exact: exact || i === 0 });
   if (sc > iterBestScore) { iterBestScore = sc; iterBest = mv; }
   if (sc > alpha) alpha = sc;
   if (noiseWin === 0 && i === 0 && initAlpha > -SEARCH_INF && sc <= initAlpha) break; // Fail-low: re-search
   if (initBeta < SEARCH_INF && sc >= initBeta) break; // Fail-high: widen and re-search
  }
  return { curScored, iterBest, iterBestScore };
 }

 for (let d = 1; d <= maxDepth; d++) {
  timedOut = false;
  const useAsp = usePVS && noiseWin === 0 && d >= 3 && prevScore > -MATE_THRESHOLD && prevScore < MATE_THRESHOLD;
  let res;
  if (!useAsp) {
   res = searchRootIteration(d, -SEARCH_INF, SEARCH_INF);
  } else {
   const windows = [50, 150, 400];
   for (let wi = 0; wi <= windows.length; wi++) {
    const w = wi < windows.length ? windows[wi] : SEARCH_INF;
    const aspAlpha = w >= SEARCH_INF ? -SEARCH_INF : Math.max(-SEARCH_INF, prevScore - w);
    const aspBeta  = w >= SEARCH_INF ?  SEARCH_INF : Math.min(SEARCH_INF,  prevScore + w);
    res = searchRootIteration(d, aspAlpha, aspBeta);
    if (timedOut || w >= SEARCH_INF || (res.iterBestScore > aspAlpha && res.iterBestScore < aspBeta)) break;
   }
  }

  if (timedOut) anyTimeout = true;
  if (!timedOut || d === 1) {
   bestMove = res.iterBest;
   prevScore = res.iterBestScore;
   scoredMoves = res.curScored;
   completedDepth = d;
   scoredMoves.sort((a, b) => (b.score - a.score) || ((b.exact ? 1 : 0) - (a.exact ? 1 : 0)));
   rootMoves.length = 0;
   for (let i = 0; i < scoredMoves.length; i++) rootMoves.push(scoredMoves[i].mv);
   if (res.iterBestScore > MATE_THRESHOLD) break; // Forced mate found
  }
  if (Date.now() - startMs > timeLimitMs * 0.65) break;
 }

 let chosenEntry = { mv: bestMove, score: prevScore, exact: true };
 let poolSize = 1;
 if (scoredMoves.length) {
  scoredMoves.sort((a, b) => (b.score - a.score) || ((b.exact ? 1 : 0) - (a.exact ? 1 : 0)));
  chosenEntry = scoredMoves[0];
  if (noiseWin > 0) {
   const top = scoredMoves[0].score;
   if (!(lvlNum >= 3 && top > MATE_THRESHOLD)) {
    const pool = scoredMoves.filter(x => x.exact && x.score >= top - noiseWin);
    if (pool.length) {
     poolSize = pool.length;
     chosenEntry = pool[Math.floor(Math.random() * pool.length)];
    }
   }
  }
 }
 if (diagOut) {
  Object.assign(diagOut, {
   level: lvlNum, book: false, depth: completedDepth, maxDepth, nodes,
   ms: Date.now() - startMs, timedOut: anyTimeout,
   topScore: scoredMoves.length ? scoredMoves[0].score : prevScore,
   chosenUci: moveToUci(chosenEntry.mv), chosenScore: chosenEntry.score,
   poolSize, totalMoves: rootMoves.length, noiseWin
  });
 }
 return toMoveObj(chosenEntry.mv);
}

function moveToUci(mv) {
 const o = toMoveObj(mv);
 return FILES[o.fc] + String(8 - o.fr) + FILES[o.tc] + String(8 - o.tr) + (o.promo ? o.promo.toLowerCase() : '');
}

function describeMoveTags(pos, mv) {
 const tags = [];
 const flags = mvFlags(mv);
 const promo = mvPromo(mv);
 const piece = Math.abs(pos.b[mvFrom(mv)]);
 if (flags === 4 || flags === 5) tags.push('castle');
 if (flags === 1 || flags === 2) tags.push('capture');
 if (promo) tags.push('promo');
 const undo = makeMove(pos, mv, false);
 const oppK = findKingSq(pos.b, pos.turn);
 const givesCheck = oppK >= 0 && isAttacked(pos.b, oppK, -pos.turn);
 if (givesCheck) {
  const oppMoves = generateLegalMoves(pos, false);
  tags.push(oppMoves.length === 0 ? 'mate' : 'check');
 }
 unmakeMove(pos, undo);
 if (!tags.length) {
  const tr = mvTo(mv) >>> 3, tc = mvTo(mv) & 7;
  if ((piece === 2 || piece === 3) && (tr >= 2 && tr <= 5)) tags.push('develop');
  else if (tr >= 3 && tr <= 4 && tc >= 2 && tc <= 5) tags.push('center');
  else tags.push('position');
 }
 return tags;
}

function analyzePosition(fen, playedUci) {
 const pos = parseFEN(fen);
 const rootMoves = generateLegalMoves(pos, false);
 if (!rootMoves.length) return null;

 const detailedEval = true;
 const qMaxDepth = 4;
 const maxDepth = nonPawnTotal(pos.b) <= 1200 ? 5 : 4;
 const timeLimitMs = 750;
 advanceTTGeneration();
 const killers = Array.from({ length: 16 }, () => [0, 0]);
 const startMs = Date.now();
 let timedOut = false;
 let nodes = 0;

 function scoreMoveA(mv, ttBest, ply) {
  if (mv === ttBest) return 1000000;
  const flags = mvFlags(mv), promo = mvPromo(mv);
  let s = 0;
  if (flags === 1 || flags === 2) {
   const vic = flags === 2 ? 1 : Math.abs(pos.b[mvTo(mv)]);
   const att = Math.abs(pos.b[mvFrom(mv)]);
   const mvv = VAL[vic] * 10 - VAL[att];
   if (!promo && seeCapture(pos, mv) < 0) return -50000 + mvv;
   s += 100000 + mvv;
  }
  if (promo) s += 80000 + VAL[promo] * 8;
  if (s === 0 && ply < 16) {
   if (killers[ply][0] === mv) return 50000;
   if (killers[ply][1] === mv) return 45000;
  }
  return s;
 }
 function sortMovesA(moves, ttBest, ply) {
  const sc = new Int32Array(moves.length);
  for (let i = 0; i < moves.length; i++) sc[i] = scoreMoveA(moves[i], ttBest, ply);
  for (let i = 1; i < moves.length; i++) {
   const m = moves[i], v = sc[i]; let j = i - 1;
   while (j >= 0 && sc[j] < v) { moves[j + 1] = moves[j]; sc[j + 1] = sc[j]; j--; }
   moves[j + 1] = m; sc[j + 1] = v;
  }
  return sc;
 }
 function quiesceA(alpha, beta, qd, ply) {
  nodes++;
  if ((nodes & 511) === 0 && Date.now() - startMs > timeLimitMs) { timedOut = true; return 0; }
  const kSq = findKingSq(pos.b, pos.turn);
  const inCheck = kSq >= 0 && isAttacked(pos.b, kSq, -pos.turn);
  if (!inCheck) {
   const sp = evaluate(pos, detailedEval);
   if (sp >= beta) return beta;
   if (sp > alpha) alpha = sp;
   if (qd <= 0) return alpha;
   const caps = generateLegalMoves(pos, true);
   if (!caps.length) return alpha;
   const capScores = sortMovesA(caps, 0, ply < 16 ? ply : 15);
   const useDelta = nonPawnTotal(pos.b) > 600;
   for (let i = 0; i < caps.length; i++) {
    const mv = caps[i], flags = mvFlags(mv), promo = mvPromo(mv);
    if (!promo && (flags === 1 || flags === 2)) {
     if (capScores[i] < 0) break;
     if (useDelta) {
      const vicVal = flags === 2 ? VAL[1] : VAL[Math.abs(pos.b[mvTo(mv)])];
      if (sp + vicVal + 220 < alpha) continue;
     }
    }
    const u = makeMove(pos, mv);
    const s = -quiesceA(-beta, -alpha, qd - 1, ply + 1);
    unmakeMove(pos, u);
    if (timedOut) return alpha;
    if (s >= beta) return beta;
    if (s > alpha) alpha = s;
   }
   return alpha;
  }
  const evasions = generateLegalMoves(pos, false);
  if (!evasions.length) return -100000 + ply;
  if (qd <= -2 || ply >= 15) return evaluate(pos, detailedEval);
  sortMovesA(evasions, 0, ply < 16 ? ply : 15);
  for (let i = 0; i < evasions.length; i++) {
   const u = makeMove(pos, evasions[i]);
   const s = -quiesceA(-beta, -alpha, qd - 1, ply + 1);
   unmakeMove(pos, u);
   if (timedOut) return alpha;
   if (s >= beta) return beta;
   if (s > alpha) alpha = s;
  }
  return alpha;
 }
 function negamaxA(depth, alpha, beta, ply) {
  nodes++;
  if ((nodes & 511) === 0 && Date.now() - startMs > timeLimitMs) { timedOut = true; return 0; }
  if (pos.halfmove >= 100 || isInsufficient(pos.b)) return 0;
  const alphaOrig = alpha;
  let ttBest = 0;
  const ttIdx = pos.keyLo & TT_MASK;
  if (ttFlag[ttIdx] !== 0 && ttKeyHi[ttIdx] === pos.keyHi && ttKeyLo[ttIdx] === pos.keyLo) {
   ttBest = ttMove[ttIdx];
   if (ttGen[ttIdx] === ttGeneration && ttDepth[ttIdx] >= depth) {
    const fl = ttFlag[ttIdx], sc = fromTTScore(ttScore[ttIdx], ply);
    if (fl === 1) return sc;
    if (fl === 2 && sc > alpha) alpha = sc;
    else if (fl === 3 && sc < beta) beta = sc;
    if (alpha >= beta) return sc;
   }
  }
  const kSq = findKingSq(pos.b, pos.turn);
  const inCheck = kSq >= 0 && isAttacked(pos.b, kSq, -pos.turn);
  if (depth <= 0) {
   if (!inCheck) return quiesceA(alpha, beta, qMaxDepth, ply);
   const evasions = generateLegalMoves(pos, false);
   if (!evasions.length) return -100000 + ply;
   return quiesceA(alpha, beta, qMaxDepth, ply);
  }
  const pvNode = (beta - alpha) > 1;
  if (!pvNode && !inCheck && depth <= 3 && beta < MATE_THRESHOLD && beta > -MATE_THRESHOLD) {
   const se = evaluate(pos, detailedEval);
   if (se - 115 * depth >= beta) return se;
  }
  const legal = generateLegalMoves(pos, false);
  if (!legal.length) return inCheck ? (-100000 + ply) : 0;
  sortMovesA(legal, ttBest, ply);
  let best = -Infinity, bestMv = legal[0];
  for (let i = 0; i < legal.length; i++) {
   const mv = legal[i];
   const u = makeMove(pos, mv);
   let sc;
   if (i === 0) {
    sc = -negamaxA(depth - 1, -beta, -alpha, ply + 1);
   } else {
    sc = -negamaxA(depth - 1, -alpha - 1, -alpha, ply + 1);
    if (sc > alpha && sc < beta && !timedOut) sc = -negamaxA(depth - 1, -beta, -alpha, ply + 1);
   }
   unmakeMove(pos, u);
   if (timedOut) return best === -Infinity ? evaluate(pos, detailedEval) : best;
   if (sc > best) { best = sc; bestMv = mv; }
   if (sc > alpha) alpha = sc;
   if (alpha >= beta) {
    if (mvFlags(mv) === 0 && !mvPromo(mv) && ply < 16 && killers[ply][0] !== mv) {
     killers[ply][1] = killers[ply][0]; killers[ply][0] = mv;
    }
    break;
   }
  }
  if (!timedOut && (ttFlag[ttIdx] === 0 || ttGen[ttIdx] !== ttGeneration || depth >= ttDepth[ttIdx])) {
   ttKeyHi[ttIdx] = pos.keyHi; ttKeyLo[ttIdx] = pos.keyLo;
   ttDepth[ttIdx] = depth; ttScore[ttIdx] = toTTScore(best, ply); ttMove[ttIdx] = bestMv;
   ttFlag[ttIdx] = best <= alphaOrig ? 3 : (best >= beta ? 2 : 1);
   ttGen[ttIdx] = ttGeneration;
  }
  return best;
 }

 // Evaluate EVERY root move at depth d so we have accurate cpLoss for playedUci
 sortMovesA(rootMoves, 0, 0);
 let scored = [];
 let completedDepth = 0;
 for (let d = 1; d <= maxDepth; d++) {
  timedOut = false;
  const cur = [];
  for (let i = 0; i < rootMoves.length; i++) {
   const mv = rootMoves[i];
   const u = makeMove(pos, mv);
   const sc = -negamaxA(d - 1, -150000, 150000, 1);
   unmakeMove(pos, u);
   if (timedOut && d > 1) break;
   cur.push({ mv, score: sc });
  }
  if (!timedOut || d === 1) {
   scored = cur;
   completedDepth = d;
   scored.sort((a, b) => b.score - a.score);
   rootMoves.length = 0;
   for (let i = 0; i < scored.length; i++) rootMoves.push(scored[i].mv);
  }
  if (Date.now() - startMs > timeLimitMs * 0.65) break;
 }

 if (!scored.length) return null;
 scored.sort((a, b) => b.score - a.score);
 const top = scored[0];
 const bestObj = {
  ...toMoveObj(top.mv),
  uci: moveToUci(top.mv),
  score: top.score,
  tags: describeMoveTags(pos, top.mv)
 };

 let played = null;
 if (playedUci) {
  const normUci = String(playedUci).toLowerCase();
  const idx = scored.findIndex(x => moveToUci(x.mv) === normUci);
  if (idx >= 0) {
   const pScore = scored[idx].score;
   played = {
    uci: normUci,
    score: pScore,
    rank: idx + 1,
    cpLoss: Math.max(0, top.score - pScore)
   };
  }
 }
 return { best: bestObj, played, depth: completedDepth };
}

// ============================================================================
// Dual-Mode Bootstrap: Web Worker vs. Window Global
// ============================================================================
if (typeof self !== 'undefined' && typeof window === 'undefined' && typeof self.postMessage === 'function') {
 self.onmessage = e => {
  const { id, cmd, fen, level, playedUci, repKeys } = e.data || {};
  try {
   if (cmd === 'analyze') {
    const analysis = analyzePosition(fen, playedUci || null);
    self.postMessage({ id, cmd: 'analyze', analysis });
   } else {
    const diag = { src: 'worker' };
    const move = searchBestMove(fen, level, repKeys || null, diag);
    self.postMessage({ id, cmd: 'move', move, diag });
   }
  } catch (err) {
   self.postMessage({ id, cmd: cmd || 'move', move: null, analysis: null, error: String(err && err.message || err) });
  }
 };
 return;
}

// Main-thread API with automatic Web Worker offloading & concurrent request map
let worker = null;
let workerDisabled = false;
let pendingId = 0;
const pendingMap = new Map();

function runMainThreadFallback(req) {
 setTimeout(() => {
  if (!pendingMap.has(req.id)) return;
  pendingMap.delete(req.id);
  try {
   if (req.cmd === 'analyze') {
    req.cb(analyzePosition(req.fen, req.playedUci || null));
   } else {
    const diag = { src: 'fallback' };
    const mv = searchBestMove(req.fen, req.level, req.repKeys || null, diag);
    req.cb(mv, diag);
   }
  } catch (err) {
   const msg = String(err && err.message || err);
   try { window.PartygamesAppDiagLog?.log('chess-ai-error', { src: 'fallback', cmd: req.cmd, msg }); } catch (_) {}
   req.cb(null, { src: 'fallback', error: msg });
  }
 }, 40);
}

function ensureWorker() {
 if (workerDisabled || typeof Worker !== 'function') return null;
 if (worker) return worker;
 try {
  worker = new Worker('./js/chess-ai.js');
  worker.onmessage = e => {
   const { id, cmd, move, analysis, diag, error } = e.data || {};
   const req = pendingMap.get(id);
   if (!req) return;
   if (error) {
    try { window.PartygamesAppDiagLog?.log('chess-ai-error', { src: 'worker', cmd, msg: String(error) }); } catch (_) {}
    if (cmd !== 'analyze' && !move) {
     runMainThreadFallback(req);
     return;
    }
   }
   pendingMap.delete(id);
   if (cmd === 'analyze') req.cb(analysis);
   else req.cb(move, diag || { src: 'worker' });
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
   w.postMessage({ id: req.id, cmd: req.cmd, fen: req.fen, level: req.level, playedUci: req.playedUci, repKeys: req.repKeys || null });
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

function chooseMoveAsync(fen, level, cb, repKeys = null) {
 // Cancel any stale 'move' requests only (leave analysis running if needed)
 for (const [k, v] of pendingMap.entries()) { if (v.cmd === 'move') pendingMap.delete(k); }
 return dispatchWorker({ id: ++pendingId, cmd: 'move', fen, level, cb, repKeys });
}

function analyzeAsync(fen, playedUci, cb) {
 return dispatchWorker({ id: ++pendingId, cmd: 'analyze', fen, playedUci: playedUci || null, cb });
}

function cancelAsync() {
 pendingMap.clear();
 if (worker) { try { worker.terminate(); } catch (_) {} worker = null; }
}

function chooseMove(stOrFen, level, repKeys = null) {
 const fen = typeof stOrFen === 'string' ? stOrFen : null;
 return fen ? searchBestMove(fen, level, repKeys) : null;
}

window.PartygamesChessAI = Object.freeze({ chooseMove, chooseMoveAsync, analyzeAsync, cancelAsync });
})();
