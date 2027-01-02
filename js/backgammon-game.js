(() => {
'use strict';

const app = document.getElementById('bg-app');
const out = document.getElementById('bg-content');
const rules = document.getElementById('bg-rules');
const rulesOut = document.getElementById('bg-rules-content');
const menu = document.getElementById('screen-menu');

const L = window.collectionL;
const esc = window.escapeHTML;
const buzz = window.PartygamesUI.buzz;

const BG_PROTOCOL = 426;
const BG_ROOM_PREFIX = 'BGAM78-425-';
const BG_ROOM_SLOTS = window.PartygamesNet.ROOM_SLOTS;
const BG_RETRY_WINDOW = 45000;
const SHARE_SVG = '<svg aria-hidden="true"><use href="#fa-share"></use></svg>';

const BG_AI_ELOS = [0, 1100, 1250, 1400, 1550, 1750, 1850, 1900];
const BG_AI_META = [
 null,
 { de: 'Einsteiger', en: 'Beginner',   pd: 'Instieger' },
 { de: 'Locker',     en: 'Casual',     pd: 'Locker' },
 { de: 'Solide',     en: 'Solid',      pd: 'Solide' },
 { de: 'Stark',      en: 'Strong',     pd: 'Stark' },
 { de: 'Turnier',    en: 'Tournament', pd: 'Turnier' },
 { de: 'Experte',    en: 'Expert',     pd: 'Expert' },
 { de: 'Meister',    en: 'Master',     pd: 'Meester' }
];

// ============================================================================
// Pure Backgammon Rules Engine (24 points, Bar, Bear-Off, Exact Forced Moves)
// White (+1): moves 23 -> 0, home 0..5, off = -1, enters from bar at 24 - die
// Black (-1): moves 0 -> 23, home 18..23, off = 24, enters from bar at die - 1
// ============================================================================
function bgStartPoints() {
 const p = new Array(24).fill(0);
 p[23] = 2; p[12] = 5; p[7] = 3; p[5] = 5;     // White: 15
 p[0] = -2; p[11] = -5; p[16] = -3; p[18] = -5; // Black: 15
 return p;
}

function bgCloneBoardState(st) {
 return {
  points: st.points.slice(),
  bar: { w: st.bar.w, b: st.bar.b },
  off: { w: st.off.w, b: st.off.b }
 };
}

function bgSideNum(col) { return col === 'w' ? 1 : -1; }
function bgOppCol(col) { return col === 'w' ? 'b' : 'w'; }

function bgRollDie() {
 const a = new Uint32Array(1);
 const lim = Math.floor(4294967296 / 6) * 6;
 do { crypto.getRandomValues(a); } while (a[0] >= lim);
 return (a[0] % 6) + 1;
}

function bgPipCount(st, col) {
 const side = bgSideNum(col);
 let pips = (col === 'w' ? st.bar.w : st.bar.b) * 25;
 for (let i = 0; i < 24; i++) {
  const v = st.points[i];
  if (side === 1 && v > 0) pips += v * (i + 1);
  else if (side === -1 && v < 0) pips += (-v) * (24 - i);
 }
 return pips;
}

function bgCanBearOff(st, col) {
 if ((col === 'w' ? st.bar.w : st.bar.b) > 0) return false;
 const side = bgSideNum(col);
 if (side === 1) {
  for (let i = 6; i < 24; i++) if (st.points[i] > 0) return false;
  return true;
 }
 for (let i = 0; i < 18; i++) if (st.points[i] < 0) return false;
 return true;
}

function bgLegalStepsForDie(st, col, die) {
 const side = bgSideNum(col);
 const myBar = col === 'w' ? st.bar.w : st.bar.b;
 const steps = [];

 if (myBar > 0) {
  const to = side === 1 ? (24 - die) : (die - 1);
  if (st.points[to] * side >= -1) {
   steps.push({ from: 'bar', to, die, hit: st.points[to] * side === -1 });
  }
  return steps;
 }

 const canOff = bgCanBearOff(st, col);
 for (let i = 0; i < 24; i++) {
  if (st.points[i] * side <= 0) continue;
  const to = side === 1 ? (i - die) : (i + die);
  if (to >= 0 && to < 24) {
   if (st.points[to] * side >= -1) {
    steps.push({ from: i, to, die, hit: st.points[to] * side === -1 });
   }
  } else if (canOff) {
   const exact = side === 1 ? (i + 1 === die) : (24 - i === die);
   if (exact) {
    steps.push({ from: i, to: 'off', die, hit: false });
   } else {
    let higherExists = false;
    if (side === 1) {
     for (let h = i + 1; h <= 5; h++) if (st.points[h] > 0) { higherExists = true; break; }
    } else {
     for (let h = 18; h < i; h++) if (st.points[h] < 0) { higherExists = true; break; }
    }
    if (!higherExists) steps.push({ from: i, to: 'off', die, hit: false });
   }
  }
 }
 return steps;
}

function bgApplyStep(st, col, step) {
 const next = bgCloneBoardState(st);
 const side = bgSideNum(col);
 if (step.from === 'bar') {
  if (col === 'w') next.bar.w--; else next.bar.b--;
 } else {
  next.points[step.from] -= side;
 }
 if (step.to === 'off') {
  if (col === 'w') next.off.w++; else next.off.b++;
 } else {
  if (next.points[step.to] * side === -1) {
   next.points[step.to] = 0;
   if (col === 'w') next.bar.b++; else next.bar.w++;
  }
  next.points[step.to] += side;
 }
 return next;
}

function bgStateSig(st) {
 return st.points.join(',') + '|' + st.bar.w + ',' + st.bar.b + '|' + st.off.w + ',' + st.off.b;
}

function bgComputeLegalTurns(st, col, diceArr) {
 if (!diceArr || !diceArr.length) return [];
 const results = [];


 function dfs(curSt, remDice, seq) {
  if (!remDice.length) {
   results.push({ moves: seq, endState: curSt });
   return;
  }
  const triedDie = new Set();
  let movedAny = false;
  for (let idx = 0; idx < remDice.length; idx++) {
   const d = remDice[idx];
   if (triedDie.has(d)) continue;
   triedDie.add(d);
   const steps = bgLegalStepsForDie(curSt, col, d);
   if (!steps.length) continue;
   movedAny = true;
   const nextRem = remDice.slice();
   nextRem.splice(idx, 1);
   for (const step of steps) {
    dfs(bgApplyStep(curSt, col, step), nextRem, seq.concat([step]));
   }
  }
  if (!movedAny && seq.length > 0) {
   results.push({ moves: seq, endState: curSt });
  }
 }

 dfs(bgCloneBoardState(st), diceArr.slice(), []);
 if (!results.length) return [];

 let maxLen = 0;
 for (const r of results) if (r.moves.length > maxLen) maxLen = r.moves.length;
 let filtered = results.filter(r => r.moves.length === maxLen);

 if (maxLen === 1 && diceArr.length === 2 && diceArr[0] !== diceArr[1]) {
  const hi = Math.max(diceArr[0], diceArr[1]);
  const hiOnly = filtered.filter(r => r.moves[0].die === hi);
  if (hiOnly.length) filtered = hiOnly;
 }
 const unique = new Map();
 for (const turn of filtered) {
  const key = bgStateSig(turn.endState);
  if (!unique.has(key)) unique.set(key, turn);
 }
 return [...unique.values()];
}


function bgMaxFollowUpLen(st, col, remDice) {
 if (!remDice || !remDice.length) return 0;
 let best = 0;
 const triedDie = new Set();
 for (let idx = 0; idx < remDice.length; idx++) {
  const d = remDice[idx];
  if (triedDie.has(d)) continue;
  triedDie.add(d);
  const steps = bgLegalStepsForDie(st, col, d);
  if (!steps.length) continue;
  const nextRem = remDice.slice();
  nextRem.splice(idx, 1);
  for (const step of steps) {
   const sub = 1 + bgMaxFollowUpLen(bgApplyStep(st, col, step), col, nextRem);
   if (sub > best) best = sub;
  }
 }
 return best;
}

function bgAllowedFirstSteps(st, col, remDice) {
 if (!st || !Array.isArray(remDice) || !remDice.length) return [];
 const maxLen = bgMaxFollowUpLen(st, col, remDice);
 if (maxLen <= 0) return [];

 const candidates = [];
 const seenDie = new Set();
 for (let idx = 0; idx < remDice.length; idx++) {
  const d = remDice[idx];
  if (triedOrSeen(seenDie, d)) continue;
  const steps = bgLegalStepsForDie(st, col, d);
  if (!steps.length) continue;
  const nextRem = remDice.slice();
  nextRem.splice(idx, 1);
  for (const step of steps) {
   const afterSt = bgApplyStep(st, col, step);
   const followLen = bgMaxFollowUpLen(afterSt, col, nextRem);
   if (1 + followLen >= maxLen) {
    candidates.push(step);
   }
  }
 }

 let filtered = candidates;
 if (maxLen === 1 && remDice.length === 2 && remDice[0] !== remDice[1]) {
  const hi = Math.max(remDice[0], remDice[1]);
  const hiOnly = filtered.filter(s => s.die === hi);
  if (hiOnly.length) filtered = hiOnly;
 }

 const map = new Map();
 for (const m of filtered) {
  const key = `${m.from}->${m.to}:${m.die}`;
  if (!map.has(key)) map.set(key, m);
 }
 return Array.from(map.values());
}

function triedOrSeen(setObj, val) {
 if (setObj.has(val)) return true;
 setObj.add(val);
 return false;
}

function bgWinMultiplier(st, winnerCol) {
 const loser = bgOppCol(winnerCol);
 const loserOff = loser === 'w' ? st.off.w : st.off.b;
 if (loserOff > 0) return 1;
 if (st.useCube && Number(st.matchTarget) === 1 && st.useJacoby && (Number(st.cubeVal) || 1) === 1) return 1;
 const loserBar = loser === 'w' ? st.bar.w : st.bar.b;
 if (loserBar > 0) return 3;
 const loserSide = bgSideNum(loser);
 const start = winnerCol === 'w' ? 0 : 18;
 const end = winnerCol === 'w' ? 5 : 23;
 for (let i = start; i <= end; i++) {
  if (st.points[i] * loserSide > 0) return 3;
 }
 return 2;
}

// ============================================================================
// State & Persistence
// ============================================================================
let bgMode = 'online'; // 'online' | 'local' | 'learn-menu' | 'tutorial' | 'practice'
let localNames = { w: 'Weiß', b: 'Schwarz' };
let localOpponent = 'ai-b'; // 'human' | 'ai-b' | 'ai-w'
let localAiLevel = 3; // 1..5
let cfgMatchTarget = 1; // 1 | 3 | 5 | 7 | 9 | 11
let cfgUseCube = false;
let cfgUseJacoby = false;
let cfgUseBeaver = false;
let cfgOneClick = true;
let cfgAutoConfirm = false;
let cfgAutoRoll = false;
let cfgAutoSkipNoMoves = false;
let cfgMoveSpeed = 'normal'; // 'normal' | 'fast'
let cfgTimeLimitSec = 0; // 0 | 60 | 180 | 300
let cfgBoardTheme = 'classic'; // 'classic' | 'tournament'
let cfgLastMoveMark = 'on'; // 'on' | 'off' | 'opponent'
let cfgPointNumbers = 'own'; // 'own' | 'white'
let cfgMirrorBoard = 'right'; // 'right' | 'left'
let hostColorPref = 'random'; // 'random' | 'w' | 'b'
let autoRollTimer = null;

let g = null;
let selectedFrom = null;
let turnBackup = null;
let pendingSteps = [];
let previousFocus = null;
let rulesFocus = null;
let settingsFocus = null;
let reviewFocus = null;
let reviewTab = 'mistakes'; // 'mistakes' | 'luck' | 'cube'
let reviewIdx = 0;
let reviewViewMode = 'best'; // 'best' | 'played'
let reviewFeedback = '';
let resignFocus = null;
let bgLastLanded = { pt: -1, ts: 0 };
let bgAudioCtx = null;
let bgOnline = null;
let csvFeedback = '';
let aiTimer = null;
let aiThinking = false;
let diceRollAnim = false;
let diceRollAnimTimer = null;
let bgLandscapeMode = false;
let bgEnteredFs = false;

let tutTrack = 'beginner'; // 'beginner' | 'advanced'
let tutIdx = 0;
let tutSolved = false;
let tutShowHint = false;
let tutFeedback = '';
let tutFeedbackType = '';
let tutDoneBeg = window.PartygamesBackgammonTutorial ? window.PartygamesBackgammonTutorial.loadDone('beginner') : [];
let tutDoneAdv = window.PartygamesBackgammonTutorial ? window.PartygamesBackgammonTutorial.loadDone('advanced') : [];
let tutShowIntro = false;

let practiceColor = 'w';
let practiceAiLevel = 3;
let coachHintStep = null; // { from, to, text, seqKey }
let coachHintUsed = false;
let coachFeedback = null; // { cls, title, text }


function bgEnsureMatchData(game) {
 if (!game || game.mode === 'tutorial') return null;
 if (!game.matchUid) game.matchUid = Date.now().toString(36) + '-' + bgMakeToken().slice(0, 8);
 if (!Array.isArray(game.matchGames) || !game.matchGames.length) {
  game.matchGames = [{ gameNum: 1, scoresBefore: { w: Number(game.scores?.w) || 0, b: Number(game.scores?.b) || 0 }, events: [], winner: null, winPts: 0, resigned: false, resignedBy: null }];
 }
 if (!game.reviewLog || typeof game.reviewLog !== 'object') {
  game.reviewLog = { luckTotals: { w: 0, b: 0 }, luckCount: { w: 0, b: 0 }, topLucky: [], topUnlucky: [], mistakes: [], cubeMistakes: [] };
 }
 const r = game.reviewLog;
 if (!r.luckTotals) r.luckTotals = { w: 0, b: 0 };
 if (!r.luckCount) r.luckCount = { w: 0, b: 0 };
 if (!Array.isArray(r.topLucky)) r.topLucky = [];
 if (!Array.isArray(r.topUnlucky)) r.topUnlucky = [];
 if (!Array.isArray(r.mistakes)) r.mistakes = [];
 if (!Array.isArray(r.cubeMistakes)) r.cubeMistakes = [];
 return game.matchGames[game.matchGames.length - 1];
}

function bgFormatLuck(val) {
 const n = Math.round((Number(val) || 0) * 100) / 100;
 if (n === 0) return '±0.00';
 return (n > 0 ? '+' : '\u2212') + Math.abs(n).toFixed(2);
}

function bgFormatReviewLoss(val) {
 return (Math.max(0, Number(val) || 0) / 100).toFixed(2);
}

function bgRecordMatEvent(ev) {
 const cur = bgEnsureMatchData(g);
 if (!cur || !ev) return;
 cur.events.push(ev);
}

function bgRecordReviewMistake(col, diceArr, playedSteps, bestSteps, evalRes, beforeSnap) {
 const cur = bgEnsureMatchData(g);
 if (!cur || !evalRes || (Number(evalRes.loss) || 0) < 4 || !beforeSnap) return;
 const r = g.reviewLog;
 const tid = g.turnId || 1;
 const key = cur.gameNum + ':' + tid;
 if (r.mistakes.some(m => m.key === key)) return;
 const cleanPlayed = bgSanitizeStepList(playedSteps);
 const cleanBest = bgSanitizeStepList(bestSteps);
 r.mistakes.push({
  key,
  gameNum: cur.gameNum,
  turnId: tid,
  col,
  who: col === 'w' ? g.names.w : g.names.b,
  d1: Number(diceArr?.[0]) || 1,
  d2: Number(diceArr?.[1]) || 1,
  isDouble: Array.isArray(diceArr) && diceArr.length === 4,
  playedSteps: cleanPlayed,
  bestSteps: cleanBest,
  playedText: cleanPlayed.length ? bgFormatMoveSeq(cleanPlayed) : L('kein Zug', 'no move', 'keen Toog'),
  bestText: cleanBest.length ? bgFormatMoveSeq(cleanBest) : '',
  loss: Math.round((Number(evalRes.loss) || 0) * 10) / 10,
  rank: evalRes.rank || 0,
  total: evalRes.totalOptions || 0,
  snap: bgCloneBoardState(beforeSnap)
 });
 r.mistakes.sort((a, b) => b.loss - a.loss);
 if (r.mistakes.length > 30) r.mistakes.length = 30;
}

function bgMakeCubeCtx(game) {
 if (!game) return null;
 return {
  scores: { w: Number(game.scores?.w) || 0, b: Number(game.scores?.b) || 0 },
  matchTarget: Number(game.matchTarget) || 1,
  cubeVal: Math.max(1, Number(game.cubeVal) || 1),
  cubeOwner: game.cubeOwner || null,
  crawfordGame: !!game.crawfordGame,
  crawfordPlayed: !!game.crawfordPlayed,
  useJacoby: !!game.useJacoby,
  useCube: !!game.useCube
 };
}

function bgFormatCubeLoss(val, isMoney) {
 const n = Math.max(0, Number(val) || 0);
 if (isMoney) return n.toFixed(2) + ' ' + L('Pkt', 'pts', 'Pkt');
 return (n * 100).toFixed(1) + '% MW';
}

function bgFormatCubeEquity(val, isMoney) {
 const n = Number(val) || 0;
 if (isMoney) return (n > 0 ? '+' : (n < 0 ? '−' : '±')) + Math.abs(n).toFixed(2);
 return (n * 100).toFixed(1) + '%';
}

function bgCubeKindLabel(kind) {
 if (kind === 'missed-double') return L('Doppel verpasst', 'Missed double', 'Verdubbeln verpasst');
 if (kind === 'wrong-double') return L('Zu früh verdoppelt', 'Wrong double', 'To froh verdubbelt');
 if (kind === 'too-good') return L('Zu gut (kein Doppel)', 'Too good to double', 'To good (keen Doppel)');
 if (kind === 'wrong-take') return L('Falsch angenommen', 'Wrong take', 'Verkehrt annahmen');
 if (kind === 'wrong-drop') return L('Falsch abgelehnt', 'Wrong drop', 'Verkehrt aflehnt');
 if (kind === 'wrong-beaver') return L('Falscher Beaver', 'Wrong beaver', 'Verkehrt Beaver');
 return 'Cube';
}

function bgCubeActionLabel(act) {
 if (act === 'no-double') return L('Kein Doppel', 'No double', 'Keen Doppel');
 if (act === 'double') return L('Verdoppeln', 'Double', 'Verdubbeln');
 if (act === 'too-good') return L('Weiterspielen (zu gut)', 'Play on (too good)', 'Wieder spölen (to good)');
 if (act === 'take') return L('Annehmen', 'Take', 'Annehmen');
 if (act === 'drop') return L('Ablehnen', 'Drop', 'Aflehnen');
 if (act === 'beaver') return L('Beaver', 'Beaver', 'Beaver');
 return String(act || '');
}

function bgRecordCubeMistakeEntry(kind, actorCol, playedAct, recAct, loss, res, snap, ctx, meta = null) {
 const cur = bgEnsureMatchData(g);
 if (!cur || !res || !snap || !ctx) return;
 const threshold = res.isMoney ? 0.04 : 0.015;
 const cleanLoss = Math.round(Math.max(0, Number(loss) || 0) * 10000) / 10000;
 if (cleanLoss < threshold) return;
 const r = g.reviewLog;
 const tid = g.turnId || 1;
 const key = cur.gameNum + ':' + tid + ':' + kind;
 if (r.cubeMistakes.some(m => m.key === key)) return;
 r.cubeMistakes.push({
  key,
  kind,
  gameNum: cur.gameNum,
  turnId: tid,
  col: actorCol,
  who: actorCol === 'w' ? g.names.w : g.names.b,
  cubeVal: ctx.cubeVal,
  nextCubeVal: meta?.nextCubeVal || ctx.cubeVal * 2,
  isBeaver: !!meta?.isBeaver,
  playedAct,
  recAct,
  isMoney: !!res.isMoney,
  matchTarget: ctx.matchTarget,
  scores: { w: ctx.scores.w, b: ctx.scores.b },
  loss: cleanLoss,
  eqNoDouble: Math.round((Number(res.eqNoDouble) || 0) * 10000) / 10000,
  eqDoubleTake: Math.round((Number(res.eqDoubleTake) || 0) * 10000) / 10000,
  eqDrop: Math.round((Number(res.eqDrop) || 0) * 10000) / 10000,
  tp: Math.round((Number(res.tp) || 0) * 1000) / 1000,
  winProb: Math.round((Number(res.winProb) || 0) * 1000) / 1000,
  gammonWin: Math.round((Number(res.gammonWin) || 0) * 1000) / 1000,
  snap: bgCloneBoardState(snap)
 });
 r.cubeMistakes.sort((a, b) => b.loss - a.loss);
 if (r.cubeMistakes.length > 30) r.cubeMistakes.length = 30;
}

function bgMaybeRecordMissedDouble() {
 if (!g || g.mode === 'tutorial' || g.openingPending || !bgCanOfferDoubleNow()) return;
 if (!window.PartygamesBackgammonAI?.evaluateCubeDecision) return;
 try {
  const ctx = bgMakeCubeCtx(g);
  const snap = bgCloneBoardState(g);
  const res = window.PartygamesBackgammonAI.evaluateCubeDecision(snap, bgSideNum(g.turn), 6, ctx);
  if (res && res.canDouble && res.action === 'double') {
   const eqAfter = Math.min(res.eqDoubleTake, res.eqDrop);
   const loss = eqAfter - res.eqNoDouble;
   bgRecordCubeMistakeEntry('missed-double', g.turn, 'no-double', 'double', loss, res, snap, ctx);
  }
 } catch (_) {}
}

function bgMaybeRecordOfferDouble(offererCol, snap, ctx) {
 if (!g || g.mode === 'tutorial' || !window.PartygamesBackgammonAI?.evaluateCubeDecision) return;
 try {
  const res = window.PartygamesBackgammonAI.evaluateCubeDecision(snap, bgSideNum(offererCol), 6, ctx);
  if (!res || !res.canDouble) return;
  if (res.action === 'no-double') {
   const loss = res.eqNoDouble - Math.min(res.eqDoubleTake, res.eqDrop);
   bgRecordCubeMistakeEntry('wrong-double', offererCol, 'double', 'no-double', loss, res, snap, ctx);
  } else if (res.action === 'too-good') {
   const loss = res.eqNoDouble - res.eqDrop;
   bgRecordCubeMistakeEntry('too-good', offererCol, 'double', 'too-good', loss, res, snap, ctx);
  }
 } catch (_) {}
}

function bgMaybeRecordBeaver(origOfferer, responder, snap, ctx) {
 if (!g || g.mode === 'tutorial' || !window.PartygamesBackgammonAI?.evaluateCubeDecision) return;
 try {
  const res = window.PartygamesBackgammonAI.evaluateCubeDecision(snap, bgSideNum(origOfferer), 6, ctx);
  if (!res) return;
  if (res.takeAction === 'drop') {
   const loss = res.eqDoubleTake - res.eqDrop;
   bgRecordCubeMistakeEntry('wrong-beaver', responder, 'beaver', 'drop', loss, res, snap, ctx, { nextCubeVal: ctx.cubeVal * 4, isBeaver: true });
  } else if (res.action === 'double' && res.winProb > 0.52) {
   const loss = Math.min(res.eqDoubleTake, res.eqDrop) - res.eqNoDouble;
   bgRecordCubeMistakeEntry('wrong-beaver', responder, 'beaver', 'take', loss, res, snap, ctx, { nextCubeVal: ctx.cubeVal * 4, isBeaver: true });
  }
 } catch (_) {}
}

function bgMaybeRecordRespondDouble(offerer, responder, accept, wasBeaver, snap, ctx) {
 if (!g || g.mode === 'tutorial' || !window.PartygamesBackgammonAI?.evaluateCubeDecision) return;
 try {
  const res = window.PartygamesBackgammonAI.evaluateCubeDecision(snap, bgSideNum(offerer), 6, ctx);
  if (!res) return;
  if (accept && res.takeAction === 'drop') {
   const loss = res.eqDoubleTake - res.eqDrop;
   bgRecordCubeMistakeEntry('wrong-take', responder, 'take', 'drop', loss, res, snap, ctx, { isBeaver: wasBeaver });
  } else if (!accept && res.takeAction === 'take') {
   const loss = res.eqDrop - res.eqDoubleTake;
   bgRecordCubeMistakeEntry('wrong-drop', responder, 'drop', 'take', loss, res, snap, ctx, { isBeaver: wasBeaver });
  }
 } catch (_) {}
}


function bgApplyLateLuckToStats(game) {
 if (!game || !game.statsRecorded || game.mode === 'tutorial' || game.mode === 'practice' || !game.statsMyCol) return;
 const col = game.statsMyCol;
 const newRolls = Math.max(0, Math.round(Number(game.gameLuckCount?.[col]) || 0));
 const prevRolls = Math.max(0, Math.round(Number(game.statsLuckRollsAdded) || 0));
 const dRolls = newRolls - prevRolls;
 if (dRolls <= 0) return;
 const newTotal = Math.round((Number(game.gameLuckTotals?.[col]) || 0) * 100) / 100;
 const prevTotal = Math.round((Number(game.statsLuckAdded) || 0) * 100) / 100;
 const dLuck = Math.round((newTotal - prevTotal) * 100) / 100;

 const st = bgLoadStats();
 st.luckSum = Math.round(((Number(st.luckSum) || 0) + dLuck) * 100) / 100;
 st.luckRolls = Math.max(0, (Number(st.luckRolls) || 0) + dRolls);
 if (prevRolls === 0) st.luckGames = (Number(st.luckGames) || 0) + 1;

 const hIdx = st.history.findIndex(h =>
  h && h.ts === game.statsHistTs &&
  h.opponent === game.statsOppLabel &&
  Number(h.matchTarget) === Number(game.matchTarget) &&
  Number(h.scoreW) === (Number(game.scores?.[col]) || 0) &&
  Number(h.scoreL) === (Number(game.scores?.[bgOppCol(col)]) || 0)
 );
 if (hIdx >= 0) st.history[hIdx].luck = newTotal;

 if (prevRolls > 0 && st.bestGameLuck !== null && prevTotal === st.bestGameLuck && newTotal < prevTotal) {
  const vals = st.history.map(h => h?.luck).filter(v => v !== null && v !== undefined && Number.isFinite(Number(v)));
  st.bestGameLuck = vals.length ? Math.max(newTotal, ...vals) : newTotal;
 } else if (st.bestGameLuck === null || newTotal > st.bestGameLuck) {
  st.bestGameLuck = newTotal;
 }
 if (prevRolls > 0 && st.worstGameLuck !== null && prevTotal === st.worstGameLuck && newTotal > prevTotal) {
  const vals = st.history.map(h => h?.luck).filter(v => v !== null && v !== undefined && Number.isFinite(Number(v)));
  st.worstGameLuck = vals.length ? Math.min(newTotal, ...vals) : newTotal;
 } else if (st.worstGameLuck === null || newTotal < st.worstGameLuck) {
  st.worstGameLuck = newTotal;
 }

 game.statsLuckAdded = newTotal;
 game.statsLuckRollsAdded = newRolls;
 bgSaveStats(st);

 const parts = [];
 if (game.statsPr !== null && game.statsPr !== undefined) parts.push('▤ ' + bgPrBadgeText(game.statsPr));
 parts.push('🎲 Luck ' + bgFormatLuck(newTotal));
 if (game.statsEloDelta) parts.push(`Elo: ${game.statsEloAfter} (${game.statsEloDelta > 0 ? '+' : ''}${game.statsEloDelta})`);
 game.lastStatsSummary = parts.join(' · ');

 if (game === g) {
  if (game.phase === 'game-over' || game.phase === 'match-over') bgRender();
  const sd = document.getElementById('bg-stats-modal');
  if (sd?.open) bgRenderStatsModal();
 }
}
function bgScheduleRollLuck(beforeRollSt, col, d1, d2, isOpening) {
 if (!g || g.mode === 'tutorial' || !window.PartygamesBackgammonAI?.computeRollLuckAsync) return;
 const cur = bgEnsureMatchData(g);
 if (!cur) return;
 const uidSnap = g.matchUid;
 const gameNumSnap = cur.gameNum;
 const turnIdSnap = g.turnId;
 const whoSnap = col === 'w' ? g.names.w : g.names.b;
 const snapCopy = bgCloneBoardState(beforeRollSt);
 window.PartygamesBackgammonAI.computeRollLuckAsync(snapCopy, bgSideNum(col), [d1, d2], !!isOpening, res => {
  if (!res || !Number.isFinite(res.luck) || !g || g.matchUid !== uidSnap) return;
  bgEnsureMatchData(g);
  const r = g.reviewLog;
  r.luckTotals[col] = Math.round(((Number(r.luckTotals[col]) || 0) + res.luck) * 100) / 100;
  r.luckCount[col] = (Number(r.luckCount[col]) || 0) + 1;
  const curGameNum = g.matchGames?.[g.matchGames.length - 1]?.gameNum || 1;
  if (curGameNum === gameNumSnap) {
   if (!g.gameLuckTotals) g.gameLuckTotals = { w: 0, b: 0 };
   if (!g.gameLuckCount) g.gameLuckCount = { w: 0, b: 0 };
   g.gameLuckTotals[col] = Math.round(((Number(g.gameLuckTotals[col]) || 0) + res.luck) * 100) / 100;
   g.gameLuckCount[col] = (Number(g.gameLuckCount[col]) || 0) + 1;
   if (g.statsRecorded && g.statsGameNum === gameNumSnap) bgApplyLateLuckToStats(g);
  }
  const item = {
   key: gameNumSnap + ':' + turnIdSnap,
   gameNum: gameNumSnap,
   turnId: turnIdSnap,
   col,
   who: whoSnap,
   d1, d2,
   isOpening: !!isOpening,
   luck: Math.round(res.luck * 100) / 100,
   snap: snapCopy
  };
  if (item.luck > 0.04) {
   r.topLucky.push(item);
   r.topLucky.sort((a, b) => b.luck - a.luck);
   if (r.topLucky.length > 6) r.topLucky.length = 6;
  } else if (item.luck < -0.04) {
   r.topUnlucky.push(item);
   r.topUnlucky.sort((a, b) => a.luck - b.luck);
   if (r.topUnlucky.length > 6) r.topUnlucky.length = 6;
  }
  const rd = document.getElementById('bg-review-modal');
  if (rd?.open) bgRenderReviewModal();
  if (g.mode === 'online' && bgOnline?.isHost && (g.phase === 'game-over' || g.phase === 'match-over')) {
   bgBroadcastReviewSync();
  }
 });
}

function bgFormatMatStep(step, col) {
 const pt = p => p === 'bar' ? 'bar' : (p === 'off' ? 'off' : (col === 'w' ? String(p + 1) : String(24 - p)));
 return `${pt(step.from)}/${pt(step.to)}${step.hit ? '*' : ''}`;
}

function bgBuildMatText() {
 if (!g || g.mode === 'tutorial') return '';
 const games = Array.isArray(g.matchGames) && g.matchGames.length ? g.matchGames : [];
 const safeName = s => String(s || 'Player').replace(/[:\r\n]+/g, ' ').trim().slice(0, 28) || 'Player';
 const wName = safeName(g.names?.w || 'White');
 const bName = safeName(g.names?.b || 'Black');
 const now = new Date();
 const pad = n => String(n).padStart(2, '0');
 const dateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
 const outLines = [
  '; [Site "Partygames"]',
  `; [Event "${g.mode === 'online' ? 'Online Match' : (g.aiColor ? 'Vs AI (Level ' + g.aiLevel + ')' : 'Local Match')}"]`,
  `; [Date "${dateStr}"]`,
  '',
  ` ${Number(g.matchTarget) || 1} point match`
 ];
 const COL_W = 36;
 const padLeft = s => (s.length >= COL_W - 2 ? s + '  ' : s.padEnd(COL_W, ' '));
 for (const gm of games) {
  if (!gm || !Array.isArray(gm.events) || !gm.events.length) continue;
  outLines.push('');
  outLines.push(` Game ${gm.gameNum || 1}`);
  const leftHdr = ` ${wName} : ${Number(gm.scoresBefore?.w) || 0}`;
  const rightHdr = `${bName} : ${Number(gm.scoresBefore?.b) || 0}`;
  outLines.push(padLeft(leftHdr) + ' ' + rightHdr);
  let moveNum = 1;
  let leftText = null;
  let rightText = null;
  const flush = () => {
   const prefix = String(moveNum).padStart(3, ' ') + ') ';
   const lPart = leftText === null ? ''.padEnd(COL_W, ' ') : padLeft(leftText);
   outLines.push(prefix + lPart + (rightText || ''));
   moveNum++;
   leftText = null;
   rightText = null;
  };
  for (const ev of gm.events) {
   let txt = '';
   if (ev.kind === 'roll') {
    const mStr = Array.isArray(ev.steps) && ev.steps.length
     ? ev.steps.map(st => bgFormatMatStep(st, ev.col)).join(' ')
     : '';
    txt = `${ev.d1}${ev.d2}:${mStr ? ' ' + mStr : ''}`;
   } else if (ev.kind === 'double') {
    txt = ` Doubles => ${ev.newVal}`;
   } else if (ev.kind === 'take') {
    txt = ' Takes';
   } else if (ev.kind === 'drop') {
    txt = ' Drops';
   } else continue;
   if (ev.col === 'w') {
    if (leftText !== null) flush();
    leftText = txt;
   } else {
    if (rightText !== null) flush();
    rightText = txt;
    flush();
   }
  }
  if (leftText !== null || rightText !== null) flush();
  if (gm.winner && gm.winPts > 0) {
   const isMatchWin = (Number(gm.scoresBefore?.[gm.winner]) || 0) + gm.winPts >= (Number(g.matchTarget) || 1);
   const winTxt = `Wins ${gm.winPts} point${gm.winPts === 1 ? '' : 's'}${isMatchWin ? ' and the match' : ''}`;
   outLines.push('      ' + (gm.winner === 'b' ? ''.padEnd(COL_W, ' ') : '') + winTxt);
   if (gm.resigned && gm.resignedBy) {
    outLines.push(`; [${gm.resignedBy === 'w' ? wName : bName} resigned]`);
   }
  }
 }
 return outLines.join('\n') + '\n';
}

async function exportBackgammonMAT() {
 if (!g || g.mode === 'tutorial') return;
 const mat = bgBuildMatText();
 if (!mat.includes(' Game ')) {
  reviewFeedback = L('Noch keine Züge für den .mat-Export vorhanden.', 'No moves yet to export as .mat.', 'Noch keene Töög för den .mat-Export dor.');
  const rd = document.getElementById('bg-review-modal');
  if (rd?.open) bgRenderReviewModal();
  return;
 }
 const now = new Date();
 const pad = n => String(n).padStart(2, '0');
 const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}-${pad(now.getMinutes())}`;
 const filename = `Backgammon-${g.mode === 'online' ? 'online' : 'offline'}-${stamp}.mat`;
 const blob = new Blob([mat], { type: 'text/plain;charset=utf-8' });
 let shared = false;
 try {
  const file = new File([blob], filename, { type: 'text/plain' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
   await navigator.share({ title: filename, files: [file] });
   shared = true;
  }
 } catch (e) { if (e && e.name === 'AbortError') return; }
 if (!shared) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
 }
 reviewFeedback = L('Match als .mat exportiert ✓ (GNUbg / XG)', 'Match exported as .mat ✓ (GNUbg / XG)', 'Match as .mat exporteert ✓ (GNUbg / XG)');
 bgDiagFeedback = reviewFeedback;
 const rd = document.getElementById('bg-review-modal');
 if (rd?.open) bgRenderReviewModal();
 const dd = document.getElementById('bg-diag-modal');
 if (dd?.open) bgRenderDiagnosticsModal();
}

function bgBroadcastReviewSync() {
 if (!bgOnline?.isHost || !g) return;
 const msg = {
  type: 'BG_REVIEW_SYNC',
  protocol: BG_PROTOCOL,
  matchUid: g.matchUid,
  reviewLog: g.reviewLog,
  matchGames: g.matchGames,
  gameNum: g.matchGames?.[g.matchGames.length - 1]?.gameNum || 1,
  gameLuckTotals: g.gameLuckTotals || { w: 0, b: 0 },
  gameLuckCount: g.gameLuckCount || { w: 0, b: 0 }
 };
 bgOnline.conns.forEach((c, i) => {
  if (c && c.open && bgOnline.players[i + 1]) {
   try { c.send(msg); } catch (err) { window.PartygamesNet?.logSendError?.('bg', err, 'BG_REVIEW_SYNC'); }
  }
 });
}

function bgRenderReviewBoardMarkup(snap, col, dicePair, highlightSteps, mode, flipForBlack) {
 const isMirroredRev = cfgMirrorBoard === 'left';
 const topPts = flipForBlack ? [11,10,9,8,7,6, 5,4,3,2,1,0] : [12,13,14,15,16,17, 18,19,20,21,22,23];
 const botPts = flipForBlack ? [12,13,14,15,16,17, 18,19,20,21,22,23] : [11,10,9,8,7,6, 5,4,3,2,1,0];
 if (isMirroredRev) { topPts.reverse(); botPts.reverse(); }
 const fromSet = new Set((highlightSteps || []).map(s => s.from));
 const toSet = new Set((highlightSteps || []).map(s => s.to));
 const fromCls = mode === 'best' ? 'hint-from' : 'last-from';
 const toCls = mode === 'best' ? 'hint-to' : 'last-to';
 const renderPt = (idx, isTop, colPos) => {
  const v = snap.points[idx];
  const cnt = Math.abs(v);
  const cCol = v > 0 ? 'w' : 'b';
  const showCnt = Math.min(cnt, 5);
  let chks = '';
  for (let k = 0; k < showCnt; k++) {
   const label = (k === showCnt - 1 && cnt > 5) ? String(cnt) : '';
   chks += `<span class="bg-chk ${cCol}">${label}</span>`;
  }
  const cls = ['bg-pt', isTop ? 'top' : 'bot', (idx % 2 === 0) ? 'tri-a' : 'tri-b'];
  if (fromSet.has(idx)) cls.push(fromCls);
  if (toSet.has(idx)) cls.push(toCls);
  const gridCol = colPos < 6 ? (colPos + 1) : (colPos + 2);
  const gridRow = isTop ? 1 : 2;
  return `<div class="${cls.join(' ')}" style="grid-column:${gridCol};grid-row:${gridRow}"><span class="bg-tri"></span><span class="bg-stack">${chks}</span></div>`;
 };
 let cells = '';
 topPts.forEach((idx, i) => { cells += renderPt(idx, true, i); });
 botPts.forEach((idx, i) => { cells += renderPt(idx, false, i); });
 const renderNumRow = (arr, cls) => {
  let outRow = `<div class="bg-num-row ${cls}" aria-hidden="true">`;
  for (let i = 0; i < 6; i++) outRow += `<span class="bg-num-cell">${bgDisplayPointNum(arr[i], flipForBlack)}</span>`;
  outRow += `<span class="bg-num-cell"></span>`;
  for (let i = 6; i < 12; i++) outRow += `<span class="bg-num-cell">${bgDisplayPointNum(arr[i], flipForBlack)}</span>`;
  return outRow + `</div>`;
 };
 const topBarCol = flipForBlack ? 'w' : 'b';
 const botBarCol = flipForBlack ? 'b' : 'w';
 const renderBarSlot = bCol => {
  const cnt = bCol === 'w' ? snap.bar.w : snap.bar.b;
  const cls = ['bg-bar-slot'];
  if (fromSet.has('bar') && col === bCol) cls.push(fromCls);
  const chkHtml = cnt > 0 ? `<span class="bg-chk ${bCol}" style="width:min(92%,21px);font-size:10px">${cnt > 1 ? cnt : ''}</span>` : '';
  return `<div class="${cls.join(' ')}">${chkHtml}</div>`;
 };
 const topPip = bgPipCount(snap, topBarCol);
 const botPip = bgPipCount(snap, botBarCol);
 const topDiff = bgFormatPipDiff(topPip, botPip);
 const botDiff = bgFormatPipDiff(botPip, topPip);
 const barHtml = `<div class="bg-bar-col"><span class="bg-bar-pip">${topPip}<span class="bg-pip-diff ${topDiff.cls}">${topDiff.txt}</span></span>${renderBarSlot(topBarCol)}<span class="bg-bar-label">BAR</span>${renderBarSlot(botBarCol)}<span class="bg-bar-pip">${botPip}<span class="bg-pip-diff ${botDiff.cls}">${botDiff.txt}</span></span></div>`;
 const themeCls = cfgBoardTheme === 'tournament' ? ' bg-theme-tournament' : '';
 const diceHtml = (Array.isArray(dicePair) && dicePair.length >= 2)
  ? `<div class="bg-board-dice side-${col === 'b' ? 'b' : 'w'} has-moves"><div class="bg-dice-btn">${bgDieHTML(dicePair[0], false, false, false, col)}${bgDieHTML(dicePair[1], false, false, false, col)}</div></div>`
  : '';
 return `<div class="bg-review-board-wrap${isMirroredRev ? ' bg-mirror' : ''}"><div class="bg-board-shell${themeCls}">${renderNumRow(topPts, 'top')}<div class="bg-board-grid">${cells}${barHtml}</div>${renderNumRow(botPts, 'bot')}</div>${diceHtml}</div>`;
}

function bgGetLuckDisplayList() {
 const r = g?.reviewLog;
 if (!r) return [];
 const lucky = (r.topLucky || []).map(x => ({ ...x, kindLabel: L('Joker-Wurf', 'Lucky roll', 'Glück-Worp') }));
 const unlucky = (r.topUnlucky || []).map(x => ({ ...x, kindLabel: L('Pechwurf', 'Unlucky roll', 'Pech-Worp') }));
 return lucky.concat(unlucky).sort((a, b) => Math.abs(b.luck) - Math.abs(a.luck));
}

function bgRenderReviewModal() {
 const dlg = document.getElementById('bg-review-modal');
 const box = document.getElementById('bg-review-content');
 const titleEl = document.getElementById('bg-review-title');
 const closeBtn = document.getElementById('bg-review-close');
 if (!dlg || !box || !g || g.mode === 'tutorial') return;
 bgEnsureMatchData(g);
 if (titleEl) titleEl.textContent = '📊 ' + L('Match-Rückschau & Glück', 'Match Review & Luck', 'Match-Trüggkiek & Glück');
 if (closeBtn) closeBtn.textContent = L('Schließen', 'Close', 'Tomaken');

 const r = g.reviewLog;
 const wLuck = Number(r.luckTotals?.w) || 0;
 const bLuck = Number(r.luckTotals?.b) || 0;
 const wCnt = Number(r.luckCount?.w) || 0;
 const bCnt = Number(r.luckCount?.b) || 0;
 const wCls = wLuck > 0.04 ? 'bg-review-luck-pos' : (wLuck < -0.04 ? 'bg-review-luck-neg' : '');
 const bCls = bLuck > 0.04 ? 'bg-review-luck-pos' : (bLuck < -0.04 ? 'bg-review-luck-neg' : '');

 const mistakes = r.mistakes || [];
 const luckItems = bgGetLuckDisplayList();
 const cubeMistakes = r.cubeMistakes || [];
 const activeList = reviewTab === 'luck' ? luckItems : (reviewTab === 'cube' ? cubeMistakes : mistakes);
 if (reviewIdx >= activeList.length) reviewIdx = Math.max(0, activeList.length - 1);
 const sel = activeList[reviewIdx] || null;
 const flipForBlack = g.mode === 'online' ? (bgOnline?.myColor === 'b') : (g.aiColor === 'w');

 let detailHtml = '';
 if (sel && sel.snap) {
  if (reviewTab === 'mistakes') {
   const hlSteps = reviewViewMode === 'best' ? sel.bestSteps : sel.playedSteps;
   const stepLabel = reviewViewMode === 'best'
    ? (L('Bester Zug: ', 'Best move: ', 'Besten Toog: ') + sel.bestText)
    : (L('Gespielt: ', 'Played: ', 'Spölt: ') + sel.playedText);
   detailHtml = `<div class="bg-review-bar">`
    + `<div style="display:flex;gap:5px"><button type="button" data-bg-rev="mode-played" class="${reviewViewMode === 'played' ? 'is-active' : ''}">${esc(L('Gespielt', 'Played', 'Spölt'))}</button><button type="button" data-bg-rev="mode-best" class="${reviewViewMode === 'best' ? 'is-active' : ''}">${esc(L('Bester Zug', 'Best move', 'Besten Toog'))}</button></div>`
    + `<div style="display:flex;gap:5px"><button type="button" data-bg-rev="prev"${reviewIdx <= 0 ? ' disabled' : ''}>←</button><span style="font-size:12px;font-weight:700">${reviewIdx + 1}/${activeList.length}</span><button type="button" data-bg-rev="next"${reviewIdx >= activeList.length - 1 ? ' disabled' : ''}>→</button></div>`
    + `</div>`
    + bgRenderReviewBoardMarkup(sel.snap, sel.col, [sel.d1, sel.d2], hlSteps, reviewViewMode, flipForBlack)
    + `<p class="bg-review-note"><strong>${esc(sel.who)}</strong> (${sel.d1}–${sel.d2}, ${esc(L('Spiel', 'Game', 'Spöl'))} ${sel.gameNum}) · <span class="bg-review-loss">Loss −${esc(bgFormatReviewLoss(sel.loss))}</span> (${esc(L('Rang', 'Rank', 'Rang'))} ${sel.rank}/${sel.total})<br>${esc(stepLabel)}</p>`;
  } else if (reviewTab === 'cube') {
   const kLbl = bgCubeKindLabel(sel.kind);
   const scoreLbl = sel.isMoney
    ? L('Geldspiel', 'Money game', 'Geldspöl')
    : `${sel.scores?.w ?? 0}–${sel.scores?.b ?? 0} / ${sel.matchTarget}`;
   const winPct = Math.round((Number(sel.winProb) || 0) * 100);
   const gamPct = Math.round((Number(sel.gammonWin) || 0) * 100);
   const tpPct = Math.round((Number(sel.tp) || 0) * 100);
   const stakeLbl = `×${sel.cubeVal || 1} → ×${sel.nextCubeVal || (sel.cubeVal || 1) * 2}`;
   detailHtml = `<div class="bg-review-bar">`
    + `<span style="font-size:12px;font-weight:800;min-width:0;overflow-wrap:anywhere">${esc(kLbl)} · ${esc(sel.who)} (${esc(stakeLbl)})</span>`
    + `<div style="display:flex;gap:5px"><button type="button" data-bg-rev="prev"${reviewIdx <= 0 ? ' disabled' : ''}>←</button><span style="font-size:12px;font-weight:700">${reviewIdx + 1}/${activeList.length}</span><button type="button" data-bg-rev="next"${reviewIdx >= activeList.length - 1 ? ' disabled' : ''}>→</button></div>`
    + `</div>`
    + bgRenderReviewBoardMarkup(sel.snap, sel.col, [], [], 'best', flipForBlack)
    + `<p class="bg-review-note"><strong>${esc(sel.who)}</strong> (${esc(L('Spiel', 'Game', 'Spöl'))} ${sel.gameNum}, ${esc(scoreLbl)}) · <span class="bg-review-loss">Loss −${esc(bgFormatCubeLoss(sel.loss, sel.isMoney))}</span><br>`
    + `${esc(L('Gespielt: ', 'Played: ', 'Spölt: ') + bgCubeActionLabel(sel.playedAct))} · ${esc(L('Empfohlen: ', 'Best: ', 'Best: ') + bgCubeActionLabel(sel.recAct))}<br>`
    + `ND ${esc(bgFormatCubeEquity(sel.eqNoDouble, sel.isMoney))} · DT ${esc(bgFormatCubeEquity(sel.eqDoubleTake, sel.isMoney))} · Drop ${esc(bgFormatCubeEquity(sel.eqDrop, sel.isMoney))} · TP ${tpPct}% · Win ${winPct}%${gamPct > 0 ? ` (G ${gamPct}%)` : ''}</p>`;
  } else {
   const lCls = sel.luck > 0 ? 'bg-review-luck-pos' : 'bg-review-luck-neg';
   detailHtml = `<div class="bg-review-bar">`
    + `<span style="font-size:12.5px;font-weight:800">${esc(sel.kindLabel)} · ${esc(sel.who)} (${sel.d1}–${sel.d2})</span>`
    + `<div style="display:flex;gap:5px"><button type="button" data-bg-rev="prev"${reviewIdx <= 0 ? ' disabled' : ''}>←</button><span style="font-size:12px;font-weight:700">${reviewIdx + 1}/${activeList.length}</span><button type="button" data-bg-rev="next"${reviewIdx >= activeList.length - 1 ? ' disabled' : ''}>→</button></div>`
    + `</div>`
    + bgRenderReviewBoardMarkup(sel.snap, sel.col, [sel.d1, sel.d2], [], 'best', flipForBlack)
    + `<p class="bg-review-note">${esc(L('Spiel', 'Game', 'Spöl'))} ${sel.gameNum}${sel.isOpening ? ' · ' + esc(L('Eröffnung', 'Opening', 'Anfang')) : ''} · ${esc(L('Würfelglück: ', 'Roll luck: ', 'Wörpelglück: '))}<strong class="${lCls}">${esc(bgFormatLuck(sel.luck))}</strong></p>`;
  }
 } else {
  const emptyMsg = reviewTab === 'luck'
   ? L('Noch keine auffälligen Glücks- oder Pechwürfe (|Luck| > 0,04) berechnet.', 'No notable lucky or unlucky rolls (|Luck| > 0.04) computed yet.', 'Noch keene upfälligen Glücks- oder Pechwörp rekent.')
   : (reviewTab === 'cube'
    ? (g.useCube
     ? L('Noch keine größeren Cube-Fehler aufgezeichnet (Schwelle: ≥ 0,04 Pkt bzw. ≥ 1,5 % MW).', 'No notable cube mistakes recorded yet (threshold: ≥ 0.04 pts or ≥ 1.5% MW).', 'Noch keene gröteren Cube-Fehler dor (≥ 0,04 Pkt oder ≥ 1,5 % MW).')
     : L('Der Verdopplungswürfel ist in dieser Partie ausgeschaltet.', 'The doubling cube is disabled for this game.', 'De Verdubbel-Wörpel is in dit Spöl utschalt.'))
    : L('Noch keine größeren Fehler (Loss ≥ 0,04) aufgezeichnet.', 'No notable mistakes (loss ≥ 0.04) recorded yet.', 'Noch keene gröteren Fehler (Loss ≥ 0,04) dor.'));
  detailHtml = `<p class="bg-review-note" style="padding:10px 0">${esc(emptyMsg)}</p>`;
 }

 const listHtml = activeList.length
  ? `<div class="bg-review-list">` + activeList.map((it, idx) => {
     const selCls = idx === reviewIdx ? ' is-selected' : '';
     if (reviewTab === 'mistakes') {
      return `<button type="button" class="bg-review-item${selCls}" data-bg-rev="pick" data-idx="${idx}">`
       + `<span class="bg-review-item-head"><span style="min-width:0;overflow-wrap:anywhere">${it.col === 'b' ? '⚫' : '⚪'} ${esc(it.who)} · ${it.d1}–${it.d2}</span><span class="bg-review-loss">−${esc(bgFormatReviewLoss(it.loss))}</span></span>`
       + `<span style="opacity:.88;overflow-wrap:anywhere">${esc(L('Gesp.: ', 'Played: ', 'Spölt: ') + it.playedText)} → ${esc(L('Best: ', 'Best: ', 'Best: ') + it.bestText)}</span>`
       + `</button>`;
     }
     if (reviewTab === 'cube') {
      return `<button type="button" class="bg-review-item${selCls}" data-bg-rev="pick" data-idx="${idx}">`
       + `<span class="bg-review-item-head"><span style="min-width:0;overflow-wrap:anywhere">${it.col === 'b' ? '⚫' : '⚪'} ${esc(it.who)} · ${esc(bgCubeKindLabel(it.kind))} (×${it.cubeVal || 1}→×${it.nextCubeVal || (it.cubeVal || 1) * 2})</span><span class="bg-review-loss">−${esc(bgFormatCubeLoss(it.loss, it.isMoney))}</span></span>`
       + `<span style="opacity:.88;overflow-wrap:anywhere">${esc(L('Gesp.: ', 'Played: ', 'Spölt: ') + bgCubeActionLabel(it.playedAct))} → ${esc(L('Best: ', 'Best: ', 'Best: ') + bgCubeActionLabel(it.recAct))} · ${esc(L('Spiel', 'Game', 'Spöl'))} ${it.gameNum}</span>`
       + `</button>`;
     }
     const lCls = it.luck > 0 ? 'bg-review-luck-pos' : 'bg-review-luck-neg';
     return `<button type="button" class="bg-review-item${selCls}" data-bg-rev="pick" data-idx="${idx}">`
      + `<span class="bg-review-item-head"><span style="min-width:0;overflow-wrap:anywhere">${it.col === 'b' ? '⚫' : '⚪'} ${esc(it.who)} · ${it.d1}–${it.d2} (${esc(it.kindLabel)})</span><span class="${lCls}">${esc(bgFormatLuck(it.luck))}</span></span>`
      + `<span style="opacity:.85">${esc(L('Spiel', 'Game', 'Spöl'))} ${it.gameNum}${it.isOpening ? ' · ' + esc(L('Eröffnung', 'Opening', 'Anfang')) : ''}</span>`
      + `</button>`;
    }).join('') + `</div>`
  : '';

 const totalMoves = (g.matchGames || []).reduce((acc, gm) => acc + (gm?.events?.length || 0), 0);
 box.innerHTML = (reviewFeedback ? `<p style="margin:8px 0;padding:8px 10px;border-radius:10px;background:rgba(251,191,36,.16);border:1px solid #fbbf24;color:#fde68a;font-weight:700;font-size:12.5px">${esc(reviewFeedback)}</p>` : '')
  + `<div class="bg-stats-kpis">`
  + `<div class="bg-stat-card"><div class="bg-stat-lbl">⚪ ${esc(g.names.w)} · Luck</div><div class="bg-stat-val ${wCls}">${esc(bgFormatLuck(wLuck))}</div><div class="bg-stat-sub">${wCnt} ${esc(L('Würfe bewertet', 'rolls rated', 'Wörp bewertet'))}</div></div>`
  + `<div class="bg-stat-card"><div class="bg-stat-lbl">⚫ ${esc(g.names.b)} · Luck</div><div class="bg-stat-val ${bCls}">${esc(bgFormatLuck(bLuck))}</div><div class="bg-stat-sub">${bCnt} ${esc(L('Würfe bewertet', 'rolls rated', 'Wörp bewertet'))}</div></div>`
  + `</div>`
  + `<p class="bg-review-note">${esc(reviewTab === 'cube'
   ? L('Analytische MET-/Janowski-Näherung (1-Ply Kontakt, Keith/Endspiel im Rennen). Angaben in Punkten (Geldspiel) bzw. % Matchgewinn (Match).', 'Analytical MET/Janowski approximation (1-ply contact, Keith/endgame in races). Values in points (money) or % match equity (match).', 'Analytische MET-/Janowski-Näherung (1-Ply Kontakt, Keith/Endspöl in’t Rennen). In Punkten (Geldspöl) oder % Matchgewinn (Match).')
   : L('1-Ply-Näherung (Loss auf gleicher Skala wie Glück, ÷100): positiv = Glück über Schnitt, negativ = Pech. Fehler-Schwelle: Loss ≥ 0,04.', '1-ply estimate (loss uses the same ÷100 scale as luck): positive = luck above average, negative = unlucky. Mistake threshold: loss ≥ 0.04.', '1-Ply-Näherung (Loss op desülve Skala as Glück, ÷100): positiv = Glück över’n Snitt, negativ = Pech. Fehler-Schwelle: Loss ≥ 0,04.'))}</p>`
  + `<div class="bg-review-tabs">`
  + `<button type="button" data-bg-rev="tab-mistakes" class="${reviewTab === 'mistakes' ? 'is-active' : ''}">⚠️ ${esc(L('Fehler', 'Moves', 'Fehler'))} (${mistakes.length})</button>`
  + `<button type="button" data-bg-rev="tab-luck" class="${reviewTab === 'luck' ? 'is-active' : ''}">🎲 ${esc(L('Glück', 'Luck', 'Glück'))} (${luckItems.length})</button>`
  + `<button type="button" data-bg-rev="tab-cube" class="${reviewTab === 'cube' ? 'is-active' : ''}">✖️ Cube (${cubeMistakes.length})</button>`
  + `</div>`
  + detailHtml
  + listHtml
  + `<div class="bg-review-export">`
  + `<button type="button" id="bg-mat-export-btn"${totalMoves ? '' : ' disabled'}>⤓ ${esc(L('.mat speichern', 'Save .mat', '.mat spiekern'))}</button>`
  + `<button type="button" id="bg-mat-copy-btn"${totalMoves ? '' : ' disabled'}>📋 ${esc(L('.mat kopieren', 'Copy .mat', '.mat koperen'))}</button>`
  + `</div>`;
}

function bgOpenReviewModal(tab = 'mistakes') {
 if (!g || g.mode === 'tutorial') return;
 reviewFocus = document.activeElement;
 reviewTab = tab === 'luck' ? 'luck' : (tab === 'cube' ? 'cube' : 'mistakes');
 reviewIdx = 0;
 reviewViewMode = 'best';
 reviewFeedback = '';
 const dlg = document.getElementById('bg-review-modal');
 if (!dlg) return;
 bgRenderReviewModal();
 if (!dlg.open) dlg.showModal();
}

function bgCloseReviewModal() {
 const dlg = document.getElementById('bg-review-modal');
 if (dlg && dlg.open) dlg.close();
}

let bgDiagFeedback = '';
function bgBuildDiagnosticsText() {
 const curV = document.querySelector('meta[name="application-version"]')?.content || '?';
 const logs = Array.isArray(g?.diagLog) ? g.diagLog : [];
 const rolls = logs.filter(x => x.kind === 'roll');
 const aiMoves = logs.filter(x => x.kind === 'ai-move');
 const doubles = rolls.filter(x => x.isDouble);
 const pct = rolls.length ? ((doubles.length / rolls.length) * 100).toFixed(1) : '0.0';

 const wRolls = rolls.filter(r => r.col === 'w');
 const wDbl = wRolls.filter(r => r.isDouble);
 const bRolls = rolls.filter(r => r.col === 'b');
 const bDbl = bRolls.filter(r => r.isDouble);

 const lines = [];
 lines.push(`=== PARTYGAMES BACKGAMMON DIAGNOSE (v${curV}) ===`);
 lines.push(`Zeitpunkt: ${new Date().toISOString()}`);
 if (g) {
  lines.push(`Partie: ${g.names.w} (Weiß) vs. ${g.names.b} (Schwarz) · Modus: ${g.mode}${g.aiColor ? ' · KI Stufe ' + g.aiLevel : ''}`);
  lines.push(`Würfe gesamt: ${rolls.length} | Pasche: ${doubles.length} (${pct} %, Erwartungswert 16,7 %)`);
 if (g.reviewLog?.luckTotals) {
  lines.push(`Luck (1-Ply): ${g.names.w} ${bgFormatLuck(g.reviewLog.luckTotals.w)} (${g.reviewLog.luckCount?.w || 0} W.) · ${g.names.b} ${bgFormatLuck(g.reviewLog.luckTotals.b)} (${g.reviewLog.luckCount?.b || 0} W.)`);
 }
 if (g.reviewLog?.cubeMistakes?.length) {
  lines.push(`Cube-Fehler (MET/Janowski): ${g.reviewLog.cubeMistakes.length}`);
 }
  lines.push(`  - ${g.names.w}: ${wDbl.length}/${wRolls.length} Pasche (${wRolls.length ? ((wDbl.length/wRolls.length)*100).toFixed(1) : '0.0'} %)`);
  lines.push(`  - ${g.names.b}: ${bDbl.length}/${bRolls.length} Pasche (${bRolls.length ? ((bDbl.length/bRolls.length)*100).toFixed(1) : '0.0'} %)`);
 } else {
  lines.push('Keine laufende Partie aktiv.');
 }

 const weakAi = aiMoves.filter(m => m.loss >= 6).sort((a, b) => b.loss - a.loss);
 lines.push('');
 lines.push(`=== KI-ZUGANALYSE (${aiMoves.length} Züge geprüft, ${weakAi.length} auffällig mit Loss >= 6.0; Rohwerte, Rückschau skaliert ÷100) ===`);
 if (!aiMoves.length) {
  lines.push('Noch keine KI-Züge in dieser Partie aufgezeichnet.');
 } else {
  const showList = (weakAi.length ? weakAi : aiMoves.slice(-10)).slice(0, 12);
  for (const m of showList) {
   lines.push(`[Stufe ${m.lvl} | Wurf ${m.dice}] Loss: -${m.loss} (Rang ${m.rank}/${m.total})`);
   lines.push(`  Gespielt: ${m.played}`);
   lines.push(`  Empfohlen (Stufe 6): ${m.best}`);
   lines.push(`  Brett: ${m.snap}`);
  }
 }

 const blockedTaps = logs.filter(x => x.kind === 'blocked-tap');
 lines.push('');
 lines.push(`=== BLOCKIERTE KLICK-VERSUCHE (${blockedTaps.length}) ===`);
 if (!blockedTaps.length) {
  lines.push('Keine blockierten Klicks aufgezeichnet.');
 } else {
  for (const t of blockedTaps.slice(-20)) {
   lines.push(`[${t.who} | Restwürfel ${t.dice} | Bar W:${t.barW}/S:${t.barB}] Klick auf ${t.posLabel} -> ${t.reason}`);
   if (t.snap) lines.push(`  Brett: ${t.snap}`);
  }
 }

 lines.push('');
 lines.push('=== WÜRFEL-PROTOKOLL (chronologisch) ===');
 if (!rolls.length) {
  lines.push('Noch keine Würfe in dieser Partie.');
 } else {
  for (const r of rolls) {
   lines.push(`#${String(r.n).padStart(2, '0')} [${r.who}]: ${r.d1}-${r.d2}${r.isDouble ? '  <-- PASCH!' : ''} (${r.legalCount} Zugfolgen)`);
  }
 }
 return lines.join('\n');
}

function bgRenderDiagnosticsModal() {
 const dlg = document.getElementById('bg-diag-modal');
 const box = document.getElementById('bg-diag-content');
 const titleEl = document.getElementById('bg-diag-title');
 const closeBtn = document.getElementById('bg-diag-close');
 if (!dlg || !box) return;
 if (titleEl) titleEl.textContent = '🩺 ' + L('Backgammon – Würfel- & KI-Diagnose', 'Backgammon — Dice & AI Diagnostics', 'Backgammon – Wörpel- & KI-Diagnose');
 if (closeBtn) closeBtn.textContent = L('Schließen', 'Close', 'Tomaken');

 const logs = Array.isArray(g?.diagLog) ? g.diagLog : [];
 const rolls = logs.filter(x => x.kind === 'roll');
 const doubles = rolls.filter(x => x.isDouble);
 const pct = rolls.length ? ((doubles.length / rolls.length) * 100).toFixed(1) : '0.0';
 const aiMoves = logs.filter(x => x.kind === 'ai-move');
 const weakAi = aiMoves.filter(m => m.loss >= 6);
 const reportText = bgBuildDiagnosticsText();

 box.innerHTML = (bgDiagFeedback ? `<p style="margin:8px 0;padding:8px 10px;border-radius:10px;background:rgba(251,191,36,.16);border:1px solid #fbbf24;color:#fde68a;font-weight:700;font-size:12.5px">${esc(bgDiagFeedback)}</p>` : '')
  + `<div class="bg-stats-kpis">`
  + `<div class="bg-stat-card"><div class="bg-stat-lbl">${esc(L('Würfe & Pasch-Quote', 'Rolls & Doubles %', 'Wörpels & Pasch-Quote'))}</div><div class="bg-stat-val">${doubles.length} / ${rolls.length} (${pct} %)</div><div class="bg-stat-sub">${esc(L('Theoretischer Schnitt: 16,7 %', 'Expected average: 16.7%', 'Dörsnitt: 16,7 %'))}</div></div>`
  + `<div class="bg-stat-card"><div class="bg-stat-lbl">${esc(L('KI-Zug-Check', 'AI Move Check', 'KI-Toog-Check'))}</div><div class="bg-stat-val">${weakAi.length} ${esc(L('auffällig', 'flagged', 'opfallend'))}</div><div class="bg-stat-sub">${aiMoves.length} ${esc(L('KI-Züge analysiert', 'AI turns analyzed', 'KI-Töög analyseert'))}</div></div>`
  + `</div>`
  + `<p style="font-size:12.5px;opacity:.9;margin:12px 0 6px">${esc(L('Protokolliert jeden Wurf (inkl. Pasch-Quote) sowie KI-Züge mit Abweichung zur Meister-Bewertung (inkl. Brett-Code zum Nachstellen):', 'Logs every dice roll (with doubles rate) and AI moves compared against Master evaluation (with board snapshot):', 'Schrifft elkeen Worp un KI-Töög mit:'))}</p>`
  + `<textarea id="bg-diag-textarea" readonly spellcheck="false" style="width:100%;min-height:220px;box-sizing:border-box;border-radius:11px;border:1px solid #438261;background:#052416;color:#ecfdf5;padding:10px;font:12px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace">${esc(reportText)}</textarea>`
  + `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px">`
  + `<button type="button" id="bg-diag-copy-btn">📋 ${esc(L('Bericht kopieren', 'Copy report', 'Bericht koperen'))}</button>`
  + `<button type="button" id="bg-diag-share-btn">💾 ${esc(L('Speichern / Datei teilen', 'Save / Share file', 'Spiekern / Datei delen'))}</button>`
  + `<button type="button" id="bg-diag-mat-btn" style="grid-column:1 / -1"${g && g.mode !== 'tutorial' ? '' : ' disabled'}>⤓ ${esc(L('Match als .mat exportieren (GNUbg / XG)', 'Export match as .mat (GNUbg / XG)', 'Match as .mat exporteren (GNUbg / XG)'))}</button>`
  + `</div>`;
}

function bgOpenDiagnostics() {
 bgDiagFeedback = '';
 const dlg = document.getElementById('bg-diag-modal');
 if (!dlg) return;
 bgRenderDiagnosticsModal();
 if (!dlg.open) dlg.showModal();
}

function bgCloseDiagnostics() {
 const dlg = document.getElementById('bg-diag-modal');
 if (dlg && dlg.open) dlg.close();
}

document.getElementById('bg-diag-close')?.addEventListener('click', bgCloseDiagnostics);
document.getElementById('bg-diag-modal')?.addEventListener('click', async e => {
 if (e.target === e.currentTarget) { bgCloseDiagnostics(); return; }
 const btn = e.target.closest?.('button');
 if (!btn) return;
 if (btn.id === 'bg-diag-mat-btn') { await exportBackgammonMAT(); return; }
 const txt = bgBuildDiagnosticsText();
 if (btn.id === 'bg-diag-copy-btn') {
  try {
   await navigator.clipboard.writeText(txt);
   bgDiagFeedback = L('Diagnosebericht in die Zwischenablage kopiert!', 'Diagnostics report copied to clipboard!', 'Diagnosebericht kopeert!');
  } catch (_) {
   const ta = document.getElementById('bg-diag-textarea');
   if (ta) { ta.focus(); ta.select(); }
   bgDiagFeedback = L('Bitte Text markieren und kopieren.', 'Please select and copy the text.', 'Bitte Text markeren un koperen.');
  }
  bgRenderDiagnosticsModal();
 } else if (btn.id === 'bg-diag-share-btn') {
  const ver = document.querySelector('meta[name="application-version"]')?.content || '';
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const fileName = 'Backgammon-Diagnose-' + ver + '-' + stamp + '.txt';
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let file = null, shareable = false;
  try { file = new File([txt], fileName, { type: 'text/plain' }); shareable = !!(navigator.share && navigator.canShare && navigator.canShare({ files: [file] })); } catch (_) {}
  if (shareable) {
   try {
    await navigator.share({ files: [file] });
    bgDiagFeedback = L('Datei geteilt: ', 'File shared: ', 'Datei deelt: ') + fileName;
    bgRenderDiagnosticsModal();
    return;
   } catch (error) {
    if (error && error.name === 'AbortError') {
     bgDiagFeedback = L('Teilen abgebrochen.', 'Sharing cancelled.', 'Delen afbraken.');
     bgRenderDiagnosticsModal();
     return;
    }
   }
  }
  if (!ios) {
   let url = null, a = null;
   try {
    url = URL.createObjectURL(new Blob([txt], { type: 'text/plain;charset=utf-8' }));
    a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    bgDiagFeedback = L('Datei gespeichert: ', 'File saved: ', 'Datei spiekert: ') + fileName;
    bgRenderDiagnosticsModal();
    return;
   } catch (_) {
   } finally {
    if (a) a.remove();
    if (url) setTimeout(() => URL.revokeObjectURL(url), 60000);
   }
  }
  try {
   await navigator.clipboard.writeText(txt);
   bgDiagFeedback = L('In Zwischenablage kopiert: ', 'Copied to clipboard: ', 'In Twüschenaflaag kopeert: ') + fileName;
  } catch (_) {
   const ta = document.getElementById('bg-diag-textarea');
   if (ta) { ta.focus(); ta.select(); }
   bgDiagFeedback = L('Bitte Text markieren und kopieren.', 'Please select and copy the text.', 'Bitte Text markeren un koperen.');
  }
  bgRenderDiagnosticsModal();
 }
});

function bgIsSoundEnabled() {
 if (window.soundOn === false) return false;
 try { return localStorage.getItem('schwimmen_sound') !== 'off'; } catch (_) { return true; }
}
function bgGetAudioCtx() {
 if (!bgIsSoundEnabled()) return null;
 try {
  if (!bgAudioCtx) {
   const AC = window.AudioContext || window.webkitAudioContext;
   if (!AC) return null;
   bgAudioCtx = new AC();
  }
  if (bgAudioCtx.state === 'suspended') bgAudioCtx.resume().catch(() => {});
  return bgAudioCtx;
 } catch (_) { return null; }
}
function bgPlaySfx(kind) {
 const ctx = bgGetAudioCtx();
 if (!ctx) return;
 try {
  const now = ctx.currentTime;
  if (kind === 'roll') {
   for (let i = 0; i < 4; i++) {
    const t0 = now + i * 0.044;
    const dur = 0.026;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const f = 220 + ((i * 67) % 130) + Math.random() * 60;
    osc.frequency.setValueAtTime(f, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(85, f * 0.45), t0 + dur);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.065, t0 + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.01);
   }
  } else if (kind === 'move') {
   const osc = ctx.createOscillator();
   const gain = ctx.createGain();
   osc.type = 'sine';
   osc.frequency.setValueAtTime(260, now);
   osc.frequency.exponentialRampToValueAtTime(115, now + 0.048);
   gain.gain.setValueAtTime(0.001, now);
   gain.gain.linearRampToValueAtTime(0.09, now + 0.004);
   gain.gain.exponentialRampToValueAtTime(0.001, now + 0.052);
   osc.connect(gain); gain.connect(ctx.destination);
   osc.start(now); osc.stop(now + 0.06);
  } else if (kind === 'hit') {
   const osc = ctx.createOscillator();
   const gain = ctx.createGain();
   osc.type = 'square';
   osc.frequency.setValueAtTime(190, now);
   osc.frequency.exponentialRampToValueAtTime(68, now + 0.088);
   gain.gain.setValueAtTime(0.001, now);
   gain.gain.linearRampToValueAtTime(0.095, now + 0.005);
   gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
   osc.connect(gain); gain.connect(ctx.destination);
   osc.start(now); osc.stop(now + 0.105);
  } else if (kind === 'bearoff') {
   [523.25, 659.25].forEach((freq, idx) => {
    const t0 = now + idx * 0.045;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.055, t0 + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.09);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + 0.1);
   });
  } else if (kind === 'double') {
   [440, 587.33].forEach((freq, idx) => {
    const t0 = now + idx * 0.075;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.08, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.16);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + 0.17);
   });
  }
 } catch (_) {}
}
function bgLoadCfg() {
 try {
  const raw = JSON.parse(localStorage.getItem('partygames_backgammon_cfg') || 'null');
  if (raw) {
   if (raw.w) localNames.w = String(raw.w).slice(0, 24);
   if (raw.b) localNames.b = String(raw.b).slice(0, 24);
   if (['human','ai-b','ai-w'].includes(raw.opponent)) localOpponent = raw.opponent;
   if (Number.isFinite(Number(raw.aiLevel))) localAiLevel = Math.max(1, Math.min(7, Math.round(Number(raw.aiLevel))));
   if ([1,3,5,7,9,11].includes(Number(raw.matchTarget))) cfgMatchTarget = Number(raw.matchTarget);
   if (typeof raw.useCube === 'boolean') cfgUseCube = raw.useCube;
   if (typeof raw.useJacoby === 'boolean') cfgUseJacoby = raw.useJacoby;
   if (typeof raw.useBeaver === 'boolean') cfgUseBeaver = raw.useBeaver;
   if (typeof raw.oneClick === 'boolean') cfgOneClick = raw.oneClick;
   if (typeof raw.autoConfirm === 'boolean') cfgAutoConfirm = raw.autoConfirm;
   if (typeof raw.autoRoll === 'boolean') cfgAutoRoll = raw.autoRoll;
   if (typeof raw.autoSkipNoMoves === 'boolean') cfgAutoSkipNoMoves = raw.autoSkipNoMoves;
   if (!cfgAutoRoll) cfgAutoSkipNoMoves = false;
   if (['normal','fast'].includes(raw.moveSpeed)) cfgMoveSpeed = raw.moveSpeed;
   if ([0,60,180,300].includes(Number(raw.timeLimitSec))) cfgTimeLimitSec = Number(raw.timeLimitSec);
   if (['classic','tournament'].includes(raw.boardTheme)) cfgBoardTheme = raw.boardTheme;
   if (['on','off','opponent'].includes(raw.lastMoveMark)) cfgLastMoveMark = raw.lastMoveMark;
   if (['own','white'].includes(raw.pointNumbers)) cfgPointNumbers = raw.pointNumbers;
   if (['right','left'].includes(raw.mirrorBoard)) cfgMirrorBoard = raw.mirrorBoard;
   if (['random','w','b'].includes(raw.hostColorPref)) hostColorPref = raw.hostColorPref;
  }
 } catch (_) {}
}
function bgSaveCfg() {
 try {
  localStorage.setItem('partygames_backgammon_cfg', JSON.stringify({
   w: localNames.w, b: localNames.b, opponent: localOpponent,
   aiLevel: localAiLevel, matchTarget: cfgMatchTarget, useCube: cfgUseCube, useJacoby: cfgUseJacoby, useBeaver: cfgUseBeaver,
   oneClick: cfgOneClick, autoConfirm: cfgAutoConfirm, autoRoll: cfgAutoRoll, autoSkipNoMoves: cfgAutoSkipNoMoves, moveSpeed: cfgMoveSpeed, timeLimitSec: cfgTimeLimitSec,
   boardTheme: cfgBoardTheme, lastMoveMark: cfgLastMoveMark, pointNumbers: cfgPointNumbers, mirrorBoard: cfgMirrorBoard, hostColorPref
  }));
 } catch (_) {}
}

// ============================================================================
// Backgammon Local Match Statistics & Performance Rating (PR) (#BACKGAMMON_STATS)
// ============================================================================
const BG_STATS_KEY = 'partygames_backgammon_stats_v1';
let bgStatsFeedback = '';

const BG_MAT_ARCHIVE_MAX = 5;
function bgDefaultStats() {
 const byAi = {};
 for (let lvl = 1; lvl <= 7; lvl++) {
  byAi[String(lvl)] = { games: 0, wins: 0, losses: 0, gammons: 0, backgammons: 0, evalTurns: 0, evalLossSum: 0 };
 }
 return {
  version: 1,
  elo: 1500,
  peakElo: 1500,
  gamesPlayed: 0,
  gamesWon: 0,
  gamesLost: 0,
  matchesPlayed: 0,
  matchesWon: 0,
  matchesLost: 0,
  pointsWon: 0,
  pointsLost: 0,
  gammons: 0,
  backgammons: 0,
  streak: 0,
  bestStreak: 0,
  evalTurns: 0,
  evalLossSum: 0,
  luckSum: 0,
  luckRolls: 0,
  luckGames: 0,
  bestGameLuck: null,
  worstGameLuck: null,
  byAi,
  byOpponent: {},
  history: [],
  matArchive: []
 };
}

function bgLoadStats() {
 const base = bgDefaultStats();
 try {
  const raw = JSON.parse(localStorage.getItem(BG_STATS_KEY) || 'null');
  if (!raw || typeof raw !== 'object') return base;
  base.elo = Number.isFinite(Number(raw.elo)) ? Math.round(Number(raw.elo)) : 1500;
  base.peakElo = Math.max(base.elo, Number.isFinite(Number(raw.peakElo)) ? Math.round(Number(raw.peakElo)) : base.elo);
  for (const k of ['gamesPlayed','gamesWon','gamesLost','matchesPlayed','matchesWon','matchesLost','pointsWon','pointsLost','gammons','backgammons','streak','bestStreak','evalTurns']) {
   base[k] = Math.max(0, Math.round(Number(raw[k]) || 0));
  }
  base.evalLossSum = Math.max(0, Number(raw.evalLossSum) || 0);
 base.luckSum = Number.isFinite(Number(raw.luckSum)) ? Math.round(Number(raw.luckSum) * 100) / 100 : 0;
 base.luckRolls = Math.max(0, Math.round(Number(raw.luckRolls) || 0));
 const histLuckCnt = Array.isArray(raw.history)
  ? raw.history.filter(h => h && h.luck !== null && h.luck !== undefined && Number.isFinite(Number(h.luck))).length
  : 0;
 base.luckGames = Number.isFinite(Number(raw.luckGames))
  ? Math.max(0, Math.round(Number(raw.luckGames)))
  : (base.luckRolls > 0 ? Math.max(1, histLuckCnt) : 0);
 base.bestGameLuck = Number.isFinite(Number(raw.bestGameLuck)) ? Math.round(Number(raw.bestGameLuck) * 100) / 100 : null;
 base.worstGameLuck = Number.isFinite(Number(raw.worstGameLuck)) ? Math.round(Number(raw.worstGameLuck) * 100) / 100 : null;
 if (Array.isArray(raw.matArchive)) {
  base.matArchive = raw.matArchive.filter(x => x && typeof x === 'object' && typeof x.mat === 'string' && x.mat.length > 0).slice(0, BG_MAT_ARCHIVE_MAX).map(x => ({
   id: String(x.id || '').slice(0, 64),
   ts: String(x.ts || '').slice(0, 32),
   label: String(x.label || '').slice(0, 64),
   filename: String(x.filename || 'Backgammon.mat').slice(0, 80),
   mat: String(x.mat).slice(0, 24000)
  }));
 }
  if (raw.byAi && typeof raw.byAi === 'object') {
   for (let lvl = 1; lvl <= 7; lvl++) {
    const key = String(lvl);
    const src = raw.byAi[key];
    if (src && typeof src === 'object') {
     for (const f of ['games','wins','losses','gammons','backgammons','evalTurns']) {
      base.byAi[key][f] = Math.max(0, Math.round(Number(src[f]) || 0));
     }
     base.byAi[key].evalLossSum = Math.max(0, Number(src.evalLossSum) || 0);
    }
   }
  }
  if (raw.byOpponent && typeof raw.byOpponent === 'object') {
   for (const [k, v] of Object.entries(raw.byOpponent)) {
    if (!v || typeof v !== 'object') continue;
    base.byOpponent[k] = {
     name: String(v.name || k).slice(0, 32),
     games: Math.max(0, Math.round(Number(v.games) || 0)),
     wins: Math.max(0, Math.round(Number(v.wins) || 0)),
     losses: Math.max(0, Math.round(Number(v.losses) || 0)),
     gammons: Math.max(0, Math.round(Number(v.gammons) || 0)),
     backgammons: Math.max(0, Math.round(Number(v.backgammons) || 0)),
     lastPlayed: String(v.lastPlayed || '')
    };
   }
  }
  if (Array.isArray(raw.history)) {
   base.history = raw.history.slice(0, 40).map(h => ({
    ts: String(h.ts || ''),
    mode: String(h.mode || 'ai'),
    aiLevel: Math.max(0, Math.min(7, Math.round(Number(h.aiLevel) || 0))),
    opponent: String(h.opponent || '').slice(0, 32),
    won: !!h.won,
    scoreW: Math.max(0, Math.round(Number(h.scoreW) || 0)),
    scoreL: Math.max(0, Math.round(Number(h.scoreL) || 0)),
    matchTarget: Math.max(1, Math.round(Number(h.matchTarget) || 1)),
    isMatchEnd: h.isMatchEnd !== false,
    winType: [1,2,3].includes(Number(h.winType)) ? Number(h.winType) : 1,
    pr: (h.pr !== null && h.pr !== undefined && Number.isFinite(Number(h.pr))) ? Math.round(Number(h.pr) * 10) / 10 : null,
    luck: (h.luck !== null && h.luck !== undefined && Number.isFinite(Number(h.luck))) ? Math.round(Number(h.luck) * 100) / 100 : null,
    eloDelta: Math.round(Number(h.eloDelta) || 0),
    matId: (typeof h.matId === 'string' && h.matId) ? h.matId.slice(0, 64) : '',
    appVersion: (typeof h.appVersion === 'string' && h.appVersion.trim()) ? h.appVersion.trim().slice(0, 20) : ''
   }));
  }
 } catch (_) {}
 return base;
}

function bgSaveStats(st) {
 try {
  localStorage.setItem(BG_STATS_KEY, JSON.stringify(st));
 } catch (_) {}
}

function bgCalcPr(evalLossSum, evalTurns) {
 if (!evalTurns || evalTurns <= 0) return null;
 const avgLoss = evalLossSum / evalTurns;
 return Math.round(avgLoss * 0.45 * 10) / 10;
}

function bgPrBadgeText(pr) {
 if (pr === null || pr === undefined || !Number.isFinite(pr)) return '—';
 let tier = '';
 if (pr <= 4.0) tier = L('Weltklasse', 'World Class', 'Weltklass');
 else if (pr <= 7.5) tier = L('Großmeisterlich', 'Grandmaster', 'Grootmeesterlich');
 else if (pr <= 12.0) tier = L('Stark', 'Strong', 'Stark');
 else if (pr <= 18.0) tier = L('Solide', 'Solid', 'Solide');
 else tier = L('Ausbaufähig', 'Developing', 'Utbaufähig');
 return `PR ${pr.toFixed(1)} · ${tier}`;
}

function bgFormatNowLocal() {
 const d = new Date();
 const p = n => String(n).padStart(2, '0');
 return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function bgIsTrackedHumanCol(game, col) {
 if (!game || game.mode === 'tutorial') return false;
 if (game.mode === 'online') return bgOnline?.myColor === col;
 if (game.aiColor) return col !== game.aiColor;
 return col === 'w'; // In 2-player local mode, track Player 1 (White)
}

function bgTrackHumanTurnQuality(beforeSt, afterSt, col, diceRolled) {
 if (!g || !bgIsTrackedHumanCol(g, col)) return null;
 if (!window.PartygamesBackgammonAI?.evaluateTurn || !beforeSt || !diceRolled?.length) return null;
 const legalTurns = bgComputeLegalTurns(beforeSt, col, diceRolled);
 if (legalTurns.length <= 1) return { forced: true, legalTurns };
 const res = window.PartygamesBackgammonAI.evaluateTurn(afterSt, bgSideNum(col), legalTurns, beforeSt);
 if (res) {
  g.evalTurns = (Number(g.evalTurns) || 0) + 1;
  g.evalLossSum = (Number(g.evalLossSum) || 0) + Math.min(120, Math.max(0, Number(res.loss) || 0));
 }
 return { forced: false, legalTurns, res };
}

function bgRecordFinishedGame(game) {
 if (!game || game.mode === 'tutorial' || game.mode === 'practice' || game.statsRecorded) return;
 game.statsRecorded = true;

 const myCol = game.mode === 'online'
  ? (bgOnline?.myColor || 'w')
  : (game.aiColor ? bgOppCol(game.aiColor) : 'w');
 const oppCol = bgOppCol(myCol);
 const won = game.winner === myCol;
 const mult = [1, 2, 3].includes(Number(game.winType)) ? Number(game.winType) : 1;
 const pts = (Number(game.cubeVal) || 1) * mult;
 const isMatchEnd = game.phase === 'match-over';

 const st = bgLoadStats();
 st.gamesPlayed += 1;
 if (won) {
  st.gamesWon += 1;
  st.pointsWon += pts;
  if (mult === 2) st.gammons += 1;
  if (mult === 3) st.backgammons += 1;
  st.streak += 1;
  if (st.streak > st.bestStreak) st.bestStreak = st.streak;
 } else {
  st.gamesLost += 1;
  st.pointsLost += pts;
  st.streak = 0;
 }

 const evalTurns = Math.max(0, Math.round(Number(game.evalTurns) || 0));
 const evalLossSum = Math.max(0, Number(game.evalLossSum) || 0);
 st.evalTurns += evalTurns;
 st.evalLossSum += evalLossSum;
 const gamePr = bgCalcPr(evalLossSum, evalTurns);
 const myLuckRolls = Math.max(0, Math.round(Number(game.gameLuckCount?.[myCol]) || 0));
 const myLuck = myLuckRolls > 0 && Number.isFinite(Number(game.gameLuckTotals?.[myCol]))
  ? Math.round(Number(game.gameLuckTotals[myCol]) * 100) / 100
  : null;
 if (myLuck !== null) {
  st.luckSum = Math.round(((Number(st.luckSum) || 0) + myLuck) * 100) / 100;
  st.luckRolls += myLuckRolls;
  st.luckGames = (Number(st.luckGames) || 0) + 1;
  if (st.bestGameLuck === null || myLuck > st.bestGameLuck) st.bestGameLuck = myLuck;
  if (st.worstGameLuck === null || myLuck < st.worstGameLuck) st.worstGameLuck = myLuck;
 }

 let modeTag = 'ai';
 let aiLvl = 0;
 let oppLabel = oppCol === 'w' ? game.names.w : game.names.b;

 if (game.mode === 'online') {
  modeTag = 'online';
 } else if (game.mode === 'practice') {
  modeTag = 'practice';
  aiLvl = Math.max(1, Math.min(7, Math.round(Number(game.aiLevel) || 3)));
  oppLabel = 'Coach · KI (' + bgAiShortLabel(aiLvl) + ')';
 } else if (game.aiColor) {
  modeTag = 'ai';
  aiLvl = Math.max(1, Math.min(7, Math.round(Number(game.aiLevel) || 3)));
  oppLabel = 'KI (' + bgAiShortLabel(aiLvl) + ')';
 } else {
  modeTag = 'local-2p';
 }

 // AI Level breakdown
 if (aiLvl >= 1 && aiLvl <= 7) {
  const row = st.byAi[String(aiLvl)];
  row.games += 1;
  if (won) {
   row.wins += 1;
   if (mult === 2) row.gammons += 1;
   if (mult === 3) row.backgammons += 1;
  } else {
   row.losses += 1;
  }
  row.evalTurns += evalTurns;
  row.evalLossSum += evalLossSum;
 }

 // Head-to-Head vs. Friends (Online & Local 2-Player)
 if (modeTag === 'online' || modeTag === 'local-2p') {
  const cleanName = String(oppLabel || L('Gast', 'Guest', 'Gast')).trim().slice(0, 32) || L('Gast', 'Guest', 'Gast');
  const key = cleanName.toLowerCase();
  if (!st.byOpponent[key]) {
   st.byOpponent[key] = { name: cleanName, games: 0, wins: 0, losses: 0, gammons: 0, backgammons: 0, lastPlayed: '' };
  }
  const op = st.byOpponent[key];
  op.name = cleanName;
  op.games += 1;
  if (won) {
   op.wins += 1;
   if (mult === 2) op.gammons += 1;
   if (mult === 3) op.backgammons += 1;
  } else {
   op.losses += 1;
  }
  op.lastPlayed = bgFormatNowLocal().slice(0, 10);
 }

 // Match completion & Elo update
 let eloDelta = 0;
 if (isMatchEnd) {
  st.matchesPlayed += 1;
  if (won) st.matchesWon += 1;
  else st.matchesLost += 1;

  if (modeTag === 'ai' || modeTag === 'online') {
   const oppElo = modeTag === 'ai' ? (BG_AI_ELOS[Math.max(1, Math.min(7, Math.round(aiLvl) || 3))] || 1550) : 1600;
   const kFactor = game.matchTarget >= 9 ? 36 : (game.matchTarget >= 5 ? 32 : (game.matchTarget >= 3 ? 28 : 24));
   const expected = 1 / (1 + Math.pow(10, (oppElo - st.elo) / 400));
   eloDelta = Math.round(kFactor * ((won ? 1 : 0) - expected));
   if (won && eloDelta < 2) eloDelta = 2;
   if (!won && eloDelta > -2) eloDelta = -2;
   st.elo = Math.max(800, st.elo + eloDelta);
   if (st.elo > st.peakElo) st.peakElo = st.elo;
  }
 }

 const histTs = bgFormatNowLocal();
 game.statsMyCol = myCol;
 game.statsGameNum = game.matchGames?.[game.matchGames.length - 1]?.gameNum || 1;
 game.statsHistTs = histTs;
 game.statsOppLabel = oppLabel;
 game.statsPr = gamePr;
 game.statsEloDelta = eloDelta;
 game.statsEloAfter = st.elo;
 game.statsLuckAdded = myLuck !== null ? myLuck : 0;
 game.statsLuckRollsAdded = myLuckRolls;
 st.history.unshift({
  ts: histTs,
  mode: modeTag,
  aiLevel: aiLvl,
  opponent: oppLabel,
  won,
  scoreW: Number(game.scores[myCol]) || 0,
  scoreL: Number(game.scores[oppCol]) || 0,
  matchTarget: Number(game.matchTarget) || 1,
  isMatchEnd,
  winType: mult,
  pr: gamePr,
 luck: myLuck,
  eloDelta,
  appVersion: String(document.querySelector('meta[name="application-version"]')?.content || '').trim().slice(0, 20)
 });
 if (st.history.length > 40) st.history.length = 40;
 let matEntryId = '';
 try {
  const matTxt = (game === g && typeof bgBuildMatText === 'function') ? bgBuildMatText() : '';
  if (matTxt && matTxt.includes(' Game ')) {
   const nowD = new Date();
   const pd2 = n => String(n).padStart(2, '0');
   const stamp = `${nowD.getFullYear()}-${pd2(nowD.getMonth()+1)}-${pd2(nowD.getDate())}-${pd2(nowD.getHours())}-${pd2(nowD.getMinutes())}`;
   matEntryId = String(game.matchUid || (Date.now().toString(36) + '-' + bgMakeToken().slice(0, 8))).slice(0, 64);
   const fn = `Backgammon-${game.mode === 'online' ? 'online' : 'offline'}-${stamp}.mat`;
   const lbl = `${game.names.w} vs. ${game.names.b} (${Number(game.scores[myCol]) || 0}:${Number(game.scores[oppCol]) || 0})`;
   if (!Array.isArray(st.matArchive)) st.matArchive = [];
   st.matArchive = st.matArchive.filter(x => x && x.id !== matEntryId);
   st.matArchive.unshift({ id: matEntryId, ts: bgFormatNowLocal(), label: lbl.slice(0, 64), filename: fn.slice(0, 80), mat: matTxt.slice(0, 24000) });
   if (st.matArchive.length > BG_MAT_ARCHIVE_MAX) st.matArchive.length = BG_MAT_ARCHIVE_MAX;
   for (let hi = 1; hi < st.history.length; hi++) { if (st.history[hi]?.matId === matEntryId) delete st.history[hi].matId; }
   if (st.history[0]) st.history[0].matId = matEntryId;
  }
 } catch (_) {}

 bgSaveStats(st);

 const parts = [];
 if (gamePr !== null) parts.push('▤ ' + bgPrBadgeText(gamePr));
 if (myLuck !== null) parts.push('🎲 Luck ' + bgFormatLuck(myLuck));
 if (eloDelta !== 0) parts.push(`Elo: ${st.elo} (${eloDelta > 0 ? '+' : ''}${eloDelta})`);
 game.lastStatsSummary = parts.join(' · ');
}

function bgBuildStatsCSV() {
 const st = bgLoadStats();
 const lines = [
  '# Partygames Backgammon Match-Statistik',
  ['META', 'elo', String(st.elo), 'peakElo', String(st.peakElo), 'gamesPlayed', String(st.gamesPlayed), 'gamesWon', String(st.gamesWon), 'gamesLost', String(st.gamesLost)].map(bgCsvCell).join(';'),
  ['META2', 'matchesPlayed', String(st.matchesPlayed), 'matchesWon', String(st.matchesWon), 'matchesLost', String(st.matchesLost), 'pointsWon', String(st.pointsWon), 'pointsLost', String(st.pointsLost)].map(bgCsvCell).join(';'),
  ['META3', 'gammons', String(st.gammons), 'backgammons', String(st.backgammons), 'streak', String(st.streak), 'bestStreak', String(st.bestStreak), 'evalTurns', String(st.evalTurns), 'evalLossSum', String(st.evalLossSum)].map(bgCsvCell).join(';'),
 ['META4', 'luckSum', String(st.luckSum), 'luckRolls', String(st.luckRolls), 'bestGameLuck', st.bestGameLuck !== null ? String(st.bestGameLuck) : '', 'worstGameLuck', st.worstGameLuck !== null ? String(st.worstGameLuck) : '', 'luckGames', String(st.luckGames)].map(bgCsvCell).join(';')
 ];
 for (let lvl = 1; lvl <= 7; lvl++) {
  const r = st.byAi[String(lvl)];
  lines.push(['AI', String(lvl), String(r.games), String(r.wins), String(r.losses), String(r.gammons), String(r.backgammons), String(r.evalTurns), String(r.evalLossSum)].map(bgCsvCell).join(';'));
 }
 for (const op of Object.values(st.byOpponent)) {
  lines.push(['OPP', op.name, String(op.games), String(op.wins), String(op.losses), String(op.gammons), String(op.backgammons), op.lastPlayed].map(bgCsvCell).join(';'));
 }
 for (const h of st.history) {
  lines.push(['HIST', h.ts, h.mode, String(h.aiLevel), h.opponent, h.won ? '1' : '0', String(h.scoreW), String(h.scoreL), String(h.matchTarget), h.isMatchEnd ? '1' : '0', String(h.winType), h.pr !== null ? String(h.pr) : '', String(h.eloDelta), (h.luck !== null && h.luck !== undefined) ? String(h.luck) : '', h.appVersion || ''].map(bgCsvCell).join(';'));
 }
 return lines.join('\r\n');
}

function bgImportStatsCSVText(text) {
 const rows = bgParseCSVRows(text);
 if (!rows.length || !rows[0][0]?.includes('Backgammon Match-Statistik')) {
  return { ok: false, msg: L('Ungültige Backgammon-Statistik-CSV.', 'Invalid Backgammon statistics CSV.', 'Ungüllige Backgammon-Statistik-CSV.') };
 }
 const st = bgDefaultStats();
 for (let i = 1; i < rows.length; i++) {
  const r = rows[i];
  const k = r[0];
  if (k === 'META') {
   st.elo = Math.max(800, Math.round(Number(r[2]) || 1500));
   st.peakElo = Math.max(st.elo, Math.round(Number(r[4]) || st.elo));
   st.gamesPlayed = Math.max(0, Math.round(Number(r[6]) || 0));
   st.gamesWon = Math.max(0, Math.round(Number(r[8]) || 0));
   st.gamesLost = Math.max(0, Math.round(Number(r[10]) || 0));
  } else if (k === 'META2') {
   st.matchesPlayed = Math.max(0, Math.round(Number(r[2]) || 0));
   st.matchesWon = Math.max(0, Math.round(Number(r[4]) || 0));
   st.matchesLost = Math.max(0, Math.round(Number(r[6]) || 0));
   st.pointsWon = Math.max(0, Math.round(Number(r[8]) || 0));
   st.pointsLost = Math.max(0, Math.round(Number(r[10]) || 0));
  } else if (k === 'META3') {
   st.gammons = Math.max(0, Math.round(Number(r[2]) || 0));
   st.backgammons = Math.max(0, Math.round(Number(r[4]) || 0));
   st.streak = Math.max(0, Math.round(Number(r[6]) || 0));
   st.bestStreak = Math.max(0, Math.round(Number(r[8]) || 0));
   st.evalTurns = Math.max(0, Math.round(Number(r[10]) || 0));
   st.evalLossSum = Math.max(0, Number(r[12]) || 0);
  } else if (k === 'META4') {
   st.luckSum = Number.isFinite(Number(r[2])) ? Math.round(Number(r[2]) * 100) / 100 : 0;
   st.luckRolls = Math.max(0, Math.round(Number(r[4]) || 0));
   st.bestGameLuck = (r[6] !== undefined && r[6] !== '' && Number.isFinite(Number(r[6]))) ? Math.round(Number(r[6]) * 100) / 100 : null;
   st.worstGameLuck = (r[8] !== undefined && r[8] !== '' && Number.isFinite(Number(r[8]))) ? Math.round(Number(r[8]) * 100) / 100 : null;
   if (r[10] !== undefined && r[10] !== '' && Number.isFinite(Number(r[10]))) st.luckGames = Math.max(0, Math.round(Number(r[10])));
  } else if (k === 'AI' && ['1','2','3','4','5','6','7'].includes(r[1])) {
   st.byAi[r[1]] = {
    games: Math.max(0, Math.round(Number(r[2]) || 0)),
    wins: Math.max(0, Math.round(Number(r[3]) || 0)),
    losses: Math.max(0, Math.round(Number(r[4]) || 0)),
    gammons: Math.max(0, Math.round(Number(r[5]) || 0)),
    backgammons: Math.max(0, Math.round(Number(r[6]) || 0)),
    evalTurns: Math.max(0, Math.round(Number(r[7]) || 0)),
    evalLossSum: Math.max(0, Number(r[8]) || 0)
   };
  } else if (k === 'OPP' && r[1]) {
   const name = String(r[1]).slice(0, 32);
   st.byOpponent[name.toLowerCase()] = {
    name,
    games: Math.max(0, Math.round(Number(r[2]) || 0)),
    wins: Math.max(0, Math.round(Number(r[3]) || 0)),
    losses: Math.max(0, Math.round(Number(r[4]) || 0)),
    gammons: Math.max(0, Math.round(Number(r[5]) || 0)),
    backgammons: Math.max(0, Math.round(Number(r[6]) || 0)),
    lastPlayed: String(r[7] || '')
   };
  } else if (k === 'HIST' && st.history.length < 40) {
   st.history.push({
    ts: String(r[1] || ''),
    mode: String(r[2] || 'ai'),
    aiLevel: Math.max(0, Math.min(7, Math.round(Number(r[3]) || 0))),
    opponent: String(r[4] || '').slice(0, 32),
    won: r[5] === '1',
    scoreW: Math.max(0, Math.round(Number(r[6]) || 0)),
    scoreL: Math.max(0, Math.round(Number(r[7]) || 0)),
    matchTarget: Math.max(1, Math.round(Number(r[8]) || 1)),
    isMatchEnd: r[9] !== '0',
    winType: [1,2,3].includes(Number(r[10])) ? Number(r[10]) : 1,
    pr: r[11] !== '' && Number.isFinite(Number(r[11])) ? Math.round(Number(r[11]) * 10) / 10 : null,
    eloDelta: Math.round(Number(r[12]) || 0),
   luck: (r[13] !== undefined && r[13] !== '' && Number.isFinite(Number(r[13]))) ? Math.round(Number(r[13]) * 100) / 100 : null,
    appVersion: (typeof r[14] === 'string' && r[14].trim()) ? r[14].trim().slice(0, 20) : ''
   });
  }
 }
 if (st.luckRolls > 0 && !st.luckGames) {
  const hc = st.history.filter(h => h && h.luck !== null && h.luck !== undefined).length;
  st.luckGames = Math.max(1, hc);
 }
 bgSaveStats(st);
 return { ok: true, msg: L('Match-Statistik erfolgreich geladen.', 'Match statistics loaded.', 'Match-Statistik spiekert.') };
}

async function bgDownloadMatArchiveItem(matId) {
 const st = bgLoadStats();
 const item = (st.matArchive || []).find(x => x && x.id === matId);
 if (!item || !item.mat) return;
 const blob = new Blob([item.mat], { type: 'text/plain;charset=utf-8' });
 const filename = item.filename || 'Backgammon-Match.mat';
 let shared = false;
 try {
  const file = new File([blob], filename, { type: 'text/plain' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
   await navigator.share({ title: filename, files: [file] });
   shared = true;
  }
 } catch (e) { if (e && e.name === 'AbortError') return; }
 if (!shared) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
 }
 bgStatsFeedback = L('.mat-Datei heruntergeladen ✓', '.mat file downloaded ✓', '.mat-Datei daalladen ✓');
 bgRenderStatsModal();
}
function bgRenderStatsModal() {
 const dlg = document.getElementById('bg-stats-modal');
 const box = document.getElementById('bg-stats-content');
 const titleEl = document.getElementById('bg-stats-title');
 const closeBtn = document.getElementById('bg-stats-close');
 if (!dlg || !box) return;
 if (titleEl) titleEl.textContent = '▤ ' + L('Backgammon – Match-Statistik', 'Backgammon — Match Statistics', 'Backgammon – Match-Statistik');
 if (closeBtn) closeBtn.textContent = L('Schließen', 'Close', 'Tomaken');

 const st = bgLoadStats();
 const winPct = st.gamesPlayed > 0 ? ((st.gamesWon / st.gamesPlayed) * 100).toFixed(1) : '0.0';
 const avgPr = bgCalcPr(st.evalLossSum, st.evalTurns);
 const prLine = avgPr !== null ? bgPrBadgeText(avgPr) : L('Noch keine Züge bewertet', 'No turns evaluated yet', 'Noch keene Töög bewertet');

 let aiRowsHtml = '';
 for (let lvl = 1; lvl <= 7; lvl++) {
  const r = st.byAi[String(lvl)];
  const pct = r.games > 0 ? Math.round((r.wins / r.games) * 100) + ' %' : '—';
  const rPr = bgCalcPr(r.evalLossSum, r.evalTurns);
  aiRowsHtml += `<tr>`
   + `<td><strong>${lvl} · ${esc(bgAiShortLabel(lvl))}</strong></td>`
   + `<td>${r.games}</td>`
   + `<td>${r.wins} / ${r.losses}</td>`
   + `<td>${pct}</td>`
   + `<td>${r.gammons + r.backgammons}</td>`
   + `<td>${rPr !== null ? rPr.toFixed(1) : '—'}</td>`
   + `</tr>`;
 }

 const oppList = Object.values(st.byOpponent).sort((a, b) => b.games - a.games);
 let oppSectionHtml = '';
 if (oppList.length) {
  const oppRows = oppList.map(op => {
   const pct = op.games > 0 ? Math.round((op.wins / op.games) * 100) + ' %' : '—';
   return `<tr><td><strong>${esc(op.name)}</strong></td><td>${op.games}</td><td>${op.wins} / ${op.losses}</td><td>${pct}</td><td>${op.gammons + op.backgammons}</td><td>${esc(op.lastPlayed)}</td></tr>`;
  }).join('');
  oppSectionHtml = `<h3>🤝 ${esc(L('Bilanz gegen Freunde (Offline & Online)', 'Head-to-Head vs. Friends', 'Bilanz gegen Frünnen'))}</h3>`
   + `<div class="bg-stats-table-wrap"><table class="bg-stats-table"><thead><tr>`
   + `<th>${esc(L('Gegner', 'Opponent', 'Gegner'))}</th>`
   + `<th>${esc(L('Spiele', 'Games', 'Spölen'))}</th>`
   + `<th>${esc(L('S / N', 'W / L', 'W / V'))}</th>`
   + `<th>${esc(L('Quote', 'Win %', 'Quote'))}</th>`
   + `<th>Gammon</th>`
   + `<th>${esc(L('Zuletzt', 'Last', 'Toletzt'))}</th>`
   + `</tr></thead><tbody>${oppRows}</tbody></table></div>`;
 }

 let histHtml = '';
 if (st.history.length) {
  histHtml = `<div class="bg-hist-list">` + st.history.map(h => {
   const badge = h.won
    ? `<span class="bg-hist-badge win">${esc(L('Sieg', 'Win', 'Wunnen'))}${h.winType === 3 ? ' ×3' : (h.winType === 2 ? ' ×2' : '')}</span>`
    : `<span class="bg-hist-badge loss">${esc(L('Niederlage', 'Loss', 'Verloren'))}${h.winType === 3 ? ' ×3' : (h.winType === 2 ? ' ×2' : '')}</span>`;
   const metaParts = [h.ts];
   if (h.matchTarget > 1) metaParts.push(`${h.scoreW}:${h.scoreL} (bis ${h.matchTarget})`);
   if (h.pr !== null) metaParts.push(`PR ${h.pr.toFixed(1)}`);
   if (h.luck !== null && h.luck !== undefined) metaParts.push(`Luck ${bgFormatLuck(h.luck)}`);
   if (h.eloDelta !== 0) metaParts.push(`Elo ${h.eloDelta > 0 ? '+' : ''}${h.eloDelta}`);
   if (h.appVersion) metaParts.push(`v${h.appVersion}`);
   const hasMat = !!(h.matId && Array.isArray(st.matArchive) && st.matArchive.some(x => x && x.id === h.matId));
  const matBtn = hasMat ? `<button type="button" data-bg-mat-dl="${esc(h.matId)}" style="min-height:28px;padding:2px 8px;font-size:11px;white-space:nowrap" title="${esc(L('Match als .mat herunterladen', 'Download match as .mat', 'Match as .mat daalladen'))}">⤓ .mat</button>` : '';
  return `<div class="bg-hist-item"><div><strong>${esc(h.opponent)}</strong><div style="font-size:11px;opacity:.82;margin-top:2px">${esc(metaParts.join(' · '))}</div></div><div style="display:flex;align-items:center;flex-wrap:wrap;justify-content:flex-end;gap:4px">${badge}${matBtn}</div></div>`;
  }).join('') + `</div>`;
 } else {
  histHtml = `<p style="opacity:.82;font-size:13px">${esc(L('Noch keine abgeschlossenen Partien erfasst. Spiele eine Partie, um deine Statistik aufzubauen!', 'No finished games recorded yet. Finish a game to start tracking your stats!', 'Noch keene afslaten Partien spiekert.'))}</p>`;
 }

 box.innerHTML = (bgStatsFeedback ? `<p style="margin:10px 0 0;padding:8px 10px;border-radius:10px;background:rgba(251,191,36,.16);border:1px solid #fbbf24;color:#fde68a;font-weight:700;font-size:12.5px">${esc(bgStatsFeedback)}</p>` : '')
  + `<div class="bg-stats-kpis">`
  + `<div class="bg-stat-card"><div class="bg-stat-lbl">Elo-Rating</div><div class="bg-stat-val">${st.elo}</div><div class="bg-stat-sub">${esc(L('Rekord: ', 'Peak: ', 'Rekord: ') + st.peakElo)}</div></div>`
  + `<div class="bg-stat-card"><div class="bg-stat-lbl">${esc(L('Spiele & Quote', 'Games & Win %', 'Spölen & Quote'))}</div><div class="bg-stat-val">${winPct} %</div><div class="bg-stat-sub">${st.gamesWon} ${esc(L('Siege', 'Wins', 'Wunnen'))} · ${st.gamesLost} ${esc(L('Nied.', 'Losses', 'Verl.'))}</div></div>`
  + `<div class="bg-stat-card"><div class="bg-stat-lbl">${esc(L('Ø Fehlerquote', 'Avg Error Rate', 'Ø Fehlerquote'))}</div><div class="bg-stat-val">${avgPr !== null ? 'PR ' + avgPr.toFixed(1) : '—'}</div><div class="bg-stat-sub">${esc(prLine)}</div></div>`
  + `<div class="bg-stat-card"><div class="bg-stat-lbl">${esc(L('Matches', 'Matches', 'Matches'))}</div><div class="bg-stat-val">${st.matchesWon} / ${st.matchesPlayed}</div><div class="bg-stat-sub">${esc(L('Punkte: ', 'Points: ', 'Punkte: ') + '+' + st.pointsWon + ' / -' + st.pointsLost)}</div></div>`
  + `<div class="bg-stat-card"><div class="bg-stat-lbl">Gammons</div><div class="bg-stat-val">${st.gammons} ×2</div><div class="bg-stat-sub">Backgammons: ${st.backgammons} ×3</div></div>`
  + `<div class="bg-stat-card"><div class="bg-stat-lbl">${esc(L('Siegesserie', 'Win Streak', 'Win-Reeg'))}</div><div class="bg-stat-val">${st.streak}</div><div class="bg-stat-sub">${esc(L('Rekord: ', 'Best: ', 'Rekord: ') + st.bestStreak)}</div></div>`
  + `<div class="bg-stat-card"><div class="bg-stat-lbl">${esc(L('Würfelglück (Luck)', 'Dice Luck', 'Wörpelglück'))}</div><div class="bg-stat-val">${st.luckRolls > 0 ? esc(bgFormatLuck(st.luckSum)) : '—'}</div><div class="bg-stat-sub">${st.luckRolls > 0 ? esc(L('Ø/Spiel: ', 'Avg/game: ', 'Ø/Spöl: ') + bgFormatLuck(st.luckSum / Math.max(1, st.luckGames || st.gamesPlayed || 1)) + (st.bestGameLuck !== null ? ' · ' + bgFormatLuck(st.worstGameLuck) + '..' + bgFormatLuck(st.bestGameLuck) : '')) : esc(L('Noch keine Würfe', 'No rolls yet', 'Noch keene Wörp'))}</div></div>`
  + `</div>`
  + `<h3>🤖 ${esc(L('Bilanz nach KI-Stufe (1–7)', 'Record by AI Level (1–7)', 'Bilanz na KI-Stufe (1–7)'))}</h3>`
  + `<div class="bg-stats-table-wrap"><table class="bg-stats-table"><thead><tr>`
  + `<th>${esc(L('Stufe', 'Level', 'Stufe'))}</th>`
  + `<th>${esc(L('Spiele', 'Games', 'Spölen'))}</th>`
  + `<th>${esc(L('S / N', 'W / L', 'W / V'))}</th>`
  + `<th>${esc(L('Quote', 'Win %', 'Quote'))}</th>`
  + `<th>Gammon</th>`
  + `<th>Ø PR</th>`
  + `</tr></thead><tbody>${aiRowsHtml}</tbody></table></div>`
  + oppSectionHtml
  + `<h3>📜 ${esc(L('Letzte Partien', 'Recent Games', 'Letzte Partien'))}</h3>`
  + histHtml
  + `<div class="bg-stats-footer">`
  + `<button type="button" id="bg-stats-export-btn">⤓ ${esc(L('Statistik-CSV speichern', 'Export Stats CSV', 'Statistik-CSV spiekern'))}</button>`
  + `<button type="button" id="bg-stats-import-btn">📂 ${esc(L('Statistik-CSV laden', 'Import Stats CSV', 'Statistik-CSV laden'))}</button>`
  + `<button type="button" class="bg-danger" id="bg-stats-reset-btn">🗑️ ${esc(L('Backgammon zurücksetzen', 'Reset Backgammon', 'Backgammon trüggsetten'))}</button>`
  + `<button type="button" id="bg-stats-reset-all-btn">🧹 ${esc(L('Alle zurücksetzen', 'Reset all', 'All trüggsetten'))}</button>`
  + `</div>`;
}

window.bgOpenStatsModal = bgOpenStatsModal;
function bgOpenStatsModal() {
 const dlg = document.getElementById('bg-stats-modal');
 if (!dlg) return;
 bgStatsFeedback = '';
 bgRenderStatsModal();
 if (!dlg.open) dlg.showModal();
}

function bgCloseStatsModal() {
 const dlg = document.getElementById('bg-stats-modal');
 if (dlg && dlg.open) dlg.close();
}

bgLoadCfg();

function bgClearAiTimer() {
 if (aiTimer) { clearTimeout(aiTimer); aiTimer = null; }
 if (autoRollTimer) { clearTimeout(autoRollTimer); autoRollTimer = null; }
 window.PartygamesBackgammonAI?.cancelAsync?.();
 aiThinking = false;
}
function bgFormatClock(sec) {
 const s = Math.max(0, Math.ceil(Number(sec) || 0));
 const m = Math.floor(s / 60);
 const r = s % 60;
 return m + ':' + String(r).padStart(2, '0');
}
function bgMaybeAutoRoll() {
 if (autoRollTimer) { clearTimeout(autoRollTimer); autoRollTimer = null; }
 if (!cfgAutoRoll || !g || g.mode === 'tutorial' || g.phase !== 'roll') return;
 if (!bgCanActNow()) return;
 // If doubling cube is on and player may offer a double, let player decide manually
 if (bgCanOfferDoubleNow()) return;
 const expectedTurn = g.turnId;
 autoRollTimer = setTimeout(() => {
  autoRollTimer = null;
  if (!g || g.phase !== 'roll' || g.turnId !== expectedTurn || !bgCanActNow()) return;
  if (g.mode === 'online' && !bgOnline.isHost) {
   bgSendToHost({ type: 'BG_ACT', protocol: BG_PROTOCOL, action: 'roll' });
  } else {
   bgDoRoll();
  }
 }, cfgMoveSpeed === 'fast' ? 160 : 420);
}
function bgMaybeAutoSkipNoMoves() {
 if (!cfgAutoRoll || !cfgAutoSkipNoMoves || !g || g.mode === 'tutorial' || g.phase !== 'move' || !g.noMoves) return;
 if (!bgCanActNow() || bgIsAiTurn()) return;
 if (autoRollTimer) { clearTimeout(autoRollTimer); autoRollTimer = null; }
 const expectedTurn = g.turnId;
 const myCol = g.turn;
 autoRollTimer = setTimeout(() => {
  autoRollTimer = null;
  if (!g || g.phase !== 'move' || !g.noMoves || g.turnId !== expectedTurn || g.turn !== myCol || !bgCanActNow() || !cfgAutoRoll || !cfgAutoSkipNoMoves) return;
  if (g.mode === 'online' && !bgOnline.isHost) {
   if (!bgSendToHost({ type: 'BG_ACT', protocol: BG_PROTOCOL, action: 'commitMoves', steps: [] })) bgHandleSendFail(L('Zug', 'move', 'Toog'));
   bgRender();
  } else {
   bgCommitTurn();
  }
 }, cfgMoveSpeed === 'fast' ? 380 : 900);
}
function bgMaybeAutoBearOff() {
 if (!g || g.mode === 'tutorial' || g.phase !== 'move') return;
 if (!bgCanActNow() || bgIsAiTurn()) return;
 if (!bgCanBearOff(g, g.turn)) return;
 const legalTurns = bgComputeLegalTurns(g, g.turn, g.remDice);
 if (legalTurns.length !== 1) return;
 const seq = legalTurns[0].moves;
 if (!seq.length || !seq.every(s => s.to === 'off')) return;
 const expectedTurn = g.turnId;
 const myCol = g.turn;
 if (autoRollTimer) { clearTimeout(autoRollTimer); autoRollTimer = null; }
 autoRollTimer = setTimeout(() => {
  autoRollTimer = null;
  if (!g || g.phase !== 'move' || g.turnId !== expectedTurn || g.turn !== myCol || !bgCanActNow()) return;
  for (const step of seq) {
   const next = bgApplyStep(g, g.turn, step);
   g.points = next.points; g.bar = next.bar; g.off = next.off;
   const di = g.remDice.indexOf(step.die);
   if (di >= 0) g.remDice.splice(di, 1);
   g.usedDice.push(step.die);
   pendingSteps.push(step);
  }
  selectedFrom = null;
  buzz(20);
  if (g.mode === 'online' && !bgOnline.isHost) {
   bgSendToHost({ type: 'BG_ACT', protocol: BG_PROTOCOL, action: 'commitMoves', steps: pendingSteps });
   bgRender();
  } else {
   bgCommitTurn();
  }
 }, cfgMoveSpeed === 'fast' ? 150 : 380);
}
function bgSwapDice() {
 if (!g || g.phase !== 'move' || g.noMoves || !bgCanActNow()) return;
 if (g.remDice.length < 2) return;
 // Only swap if at least two distinct values remain
 if (g.remDice.every(d => d === g.remDice[0])) return;
 const first = g.remDice.shift();
 g.remDice.push(first);
 // Also reflect swapped order in g.dice for the remaining unused dice
 g.dice = g.remDice.concat(g.usedDice);
 buzz(10);
 bgRender();
}
function bgCelebrateWin() {
 if (!window.PartygamesCelebration || !g) return;
 const wName = g.winner === 'w' ? g.names.w : (g.winner === 'b' ? g.names.b : '');
 const tag = g.winType === 3 ? ' · Backgammon ×3' : (g.winType === 2 ? ' · Gammon ×2' : '');
 window.PartygamesCelebration.celebrate(app, ['🎲', '★', '🏆'], {
  kicker: (g.phase === 'match-over' ? L('MATCH-SIEGER', 'MATCH WINNER', 'MATCH-WINNER') : L('SPIELSIEGER', 'GAME WINNER', 'SPÖLWINNER')) + tag,
  title: wName || L('Gewonnen!', 'Winner!', 'Wunnen!')
 });
}
function bgStopCelebration() {
 if (window.PartygamesCelebration) window.PartygamesCelebration.stop();
}
async function bgSetLandscape(enable) {
 bgLandscapeMode = !!enable;
 app.classList.toggle('bg-landscape', bgLandscapeMode);
 bgUpdateOrientBtn();
 if (window.PartygamesOrientation) {
  await window.PartygamesOrientation.setLandscapeAllowed(bgLandscapeMode);
 }
}
function bgUpdateOrientBtn() {
 const ob = document.getElementById('bg-orient-btn');
 if (!ob) return;
 const showBtn = !!(g || bgMode === 'tutorial');
 ob.hidden = !showBtn;
 ob.textContent = bgLandscapeMode
  ? L('📱 Hoch', '📱 Port.', '📱 Hooch')
  : L('📱 Quer', '📱 Land.', '📱 Dweer');
 ob.title = bgLandscapeMode
  ? L('Zurück ins Hochformat', 'Switch back to portrait', 'Trügg in’t Hoochformat')
  : L('In Querformat wechseln', 'Switch to landscape', 'In’t Dweerformat wesseln');
 ob.classList.toggle('bg-primary', bgLandscapeMode);
}
function bgFormatElo(val) {
 const s = String(val);
 return window.gameLanguage === 'en' ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
function bgAiLevelText(lvl) {
 const n = Math.max(1, Math.min(7, Math.round(Number(lvl)) || 3));
 const m = BG_AI_META[n];
 return L('Stufe ', 'Level ', 'Stufe ') + n + ' · ' + L(m.de, m.en, m.pd) + ' (~' + bgFormatElo(BG_AI_ELOS[n]) + ' Elo)';
}
function bgAiShortLabel(lvl) {
 const n = Math.max(1, Math.min(7, Math.round(Number(lvl)) || 3));
 return L('Stufe ', 'Lvl ', 'Stufe ') + n;
}

function bgMakeNewGame({ mode, names, aiColor = null, aiLevel = 3, matchTarget = 1, useCube = false, useJacoby = false, useBeaver = false, timeLimitSec = 0, scores = { w: 0, b: 0 }, turn = 'w', turnId = 1, crawfordPlayed = false }) {
 const tl = [0,60,180,300].includes(Number(timeLimitSec)) ? Number(timeLimitSec) : 0;
 return {
  mode,
  names: { w: String(names?.w || 'Weiß').slice(0, 24), b: String(names?.b || 'Schwarz').slice(0, 24) },
  points: bgStartPoints(),
  bar: { w: 0, b: 0 },
  off: { w: 0, b: 0 },
  turn,
  phase: 'roll',
  dice: [],
  remDice: [],
  usedDice: [],
  noMoves: false,
  scores: { w: Number(scores?.w) || 0, b: Number(scores?.b) || 0 },
  matchTarget: [1,3,5,7,9,11].includes(Number(matchTarget)) ? Number(matchTarget) : 1,
  useCube: !!useCube,
  useJacoby: !!useCube && Number(matchTarget) === 1 && !!useJacoby,
  useBeaver: !!useCube && !!useBeaver,
  openingPending: mode !== 'tutorial',
  crawfordPlayed,
  crawfordGame: Number(matchTarget) > 1 && !crawfordPlayed &&
   [scores.w, scores.b].some(score => Number(score) === Number(matchTarget) - 1),
  timeLimitSec: mode === 'tutorial' ? 0 : tl,
  clocks: { w: tl, b: tl },
  delaySec: tl > 0 ? 10 : 0,
  clockKey: '',
  cubeVal: 1,
  cubeOwner: null,
  doubleOfferBy: null,
  beavered: false,
  resignOfferBy: null,
  resignOfferMult: 0,
  resignPrevPhase: 'roll',
  lastNotice: '',
  lastMoveSummary: null,
  moveHistory: [],
  winner: null,
  winType: 1,
  diagLog: [],
  aiColor: (mode === 'local' || mode === 'practice') ? aiColor : null,
  aiLevel: (mode === 'local' || mode === 'practice') ? aiLevel : 3,
  evalTurns: 0,
  evalLossSum: 0,
  gameLuckTotals: { w: 0, b: 0 },
  gameLuckCount: { w: 0, b: 0 },
  statsRecorded: false,
  statsMyCol: '',
  statsGameNum: 0,
  statsHistTs: '',
  statsOppLabel: '',
  statsPr: null,
  statsEloDelta: 0,
  statsEloAfter: 1500,
  statsLuckAdded: 0,
  statsLuckRollsAdded: 0,
  lastStatsSummary: '',
  matchUid: Date.now().toString(36) + '-' + bgMakeToken().slice(0, 8),
  matchGames: mode === 'tutorial' ? [] : [{ gameNum: 1, scoresBefore: { w: Number(scores?.w) || 0, b: Number(scores?.b) || 0 }, events: [], winner: null, winPts: 0, resigned: false, resignedBy: null }],
  reviewLog: { luckTotals: { w: 0, b: 0 }, luckCount: { w: 0, b: 0 }, topLucky: [], topUnlucky: [], mistakes: [], cubeMistakes: [] },
  turnId
 };
}

function bgIsAiTurn() {
 if (!g || (g.mode !== 'local' && g.mode !== 'practice') || !g.aiColor) return false;
 if (g.phase === 'double-offer') return g.doubleOfferBy !== g.aiColor;
 if (g.phase === 'resign-offer') return g.resignOfferBy !== g.aiColor;
 return (g.phase === 'roll' || g.phase === 'move') && g.turn === g.aiColor;
}

function bgCanActNow() {
 if (!g || aiThinking) return false;
 if (g.mode === 'tutorial') return !tutSolved;
 if (g.mode === 'online') {
  if (!bgOnline) return false;
  if (g.phase === 'double-offer') return g.doubleOfferBy !== bgOnline.myColor;
  if (g.phase === 'resign-offer') return g.resignOfferBy !== bgOnline.myColor;
  return (g.phase === 'roll' || g.phase === 'move') && g.turn === bgOnline.myColor;
 }
 if (bgIsAiTurn()) return false;
 return g.phase === 'roll' || g.phase === 'move' || g.phase === 'double-offer' || g.phase === 'resign-offer';
}

function bgCanBeaverNow() {
 if (!g || !g.useCube || !g.useBeaver || g.phase !== 'double-offer' || g.beavered || g.crawfordGame) return false;
 if (g.cubeVal * 4 > 64) return false;
 if (g.matchTarget > 1 && g.scores[g.doubleOfferBy] + g.cubeVal * 2 >= g.matchTarget) return false;
 return true;
}
function bgCanOfferDoubleNow() {
 if (!g || !g.useCube || g.phase !== 'roll' || g.cubeVal >= 64) return false;
 if (g.openingPending || g.crawfordGame || (g.matchTarget > 1 && g.scores[g.turn] + g.cubeVal >= g.matchTarget)) return false;
 if (g.cubeOwner && g.cubeOwner !== g.turn) return false;
 return true;
}

// ============================================================================
// Core Turn Actions
// ============================================================================
function bgDoRoll(skipBroadcast = false) {
 if (!g || g.phase !== 'roll') return;
 if (!skipBroadcast && !g.openingPending) bgMaybeRecordMissedDouble();
 let d1 = bgRollDie(), d2 = bgRollDie();
 const opening = g.openingPending;
 if (opening) {
  while (d1 === d2) { d1 = bgRollDie(); d2 = bgRollDie(); }
  g.turn = d1 > d2 ? 'w' : 'b';
  g.openingPending = false;
 }
 const full = d1 === d2 ? [d1, d1, d1, d1] : [d1, d2];
 g.dice = full.slice();
 g.remDice = full.slice();
 g.usedDice = [];
 g.lastNotice = opening ? L('Eröffnungswurf: Weiß ', 'Opening roll: White ', 'Eerste Worp: Witt ') + d1 + L(' · Schwarz ', ' · Black ', ' · Swatt ') + d2 : '';
 selectedFrom = null;
 pendingSteps = [];
 turnBackup = bgCloneBoardState(g);

 bgScheduleRollLuck(turnBackup, g.turn, d1, d2, opening);
 const turns = bgComputeLegalTurns(g, g.turn, g.remDice);
 if (!Array.isArray(g.diagLog)) g.diagLog = [];
 g.diagLog.push({
  kind: 'roll',
  n: g.diagLog.filter(x => x.kind === 'roll').length + 1,
  col: g.turn,
  who: g.turn === 'w' ? g.names.w : g.names.b,
  d1, d2,
  isDouble: d1 === d2,
  legalCount: turns.length
 });
 if (g.diagLog.length > 260) g.diagLog.splice(0, g.diagLog.length - 260);
 if (!turns.length) {
  const who = g.turn === 'w' ? g.names.w : g.names.b;
  bgRecordTurnSteps(g.turn, [d1, d2], []);
  bgRecordMatEvent({ kind: 'roll', col: g.turn, d1, d2, steps: [] });
  g.lastNotice = who + L(' würfelt ', ' rolls ', ' wörpelt ') + d1 + '–' + d2 + L(' – kein Zug möglich.', ' — no legal move.', ' – keen Toog mööglich.');
  g.phase = 'move';
  g.noMoves = true;
  g.turnId++; if (g.timeLimitSec > 0) { g.delaySec = 10; g.clockKey = g.turnId + ':' + g.turn; }
  turnBackup = null;
  buzz(18); bgPlaySfx('roll');
 } else {
  g.phase = 'move';
  g.noMoves = false;
  g.turnId++; if (g.timeLimitSec > 0) { g.delaySec = 10; g.clockKey = g.turnId + ':' + g.turn; }
  buzz(22); bgPlaySfx('roll');
 }
 coachHintStep = null;
 coachHintUsed = false;
 diceRollAnim = true;
 if (diceRollAnimTimer) clearTimeout(diceRollAnimTimer);
 diceRollAnimTimer = setTimeout(() => { diceRollAnim = false; }, cfgMoveSpeed === 'fast' ? 200 : 480);

 if (!skipBroadcast && g.mode === 'online' && bgOnline?.isHost) bgBroadcastState();
 bgRender();
 if (bgIsAiTurn()) bgScheduleAiTurn();
 else if (g.phase === 'move') { if (g.noMoves) bgMaybeAutoSkipNoMoves(); else bgMaybeAutoBearOff(); }
 else bgMaybeAutoRoll();
}

function bgFinishGame(winnerCol, mult, reasonNotice = '', meta = null) {
 g.winner = winnerCol;
 g.winType = mult;
 const ptsWon = g.cubeVal * mult;
 const curMat = bgEnsureMatchData(g);
 if (curMat && !curMat.winner) {
  curMat.winner = winnerCol;
  curMat.winPts = ptsWon;
  if (meta?.resigned) { curMat.resigned = true; curMat.resignedBy = meta.resignedBy || bgOppCol(winnerCol); }
 }
 g.scores[winnerCol] += ptsWon;
 const wName = winnerCol === 'w' ? g.names.w : g.names.b;
 const tag = mult === 3 ? ' (Backgammon ×3!)' : (mult === 2 ? ' (Gammon ×2!)' : '');
 g.lastNotice = reasonNotice || (wName + L(' gewinnt ', ' wins ', ' winnt ') + '+' + ptsWon + tag);
 g.phase = g.scores[winnerCol] >= g.matchTarget ? 'match-over' : 'game-over';
 g.remDice = [];
 selectedFrom = null;
 turnBackup = null;
 pendingSteps = [];
 bgLastLanded = { pt: -1, ts: 0 };
 bgCloseResignModal();
 buzz([45, 50, 75]);
 bgRecordFinishedGame(g);
 bgCelebrateWin();
}

function bgFormatMoveSeq(moves) {
 if (!Array.isArray(moves) || !moves.length) return '';
 const lbl = p => p === 'bar' ? 'Bar' : (p === 'off' ? 'Off' : String(p + 1));
 return moves.map(m => `${lbl(m.from)}→${lbl(m.to)}${m.hit ? '*' : ''}`).join(', ');
}

function bgSanitizeStepList(steps) {
 if (!Array.isArray(steps)) return [];
 return steps.slice(0, 4).map(s => ({
  from: s.from === 'bar' ? 'bar' : Number(s.from),
  to: s.to === 'off' ? 'off' : Number(s.to),
  die: Number(s.die) || 0,
  hit: !!s.hit
 }));
}

function bgRecordTurnSteps(col, diceArr, steps) {
 if (!g) return;
 const cleanSteps = bgSanitizeStepList(steps);
 const who = col === 'w' ? g.names.w : g.names.b;
 const diceText = Array.isArray(diceArr) && diceArr.length ? diceArr.slice(0, 2).join('–') : '';
 const seqText = cleanSteps.length ? bgFormatMoveSeq(cleanSteps) : L('kein Zug', 'no move', 'keen Toog');
 const hitCount = cleanSteps.filter(s => s.hit).length;
 const offCount = cleanSteps.filter(s => s.to === 'off').length;
 const extras = [];
 if (hitCount > 0) extras.push(hitCount > 1 ? `${hitCount}× ${L('Schlag', 'hit', 'Slag')}` : L('Schlag', 'hit', 'Slag'));
 if (offCount > 0) extras.push(offCount > 1 ? `${offCount}× ${L('raus', 'off', 'ruut')}` : L('raus', 'off', 'ruut'));
 const suffix = extras.length ? ` (${extras.join(', ')})` : '';
 const entry = {
  turnId: g.turnId || 1,
  col,
  who,
  dice: diceText,
  steps: cleanSteps,
  text: `${who}${diceText ? ' (' + diceText + ')' : ''}: ${seqText}${suffix}`
 };
 g.lastMoveSummary = entry;
 if (!Array.isArray(g.moveHistory)) g.moveHistory = [];
 g.moveHistory.push(entry);
 if (g.moveHistory.length > 4) g.moveHistory.splice(0, g.moveHistory.length - 4);
 if (cleanSteps.length) {
  g.lastNotice = entry.text;
 }
}
function bgEvaluatePracticeTurn(beforeSt, afterSt, col, diceRolled, precomputed = null, followedHint = false) {
 if (!window.PartygamesBackgammonAI?.evaluateTurn || !beforeSt || !diceRolled?.length) return;
 const legalTurns = precomputed?.legalTurns || bgComputeLegalTurns(beforeSt, col, diceRolled);
 if (legalTurns.length <= 1) {
  coachFeedback = {
   cls: 'good',
   title: '✅ ' + L('Zwangszug gespielt', 'Forced move played', 'Twangstoog spölt'),
   text: L('In dieser Stellung gab es nur diese eine legale Zugfolge.', 'There was only one legal move sequence in this position.', 'In disse Stellung geev dat blots disse eene legale Toogfolge.')
  };
  coachHintUsed = false;
  return;
 }
 const res = window.PartygamesBackgammonAI.evaluateTurn(afterSt, bgSideNum(col), legalTurns, beforeSt);
 if (!res) return;
 const bestStr = bgFormatMoveSeq(res.bestMoves);
 if (followedHint) {
  coachFeedback = {
   cls: 'good',
   title: '💡 ' + L('Tipp umgesetzt!', 'Hint followed!', 'Tipp ümsett!'),
   text: L('Du hast den vorgeschlagenen Coach-Zug gespielt.', 'You played the suggested coach move.', 'Du hest den vörslagen Coach-Toog spölt.')
  };
  coachHintUsed = false;
  return;
 }
 coachHintUsed = false;
 if (res.rank === 1 || res.loss <= 3) {
  coachFeedback = {
   cls: 'good',
   title: '🌟 ' + L('Starker Zug!', 'Strong move!', 'Starken Toog!'),
   text: L('Das war der beste Zug in dieser Stellung.', 'That was the strongest move in this position.', 'Dat weer de beste Toog in disse Stellung.')
  };
 } else if (res.loss <= 14) {
  coachFeedback = {
   cls: 'good',
   title: '✅ ' + L('Guter Zug', 'Good move', 'Gooden Toog'),
   text: L('Knappe Alternative war: ', 'Close alternative: ', 'Knappe Alternative weer: ') + bestStr
  };
 } else if (res.loss <= 32) {
  coachFeedback = {
   cls: 'inacc',
   title: '🟡 ' + L('Ungenauigkeit', 'Inaccuracy', 'Ungenauigkeit'),
   text: L('Besser war: ', 'Better was: ', 'Beter weer: ') + bestStr
  };
 } else if (res.loss <= 65) {
  coachFeedback = {
   cls: 'mistake',
   title: '🟠 ' + L('Fehler', 'Mistake', 'Fehler'),
   text: L('Deutlich stärker war: ', 'Noticeably stronger was: ', 'Düütlich stärker weer: ') + bestStr
  };
 } else {
  coachFeedback = {
   cls: 'blunder',
   title: '🔴 ' + L('Grober Patzer!', 'Blunder!', 'Groven Patzer!'),
   text: L('Viel besser war: ', 'Much better was: ', 'Veel beter weer: ') + bestStr
  };
 }
}
function bgRequestPracticeHint() {
 if (!g || g.mode !== 'practice' || g.phase !== 'move' || !bgCanActNow()) return;
 if (!window.PartygamesBackgammonAI?.getHintTurn) return;
 const legalTurns = bgComputeLegalTurns(g, g.turn, g.remDice);
 const bestMoves = window.PartygamesBackgammonAI.getHintTurn(g, bgSideNum(g.turn), legalTurns);
 if (!bestMoves || !bestMoves.length) return;
 const first = bestMoves[0];
 const seqText = bgFormatMoveSeq(bestMoves);
 coachHintStep = { from: first.from, to: first.to, seqText, seqKey: bestMoves.map(m => `${m.from}>${m.to}:${m.die}`).join('|') };
 coachHintUsed = false;
 coachFeedback = {
  cls: 'good',
  title: '💡 ' + L('Tipp vorab', 'Pre-move hint', 'Tipp vöraf'),
  text: L('Empfohlene Zugfolge: ', 'Recommended sequence: ', 'Anradene Toogfolge: ') + seqText
 };
 bgRender();
}

function bgCommitTurn(skipBroadcast = false) {
 if (!g || g.phase !== 'move') return;
 if (autoRollTimer) { clearTimeout(autoRollTimer); autoRollTimer = null; }
 if (g.mode !== 'tutorial' && turnBackup && !g.noMoves) {
  const afterSnap = bgCloneBoardState(g);
  const tracked = bgTrackHumanTurnQuality(turnBackup, afterSnap, g.turn, g.dice);
  let revRes = tracked?.res || null;
  if (!revRes && !tracked?.forced && g.turn !== g.aiColor && window.PartygamesBackgammonAI?.evaluateTurn && g.dice?.length) {
   try {
    const altTurns = tracked?.legalTurns || bgComputeLegalTurns(turnBackup, g.turn, g.dice);
    if (altTurns.length > 1) revRes = window.PartygamesBackgammonAI.evaluateTurn(afterSnap, bgSideNum(g.turn), altTurns, turnBackup);
   } catch (_) {}
  }
  if (revRes) bgRecordReviewMistake(g.turn, g.dice, pendingSteps, revRes.bestMoves, revRes, turnBackup);
  if (g.mode === 'practice' && g.turn !== g.aiColor) {
   bgEvaluatePracticeTurn(turnBackup, afterSnap, g.turn, g.dice, tracked, coachHintUsed);
  }
 }
 if (pendingSteps.length) {
  bgRecordTurnSteps(g.turn, g.dice, pendingSteps);
  bgRecordMatEvent({ kind: 'roll', col: g.turn, d1: Number(g.dice[0]) || 1, d2: Number(g.dice[1]) || 1, steps: bgSanitizeStepList(pendingSteps) });
 }
 coachHintStep = null;
 coachHintUsed = false;
 if (g.off.w >= 15) { bgFinishGame('w', bgWinMultiplier(g, 'w')); }
 else if (g.off.b >= 15) { bgFinishGame('b', bgWinMultiplier(g, 'b')); }
 else {
  g.turn = bgOppCol(g.turn);
  g.phase = 'roll';
  g.noMoves = false;
  g.remDice = [];
  g.turnId++; if (g.timeLimitSec > 0) { g.delaySec = 10; g.clockKey = g.turnId + ':' + g.turn; }
  selectedFrom = null;
  turnBackup = null;
  pendingSteps = [];
 }
 if (!skipBroadcast && g.mode === 'online' && bgOnline?.isHost) bgBroadcastState();
 bgRender();
 if (bgIsAiTurn()) bgScheduleAiTurn();
 else bgMaybeAutoRoll();
}

function bgPlayLocalStep(step) {
 if (!g || g.phase !== 'move') return;
 const next = bgApplyStep(g, g.turn, step);
 g.points = next.points;
 g.bar = next.bar;
 g.off = next.off;
 const dIdx = g.remDice.indexOf(step.die);
 if (dIdx >= 0) g.remDice.splice(dIdx, 1);
 g.usedDice.push(step.die);
 pendingSteps.push(step);
 if (coachHintStep && ((step.from === coachHintStep.from && step.to === coachHintStep.to) || pendingSteps.map(m => `${m.from}>${m.to}:${m.die}`).join('|') === coachHintStep.seqKey)) {
  coachHintUsed = true;
 }
 selectedFrom = null;
 coachHintStep = null;
 coachHintUsed = false;
 if (typeof step.to === 'number') bgLastLanded = { pt: step.to, ts: Date.now() }; else bgLastLanded = { pt: -1, ts: 0 };
 buzz(step.hit ? 34 : 16);
 bgPlaySfx(step.hit ? 'hit' : (step.to === 'off' ? 'bearoff' : 'move'));

 if (g.mode === 'tutorial') {
  bgCheckTutorialProgress();
  return;
 }

 if (g.off[g.turn] >= 15) {
  if (g.mode === 'online' && !bgOnline.isHost) {
   bgSendToHost({ type: 'BG_ACT', protocol: BG_PROTOCOL, action: 'commitMoves', steps: pendingSteps });
   bgRender();
   return;
  }
  bgCommitTurn();
  return;
 }

 bgRender();

 if (cfgAutoConfirm && (g.remDice.length === 0 || bgAllowedFirstSteps(g, g.turn, g.remDice).length === 0)) {
  const expectedTurn = g.turnId;
  const myCol = g.turn;
  if (autoRollTimer) { clearTimeout(autoRollTimer); autoRollTimer = null; }
  autoRollTimer = setTimeout(() => {
   autoRollTimer = null;
   if (!g || g.phase !== 'move' || g.turnId !== expectedTurn || g.turn !== myCol || !bgCanActNow()) return;
   if (g.mode === 'online' && !bgOnline.isHost) {
    bgSendToHost({ type: 'BG_ACT', protocol: BG_PROTOCOL, action: 'commitMoves', steps: pendingSteps });
    bgRender();
   } else {
    bgCommitTurn();
   }
  }, cfgMoveSpeed === 'fast' ? 90 : 220);
 }
}

function bgUndoPartial() {
 if (!g || g.phase !== 'move' || !turnBackup || !pendingSteps.length) return;
 g.points = turnBackup.points.slice();
 g.bar = { ...turnBackup.bar };
 g.off = { ...turnBackup.off };
 g.remDice = g.dice.slice();
 g.usedDice = [];
 pendingSteps = [];
 selectedFrom = null;
 bgRender();
}

function bgIsPureRaceLocal(st) {
 if (st.bar.w > 0 || st.bar.b > 0) return false;
 let maxW = -1, minB = 24;
 for (let i = 0; i < 24; i++) {
  if (st.points[i] > 0 && i > maxW) maxW = i;
  if (st.points[i] < 0 && i < minB) minB = i;
 }
 return maxW < minB;
}

function bgCheckAiMathematicallyLost() {
 if (!g || !g.aiColor || g.mode === 'tutorial' || g.phase !== 'roll' || g.turn !== g.aiColor) return false;
 if (!bgIsPureRaceLocal(g)) return false;
 const aiCol = g.aiColor;
 const huCol = bgOppCol(aiCol);
 const aiPip = bgPipCount(g, aiCol);
 const huPip = bgPipCount(g, huCol);
 const aiRem = 15 - (aiCol === 'w' ? g.off.w : g.off.b);
 const huRem = 15 - (huCol === 'w' ? g.off.w : g.off.b);
 if (huRem <= 0 || aiRem <= 0) return false;

 const aiMinTurns = Math.max(Math.ceil(aiPip / 24), Math.ceil(aiRem / 4));

 let huHighest = 0;
 for (let i = 0; i < 24; i++) {
  const v = g.points[i];
  if (huCol === 'w' && v > 0) huHighest = Math.max(huHighest, i + 1);
  if (huCol === 'b' && v < 0) huHighest = Math.max(huHighest, 24 - i);
 }
 let huMaxTurns;
 if ((huRem === 1 && huHighest <= 3) || (huRem === 2 && huHighest === 1)) {
  huMaxTurns = 1;
 } else {
  huMaxTurns = Math.ceil(huPip / 3) + Math.ceil(huRem / 2);
 }

 if (aiMinTurns > huMaxTurns) {
  const aiName = aiCol === 'w' ? g.names.w : g.names.b;
  const huName = huCol === 'w' ? g.names.w : g.names.b;
  const mult = bgWinMultiplier(g, huCol);
  bgClearAiTimer();
  const winVerbDe = huName === L('Du', 'You', 'Du') ? ' gewinnst!' : ' gewinnt!';
  bgFinishGame(
   huCol,
   mult,
   aiName + L(' gibt auf (rechnerisch keine Gewinnchance mehr) – ', ' resigns (mathematically no chance left) — ', ' gifft up (rechnerisch keene Chance mehr) – ') + huName + L(winVerbDe, ' wins!', ' winnt!')
  );
  bgRender();
  return true;
 }
 return false;
}

function bgScheduleAiTurn() {
 if (bgCheckAiMathematicallyLost()) return;
 bgClearAiTimer();
 if (!bgIsAiTurn()) return;
 aiThinking = true;
 bgRender();
 const expectedTurn = g.turnId;
 const expectedPhase = g.phase;

 aiTimer = setTimeout(() => {
  aiTimer = null;
  if (!g || g.turnId !== expectedTurn || g.phase !== expectedPhase || !bgIsAiTurn()) { aiThinking = false; return; }

  if (g.phase === 'resign-offer') {
   const accept = bgAiShouldAcceptResign(g.resignOfferMult || 1, g.aiColor);
   aiThinking = false;
   bgRespondResign(accept);
   return;
  }
  if (g.phase === 'double-offer') {
   const ctx = { scores: g.scores, matchTarget: g.matchTarget, cubeVal: g.cubeVal, cubeOwner: g.cubeOwner, crawfordGame: g.crawfordGame, crawfordPlayed: !!g.crawfordPlayed, useJacoby: !!g.useJacoby, useCube: !!g.useCube };
   const accept = window.PartygamesBackgammonAI?.shouldAcceptDouble?.(g, bgSideNum(g.aiColor), g.aiLevel, ctx) ?? true;
   if (accept && bgCanBeaverNow() && bgAiShouldBeaver(ctx)) {
    aiThinking = false;
    bgBeaverDouble();
    return;
   }
   aiThinking = false;
   bgRespondDouble(accept);
   return;
  }

  if (g.phase === 'roll') {
   if (bgCanOfferDoubleNow() && window.PartygamesBackgammonAI?.shouldOfferDouble?.(g, bgSideNum(g.aiColor), g.aiLevel, { scores: g.scores, matchTarget: g.matchTarget, cubeVal: g.cubeVal, cubeOwner: g.cubeOwner, crawfordGame: g.crawfordGame, crawfordPlayed: !!g.crawfordPlayed, useJacoby: !!g.useJacoby, useCube: !!g.useCube })) {
    aiThinking = false;
    bgOfferDouble();
    return;
   }
   aiThinking = false;
   bgDoRoll();
   return;
  }

  if (g.phase === 'move') {
   const legalTurns = bgComputeLegalTurns(g, g.turn, g.remDice);
   if (g.noMoves || !legalTurns.length) {
    aiTimer = setTimeout(() => {
     aiTimer = null;
     if (!g || g.turnId !== expectedTurn || g.phase !== 'move' || g.turn !== g.aiColor) { aiThinking = false; return; }
     aiThinking = false;
     bgCommitTurn();
    }, cfgMoveSpeed === 'fast' ? 380 : 950);
    return;
   }
   const playChosen = chosen => {
    if (!g || g.turnId !== expectedTurn || g.phase !== 'move' || g.turn !== g.aiColor) { aiThinking = false; return; }
    const seq = Array.isArray(chosen) && chosen.length ? chosen : (legalTurns[0]?.moves || []);
    if (window.PartygamesBackgammonAI?.evaluateTurn && legalTurns.length > 1) {
     try {
      const beforeAiSt = bgCloneBoardState(g);
      let sim = bgCloneBoardState(beforeAiSt);
      for (const st of seq) sim = bgApplyStep(sim, g.turn, st);
      const ev = window.PartygamesBackgammonAI.evaluateTurn(sim, bgSideNum(g.turn), legalTurns, beforeAiSt);
      if (ev) {
       bgRecordReviewMistake(g.turn, g.dice, seq, ev.bestMoves, ev, beforeAiSt);
       if (!Array.isArray(g.diagLog)) g.diagLog = [];
       g.diagLog.push({
        kind: 'ai-move',
        col: g.turn,
        lvl: g.aiLevel,
        dice: g.dice.join('-'),
        played: bgFormatMoveSeq(seq),
        best: bgFormatMoveSeq(ev.bestMoves),
        loss: Number((ev.loss || 0).toFixed(1)),
        rank: ev.rank,
        total: ev.totalOptions,
        snap: g.points.join(',') + '|B:' + g.bar.w + '/' + g.bar.b + '|O:' + g.off.w + '/' + g.off.b
       });
       if (g.diagLog.length > 260) g.diagLog.splice(0, g.diagLog.length - 260);
      }
     } catch (_) {}
    }
    let stepIdx = 0;
    const runNext = () => {
     if (!g || g.phase !== 'move' || g.turn !== g.aiColor) { aiThinking = false; return; }
     if (stepIdx < seq.length) {
      const st = seq[stepIdx++];
      const next = bgApplyStep(g, g.turn, st);
      g.points = next.points; g.bar = next.bar; g.off = next.off;
      const di = g.remDice.indexOf(st.die);
      if (di >= 0) g.remDice.splice(di, 1);
      g.usedDice.push(st.die);
      pendingSteps.push(st);
      if (typeof st.to === 'number') bgLastLanded = { pt: st.to, ts: Date.now() }; else bgLastLanded = { pt: -1, ts: 0 };
      buzz(st.hit ? 30 : 12);
      bgPlaySfx(st.hit ? 'hit' : (st.to === 'off' ? 'bearoff' : 'move'));
      bgRender();
      aiTimer = setTimeout(runNext, cfgMoveSpeed === 'fast' ? 130 : 360);
     } else {
      aiThinking = false;
      bgCommitTurn();
     }
    };
    runNext();
   };
   if (window.PartygamesBackgammonAI?.chooseTurnAsync) {
    const snap = bgCloneBoardState(g);
    window.PartygamesBackgammonAI.chooseTurnAsync(snap, bgSideNum(g.turn), legalTurns, g.aiLevel, playChosen);
   } else {
    const chosen = window.PartygamesBackgammonAI?.chooseTurn?.(g, bgSideNum(g.turn), legalTurns, g.aiLevel);
    playChosen(chosen);
   }
  }
 }, cfgMoveSpeed === 'fast' ? 140 : 380);
}

function bgOfferDouble(skipBroadcast = false) {
 if (!g || !bgCanOfferDoubleNow()) return;
 if (!skipBroadcast) bgMaybeRecordOfferDouble(g.turn, bgCloneBoardState(g), bgMakeCubeCtx(g));
 g.phase = 'double-offer';
 g.doubleOfferBy = g.turn;
 g.turnId++; if (g.timeLimitSec > 0) { g.delaySec = 10; g.clockKey = g.turnId + ':' + g.turn; }
 g.beavered = false;
 bgRecordMatEvent({ kind: 'double', col: g.turn, newVal: g.cubeVal * 2 });
 bgPlaySfx('double');
 g.lastNotice = (g.turn === 'w' ? g.names.w : g.names.b) + L(' bietet Verdopplung auf ×', ' offers to double to ×', ' büddt Verdubbeln up ×') + (g.cubeVal * 2) + '!';
 if (!skipBroadcast && g.mode === 'online' && bgOnline?.isHost) bgBroadcastState();
 bgRender();
 if (bgIsAiTurn()) bgScheduleAiTurn();
}

function bgAiShouldBeaver(ctx) {
 if (!g || !g.aiColor) return false;
 const aiSide = bgSideNum(g.aiColor);
 const oppSide = -aiSide;
 if (window.PartygamesBackgammonAI?.evaluateCubeDecision) {
  const oppRes = window.PartygamesBackgammonAI.evaluateCubeDecision(g, oppSide, g.aiLevel, ctx);
  // Beaver only when opponent doubled prematurely AND AI is clearly favored (even with opponent on roll).
  return oppRes.action === 'no-double' && (1 - oppRes.winProb) >= 0.52;
 }
 if (bgIsPureRaceLocal(g)) {
  const myK = window.PartygamesBackgammonAI?.keithCount ? window.PartygamesBackgammonAI.keithCount(g, aiSide) : bgPipCount(g, g.aiColor);
  const oppK = window.PartygamesBackgammonAI?.keithCount ? window.PartygamesBackgammonAI.keithCount(g, oppSide) : bgPipCount(g, bgOppCol(g.aiColor));
  return (oppK - myK) >= 6;
 }
 const oppWantsDouble = window.PartygamesBackgammonAI?.shouldOfferDouble?.(g, oppSide, g.aiLevel, ctx) ?? false;
 return !oppWantsDouble && (bgPipCount(g, bgOppCol(g.aiColor)) - bgPipCount(g, g.aiColor) >= 14);
}

function bgBeaverDouble(skipBroadcast = false) {
 if (!bgCanBeaverNow()) return;
 const origOfferer = g.doubleOfferBy;
 const responder = bgOppCol(origOfferer);
 if (!skipBroadcast) bgMaybeRecordBeaver(origOfferer, responder, bgCloneBoardState(g), bgMakeCubeCtx(g));
 g.cubeVal *= 2;
 g.cubeOwner = responder;
 g.beavered = true;
 g.doubleOfferBy = responder;
 g.turnId++; if (g.timeLimitSec > 0) { g.delaySec = 10; g.clockKey = g.turnId + ':' + origOfferer; }
 bgRecordMatEvent({ kind: 'take', col: responder });
 bgRecordMatEvent({ kind: 'double', col: responder, newVal: g.cubeVal * 2 });
 bgPlaySfx('double');
 g.lastNotice = (responder === 'w' ? g.names.w : g.names.b) + L(' beavert auf ×', ' beavers to ×', ' beavert up ×') + (g.cubeVal * 2) + L(' (behält Würfel)!', ' (keeps cube)!', ' (behöllt Wörpel)!');
 if (!skipBroadcast && g.mode === 'online' && bgOnline?.isHost) bgBroadcastState();
 bgRender();
 if (bgIsAiTurn()) bgScheduleAiTurn();
}

function bgRespondDouble(accept, skipBroadcast = false) {
 if (!g || g.phase !== 'double-offer') return;
 const offerer = g.doubleOfferBy;
 const responder = bgOppCol(offerer);
 const wasBeaver = !!g.beavered;
 if (!skipBroadcast) bgMaybeRecordRespondDouble(offerer, responder, !!accept, wasBeaver, bgCloneBoardState(g), bgMakeCubeCtx(g));
 if (accept) {
  g.cubeVal *= 2;
  if (!wasBeaver) g.cubeOwner = responder;
  g.beavered = false;
  bgRecordMatEvent({ kind: 'take', col: responder });
  g.doubleOfferBy = null;
  g.phase = 'roll';
  g.turn = wasBeaver ? responder : offerer;
  g.turnId++; if (g.timeLimitSec > 0) { g.delaySec = 10; g.clockKey = g.turnId + ':' + g.turn; }
  g.lastNotice = (responder === 'w' ? g.names.w : g.names.b) + L(' nimmt an! Einsatz jetzt ×', ' accepts! Stake is now ×', ' nimmt an! Insatz nu ×') + g.cubeVal + (wasBeaver ? L(' (Würfel bei ', ' (cube kept by ', ' (Wörpel bi ') + (offerer === 'w' ? g.names.w : g.names.b) + ')' : '') + '.';
 } else {
  g.beavered = false;
  g.doubleOfferBy = null;
  bgRecordMatEvent({ kind: 'drop', col: responder });
  const rName = responder === 'w' ? g.names.w : g.names.b;
  bgFinishGame(offerer, 1, rName + L(' lehnt Verdopplung ab – ', ' drops the double — ', ' lehnt Verdubbeln af – ') + (offerer === 'w' ? g.names.w : g.names.b) + ' +' + g.cubeVal);
 }
 if (!skipBroadcast && g.mode === 'online' && bgOnline?.isHost) bgBroadcastState();
 bgRender();
 if (bgIsAiTurn()) bgScheduleAiTurn();
 else bgMaybeAutoRoll();
}

function bgAiShouldAcceptResign(mult, aiCol) {
 if (!g) return true;
 const m = Math.max(1, Math.min(3, Math.round(Number(mult)) || 1));
 if (m >= 3) return true;
 const loserCol = bgOppCol(aiCol);
 const loserOff = loserCol === 'w' ? g.off.w : g.off.b;
 if (loserOff > 0) return true;
 if (g.useCube && g.matchTarget === 1 && g.useJacoby && g.cubeVal === 1) return true;
 const curMult = bgWinMultiplier(g, aiCol);
 if (m >= curMult) return true;
 const loserPip = bgPipCount(g, loserCol);
 const aiPip = bgPipCount(g, aiCol);
 if (m === 2 && curMult === 3) return (loserPip - aiPip) < 40;
 return (loserPip - aiPip) < 28;
}

function bgOfferResign(offererCol, mult, skipBroadcast = false) {
 if (!g || g.mode === 'tutorial' || (g.phase !== 'roll' && g.phase !== 'move')) return;
 const m = [1, 2, 3].includes(Number(mult)) ? Number(mult) : 1;
 g.resignPrevPhase = g.phase;
 g.phase = 'resign-offer';
 g.resignOfferBy = offererCol;
 g.resignOfferMult = m;
 g.turnId++; if (g.timeLimitSec > 0) { g.delaySec = 10; g.clockKey = g.turnId + ':' + bgOppCol(offererCol); }
 const oName = offererCol === 'w' ? g.names.w : g.names.b;
 const tag = m === 3 ? 'Backgammon ×3' : (m === 2 ? 'Gammon ×2' : L('Einfach ×1', 'Single ×1', 'Enkel ×1'));
 g.lastNotice = oName + L(' bietet Aufgabe an (', ' offers to resign (', ' büddt Upgaav an (') + tag + ' · +' + (g.cubeVal * m) + ').';
 if (!skipBroadcast && g.mode === 'online' && bgOnline?.isHost) bgBroadcastState();
 bgRender();
 if (bgIsAiTurn()) bgScheduleAiTurn();
}

function bgRespondResign(accept, skipBroadcast = false) {
 if (!g || g.phase !== 'resign-offer') return;
 const offerer = g.resignOfferBy;
 const mult = [1, 2, 3].includes(Number(g.resignOfferMult)) ? Number(g.resignOfferMult) : 1;
 const prevPhase = g.resignPrevPhase || 'roll';
 g.resignOfferBy = null;
 g.resignOfferMult = 0;
 g.resignPrevPhase = 'roll';
 if (accept) {
  const winnerCol = bgOppCol(offerer);
  const rName = offerer === 'w' ? g.names.w : g.names.b;
  const wName = winnerCol === 'w' ? g.names.w : g.names.b;
  bgClearAiTimer();
  bgFinishGame(winnerCol, mult, rName + L(' gibt auf – ', ' resigns — ', ' gifft up – ') + wName + L(' gewinnt!', ' wins!', ' winnt!'), { resigned: true, resignedBy: offerer });
 } else {
  g.phase = prevPhase;
  g.turnId++; if (g.timeLimitSec > 0) { g.delaySec = 10; g.clockKey = g.turnId + ':' + g.turn; }
  g.lastNotice = L('Aufgabe-Angebot abgelehnt – es geht weiter!', 'Resignation declined — play continues!', 'Upgaav aflehnt – dat geiht wieder!');
 }
 if (!skipBroadcast && g.mode === 'online' && bgOnline?.isHost) bgBroadcastState();
 bgRender();
 if (bgIsAiTurn()) bgScheduleAiTurn();
 else if (g.phase === 'roll') bgMaybeAutoRoll();
}

function bgOpenResignModal() {
 if (!g || g.mode === 'tutorial') return;
 if (g.phase === 'double-offer') {
  if (!bgCanActNow()) return;
  window.pgConfirm(
   L('Verdopplung ablehnen und Spiel beenden?', 'Drop the double and end the game?', 'Verdubbeln aflehnen un Spöl beennen?'),
   () => {
    if (g.mode === 'online' && !bgOnline?.isHost) { if (!bgSendToHost({ type: 'BG_ACT', protocol: BG_PROTOCOL, action: 'respondDouble', accept: false })) bgHandleSendFail(L('Antwort', 'response', 'Antwoort')); return; }
    bgRespondDouble(false);
   },
   { title: L('Ablehnen?', 'Drop?', 'Aflehnen?'), okText: L('Ablehnen', 'Drop', 'Aflehnen') }
  );
  return;
 }
 if (g.phase !== 'roll' && g.phase !== 'move') return;
 const dlg = document.getElementById('bg-resign-modal');
 const box = document.getElementById('bg-resign-content');
 const titleEl = document.getElementById('bg-resign-title');
 const closeBtn = document.getElementById('bg-resign-close');
 if (!dlg || !box) return;
 if (titleEl) titleEl.textContent = '🏳️ ' + L('Aufgabe anbieten', 'Offer resignation', 'Upgaav anbeden');
 if (closeBtn) closeBtn.textContent = L('Abbrechen', 'Cancel', 'Afbreken');
 const cv = g.cubeVal || 1;
 box.innerHTML = `<p class="bg-note" style="margin:0">${esc(L('Wähle den Einsatz für dein Aufgabe-Angebot. Dein Gegner kann annehmen oder weiterspielen.', 'Choose the stake for your resignation offer. Your opponent can accept or play on.', 'Wähl den Insatz för dien Upgaav-Anbott. Dien Gegner kann annehmen oder wieder spölen.'))}</p>`
  + `<div class="bg-resign-opts">`
  + `<button type="button" data-bg-res="1">${esc(L('Einfach (×1) · Gegner +', 'Single (×1) · Opponent +', 'Enkel (×1) · Gegner +') + (cv * 1))}</button>`
  + `<button type="button" data-bg-res="2">${esc(L('Gammon (×2) · Gegner +', 'Gammon (×2) · Opponent +', 'Gammon (×2) · Gegner +') + (cv * 2))}</button>`
  + `<button type="button" class="bg-danger" data-bg-res="3">${esc(L('Backgammon (×3) · Gegner +', 'Backgammon (×3) · Opponent +', 'Backgammon (×3) · Gegner +') + (cv * 3))}</button>`
  + `</div>`;
 resignFocus = document.activeElement;
 if (!dlg.open) dlg.showModal();
}

function bgCloseResignModal() {
 const dlg = document.getElementById('bg-resign-modal');
 if (dlg && dlg.open) dlg.close();
}

function bgStartNextGameInMatch(skipBroadcast = false) {
 if (!g) return;
 bgClearAiTimer();
 bgStopCelebration();
 const resetScores = g.phase === 'match-over';
 const newScores = resetScores ? { w: 0, b: 0 } : { ...g.scores };
 const prevUid = resetScores ? null : g.matchUid;
 const prevGames = resetScores ? null : (Array.isArray(g.matchGames) ? g.matchGames.slice() : []);
 const prevReview = resetScores ? null : g.reviewLog;
 g = bgMakeNewGame({
  mode: g.mode, names: g.names, aiColor: g.aiColor, aiLevel: g.aiLevel,
  matchTarget: g.matchTarget, useCube: g.useCube, useJacoby: g.useJacoby, useBeaver: g.useBeaver, timeLimitSec: g.timeLimitSec || 0,
  scores: newScores, turnId: g.turnId + 1,
  crawfordPlayed: !resetScores && (g.crawfordPlayed || g.crawfordGame)
 });
 if (!resetScores && prevUid) {
  g.matchUid = prevUid;
  const nextNum = prevGames.length + 1;
  g.matchGames = prevGames.concat([{ gameNum: nextNum, scoresBefore: { ...newScores }, events: [], winner: null, winPts: 0, resigned: false, resignedBy: null }]);
  if (prevReview) g.reviewLog = prevReview;
 }
 selectedFrom = null; turnBackup = null; pendingSteps = [];
 if (!skipBroadcast && g.mode === 'online' && bgOnline?.isHost) bgBroadcastState();
 bgRender();
 if (bgIsAiTurn()) bgScheduleAiTurn();
 else bgMaybeAutoRoll();
}

// ============================================================================
// CSV Export & Import (#BACKGAMMON_CSV)
// ============================================================================
function bgCsvCell(v) { return window.pgCsvCell(v, false); }
function bgParseCSVRows(text) {
 const rows = [];
 let row = [], cell = '', inQ = false;
 const s = String(text || '').replace(/^\uFEFF/, '');
 for (let i = 0; i < s.length; i++) {
  const ch = s[i];
  if (inQ) {
   if (ch === '"' && s[i + 1] === '"') { cell += '"'; i++; }
   else if (ch === '"') inQ = false;
   else cell += ch;
  } else {
   if (ch === '"') inQ = true;
   else if (ch === ';' || ch === ',') { row.push(cell); cell = ''; }
   else if (ch === '\r') { if (s[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
   else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
   else cell += ch;
  }
 }
 if (cell.length || row.length) { row.push(cell); rows.push(row); }
 return rows.filter(r => r.some(c => String(c).trim() !== ''));
}

function buildBackgammonCSV() {
 if (!g) return '';
 const lines = [];
 lines.push(['#BACKGAMMON_CSV', '1', g.mode, g.names.w, g.names.b, g.turn, g.phase, String(g.scores.w), String(g.scores.b), String(g.matchTarget), g.useCube ? '1' : '0', String(g.cubeVal), g.cubeOwner || ''].map(bgCsvCell).join(';'));
 lines.push(['POINTS', g.points.join(',')].map(bgCsvCell).join(';'));
 lines.push(['BAR_OFF', `${g.bar.w},${g.bar.b},${g.off.w},${g.off.b}`].map(bgCsvCell).join(';'));
 lines.push(['DICE', g.dice.join(','), g.remDice.join(','), g.usedDice.join(',')].map(bgCsvCell).join(';'));
 if (g.timeLimitSec > 0) lines.push(['CLOCKS', String(g.timeLimitSec), String(g.clocks?.w || 0), String(g.clocks?.b || 0)].map(bgCsvCell).join(';'));
 if (g.useJacoby || g.useBeaver || g.crawfordGame || g.crawfordPlayed) lines.push(['RULES', g.useJacoby ? '1' : '0', g.useBeaver ? '1' : '0', g.crawfordGame ? '1' : '0', g.crawfordPlayed ? '1' : '0'].map(bgCsvCell).join(';'));
 return '\uFEFF' + lines.join('\r\n');
}

async function exportBackgammonCSV() {
 if (!g) return;
 const csv = buildBackgammonCSV();
 const now = new Date();
 const pad = n => String(n).padStart(2, '0');
 const stamp = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}-${pad(now.getHours())}-${pad(now.getMinutes())}`;
 const filename = `Backgammon-${g.mode === 'online' ? 'online' : 'offline'}-${stamp}.csv`;
 const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
 let shared = false;
 try {
  const file = new File([blob], filename, { type: 'text/csv' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
   await navigator.share({ title: filename, files: [file] });
   shared = true;
  }
 } catch (e) { if (e && e.name === 'AbortError') return; }
 if (!shared) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
 }
 csvFeedback = L('Partie als CSV gespeichert ✓', 'Game saved as CSV ✓', 'Partie as CSV spiekert ✓');
 bgRender();
}

function importBackgammonCSVText(text) {
 const rows = bgParseCSVRows(text);
 if (rows.length < 3 || rows[0][0]?.trim() !== '#BACKGAMMON_CSV') {
  throw Error(L('Ungültige Backgammon-CSV-Datei.', 'Invalid Backgammon CSV file.', 'Ungültige Backgammon-CSV-Datei.'));
 }
 const meta = rows[0];
 const whiteName = String(meta[3] || 'Weiß').trim().slice(0, 24) || 'Weiß';
 const blackName = String(meta[4] || 'Schwarz').trim().slice(0, 24) || 'Schwarz';
 const turn = meta[5]?.trim() === 'b' ? 'b' : 'w';
 const phase = ['roll','move','game-over','match-over'].includes(meta[6]?.trim()) ? meta[6].trim() : 'roll';
 const scoreW = Math.max(0, parseInt(meta[7] || '0', 10) || 0);
 const scoreB = Math.max(0, parseInt(meta[8] || '0', 10) || 0);
 const mTarget = [1,3,5,7,9,11].includes(Number(meta[9])) ? Number(meta[9]) : 1;
 const useCube = meta[10]?.trim() === '1';
 const cubeVal = Math.max(1, parseInt(meta[11] || '1', 10) || 1);
 const cubeOwner = (meta[12]?.trim() === 'w' || meta[12]?.trim() === 'b') ? meta[12].trim() : null;

 let points = null, bar = { w: 0, b: 0 }, off = { w: 0, b: 0 }, dice = [], remDice = [], usedDice = [], tlSec = 0, clocks = { w: 0, b: 0 }, impJacoby = false, impBeaver = false, impCrawford = null, impCrawfordPlayed = false;
 for (let i = 1; i < rows.length; i++) {
  const k = (rows[i][0] || '').trim();
  if (k === 'POINTS' && rows[i][1]) {
   const arr = rows[i][1].split(',').map(Number);
   if (arr.length === 24 && arr.every(Number.isInteger)) points = arr;
  } else if (k === 'BAR_OFF' && rows[i][1]) {
   const arr = rows[i][1].split(',').map(Number);
   if (arr.length === 4 && arr.every(Number.isInteger)) { bar = { w: arr[0], b: arr[1] }; off = { w: arr[2], b: arr[3] }; }
  } else if (k === 'DICE') {
   const parseD = s => String(s || '').trim() ? String(s).split(',').map(Number).filter(n => n >= 1 && n <= 6) : [];
   dice = parseD(rows[i][1]);
   remDice = parseD(rows[i][2]);
   usedDice = parseD(rows[i][3]);
  } else if (k === 'CLOCKS') {
   tlSec = [0,60,180,300].includes(Number(rows[i][1])) ? Number(rows[i][1]) : 0;
   clocks = { w: Math.max(0, Number(rows[i][2]) || 0), b: Math.max(0, Number(rows[i][3]) || 0) };
  } else if (k === 'RULES') {
   impJacoby = rows[i][1]?.trim() === '1';
   impBeaver = rows[i][2]?.trim() === '1';
   if (rows[i][3] !== undefined && rows[i][3].trim() !== '') impCrawford = rows[i][3].trim() === '1';
   impCrawfordPlayed = rows[i][4]?.trim() === '1';
  }
 }
 if (!points) throw Error(L('Brettstellung fehlt in der CSV.', 'Board state missing in CSV.', 'Brettstellung fehlt in de CSV.'));
 const wSum = (bar.w || 0) + (off.w || 0) + points.reduce((s, v) => s + (v > 0 ? v : 0), 0);
 const bSum = (bar.b || 0) + (off.b || 0) + points.reduce((s, v) => s + (v < 0 ? -v : 0), 0);
 if (bar.w < 0 || bar.b < 0 || off.w < 0 || off.b < 0 || wSum !== 15 || bSum !== 15 || points.some(v => v < -15 || v > 15)) {
  throw Error(L('Ungültige Brettstellung in der CSV.', 'Invalid board state in CSV.', 'Ungültige Brettstellung in de CSV.'));
 }
 const validCube = [1,2,4,8,16,32,64].includes(cubeVal) ? cubeVal : 1;

 const isActiveOnlineHost = !!(bgMode === 'online' && bgOnline && bgOnline.isHost && bgOnline.players.length === 2 && bgOnline.peer && !bgOnline.peer.destroyed);
 const targetMode = isActiveOnlineHost ? 'online' : 'local';
 let effNames = { w: whiteName, b: blackName };

 if (targetMode === 'online') {
  const norm = s => String(s || '').trim().replace(/\s+/g, ' ').toLocaleLowerCase();
  const hName = bgOnline.players[0]?.name || 'Host';
  const gName = bgOnline.players[1]?.name || 'Gast';
  const hostIsB = norm(hName) === norm(blackName) && norm(gName) === norm(whiteName);
  const hostCol = hostIsB ? 'b' : 'w';
  bgOnline.myColor = hostCol;
  bgOnline.players[0].color = hostCol;
  bgOnline.players[1].color = hostCol === 'w' ? 'b' : 'w';
  effNames = hostCol === 'w' ? { w: hName, b: gName } : { w: gName, b: hName };
 } else {
  bgMode = 'local';
  localNames = { ...effNames };
  bgSaveCfg();
 }

 bgClearAiTimer();
 bgStopCelebration();
 g = bgMakeNewGame({
  mode: targetMode, names: effNames, aiColor: null, matchTarget: mTarget, useCube, useJacoby: impJacoby, useBeaver: impBeaver,
  scores: { w: scoreW, b: scoreB }, turn, turnId: (g?.turnId || 0) + 1,
  crawfordPlayed: impCrawfordPlayed
 });
 if (impCrawford !== null && mTarget > 1) g.crawfordGame = impCrawford && !impCrawfordPlayed;
 g.points = points; g.bar = bar; g.off = off;
 g.phase = (phase === 'move' && remDice.length) ? 'move' : (phase === 'game-over' || phase === 'match-over' ? phase : 'roll');
 g.dice = dice; g.remDice = g.phase === 'move' ? remDice : []; g.usedDice = usedDice;
 g.cubeVal = validCube; g.cubeOwner = cubeOwner; g.timeLimitSec = tlSec; g.clocks = clocks;
 selectedFrom = null; pendingSteps = []; g.noMoves = g.phase === 'move' && bgComputeLegalTurns(g, g.turn, g.remDice).length === 0;
 turnBackup = (g.phase === 'move' && !g.noMoves) ? bgCloneBoardState(g) : null;
 csvFeedback = L('CSV importiert ✓', 'CSV imported ✓', 'CSV importeert ✓');
 if (targetMode === 'online' && bgOnline?.isHost) bgBroadcastState();
 bgRender();
}

// ============================================================================
// Online Networking (PartygamesNet: BGAM78-425-, protocol 426)
// ============================================================================
function bgMakeToken() {
 const b = new Uint8Array(12);
 crypto.getRandomValues(b);
 return Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
}

function bgResetOnline(destroyPeer = true) {
 if (bgOnline) {
  if (bgOnline.scanController) { bgOnline.scanController.cancel('reset'); bgOnline.scanController = null; }
  for (const t of bgOnline.timers) clearTimeout(t);
  bgOnline.timers.clear();
  for (const c of bgOnline.conns) { if (c) { c.intentionalClose = true; try { c.close(); } catch (_) {} } }
  if (destroyPeer && bgOnline.peer) { try { bgOnline.peer.destroy(); } catch (_) {} }
 }
 bgOnline = {
  view: 'lobby', isHost: false, myColor: 'w', roomCode: '', pin: '1111', hostName: '',
  players: [], peer: null, conns: [], timers: new Set(), status: '',
  knownRooms: {}, probeState: {}, scanning: false, joinExpanded: false,
  pinModalCode: null, pinModalError: '',
  onlineName: window.PartygamesNet.getOnlineName(24), resumeToken: '', retryDeadline: 0, retryTimer: null,
  gameNotice: '', gameNoticeTone: '', gameNoticeSeq: 0
 };
}

function bgSetGameNotice(msg = '', tone = 'warn', autoClearMs = 0) {
 if (!bgOnline) return;
 const session = bgOnline;
 session.gameNotice = msg ? String(msg) : '';
 session.gameNoticeTone = session.gameNotice ? tone : '';
 const seq = (session.gameNoticeSeq = (session.gameNoticeSeq || 0) + 1);
 if (session.gameNotice && autoClearMs > 0) {
  bgLater(() => {
   if (bgOnline === session && session.gameNoticeSeq === seq) {
    session.gameNotice = ''; session.gameNoticeTone = '';
    if (g && g.mode === 'online') bgRender();
   }
  }, autoClearMs);
 }
}

function bgHandleSendFail(actionLabel) {
 if (!bgOnline) return;
 buzz([35, 35]);
 const msg = bgOnline.resumeToken
  ? L('Keine Verbindung zum Host – ' + actionLabel + ' nicht gesendet. Wiederverbindung läuft …', 'No connection to host — ' + actionLabel + ' not sent. Reconnecting …', 'Keene Verbinnen to’n Host – ' + actionLabel + ' nich schickt. Wedderverbinnen löppt …')
  : L('Keine Verbindung zum Host – ' + actionLabel + ' nicht gesendet.', 'No connection to host — ' + actionLabel + ' not sent.', 'Keene Verbinnen to’n Host – ' + actionLabel + ' nich schickt.');
 bgOnline.status = msg;
 bgSetGameNotice(msg, 'warn');
 if (bgOnline.resumeToken && !bgOnline.retryTimer) bgRetryGuest(bgOnline, true);
 else bgRender();
}

function bgNotifyLeave() {
 if (!bgOnline) return;
 const msg = { type: 'BG_LEFT', protocol: BG_PROTOCOL, name: bgOnline.onlineName || bgOnline.hostName || '', isHost: !!bgOnline.isHost };
 for (const c of bgOnline.conns) {
  if (c && c.open) { try { c.send(msg); } catch (err) { window.PartygamesNet?.logSendError?.('bg', err, msg.type); } }
 }
}

function bgLater(fn, ms) {
 const t = setTimeout(() => { bgOnline?.timers.delete(t); fn(); }, ms);
 bgOnline?.timers.add(t);
 return t;
}

function bgRequireOnlineName() {
 const inp = document.getElementById('bg-online-name');
 const val = window.PartygamesNet.setOnlineName(inp ? inp.value : bgOnline?.onlineName, 24);
 if (!val) {
  if (bgOnline) {
   bgOnline.status = L('Bitte zuerst deinen Spielernamen eingeben.', 'Please enter your player name first.', 'Bitte toeerst dienen Spelernaam ingeven.');
   bgRender();
  }
  return '';
 }
 if (bgOnline) bgOnline.onlineName = val;
 return val;
}

function bgMakePeer(role, id) {
 return window.PartygamesNet.createDiagnosticPeer(role, id, window.PartygamesNet.peerOptions());
}

function bgBroadcastLobby() {
 if (!bgOnline?.isHost) return;
 const list = bgOnline.players.map(p => ({ name: p.name, color: p.color, offline: !!p.offline }));
 bgOnline.conns.forEach((c, i) => {
  if (c && c.open && bgOnline.players[i + 1]) {
   try {
    c.send({
     type: 'BG_LOBBY', protocol: BG_PROTOCOL,
     color: bgOnline.players[i + 1].color,
     resumeToken: bgOnline.players[i + 1].resumeToken,
     roomCode: bgOnline.roomCode, pin: bgOnline.pin,
     hostName: bgOnline.hostName, players: list
    });
   } catch (err) { window.PartygamesNet?.logSendError?.('bg', err, 'BG_LOBBY'); }
  }
 });
}

function bgBroadcastState() {
 if (!bgOnline?.isHost || !g) return;
 const payload = {
  names: g.names, points: g.points, bar: g.bar, off: g.off,
  turn: g.turn, phase: g.phase, noMoves: !!g.noMoves, dice: g.dice, remDice: g.remDice, usedDice: g.usedDice,
  scores: g.scores, matchTarget: g.matchTarget, useCube: g.useCube, useJacoby: !!g.useJacoby, useBeaver: !!g.useBeaver, timeLimitSec: g.timeLimitSec || 0, clocks: g.clocks || { w: 0, b: 0 },
  openingPending: g.openingPending, crawfordGame: g.crawfordGame, crawfordPlayed: !!g.crawfordPlayed,
  cubeVal: g.cubeVal, cubeOwner: g.cubeOwner, doubleOfferBy: g.doubleOfferBy, beavered: !!g.beavered,
  resignOfferBy: g.resignOfferBy || null, resignOfferMult: Number(g.resignOfferMult) || 0, resignPrevPhase: g.resignPrevPhase || 'roll',
  lastNotice: g.lastNotice, lastMoveSummary: g.lastMoveSummary || null, moveHistory: Array.isArray(g.moveHistory) ? g.moveHistory.slice(-4) : [], winner: g.winner, winType: g.winType, turnId: g.turnId,
  matchUid: g.matchUid, luckTotals: g.reviewLog?.luckTotals || { w: 0, b: 0 }, luckCount: g.reviewLog?.luckCount || { w: 0, b: 0 },
  gameLuckTotals: g.gameLuckTotals || { w: 0, b: 0 }, gameLuckCount: g.gameLuckCount || { w: 0, b: 0 },
  reviewBundle: (g.phase === 'game-over' || g.phase === 'match-over') ? { matchGames: g.matchGames || [], reviewLog: g.reviewLog || null } : null
 };
 bgOnline.conns.forEach((c, i) => {
  if (c && c.open && bgOnline.players[i + 1]) {
   try {
    c.send({ type: 'BG_STATE', protocol: BG_PROTOCOL, color: bgOnline.players[i + 1].color, state: payload });
   } catch (err) { window.PartygamesNet?.logSendError?.('bg', err, 'BG_STATE'); }
  }
 });
}

function bgSendToHost(msg) {
 const c = bgOnline?.conns?.[0];
 if (c && c.open) { try { c.send(msg); return true; } catch (err) { window.PartygamesNet?.logSendError?.('bg', err, msg?.type); } }
 return false;
}

function bgApplyStateFromHost(state, myColor) {
 if (!state || !Array.isArray(state.points)) return;
 const prevPhase = g?.phase || 'roll';
 if (myColor === 'w' || myColor === 'b') bgOnline.myColor = myColor;
 g = {
  mode: 'online',
  names: state.names || { w: 'Weiß', b: 'Schwarz' },
  points: state.points.slice(),
  bar: { ...state.bar },
  off: { ...state.off },
  turn: state.turn || 'w',
  phase: state.phase || 'roll',
  dice: Array.isArray(state.dice) ? state.dice.slice() : [],
  remDice: Array.isArray(state.remDice) ? state.remDice.slice() : [],
  usedDice: Array.isArray(state.usedDice) ? state.usedDice.slice() : [],
  noMoves: !!state.noMoves,
  scores: { ...state.scores },
  matchTarget: state.matchTarget || 1,
  useCube: !!state.useCube,
  useJacoby: !!state.useJacoby,
  useBeaver: !!state.useBeaver,
  openingPending: !!state.openingPending,
  crawfordGame: !!state.crawfordGame,
  crawfordPlayed: !!state.crawfordPlayed,
  timeLimitSec: Number(state.timeLimitSec) || 0,
  clocks: state.clocks ? { w: Number(state.clocks.w) || 0, b: Number(state.clocks.b) || 0 } : { w: 0, b: 0 },
  cubeVal: state.cubeVal || 1,
  cubeOwner: state.cubeOwner || null,
  doubleOfferBy: state.doubleOfferBy || null,
  beavered: !!state.beavered,
  resignOfferBy: state.resignOfferBy || null,
  resignOfferMult: Number(state.resignOfferMult) || 0,
  resignPrevPhase: state.resignPrevPhase || 'roll',
  lastNotice: state.lastNotice || '',
  lastMoveSummary: state.lastMoveSummary && typeof state.lastMoveSummary === 'object' ? state.lastMoveSummary : null,
  moveHistory: Array.isArray(state.moveHistory) ? state.moveHistory.slice(-4) : [],
  winner: state.winner || null,
  winType: state.winType || 1,
  aiColor: null,
  aiLevel: 3,
  matchUid: state.matchUid || g?.matchUid || '',
  gameLuckTotals: state.gameLuckTotals || { w: 0, b: 0 },
  gameLuckCount: state.gameLuckCount || { w: 0, b: 0 },
  matchGames: state.reviewBundle?.matchGames || (state.matchUid && g?.matchUid === state.matchUid ? g.matchGames : []),
  reviewLog: state.reviewBundle?.reviewLog || {
   luckTotals: state.luckTotals || g?.reviewLog?.luckTotals || { w: 0, b: 0 },
   luckCount: state.luckCount || g?.reviewLog?.luckCount || { w: 0, b: 0 },
   topLucky: (state.matchUid && g?.matchUid === state.matchUid ? g?.reviewLog?.topLucky : []) || [],
   topUnlucky: (state.matchUid && g?.matchUid === state.matchUid ? g?.reviewLog?.topUnlucky : []) || [],
   mistakes: (state.matchUid && g?.matchUid === state.matchUid ? g?.reviewLog?.mistakes : []) || [],
   cubeMistakes: (state.matchUid && g?.matchUid === state.matchUid ? g?.reviewLog?.cubeMistakes : []) || []
  },
  turnId: state.turnId || 1
 };
 selectedFrom = null;
 pendingSteps = [];
 turnBackup = (g.phase === 'move' && !g.noMoves) ? bgCloneBoardState(g) : null;
 if (g.phase === 'game-over' || g.phase === 'match-over' || g.phase === 'double-offer' || g.phase === 'resign-offer') bgCloseResignModal();
 if ((prevPhase === 'roll' || prevPhase === 'move' || prevPhase === 'double-offer' || prevPhase === 'resign-offer') && (g.phase === 'game-over' || g.phase === 'match-over')) {
  bgRecordFinishedGame(g);
  bgCelebrateWin();
 }
 else if (g.phase === 'roll' || g.phase === 'move') bgStopCelebration();
 if (bgOnline?.gameNotice && bgOnline.gameNoticeTone === 'warn') bgSetGameNotice('', '');
 bgRender();
 const rdOpen = document.getElementById('bg-review-modal'); if (rdOpen?.open) bgRenderReviewModal();
 if (g.phase === 'move') { if (g.noMoves) bgMaybeAutoSkipNoMoves(); else bgMaybeAutoBearOff(); }
 else bgMaybeAutoRoll();
}

function bgApplyRemoteAction(msg, guestCol) {
 if (!bgOnline?.isHost || !g) return;
 if (msg.action === 'roll' && g.phase === 'roll' && g.turn === guestCol) { bgDoRoll(); return; }
 if (msg.action === 'offerDouble' && g.turn === guestCol && bgCanOfferDoubleNow()) { bgOfferDouble(); return; }
 if (msg.action === 'respondDouble' && g.phase === 'double-offer' && g.doubleOfferBy !== guestCol) { bgRespondDouble(!!msg.accept); return; }
 if (msg.action === 'beaverDouble' && g.phase === 'double-offer' && g.doubleOfferBy !== guestCol && bgCanBeaverNow()) { bgBeaverDouble(); return; }
 if (msg.action === 'offerResign' && (g.phase === 'roll' || g.phase === 'move')) { bgOfferResign(guestCol, msg.mult); return; }
 if (msg.action === 'respondResign' && g.phase === 'resign-offer' && g.resignOfferBy !== guestCol) { bgRespondResign(!!msg.accept); return; }
 if (msg.action === 'nextGame' && (g.phase === 'game-over' || g.phase === 'match-over')) { bgStartNextGameInMatch(); return; }
 if (msg.action === 'resign' && (g.phase === 'roll' || g.phase === 'move' || g.phase === 'double-offer')) {
  const winnerCol = bgOppCol(guestCol);
  const rName = guestCol === 'w' ? g.names.w : g.names.b;
  const wName = winnerCol === 'w' ? g.names.w : g.names.b;
  bgFinishGame(winnerCol, bgWinMultiplier(g, winnerCol), rName + L(' hat aufgegeben – ', ' resigned — ', ' hett upgeven – ') + wName + L(' gewinnt!', ' wins!', ' winnt!'), { resigned: true, resignedBy: guestCol });
  bgBroadcastState(); bgRender(); return;
 }
 if (msg.action === 'commitMoves' && g.phase === 'move' && g.turn === guestCol && Array.isArray(msg.steps)) {
  const legalTurns = bgComputeLegalTurns(g, guestCol, g.remDice);
  if (legalTurns.length === 0 && msg.steps.length === 0) {
   bgCommitTurn();
   return;
  }
  let cur = bgCloneBoardState(g);
  const rem = g.remDice.slice();
  const appliedSteps = [];
  let ok = true;
  for (const s of msg.steps) {
   const idx = rem.indexOf(s.die);
   if (idx < 0) { ok = false; break; }
   const valid = bgAllowedFirstSteps(cur, guestCol, rem).find(x => x.die === s.die && x.from === s.from && x.to === s.to);
   if (!valid) { ok = false; break; }
   rem.splice(idx, 1);
   cur = bgApplyStep(cur, guestCol, valid);
   appliedSteps.push(valid);
  }
  const targetSig = bgStateSig(cur);
  if (ok && legalTurns.some(t => bgStateSig(t.endState) === targetSig)) {
   g.points = cur.points; g.bar = cur.bar; g.off = cur.off;
   g.usedDice = appliedSteps.map(s => s.die);
   g.remDice = [];
   pendingSteps = appliedSteps;
   bgCommitTurn();
  } else {
   bgBroadcastState();
  }
 }
}

function bgStartOnlineMatch() {
 if (!bgOnline?.isHost || bgOnline.players.length < 2) return;
 bgStopCelebration();
 const hostCol = (hostColorPref === 'w' || hostColorPref === 'b') ? hostColorPref : (() => { const rb = new Uint8Array(1); crypto.getRandomValues(rb); return (rb[0] & 1) ? 'w' : 'b'; })();
 bgOnline.myColor = hostCol;
 bgOnline.players[0].color = hostCol;
 bgOnline.players[1].color = bgOppCol(hostCol);
 const names = hostCol === 'w'
  ? { w: bgOnline.players[0].name, b: bgOnline.players[1].name }
  : { w: bgOnline.players[1].name, b: bgOnline.players[0].name };
 g = bgMakeNewGame({
  mode: 'online', names, matchTarget: cfgMatchTarget, useCube: cfgUseCube, useJacoby: cfgUseJacoby, useBeaver: cfgUseBeaver, timeLimitSec: cfgTimeLimitSec,
  turn: 'w', turnId: (g?.turnId || 0) + 1
 });
 csvFeedback = '';
 bgOnline.status = ''; bgSetGameNotice('', '');
 bgBroadcastState();
 bgRender();
 bgMaybeAutoRoll();
}

async function bgCreateRoom() {
 const hostName = bgRequireOnlineName();
 if (!hostName) return;
 const pinEl = document.getElementById('bg-pin-input');
 const typedPin = String(pinEl?.value || bgOnline?.pin || '').trim();
 const rawPin = typedPin || String(1000 + (() => { const a = new Uint32Array(1), lim = Math.floor(4294967296 / 9000) * 9000; do { crypto.getRandomValues(a); } while (a[0] >= lim); return a[0] % 9000; })());
 if (!/^\d{4}$/.test(rawPin)) {
  bgOnline.status = L('Der Zugangscode muss aus 4 Ziffern bestehen.', 'The access code must be 4 digits.', 'De Togangscode mutt ut 4 Ziffern bestahn.');
  bgRender(); return;
 }
 bgResetOnline(true);
 bgOnline.onlineName = hostName;
 window.PartygamesNet?.resetPinAttempts?.('bg');
 bgOnline.isHost = true;
 bgOnline.hostName = hostName;
 bgOnline.pin = rawPin;
 bgOnline.players = [{ name: hostName, color: 'w', peerId: 'host', resumeToken: '', offline: false }];
 bgOnline.view = 'host-wait';
 bgOnline.status = L('Erstelle Raum …', 'Creating room …', 'Maak Ruum apen …');
 bgRender();
 const session = bgOnline;
 try {
  await window.PartygamesNet.loadPeerLib();
  if (typeof window.Peer !== 'function') throw Error('PeerJS missing');
 } catch (_) {
  if (bgOnline === session) { bgOnline.status = L('Online-Bibliothek nicht erreichbar.', 'Online library unreachable.', 'Online-Bibliothek nich erreichbar.'); bgRender(); }
  return;
 }
 const trySlot = idx => {
  if (bgOnline !== session) return;
  if (idx >= BG_ROOM_SLOTS.length) {
   bgOnline.status = L('Alle 4 Räume sind belegt. Bitte später erneut versuchen.', 'All 4 rooms are busy. Please try again later.', 'All 4 Rüüm sünd belegt.');
   bgOnline.view = 'lobby'; bgRender(); return;
  }
  const slot = BG_ROOM_SLOTS[idx];
  const p = bgMakePeer('bg-host', BG_ROOM_PREFIX + slot);
  bgOnline.peer = p;
  let opened = false;
  const openT = bgLater(() => { if (!opened && bgOnline === session) { try { p.destroy(); } catch (_) {} trySlot(idx + 1); } }, 8000);
  p.on('open', () => {
   if (bgOnline !== session) return;
   opened = true; clearTimeout(openT);
   bgOnline.roomCode = slot;
   bgOnline.status = L('Raum bereit. Code an Freunde weitergeben. Seite geöffnet lassen.', 'Room ready. Share code with friends. Keep page open.', 'Ruum bereit. Code an Frünnen wietergeven. Siet apen laten.');
   bgRender();
  });
  p.on('error', err => {
   if (bgOnline !== session) return;
   if (!opened && err?.type === 'unavailable-id') { clearTimeout(openT); try { p.destroy(); } catch (_) {} trySlot(idx + 1); return; }
   bgOnline.status = L('Verbindungsfehler: ', 'Connection error: ', 'Verbindungsfehler: ') + (err?.type || 'error');
   bgRender();
  });
  p.on('disconnected', () => { if (bgOnline === session && !p.destroyed) { try { p.reconnect(); } catch (_) {} } });
  p.on('connection', conn => {
   if (bgOnline !== session) return;
   conn.on('data', d => {
    if (bgOnline !== session || !d || d.protocol !== BG_PROTOCOL) return;
    if (d.type === 'BG_DISCOVER') {
     try { conn.send({ type: 'BG_ROOM_INFO', protocol: BG_PROTOCOL, hostName: bgOnline.hostName, count: bgOnline.players.length, started: !!g }); } catch (err) { window.PartygamesNet?.logSendError?.('bg', err, 'BG_ROOM_INFO'); }
     bgLater(() => { if (!bgOnline?.conns.includes(conn)) { try { conn.close(); } catch (_) {} } }, 3500);
     return;
    }
    if (d.type === 'BG_PING') { try { conn.send({ type: 'BG_PONG', protocol: BG_PROTOCOL }); } catch (err) { window.PartygamesNet?.logSendError?.('bg', err, 'BG_PONG'); } return; }
    if (d.type === 'BG_PONG') return;
    if (d.type === 'BG_LEFT') {
     const idxL = bgOnline.conns.indexOf(conn);
     if (idxL >= 0) {
      const pl = bgOnline.players[idxL + 1];
      const leftName = String(d.name || pl?.name || L('Gegenspieler', 'Opponent', 'Gegenspeler')).slice(0, 24);
      conn.intentionalClose = true;
      try { conn.close(); } catch (_) {}
      if (g) {
       if (pl) { pl.offline = true; pl.resumeToken = ''; }
       bgOnline.conns[idxL] = null;
       const note = leftName + L(' hat die Partie verlassen.', ' left the match.', ' hett de Partie verlaten.');
       bgOnline.status = note; bgSetGameNotice(note, 'warn');
      } else {
       bgOnline.conns.splice(idxL, 1); bgOnline.players.splice(idxL + 1, 1);
       bgOnline.status = leftName + L(' hat die Lobby verlassen.', ' left the lobby.', ' hett de Lobby verlaten.');
      }
      bgRender();
     }
     return;
    }
    if (d.type === 'BG_RESUME' && typeof d.token === 'string') {
     const pIdx = bgOnline.players.findIndex((pl, k) => k > 0 && pl.resumeToken === d.token);
     if (pIdx < 1) { try { conn.send({ type: 'BG_REJECT', protocol: BG_PROTOCOL, reason: 'expired' }); } catch (err) { window.PartygamesNet?.logSendError?.('bg', err, 'BG_REJECT'); } return; }
     const oldConn = bgOnline.conns[pIdx - 1];
     bgOnline.conns[pIdx - 1] = conn;
     bgOnline.players[pIdx].peerId = conn.peer;
     bgOnline.players[pIdx].offline = false;
     bgOnline.status = bgOnline.players[pIdx].name + L(' ist wieder verbunden.', ' reconnected.', ' is wedder verbunden.');
     if (g) bgSetGameNotice(bgOnline.status, 'ok', 4000);
     if (oldConn && oldConn !== conn) { oldConn.intentionalClose = true; try { oldConn.close(); } catch (_) {} }
     bgBroadcastLobby();
     if (g) bgBroadcastState();
     bgRender(); return;
    }
    if (d.type === 'BG_JOIN') {
     const bgPinChk = window.PartygamesNet?.checkPinAttempt ? window.PartygamesNet.checkPinAttempt('bg', conn.peer, String(d.pin || '') === bgOnline.pin) : { allowed: String(d.pin || '') === bgOnline.pin, locked: false, retryAfterSec: 0 };
     if (!bgPinChk.allowed) { try { conn.send({ type: 'BG_REJECT', protocol: BG_PROTOCOL, reason: bgPinChk.locked ? 'pin-locked' : 'pin', retryAfterSec: bgPinChk.retryAfterSec }); setTimeout(() => { try { conn.close(); } catch (_) {} }, 250); } catch (err) { window.PartygamesNet?.logSendError?.('bg', err, 'BG_REJECT'); } return; }
     if (g || bgOnline.players.length >= 2) { try { conn.send({ type: 'BG_REJECT', protocol: BG_PROTOCOL, reason: 'full' }); } catch (err) { window.PartygamesNet?.logSendError?.('bg', err, 'BG_REJECT'); } return; }
     const guestName = String(d.name || 'Gast').trim().slice(0, 24) || 'Gast';
     if (bgOnline.players.some(pl => String(pl.name || '').trim().toLocaleLowerCase() === guestName.toLocaleLowerCase())) { try { conn.send({ type: 'BG_REJECT', protocol: BG_PROTOCOL, reason: 'name' }); } catch (err) { window.PartygamesNet?.logSendError?.('bg', err, 'BG_REJECT'); } return; }
     bgOnline.conns = [conn];
     bgOnline.players = [bgOnline.players[0], { name: guestName, color: 'b', peerId: conn.peer, resumeToken: bgMakeToken(), offline: false }];
     bgOnline.status = guestName + L(' ist beigetreten – bereit zum Starten!', ' joined — ready to start!', ' is bitreden – klaar to’n Starten!');
     bgBroadcastLobby(); bgRender(); return;
    }
    const cIdx = bgOnline.conns.indexOf(conn);
    if (cIdx >= 0 && !bgOnline.players[cIdx + 1]?.offline && d.type === 'BG_ACT') {
     bgApplyRemoteAction(d, bgOnline.players[cIdx + 1].color);
    }
   });
   const drop = () => {
    if (bgOnline !== session || conn.intentionalClose) return;
    const idxC = bgOnline.conns.indexOf(conn);
    if (idxC < 0) return;
    if (g) {
     const pl = bgOnline.players[idxC + 1];
     if (pl) pl.offline = true;
     bgOnline.status = L('Gegenspieler kurz getrennt – warte auf Wiederverbindung …', 'Opponent disconnected — waiting for reconnect …', 'Gegenspeler kort trennt – warte up Wedderverbindung …');
     bgSetGameNotice(bgOnline.status, 'warn');
     if (pl?.resumeToken) {
      bgLater(() => {
       if (bgOnline === session && pl.offline && pl.resumeToken) {
        const note = L('Gegenspieler getrennt (Wiederverbindung abgelaufen).', 'Opponent disconnected (reconnect timed out).', 'Gegenspeler trennt (Wedderverbindung aflopen).');
        bgOnline.status = note; bgSetGameNotice(note, 'warn'); bgRender();
       }
      }, BG_RETRY_WINDOW);
     }
    } else {
     bgOnline.conns.splice(idxC, 1); bgOnline.players.splice(idxC + 1, 1);
     bgOnline.status = L('Gast hat die Lobby verlassen.', 'Guest left the lobby.', 'Gast hett de Lobby verlaten.');
    }
    bgRender();
   };
   conn.on('close', drop);
   conn.on('error', drop);
  });
 };
 trySlot(0);
}

async function bgScanRooms() {
 if (!bgOnline || bgOnline.scanning) return;
 const guestName = bgRequireOnlineName();
 if (!guestName) return;
 bgOnline.onlineName = guestName;
 bgOnline.joinExpanded = true;
 bgOnline.view = 'lobby';
 bgOnline.knownRooms = {};
 bgOnline.probeState = Object.fromEntries(BG_ROOM_SLOTS.map(s => [s, 'searching']));
 bgOnline.scanning = true;
 bgOnline.status = L('Prüfe Räume 1–4 …', 'Checking rooms 1–4 …', 'Prööv Rüüm 1–4 …');
 bgRender();
 const session = bgOnline;
 session.scanController = window.PartygamesNet.scanRooms({
  role: 'bg-scan', slots: BG_ROOM_SLOTS, prefix: BG_ROOM_PREFIX, protocol: BG_PROTOCOL,
  queryType: 'BG_DISCOVER', probeTimeoutMs: 22000, regTimeoutMs: 15000, retryDelayMs: 300, parallel: 2,
  onPeerCreated: p => { if (bgOnline === session) session.peer = p; },
  parseReply: (d, code) => d && d.protocol === BG_PROTOCOL && d.type === 'BG_ROOM_INFO'
   ? { slot: code, num: Number(code) - 999, hostName: String(d.hostName || 'Host').slice(0, 24), count: Math.max(1, Math.min(2, Number.isInteger(Number(d.count)) ? Number(d.count) : 1)), started: !!d.started }
   : null,
  onState: (code, st, room) => {
   if (bgOnline !== session) return;
   session.probeState[code] = st;
   if (st === 'found' && room) session.knownRooms[code] = room;
   bgRender();
  },
  onFinish: reason => {
   if (bgOnline !== session) return;
   session.scanning = false; session.scanController = null;
   for (const s of BG_ROOM_SLOTS) if (session.probeState[s] === 'searching') session.probeState[s] = 'unreachable';
   session.status = reason === 'library-failed'
    ? L('Online-Bibliothek nicht erreichbar.', 'Online library unreachable.', 'Online-Bibliothek nich erreichbar.')
    : (Object.keys(session.knownRooms).length + ' ' + L('von 4 Räumen aktiv.', 'of 4 rooms active.', 'vun 4 Rüümen aktiv.'));
   { const blocked = BG_ROOM_SLOTS.filter(s => session.probeState[s] === 'unreachable').length; if (blocked && reason !== 'library-failed') session.status += ' · ' + L('Raum gefunden, aber keine Direktverbindung möglich (Mobilfunk oder strenges WLAN?). Beide Geräte ins selbe WLAN oder einen TURN-Server in ice-config.js eintragen.','Room found, but no direct connection is possible (mobile data or strict Wi-Fi?). Use the same Wi-Fi or add a TURN server in ice-config.js.','Ruum funnen, man keen Direktverbinnen mööglich (Mobilfunk oder strengt WLAN?). Beide Geräte int sülvige WLAN oder een TURN-Server in ice-config.js indregen.'); }
   bgRender();
  }
 });
}

function bgRetryGuest(session, keepNotice = false) {
 if (bgOnline !== session || !session.resumeToken || session.retryTimer) return;
 session.retryDeadline ||= Date.now() + BG_RETRY_WINDOW;
 if (Date.now() >= session.retryDeadline) {
  session.resumeToken = ''; session.retryDeadline = 0;
  session.status = L('Wiederverbindung nicht gelungen. Bitte neu beitreten.', 'Could not reconnect. Please rejoin.', 'Wedderverbindung nich gelungen. Bitte nieg bitreden.');
  if (g) bgSetGameNotice(session.status, 'warn');
  bgRender(); return;
 }
 session.status = L('Verbindung unterbrochen – verbinde neu …', 'Connection lost — reconnecting …', 'Verbindung ünnerbroken – verbinn nieg …');
 if (g && (!keepNotice || !session.gameNotice)) bgSetGameNotice(session.status, 'warn');
 bgRender();
 session.retryTimer = bgLater(() => {
  session.retryTimer = null;
  if (bgOnline === session) bgJoinRoom(session.roomCode, session.pin, session);
 }, 2500);
}

async function bgJoinRoom(slot, pin, resume = null) {
 if (!bgOnline) return;
 if (!BG_ROOM_SLOTS.includes(String(slot)) || !/^\d{4}$/.test(String(pin))) {
  bgOnline.pinModalError = L('Bitte einen 4-stelligen Zugangscode eingeben.', 'Please enter a 4-digit access code.', 'Bitte eenen 4-stelligen Togangscode ingeven.');
  bgRender(); return;
 }
 const guestName = resume ? resume.onlineName : bgRequireOnlineName();
 if (!guestName) return;
 if (!resume) bgResetOnline(true);
 else {
  const old = resume.peer; resume.peer = null;
  for (const c of resume.conns) { c.intentionalClose = true; try { c.close(); } catch (_) {} }
  resume.conns = [];
  try { old?.destroy(); } catch (_) {}
 }
 const session = bgOnline;
 bgOnline.onlineName = guestName;
 bgOnline.isHost = false;
 bgOnline.roomCode = String(slot);
 bgOnline.pin = String(pin);
 bgOnline.pinModalCode = null;
 bgOnline.pinModalError = '';
 bgOnline.view = 'guest-wait';
 bgOnline.status = L('Verbinde mit Raum ', 'Connecting to room ', 'Verbinn mit Ruum ') + (Number(slot) - 999) + ' …';
 bgRender();
 try {
  await window.PartygamesNet.loadPeerLib();
  if (typeof window.Peer !== 'function') throw Error('PeerJS missing');
 } catch (_) {
  if (bgOnline !== session) return;
  if (resume) { bgRetryGuest(session); return; }
  bgOnline.status = L('Online-Bibliothek nicht erreichbar.', 'Online library unreachable.', 'Online-Bibliothek nich erreichbar.');
  bgRender(); return;
 }
 if (bgOnline !== session) return;
 const p = bgMakePeer('bg-guest', null);
 bgOnline.peer = p;
 let joined = false;
 const joinT = bgLater(() => {
  if (!joined && bgOnline === session && session.peer === p) {
   if (resume) { bgRetryGuest(session); return; }
   bgOnline.status = L('Zeitüberschreitung beim Beitreten. Raum & Code prüfen.', 'Join timed out. Check room & code.', 'Tietöverschritten bi’n Bitreden.');
   bgRender();
  }
 }, resume ? 5000 : 25000);
 p.on('open', () => {
  if (bgOnline !== session || session.peer !== p) return;
  const conn = p.connect(BG_ROOM_PREFIX + bgOnline.roomCode, { reliable: true });
  bgOnline.conns = [conn];
  window.PartygamesNet.watchTransportFailure(conn, () => {
   if (bgOnline !== session || session.peer !== p || conn.intentionalClose) return;
   try { conn.close(); } catch (_) {}
   if (session.resumeToken) bgRetryGuest(session);
  });
  conn.on('open', () => {
   if (bgOnline !== session || session.peer !== p) return;
   try {
    conn.send(resume
     ? { type: 'BG_RESUME', protocol: BG_PROTOCOL, token: session.resumeToken }
     : { type: 'BG_JOIN', protocol: BG_PROTOCOL, pin: bgOnline.pin, name: guestName });
   } catch (err) { window.PartygamesNet?.logSendError?.('bg', err, resume ? 'BG_RESUME' : 'BG_JOIN'); }
  });
  conn.on('data', d => {
   if (bgOnline !== session || !d || d.protocol !== BG_PROTOCOL) return;
   if (d.type === 'BG_PING') { try { conn.send({ type: 'BG_PONG', protocol: BG_PROTOCOL }); } catch (err) { window.PartygamesNet?.logSendError?.('bg', err, 'BG_PONG'); } return; }
   if (d.type === 'BG_PONG') return;
   if (d.type === 'BG_LEFT') {
    clearTimeout(joinT);
    session.resumeToken = ''; session.retryDeadline = 0;
    if (session.retryTimer) { clearTimeout(session.retryTimer); session.retryTimer = null; }
    conn.intentionalClose = true; try { conn.close(); } catch (_) {}
    const leftName = String(d.name || session.hostName || 'Host').slice(0, 24);
    const note = leftName + L(' hat den Raum geschlossen.', ' closed the room.', ' hett den Ruum dichtmaakt.');
    bgOnline.status = note; if (g) bgSetGameNotice(note, 'warn');
    bgRender(); return;
   }
   if (d.type === 'BG_REJECT') {
    clearTimeout(joinT);
    session.resumeToken = ''; session.retryDeadline = 0;
    if (session.retryTimer) { clearTimeout(session.retryTimer); session.retryTimer = null; }
    conn.intentionalClose = true; try { conn.close(); } catch (_) {}
    const bgWait = Math.max(1, Number(d.retryAfterSec) || 15);
    bgOnline.status = d.reason === 'pin-locked'
     ? L('Zu viele falsche Zugangscodes. Bitte ' + bgWait + ' Sek. warten.', 'Too many wrong access codes. Please wait ' + bgWait + 's.', 'To vele verkehrte Togangscodes. Bitte ' + bgWait + ' Sek. töven.')
     : d.reason === 'pin'
     ? L('Falscher Zugangscode.', 'Wrong access code.', 'Falscher Togangscode.')
     : d.reason === 'name'
      ? L('Dieser Name ist in der Lobby bereits vergeben. Bitte einen anderen Namen wählen.', 'That name is already taken in this lobby. Please pick another name.', 'Disse Naam is in de Lobby al vergeven. Bitte eenen annern Naam wählen.')
     : d.reason === 'expired'
      ? L('Sitzung abgelaufen – bitte neu beitreten.', 'Session expired — please rejoin.', 'Sitzung aflopen – bitte nieg bitreden.')
      : L('Raum ist bereits voll oder Partie läuft schon.', 'Room is full or match started.', 'Ruum is al vull oder Partie löppt al.');
    bgOnline.view = 'lobby'; bgRender(); return;
   }
   if (d.type === 'BG_LOBBY') {
    joined = true; clearTimeout(joinT);
    session.retryDeadline = 0;
    if (session.retryTimer) { clearTimeout(session.retryTimer); session.retryTimer = null; }
    if (d.color === 'w' || d.color === 'b') bgOnline.myColor = d.color;
    if (typeof d.resumeToken === 'string') session.resumeToken = d.resumeToken;
    bgOnline.hostName = String(d.hostName || 'Host');
    bgOnline.players = Array.isArray(d.players) ? d.players : [];
    bgOnline.view = 'guest-wait';
    bgOnline.status = L('In der Lobby – warte auf Spielstart durch den Host …', 'In lobby — waiting for host to start …', 'In de Lobby – warte up Spölstart dörch den Host …');
    bgRender(); return;
   }
   if (d.type === 'BG_STATE' && d.state) {
    const wasResuming = !!resume || session.retryDeadline > 0;
    joined = true; clearTimeout(joinT);
    session.retryDeadline = 0;
    if (session.retryTimer) { clearTimeout(session.retryTimer); session.retryTimer = null; }
    if (wasResuming) { session.status = L('Wieder verbunden.', 'Reconnected.', 'Wedder verbunden.'); bgSetGameNotice(session.status, 'ok', 4000); }
    bgApplyStateFromHost(d.state, d.color);
   }
   if (d.type === 'BG_REVIEW_SYNC' && d.protocol === BG_PROTOCOL && g && (!d.matchUid || d.matchUid === g.matchUid)) {
    if (d.reviewLog && typeof d.reviewLog === 'object') g.reviewLog = d.reviewLog;
    if (Array.isArray(d.matchGames)) g.matchGames = d.matchGames;
    const curNum = g.matchGames?.[g.matchGames.length - 1]?.gameNum || 1;
    if (d.gameLuckTotals && d.gameLuckCount && (!d.gameNum || d.gameNum === curNum)) {
     g.gameLuckTotals = d.gameLuckTotals;
     g.gameLuckCount = d.gameLuckCount;
     if (g.statsRecorded && g.statsGameNum === curNum) bgApplyLateLuckToStats(g);
    }
    const rdOpen = document.getElementById('bg-review-modal'); if (rdOpen?.open) bgRenderReviewModal();
   }
  });
  const drop = () => {
   if (bgOnline !== session || session.peer !== p || conn.intentionalClose) return;
   if (session.resumeToken) bgRetryGuest(session);
   else { bgOnline.status = L('Verbindung zum Host getrennt.', 'Disconnected from host.', 'Verbindung to’n Host trennt.'); bgRender(); }
  };
  conn.on('close', drop);
  conn.on('error', drop);
 });
 p.on('error', () => { if (bgOnline === session && session.resumeToken) bgRetryGuest(session); });
}

async function bgShareCode(fromHostRoom = false) {
 const pinEl = document.getElementById('bg-pin-input');
 let pin = fromHostRoom ? String(bgOnline?.pin || '') : String(pinEl?.value || bgOnline?.pin || '').trim();
 if (!fromHostRoom && !pin) { pin = '1111'; if (pinEl) pinEl.value = pin; if (bgOnline) bgOnline.pin = pin; }
 if (!/^\d{4}$/.test(pin)) {
  if (bgOnline) { bgOnline.status = L('Der Zugangscode muss aus 4 Ziffern bestehen.', 'The access code must be 4 digits.', 'De Togangscode mutt ut 4 Ziffern bestahn.'); bgRender(); }
  return;
 }
 const hostName = bgRequireOnlineName();
 if (!hostName) return;
 const roomLabel = fromHostRoom && bgOnline?.roomCode ? (L('Raum ', 'Room ', 'Ruum ') + (Number(bgOnline.roomCode) - 999)) : L('Raum 1–4', 'Room 1–4', 'Ruum 1–4');
 const text = 'Backgammon · ' + hostName + ' · ' + roomLabel + ' · ' + L('Zugangscode ', 'Access code ', 'Togangscode ') + pin + '\n' + window.PartygamesNet.APP_URL + '\n' + L('Code in der Lobby eingeben und beitreten.', 'Enter the code in the lobby and join.', 'Code in de Lobby ingeven un bitreden.');
 const res = await window.PartygamesNet.shareOrCopy('Partygames – Backgammon', text);
 if (res === 'aborted') return;
 if (bgOnline) {
  bgOnline.status = res === 'shared'
   ? L('Einladung geteilt ✓', 'Invitation shared ✓', 'Inladung deelt ✓')
   : (res === 'copied' ? L('Zugangscode & Einladung in Zwischenablage kopiert ✓', 'Access code & invite copied ✓', 'Togangscode & Inladung kopeert ✓') : text);
  bgRender();
 }
}

setInterval(() => {
 if (app.hidden || document.hidden || !bgOnline) return;
 for (const c of bgOnline.conns) {
  if (c && c.open) { try { c.send({ type: 'BG_PING', protocol: BG_PROTOCOL }); } catch (err) { window.PartygamesNet?.logSendError?.('bg', err, 'BG_PING'); } }
 }
}, 8000);

setInterval(() => {
 if (app.hidden || !g || g.mode === 'tutorial' || !g.timeLimitSec) return;
 if (g.mode !== 'online' && document.querySelector('dialog[open]')) return;
 if (g.phase !== 'roll' && g.phase !== 'move' && g.phase !== 'double-offer' && g.phase !== 'resign-offer') return;
 const activeCol = (g.phase === 'double-offer' ? bgOppCol(g.doubleOfferBy) : (g.phase === 'resign-offer' ? bgOppCol(g.resignOfferBy) : g.turn));
 if (!g.clocks || typeof g.clocks[activeCol] !== 'number') return;
 const cKey = g.turnId + ':' + activeCol;
 if (g.clockKey !== cKey) {
  g.clockKey = cKey;
  g.delaySec = 10;
 }
 if (g.delaySec > 0) {
  g.delaySec = Math.max(0, g.delaySec - 1);
  out.querySelectorAll(`[data-bg-delay="${activeCol}"]`).forEach(el => {
   el.textContent = '+' + g.delaySec + 's';
   el.classList.toggle('expired', g.delaySec <= 0);
  });
  return;
 }
 g.clocks[activeCol] = Math.max(0, g.clocks[activeCol] - 1);
 const rem = g.clocks[activeCol];
 out.querySelectorAll(`[data-bg-clock="${activeCol}"]`).forEach(el => {
  el.textContent = '⏱ ' + bgFormatClock(rem);
  el.classList.toggle('low', rem <= 20);
 });
 if (rem <= 0) {
  if (g.mode === 'online' && !bgOnline?.isHost) return; // host is authoritative
  const loserName = activeCol === 'w' ? g.names.w : g.names.b;
  const winnerCol = bgOppCol(activeCol);
  const winnerName = winnerCol === 'w' ? g.names.w : g.names.b;
  bgClearAiTimer();
  bgFinishGame(winnerCol, 1, loserName + L(': Zeit abgelaufen – ', ': time expired — ', ': Tiet aflopen – ') + winnerName + L(' gewinnt!', ' wins!', ' winnt!'));
  if (g.mode === 'online' && bgOnline?.isHost) bgBroadcastState();
  bgRender();
 }
}, 1000);

window.bgOnlineSnapshot = () => bgOnline ? {
 view: bgOnline.view, isHost: bgOnline.isHost, myColor: bgOnline.myColor,
 roomCode: bgOnline.roomCode, registered: !!bgOnline.peer?.open, playersCount: bgOnline.players.length,
 scanning: bgOnline.scanning, probeState: bgOnline.probeState,
 inGame: !!g && g.mode === 'online', status: bgOnline.status
} : null;

// ============================================================================
// Tutorial Helpers
// ============================================================================
function bgGetTrackLessons(track = tutTrack) {
 const api = window.PartygamesBackgammonTutorial;
 if (!api) return [];
 return track === 'advanced' ? (api.ADVANCED_LESSONS || []) : (api.BEGINNER_LESSONS || api.LESSONS || []);
}
function bgGetTrackDone(track = tutTrack) {
 return track === 'advanced' ? tutDoneAdv : tutDoneBeg;
}
function bgLoadTutorialLesson(idx, track = tutTrack) {
 const api = window.PartygamesBackgammonTutorial;
 tutTrack = track === 'advanced' ? 'advanced' : 'beginner';
 const lessons = bgGetTrackLessons(tutTrack);
 if (!api || !lessons.length) return;
 bgStopCelebration();
 bgMode = 'tutorial';
 tutIdx = Math.max(0, Math.min(lessons.length - 1, idx));
 const les = lessons[tutIdx];
 tutSolved = false; tutShowHint = false; tutFeedback = ''; tutFeedbackType = '';
 selectedFrom = null; pendingSteps = [];
 g = bgMakeNewGame({ mode: 'tutorial', names: { w: L('Du', 'You', 'Du'), b: 'Tutorial' }, turn: 'w' });
 g.points = les.points.slice();
 g.bar = { ...les.bar };
 g.off = { ...les.off };
 g.dice = les.dice.slice();
 g.remDice = les.dice.slice();
 g.usedDice = [];
 g.phase = 'move';
 turnBackup = bgCloneBoardState(g);
 bgRender();
}

function bgCheckTutorialProgress() {
 const api = window.PartygamesBackgammonTutorial;
 const lessons = bgGetTrackLessons(tutTrack);
 const les = lessons[tutIdx];
 if (!g || !les) return;
 const remSteps = bgAllowedFirstSteps(g, 'w', g.remDice);
 if (g.remDice.length === 0 || !remSteps.length) {
  let ok = true;
  if (les.id === 'bg-hit') ok = g.bar.b >= 1;
  else if (les.id === 'bg-bar') ok = g.bar.w === 0;
  else if (les.id === 'bg-point') ok = g.points[4] >= 2;
  else if (les.id === 'bg-double') ok = g.points[5] >= 2;
  else if (les.id === 'bg-bearoff') ok = g.off.w >= 15;
  else if (les.id === 'bg-adv-golden5') ok = g.points[4] >= 2;
  else if (les.id === 'bg-adv-barpoint') ok = g.points[6] >= 2;
  else if (les.id === 'bg-adv-prime') ok = g.points[7] >= 2;
  else if (les.id === 'bg-adv-anchor') ok = g.points[19] >= 2;
  else if (les.id === 'bg-adv-doublehit') ok = g.bar.b >= 2 && g.points[4] >= 2 && g.points[2] >= 2;
  else if (les.id === 'bg-adv-cover') ok = g.points[3] >= 2 && !g.points.some(v => v === 1);
  else if (les.id === 'bg-adv-safebear') ok = !g.points.some(v => v === 1);
  else if (les.id === 'bg-adv-forcedhigh') ok = g.points[3] >= 1;
  else if (les.id === 'bg-adv-escape') ok = g.points[23] === 0 && g.points[12] >= 3;
  else if (les.id === 'bg-adv-race') ok = g.off.w >= 15;
  if (ok) {
   tutSolved = true;
   tutFeedbackType = 'ok';
   tutFeedback = L(les.success.de, les.success.en, les.success.pd);
   const doneArr = bgGetTrackDone(tutTrack);
   if (!doneArr.includes(les.id)) { doneArr.push(les.id); api.saveDone(doneArr, tutTrack); }
   buzz([30, 40, 60]);
   if (tutIdx === lessons.length - 1) bgCelebrateWin();
  } else {
   tutFeedbackType = 'err';
   tutFeedback = L('Fast! Tippe auf „Neu“ oder „Tipp“ und probiere es nochmal.', 'Almost! Tap “Reset” or “Hint” and try again.', 'Bienah! Tipp up „Nieg“ oder „Tipp“ un prööv nochmaal.');
  }
 }
 bgRender();
}

// ============================================================================
// Board Click Handling
// ============================================================================
function bgBlockedReason(pos) {
 const L = window.collectionL || ((de) => de);
 const myBar = g.turn === 'w' ? g.bar.w : g.bar.b;
 if (myBar > 0 && pos !== 'bar') {
  return {
   logReason: 'Stein liegt noch auf der Bar (zuerst Bar einspielen)',
   notice: L(
    'Du hast noch einen Stein auf der Bar – spiele zuerst diesen ein!',
    'You still have a checker on the bar — enter it first!',
    'Du hest noch een Steen up de Bar – speel toeerst den in!'
   )
  };
 }
 if (!Array.isArray(g.remDice) || !g.remDice.length) {
  return {
   logReason: 'Keine Restwürfel mehr übrig',
   notice: L(
    'Keine Restwürfel mehr übrig – du kannst den Zug beenden.',
    'No dice remaining — you can finish your turn.',
    'Keene Restwörpels mehr över – du kannst den Toog afsluuten.'
   )
  };
 }
 if (typeof pos === 'number') {
  const side = bgSideNum(g.turn);
  const val = g.points[pos] * side;
  if (val <= 0) {
   return {
    logReason: 'Auf diesem Feld liegt kein eigener Stein',
    notice: L(
     'Auf Punkt ' + (pos + 1) + ' liegt kein eigener Stein.',
     'There is no own checker on point ' + (pos + 1) + '.',
     'Up Punkt ' + (pos + 1) + ' liggt keen egen Steen.'
    )
   };
  }
  const uniqueDice = Array.from(new Set(g.remDice));
  let hasRawStep = false;
  let allBlocked = true;
  for (const d of uniqueDice) {
   const rawSteps = bgLegalStepsForDie(g, g.turn, d).filter(s => s.from === pos);
   if (rawSteps.length) hasRawStep = true;
   const to = side === 1 ? (pos - d) : (pos + d);
   if (to >= 0 && to < 24) {
    if (g.points[to] * side >= -1) allBlocked = false;
   } else if (bgCanBearOff(g, g.turn)) {
    allBlocked = false;
   }
  }
  if (!hasRawStep && allBlocked) {
   return {
    logReason: 'Zielfelder mit Restwürfeln blockiert oder unzulässig',
    notice: L(
     'Von Punkt ' + (pos + 1) + ' sind die Zielpunkte mit den Restwürfeln blockiert oder nicht erlaubt.',
     'Target points from point ' + (pos + 1) + ' are blocked or not allowed with remaining dice.',
     'Van Punkt ' + (pos + 1) + ' sünd de Teelfeller blockeert oder nich verlöövt.'
    )
   };
  }
  return {
   logReason: 'Zugpflicht (maximale Würfelzahl bzw. höherer Würfel) schließt diesen Zug aus',
   notice: L(
    'Punkt ' + (pos + 1) + ' geht jetzt nicht – wegen Zugpflicht (möglichst viele Würfel bzw. höherer Würfel).',
    'Point ' + (pos + 1) + ' cannot move now due to forced play (max dice / higher die).',
    'Punkt ' + (pos + 1) + ' geiht nu nich – wegen de Toogpflicht (so veel Wörpels as mööglich).'
   )
  };
 }
 return {
  logReason: 'Kein legaler Zug mit Restwürfeln möglich',
  notice: L(
   'Mit den aktuellen Restwürfeln ist hier kein Zug möglich.',
   'No move is possible here with the remaining dice.',
   'Mit de Restwörpels is hier keen Toog möglich.'
  )
 };
}

function bgLogBlockedTap(pos, reason) {
 if (!g || g.mode === 'tutorial') return;
 if (!Array.isArray(g.diagLog)) g.diagLog = [];
 const posLabel = pos === 'bar' ? 'Bar' : (pos === 'off' ? 'Off' : ('Punkt ' + (Number(pos) + 1)));
 const who = g.turn === 'w' ? g.names.w : g.names.b;
 const snap = Array.isArray(g.points)
  ? (g.points.join(',') + '|B:' + g.bar.w + '/' + g.bar.b + '|O:' + g.off.w + '/' + g.off.b)
  : '';
 g.diagLog.push({
  kind: 'blocked-tap',
  who,
  posLabel,
  dice: g.remDice.join('-'),
  barW: g.bar.w,
  barB: g.bar.b,
  snap,
  reason
 });
 if (g.diagLog.length > 260) g.diagLog.splice(0, g.diagLog.length - 260);
}

function bgHandlePointOrBarClick(pos) {
 if (!bgCanActNow() || g.phase !== 'move') return;
 const allowed = bgAllowedFirstSteps(g, g.turn, g.remDice);
 const myBar = g.turn === 'w' ? g.bar.w : g.bar.b;

 // Direct Bar entry when tapping a legal entry point while a checker is on the bar
 if (myBar > 0 && typeof pos === 'number' && g.mode !== 'tutorial') {
  const barEntrySteps = allowed.filter(s => s.from === 'bar' && s.to === pos);
  if (barEntrySteps.length) {
   const frontDie = g.remDice[0];
   const frontMatch = barEntrySteps.find(s => s.die === frontDie);
   bgPlayLocalStep(frontMatch || barEntrySteps.sort((a, b) => a.die - b.die)[0]);
   return;
  }
 }

 // 1-Click Mode (in real games, when enabled): tapping a checker/bar immediately plays the front die
 if (cfgOneClick && g.mode !== 'tutorial' && pos !== 'off') {
  const fromSteps = allowed.filter(s => s.from === pos);
  if (fromSteps.length) {
   const frontDie = g.remDice[0];
   const frontMatch = fromSteps.find(s => s.die === frontDie);
   bgPlayLocalStep(frontMatch || fromSteps[0]);
   return;
  }
 }

 if (selectedFrom !== null) {
  const match = allowed.filter(s => s.from === selectedFrom && s.to === pos);
  if (match.length) {
   const frontDie = g.remDice[0];
   const frontMatch = match.find(s => s.die === frontDie);
   bgPlayLocalStep(frontMatch || match.sort((a, b) => a.die - b.die)[0]);
   return;
  }
 }

 const fromSteps = allowed.filter(s => s.from === pos);
 if (fromSteps.length) {
  selectedFrom = (selectedFrom === pos) ? null : pos;
  bgRender();
 } else {
  const info = bgBlockedReason(pos);
  bgLogBlockedTap(pos, info.logReason);
  if (g.mode !== 'tutorial' && info.notice) {
   g.lastNotice = info.notice;
   bgRender();
   return;
  }
  if (selectedFrom !== null) {
   selectedFrom = null;
   bgRender();
  }
 }
}

// ============================================================================
// Rendering
// ============================================================================
function bgDieHTML(val, used = false, rolling = false, isFront = false, sideCol = 'w') {
 const pal = sideCol === 'b'
  ? { die: '#18181b', cupDark: '#d4d4d8', pip: '#fafafa' }
  : { die: '#fffdf7', cupDark: '#d97706', pip: '#1c1917' };
 return `<span class="bg-die-wrap${used ? ' used' : ''}${rolling && !used ? ' rolling' : ''}${isFront && !used ? ' front' : ''}">${window.PartygamesUI.dieSVG(val, { pal, inset: 4, strokeWidth: 4, pipRadius: 9 })}</span>`;
}

function bgRenderBoardMarkup(flipForBlack, hintFrom = null, hintTo = null) {
 const isMirrored = cfgMirrorBoard === 'left' && (!g || g.mode !== 'tutorial');
 const topPts = flipForBlack
  ? [11,10,9,8,7,6, 5,4,3,2,1,0]
  : [12,13,14,15,16,17, 18,19,20,21,22,23];
 const botPts = flipForBlack
  ? [12,13,14,15,16,17, 18,19,20,21,22,23]
  : [11,10,9,8,7,6, 5,4,3,2,1,0];
 if (isMirrored) { topPts.reverse(); botPts.reverse(); }

 const canMove = bgCanActNow() && g.phase === 'move';
 const allowed = canMove ? bgAllowedFirstSteps(g, g.turn, g.remDice) : [];
 const myBarCnt = canMove ? (g.turn === 'w' ? g.bar.w : g.bar.b) : 0;
 const effectiveFrom = selectedFrom !== null ? selectedFrom : (myBarCnt > 0 && allowed.some(s => s.from === 'bar') ? 'bar' : null);
 const legalTargets = new Set(
  effectiveFrom === 'bar'
   ? allowed.filter(s => s.from === 'bar').map(s => s.to)
   : (effectiveFrom !== null ? allowed.filter(s => s.from === effectiveFrom).map(s => s.to) : [])
 );
 const rawLastSteps = (!pendingSteps.length && Array.isArray(g.lastMoveSummary?.steps)) ? g.lastMoveSummary.steps : [];
 const viewerCol = g.mode === 'online' ? (bgOnline?.myColor || 'w') : (g.aiColor ? bgOppCol(g.aiColor) : g.turn);
 const showLastMove = rawLastSteps.length > 0 && (
  cfgLastMoveMark === 'on' ||
  (cfgLastMoveMark === 'opponent' && g.lastMoveSummary?.col && g.lastMoveSummary.col !== viewerCol)
 );
 const lastSteps = showLastMove ? rawLastSteps : [];
 const lastFromSet = new Set(lastSteps.map(s => s.from));
 const lastToSet = new Set(lastSteps.map(s => s.to));

 const renderPt = (idx, isTop, colPos) => {
  const v = g.points[idx];
  const cnt = Math.abs(v);
  const col = v > 0 ? 'w' : 'b';
  const showCnt = Math.min(cnt, 5);
  const isLandPt = bgLastLanded.pt === idx && (Date.now() - bgLastLanded.ts) < 340;
  let chks = '';
  for (let k = 0; k < showCnt; k++) {
   const label = (k === showCnt - 1 && cnt > 5) ? String(cnt) : '';
   const landCls = (isLandPt && k === showCnt - 1) ? ' bg-chk-land' : '';
   chks += `<span class="bg-chk ${col}${landCls}">${label}</span>`;
  }
  const triCls = ((idx % 2 === 0) ? 'tri-a' : 'tri-b');
  const cls = ['bg-pt', isTop ? 'top' : 'bot', triCls];
  if (selectedFrom === idx) cls.push('sel');
  if (legalTargets.has(idx)) cls.push('tgt');
  if (hintFrom === idx) cls.push('hint-from');
  if (hintTo === idx) cls.push('hint-to');
  if (lastFromSet.has(idx)) cls.push('last-from');
  if (lastToSet.has(idx)) cls.push('last-to');
  const gridCol = colPos < 6 ? (colPos + 1) : (colPos + 2);
  const gridRow = isTop ? 1 : 2;
  const ptLabel = bgDisplayPointNum(idx, flipForBlack);
  return `<button type="button" class="${cls.join(' ')}" style="grid-column:${gridCol};grid-row:${gridRow}" data-bg="pt" data-idx="${idx}" aria-label="Punkt ${ptLabel}">`
   + `<span class="bg-tri"></span><span class="bg-stack">${chks}</span></button>`;
 };

 let cells = '';
 topPts.forEach((idx, i) => { cells += renderPt(idx, true, i); });
 botPts.forEach((idx, i) => { cells += renderPt(idx, false, i); });

 const renderNumRow = (arr, cls) => {
  let outRow = `<div class="bg-num-row ${cls}" aria-hidden="true">`;
  for (let i = 0; i < 6; i++) outRow += `<span class="bg-num-cell">${bgDisplayPointNum(arr[i], flipForBlack)}</span>`;
  outRow += `<span class="bg-num-cell"></span>`;
  for (let i = 6; i < 12; i++) outRow += `<span class="bg-num-cell">${bgDisplayPointNum(arr[i], flipForBlack)}</span>`;
  return outRow + `</div>`;
 };

 const topBarCol = flipForBlack ? 'w' : 'b';
 const botBarCol = flipForBlack ? 'b' : 'w';
 const renderBarSlot = col => {
  const cnt = col === 'w' ? g.bar.w : g.bar.b;
  const isTurnBar = canMove && g.turn === col && cnt > 0;
  const cls = ['bg-bar-slot'];
  if (isTurnBar) cls.push('tgt');
  if (selectedFrom === 'bar' && g.turn === col) cls.push('sel');
  if (hintFrom === 'bar' && (g.mode === 'tutorial' ? col === 'w' : g.turn === col)) cls.push('hint-from');
  if (lastFromSet.has('bar') && g.lastMoveSummary?.col === col) cls.push('last-from');
  const chkHtml = cnt > 0 ? `<span class="bg-chk ${col}" style="width:min(92%,21px);font-size:10px">${cnt > 1 ? cnt : ''}</span>` : '';
  return `<button type="button" class="${cls.join(' ')}" data-bg="bar" data-col="${col}"${isTurnBar ? '' : ' disabled'} aria-label="Bar ${col}">${chkHtml}</button>`;
 };

 const topPip = bgPipCount(g, topBarCol);
 const botPip = bgPipCount(g, botBarCol);
 const topDiff = bgFormatPipDiff(topPip, botPip);
 const botDiff = bgFormatPipDiff(botPip, topPip);
 const barHtml = `<div class="bg-bar-col"><span class="bg-bar-pip" title="Pip ${topBarCol === 'w' ? 'Weiß' : 'Schwarz'}: ${topPip} (${topDiff.txt})">${topPip}<span class="bg-pip-diff ${topDiff.cls}">${topDiff.txt}</span></span>${renderBarSlot(topBarCol)}<span class="bg-bar-label">BAR</span>${renderBarSlot(botBarCol)}<span class="bg-bar-pip" title="Pip ${botBarCol === 'w' ? 'Weiß' : 'Schwarz'}: ${botPip} (${botDiff.txt})">${botPip}<span class="bg-pip-diff ${botDiff.cls}">${botDiff.txt}</span></span></div>`;
 const themeCls = cfgBoardTheme === 'tournament' ? ' bg-theme-tournament' : '';
 return `<div class="bg-board-shell${themeCls}">${renderNumRow(topPts, 'top')}<div class="bg-board-grid">${cells}${barHtml}</div>${renderNumRow(botPts, 'bot')}</div>`;
}

function bgDisplayPointNum(idx, flipForBlack = false) {
 const useOwn = cfgPointNumbers === 'own' && flipForBlack && (!g || g.mode !== 'tutorial');
 return useOwn ? (24 - idx) : (idx + 1);
}
function bgFormatPipDiff(mine, opp) {
 const d = mine - opp;
 if (d === 0) return { txt: '±0', cls: 'even' };
 return d < 0 ? { txt: '\u2212' + Math.abs(d), cls: 'ahead' } : { txt: '+' + d, cls: 'behind' };
}
function bgPrefsSummaryText() {
 const parts = [
  cfgOneClick ? (cfgAutoConfirm ? L('1-Klick Turbo', '1-Click Turbo', '1-Klick Turbo') : L('1-Klick', '1-Click', '1-Klick')) : L('2-Klick', '2-Click', '2-Klick')
 ];
 if (cfgAutoRoll) parts.push(cfgAutoSkipNoMoves ? 'Auto+Skip' : 'Auto');
 if (cfgMoveSpeed === 'fast') parts.push(L('Schnell', 'Fast', 'Gau'));
 parts.push(cfgBoardTheme === 'tournament' ? L('Blau/Rot', 'Blue/Red', 'Blau/Root') : L('Klassisch', 'Classic', 'Klassisch'));
 return parts.join(' · ');
}
function bgUpdatePrefsSummary() {
 const txt = bgPrefsSummaryText();
 out.querySelectorAll('[data-bg-prefs-summary]').forEach(el => { el.textContent = txt; });
}
function bgRenderPrefsButtonHtml() {
 return `<button type="button" class="bg-style-btn" data-bg="open-settings">`
  + `<span class="bg-style-btn-label">⚙️ ${esc(L('Bedienung & Optik', 'Controls & look', 'Stüern & Optik'))}</span>`
  + `<span class="bg-style-btn-sub" data-bg-prefs-summary>${esc(bgPrefsSummaryText())}</span>`
  + `</button>`;
}
function bgRenderMatchRulesHtml(isOnline = false) {
 const title = isOnline
  ? L('Match-Regeln (für beide)', 'Match rules (both players)', 'Match-Regeln (för beide)')
  : L('Match-Regeln', 'Match rules', 'Match-Regeln');
 const showJacoby = cfgUseCube && cfgMatchTarget === 1;
 const showBeaver = cfgUseCube;
 const cubeExtrasHtml = showBeaver
  ? (showJacoby
   ? `<div><label for="bg-use-jacoby">${esc(L('Jacoby (Einzelspiel)', 'Jacoby (Single game)', 'Jacoby (Enkelspöl)'))}</label><select id="bg-use-jacoby"><option value="0"${!cfgUseJacoby?' selected':''}>${esc(L('Aus', 'Off', 'Ut'))}</option><option value="1"${cfgUseJacoby?' selected':''}>${esc(L('An (Gammon ab ×2)', 'On (Gammon at ×2)', 'An (Gammon af ×2)'))}</option></select></div>`
     + `<div><label for="bg-use-beaver">${esc(L('Beaver (Rück-Doppler)', 'Beaver (Redouble)', 'Beaver (Trügg-Verd.)'))}</label><select id="bg-use-beaver"><option value="0"${!cfgUseBeaver?' selected':''}>${esc(L('Aus', 'Off', 'Ut'))}</option><option value="1"${cfgUseBeaver?' selected':''}>${esc(L('An (×4 behalten)', 'On (Keep cube ×4)', 'An (×4 behollen)'))}</option></select></div>`
   : `<div style="grid-column:1 / -1"><label for="bg-use-beaver">${esc(L('Beaver (Rück-Doppler)', 'Beaver (Redouble)', 'Beaver (Trügg-Verd.)'))}</label><select id="bg-use-beaver"><option value="0"${!cfgUseBeaver?' selected':''}>${esc(L('Aus', 'Off', 'Ut'))}</option><option value="1"${cfgUseBeaver?' selected':''}>${esc(L('An (×4 behalten)', 'On (Keep cube ×4)', 'An (×4 behollen)'))}</option></select></div>`)
  : '';
 return `<div class="bg-prefs-section"><p class="bg-prefs-title">${esc(title)}</p>`
  + `<div class="bg-setup-grid">`
  + `<div><label for="bg-match-target">${esc(L('Match-Länge', 'Match length', 'Match-Längt'))}</label><select id="bg-match-target"><option value="1"${cfgMatchTarget===1?' selected':''}>${esc(L('Einzelspiel (1 Pkt.)', 'Single game (1 pt)', 'Enkelspöl (1 Pkt.)'))}</option><option value="3"${cfgMatchTarget===3?' selected':''}>${esc(L('Match bis 3 Punkte', 'Match to 3 points', 'Match bet 3 Punkte'))}</option><option value="5"${cfgMatchTarget===5?' selected':''}>${esc(L('Match bis 5 Punkte', 'Match to 5 points', 'Match bet 5 Punkte'))}</option><option value="7"${cfgMatchTarget===7?' selected':''}>${esc(L('Match bis 7 Punkte', 'Match to 7 points', 'Match bet 7 Punkte'))}</option><option value="9"${cfgMatchTarget===9?' selected':''}>${esc(L('Match bis 9 Punkte', 'Match to 9 points', 'Match bet 9 Punkte'))}</option><option value="11"${cfgMatchTarget===11?' selected':''}>${esc(L('Match bis 11 Punkte', 'Match to 11 points', 'Match bet 11 Punkte'))}</option></select></div>`
  + `<div><label for="bg-use-cube">${esc(L('Dopplerwürfel', 'Doubling cube', 'Verdubbel-Wörpel'))}</label><select id="bg-use-cube"><option value="0"${!cfgUseCube?' selected':''}>${esc(L('Aus (Standard)', 'Off (Default)', 'Ut (Standard)'))}</option><option value="1"${cfgUseCube?' selected':''}>${esc(L('An (×2..×64)', 'On (×2..×64)', 'An (×2..×64)'))}</option></select></div>`
  + cubeExtrasHtml
  + `<div style="grid-column:1 / -1"><label for="bg-time-limit">${esc(L('Zeitlimit', 'Time limit', 'Tietlimit'))}</label><select id="bg-time-limit"><option value="0"${cfgTimeLimitSec===0?' selected':''}>${esc(L('Aus (Kein Limit)', 'Off (No limit)', 'Ut (Keen Limit)'))}</option><option value="60"${cfgTimeLimitSec===60?' selected':''}>${esc(L('1 Minute', '1 minute', '1 Minuut'))}</option><option value="180"${cfgTimeLimitSec===180?' selected':''}>${esc(L('3 Minuten', '3 minutes', '3 Minuten'))}</option><option value="300"${cfgTimeLimitSec===300?' selected':''}>${esc(L('5 Minuten', '5 minutes', '5 Minuten'))}</option></select></div>`
  + `</div></div>`;
}
let bgSettingsPreviewCol = 'b'; // 'b' default so Eigene Sicht vs Weiß-Sicht visibly differs
let bgSettingsTab = 'look'; // 'look' | 'controls'
let bgSettingsResetNotice = false;
function bgArePrefsDefault() {
 return cfgOneClick === true
  && cfgAutoConfirm === false
  && cfgAutoRoll === false
  && cfgAutoSkipNoMoves === false
  && cfgMoveSpeed === 'normal'
  && cfgBoardTheme === 'classic'
  && cfgLastMoveMark === 'on'
  && cfgPointNumbers === 'own'
  && cfgMirrorBoard === 'right';
}
function bgResetModalPrefs() {
 cfgOneClick = true;
 cfgAutoConfirm = false;
 cfgAutoRoll = false;
 cfgAutoSkipNoMoves = false;
 cfgMoveSpeed = 'normal';
 cfgBoardTheme = 'classic';
 cfgLastMoveMark = 'on';
 cfgPointNumbers = 'own';
 cfgMirrorBoard = 'right';
 if (autoRollTimer) { clearTimeout(autoRollTimer); autoRollTimer = null; }
 app.classList.remove('bg-fast');
 bgSaveCfg();
 bgSettingsResetNotice = true;
 if (g) bgRender();
 bgUpdatePrefsSummary();
}
function bgApplyPrefChange(prefKey, value) {
 bgSettingsResetNotice = false;
 if (prefKey === 'one-click') { cfgOneClick = value !== '0'; cfgAutoConfirm = value === '1-auto'; bgSaveCfg(); if (g) bgRender(); bgUpdatePrefsSummary(); return true; }
 if (prefKey === 'auto-roll') {
  cfgAutoRoll = value !== '0';
  cfgAutoSkipNoMoves = value === '1-skip';
  bgSaveCfg();
  if ((!cfgAutoRoll || (!cfgAutoSkipNoMoves && g?.phase === 'move' && g?.noMoves)) && autoRollTimer) { clearTimeout(autoRollTimer); autoRollTimer = null; }
  else if (g && g.phase === 'roll') bgMaybeAutoRoll();
  else if (g && g.phase === 'move' && g.noMoves && cfgAutoSkipNoMoves) bgMaybeAutoSkipNoMoves();
  if (g) bgRender();
  bgUpdatePrefsSummary();
  return true;
 }
 if (prefKey === 'move-speed') {
  cfgMoveSpeed = value === 'fast' ? 'fast' : 'normal';
  bgSaveCfg();
  app.classList.toggle('bg-fast', cfgMoveSpeed === 'fast');
  if (g) bgRender();
  bgUpdatePrefsSummary();
  return true;
 }
 if (prefKey === 'board-theme') { cfgBoardTheme = value === 'tournament' ? 'tournament' : 'classic'; bgSaveCfg(); if (g) bgRender(); bgUpdatePrefsSummary(); return true; }
 if (prefKey === 'last-move-mark') { cfgLastMoveMark = ['on','off','opponent'].includes(value) ? value : 'on'; bgSaveCfg(); if (g) bgRender(); bgUpdatePrefsSummary(); return true; }
 if (prefKey === 'point-numbers') {
  cfgPointNumbers = ['own','white'].includes(value) ? value : 'own';
  if (bgSettingsPreviewCol === 'w') bgSettingsPreviewCol = 'b';
  bgSaveCfg();
  if (g) bgRender();
  bgUpdatePrefsSummary();
  return true;
 }
 if (prefKey === 'mirror-board') { cfgMirrorBoard = value === 'left' ? 'left' : 'right'; bgSaveCfg(); if (g) bgRender(); bgUpdatePrefsSummary(); return true; }
 return false;
}
function bgSettingsDiePal() {
 return bgSettingsPreviewCol === 'b'
  ? { die: '#18181b', cupDark: '#d4d4d8', pip: '#fafafa' }
  : { die: '#fffdf7', cupDark: '#d97706', pip: '#1c1917' };
}
function bgRenderSettingsPreviewHtml() {
 const flipForBlack = bgSettingsPreviewCol === 'b';
 const isMirrored = cfgMirrorBoard === 'left';
 const themeCls = cfgBoardTheme === 'tournament' ? ' is-tournament' : ' is-classic';
 const pts = flipForBlack
  ? [12,13,14,15,16,17, 18,19,20,21,22,23]
  : [11,10,9,8,7,6, 5,4,3,2,1,0];
 if (isMirrored) pts.reverse();
 const sample = flipForBlack
  ? { 12: 2, 16: -2, 18: -3, 19: 1, 20: -2 }
  : { 11: -2, 7: 2, 5: 3, 4: -1, 3: 2 };
 const pvFrom = flipForBlack ? 23 : 0;
 const pvTo = flipForBlack ? 19 : 4;
 const showLast = cfgLastMoveMark !== 'off';
 const isHome = idx => flipForBlack ? idx >= 18 : idx <= 5;
 const leftLabel = isMirrored ? L('Heimfeld', 'Home board', 'Heemfeld') : L('Außenfeld', 'Outer board', 'Butenfeld');
 const rightLabel = isMirrored ? L('Außenfeld', 'Outer board', 'Butenfeld') : L('Heimfeld', 'Home board', 'Heemfeld');
 const ptHtml = (idx, pos) => {
  const v = sample[idx] || 0;
  const cnt = Math.abs(v);
  const col = v > 0 ? 'w' : 'b';
  let chks = '';
  for (let k = 0; k < Math.min(cnt, 3); k++) chks += `<span class="bg-pv-chk ${col}"></span>`;
  const cls = ['bg-pv-pt', idx % 2 === 0 ? 'tri-a' : 'tri-b'];
  if (isHome(idx)) cls.push('is-home-pt');
  if (showLast && idx === pvFrom) cls.push('is-last-from');
  if (showLast && idx === pvTo) cls.push('is-last-to');
  const gridCol = pos < 6 ? (pos + 1) : (pos + 2);
  return `<div class="${cls.join(' ')}" style="grid-column:${gridCol}"><span class="bg-pv-tri"></span><span class="bg-pv-stack">${chks}</span></div>`;
 };
 const numHtml = (idx, pos) => {
  const num = (cfgPointNumbers === 'own' && flipForBlack) ? (24 - idx) : (idx + 1);
  const gridCol = pos < 6 ? (pos + 1) : (pos + 2);
  return `<span class="bg-pv-num${isHome(idx) ? ' is-home-num' : ''}" style="grid-column:${gridCol}">${num}</span>`;
 };
 return `<div id="bg-settings-preview" class="bg-pv-shell${themeCls}" aria-hidden="true">`
  + `<div class="bg-pv-zones">`
  + `<span class="bg-pv-zone${isMirrored ? ' is-home' : ''}" style="grid-column:1 / span 6">${esc(leftLabel)}</span>`
  + `<span class="bg-pv-zone-bar" style="grid-column:7"></span>`
  + `<span class="bg-pv-zone${!isMirrored ? ' is-home' : ''}" style="grid-column:8 / span 6">${esc(rightLabel)}</span>`
  + `</div>`
  + `<div class="bg-pv-grid">`
  + pts.map((idx, pos) => ptHtml(idx, pos)).join('')
  + `<div class="bg-pv-bar" style="grid-column:7"><span>BAR</span></div>`
  + `</div>`
  + `<div class="bg-pv-num-row">${pts.map((idx, pos) => numHtml(idx, pos)).join('')}<span class="bg-pv-num-bar" style="grid-column:7"></span></div>`
  + `</div>`
  + `<div class="bg-pv-controls">`
  + `<span class="bg-pv-controls-lbl">${esc(L('Vorschau als:', 'Preview as:', 'Vörschau as:'))}</span>`
  + `<div class="bg-pv-col-toggle" role="group" aria-label="${esc(L('Vorschau-Perspektive', 'Preview side', 'Vörschau-Sicht'))}">`
  + `<button type="button" class="${flipForBlack ? 'is-active' : ''}" data-bg-opt="pv-col" data-val="b">${esc(L('Schwarz', 'Black', 'Swatt'))}</button>`
  + `<button type="button" class="${!flipForBlack ? 'is-active' : ''}" data-bg-opt="pv-col" data-val="w">${esc(L('Weiß', 'White', 'Witt'))}</button>`
  + `</div></div>`;
}
function bgRenderSpeedCardHtml(pulseDice = false) {
 const speedCls = cfgMoveSpeed === 'fast' ? ' is-fast' : '';
 const diePal = bgSettingsDiePal();
 const mkDie = val => window.PartygamesUI?.dieSVG
  ? `<span class="bg-pv-die${pulseDice ? ' rolling' : ''}">${window.PartygamesUI.dieSVG(val, { pal: diePal, inset: 4, strokeWidth: 4, pipRadius: 9 })}</span>`
  : `<span class="bg-pv-die${pulseDice ? ' rolling' : ''}">${val}</span>`;
 const speedNote = cfgMoveSpeed === 'fast'
  ? L('Schnell: kürzere Würfel-, Auto- & KI-Pausen.', 'Fast: shorter dice, auto-roll & AI pauses.', 'Gau: kortere Wörpel-, Auto- & KI-Pausen.')
  : L('Normal: ruhige Standard-Pausen für klare Züge.', 'Normal: calm default pauses for clear moves.', 'Normal: ruhige Standard-Pausen för klore Töög.');
 return `<div class="bg-speed-card${speedCls}">`
  + `<div class="bg-speed-head">`
  + `<span class="bg-opt-label bg-speed-lbl">${esc(L('Zug-Tempo', 'Move speed', 'Toog-Tempo'))}</span>`
  + `<div class="bg-speed-right">`
  + `<div class="bg-pv-speed-dice" aria-hidden="true">${mkDie(5)}${mkDie(3)}</div>`
  + `<button type="button" class="bg-speed-test-btn" data-bg-opt="test-speed" aria-label="${esc(L('Würfel-Tempo testen', 'Test dice speed', 'Wörpel-Tempo testen'))}">↻ ${esc(L('Test', 'Test', 'Test'))}</button>`
  + `</div></div>`
  + `<div class="bg-seg-grid bg-seg-2">`
  + `<button type="button" class="${cfgMoveSpeed === 'normal' ? 'is-active' : ''}" data-bg-opt="move-speed" data-val="normal">${esc(L('Normal', 'Normal', 'Normal'))}</button>`
  + `<button type="button" class="${cfgMoveSpeed === 'fast' ? 'is-active' : ''}" data-bg-opt="move-speed" data-val="fast">${esc(L('Schnell', 'Fast', 'Gau'))}</button>`
  + `</div>`
  + `<p class="bg-style-note">${esc(speedNote)}</p>`
  + `</div>`;
}
function bgRenderSettingsModal(pulseDice = false) {
 const dlg = document.getElementById('bg-settings-modal');
 const box = document.getElementById('bg-settings-content');
 const titleEl = document.getElementById('bg-settings-title');
 const closeBtn = document.getElementById('bg-settings-close');
 if (!dlg || !box) return;
 if (titleEl) titleEl.textContent = '⚙️ ' + L('Bedienung & Optik', 'Controls & look', 'Stüern & Optik');
 if (closeBtn) {
  closeBtn.textContent = '✕';
  closeBtn.setAttribute('aria-label', L('Schließen', 'Close', 'Tomaken'));
 }
 box.innerHTML = bgRenderLocalPrefsHtml(pulseDice);
}
function bgOpenSettingsModal() {
 const dlg = document.getElementById('bg-settings-modal');
 if (!dlg) return;
 settingsFocus = document.activeElement;
 bgSettingsResetNotice = false;
 bgRenderSettingsModal(false);
 if (!dlg.open) dlg.showModal();
}
function bgCloseSettingsModal() {
 const dlg = document.getElementById('bg-settings-modal');
 if (dlg && dlg.open) dlg.close();
}
function bgRenderLocalPrefsHtml(pulseDice = false) {
 const isLook = bgSettingsTab !== 'controls';
 const isDefault = bgArePrefsDefault();
 const tabIdLook = 'bg-tab-look';
 const tabIdCtrl = 'bg-tab-controls';
 const ctrlVal = !cfgOneClick ? '0' : (cfgAutoConfirm ? '1-auto' : '1');
 const rollVal = !cfgAutoRoll ? '0' : (cfgAutoSkipNoMoves ? '1-skip' : '1');
 const tabsHtml = `<div class="bg-tabs" role="tablist" aria-label="${esc(L('Einstellungsbereiche', 'Settings sections', 'Instelln-Bereiche'))}">`
  + `<button type="button" id="${tabIdLook}" role="tab" aria-selected="${isLook ? 'true' : 'false'}" aria-controls="bg-settings-panel" tabindex="${isLook ? '0' : '-1'}" class="bg-tab${isLook ? ' is-active' : ''}" data-bg-opt="tab" data-val="look">🎨 ${esc(L('Optik', 'Look', 'Optik'))}</button>`
  + `<button type="button" id="${tabIdCtrl}" role="tab" aria-selected="${!isLook ? 'true' : 'false'}" aria-controls="bg-settings-panel" tabindex="${!isLook ? '0' : '-1'}" class="bg-tab${!isLook ? ' is-active' : ''}" data-bg-opt="tab" data-val="controls">🎮 ${esc(L('Bedienung', 'Controls', 'Stüern'))}</button>`
  + `</div>`;
 let panelInner = '';
 if (isLook) {
  const numNote = bgSettingsPreviewCol === 'w'
   ? L('Punktnummern ändern sich nur, wenn du Schwarz spielst.', 'Point numbers only change when you play Black.', 'Punktnummern ännert sik bloots, wenn du Swatt spölst.')
   : L('Schwarz-Sicht: 6–1 (Eigene) statt 19–24 (Weiß-Sicht) im Heimfeld.', 'Black view: 6–1 (Own) vs. 19–24 (White view) in home board.', 'Swatt-Sicht: 6–1 (Egen) statt 19–24 (Witt-Sicht) in’t Heemfeld.');
  const legendHtml = cfgLastMoveMark === 'off'
   ? `<span class="bg-pv-legend-off">${esc(L('Aus', 'Off', 'Ut'))}</span>`
   : `<span class="bg-pv-legend"><span class="bg-pv-dot from"></span>${esc(L('Start', 'From', 'Start'))}<span class="bg-pv-dot to"></span>${esc(L('Ziel', 'To', 'Teel'))}</span>`;
  panelInner = `<div class="bg-opt-card-box">`
   + bgRenderSettingsPreviewHtml()
   + `<div class="bg-opt-group bg-opt-group-tight"><p class="bg-opt-label">${esc(L('Heimfeld', 'Home board', 'Heemfeld'))}</p>`
   + `<div class="bg-seg-grid bg-seg-2">`
   + `<button type="button" class="${cfgMirrorBoard === 'right' ? 'is-active' : ''}" data-bg-opt="mirror-board" data-val="right">${esc(L('Rechts', 'Right', 'Rechts'))}</button>`
   + `<button type="button" class="${cfgMirrorBoard === 'left' ? 'is-active' : ''}" data-bg-opt="mirror-board" data-val="left">${esc(L('Links', 'Left', 'Links'))}</button>`
   + `</div></div>`
   + `<div class="bg-opt-group"><p class="bg-opt-label">${esc(L('Punktnummern', 'Point numbers', 'Punktnummern'))}</p>`
   + `<div class="bg-seg-grid bg-seg-2">`
   + `<button type="button" class="${cfgPointNumbers === 'own' ? 'is-active' : ''}" data-bg-opt="point-numbers" data-val="own">${esc(L('Eigene', 'Own', 'Egen'))}</button>`
   + `<button type="button" class="${cfgPointNumbers === 'white' ? 'is-active' : ''}" data-bg-opt="point-numbers" data-val="white">${esc(L('Weiß-Sicht', 'White view', 'Witt-Sicht'))}</button>`
   + `</div><p class="bg-style-note">${esc(numNote)}</p></div>`
   + `</div>`
   + `<div class="bg-opt-card-box">`
   + `<div class="bg-opt-group bg-opt-group-first"><p class="bg-opt-label">${esc(L('Brett-Design', 'Board theme', 'Brett-Design'))}</p>`
   + `<div class="bg-opt-theme-grid">`
   + `<button type="button" class="bg-opt-card${cfgBoardTheme === 'classic' ? ' is-active' : ''}" data-bg-opt="board-theme" data-val="classic">`
   + `<span class="bg-opt-swatch"><span style="background:#c9a675"></span><span style="background:#7c3e26"></span></span>`
   + `<span>${esc(L('Klassisch', 'Classic', 'Klassisch'))}</span></button>`
   + `<button type="button" class="bg-opt-card${cfgBoardTheme === 'tournament' ? ' is-active' : ''}" data-bg-opt="board-theme" data-val="tournament">`
   + `<span class="bg-opt-swatch"><span style="background:#2ea3f2"></span><span style="background:#ef3b2d"></span></span>`
   + `<span>${esc(L('Blau / Rot', 'Blue / Red', 'Blau / Root'))}</span></button>`
   + `</div></div>`
   + `<div class="bg-opt-group"><div class="bg-opt-label-row"><p class="bg-opt-label">${esc(L('Letzter Zug', 'Last move', 'Letzten Toog'))}</p>${legendHtml}</div>`
   + `<div class="bg-seg-grid bg-seg-3">`
   + `<button type="button" class="${cfgLastMoveMark === 'on' ? 'is-active' : ''}" data-bg-opt="last-move-mark" data-val="on">${esc(L('Ein', 'On', 'An'))}</button>`
   + `<button type="button" class="${cfgLastMoveMark === 'off' ? 'is-active' : ''}" data-bg-opt="last-move-mark" data-val="off">${esc(L('Aus', 'Off', 'Ut'))}</button>`
   + `<button type="button" class="${cfgLastMoveMark === 'opponent' ? 'is-active' : ''}" data-bg-opt="last-move-mark" data-val="opponent">${esc(L('Gegner', 'Opponent', 'Gegner'))}</button>`
   + `</div></div>`
   + `</div>`;
 } else {
  const ctrlNote = !cfgOneClick
   ? L('Erst Stein wählen, dann Zielfeld antippen.', 'Select a checker first, then tap the target point.', 'Eerst Steen wählen, denn Teelfeld antippen.')
   : (cfgAutoConfirm
    ? L('Sofort ziehen; dein Zug endet automatisch.', 'Moves instantly; your turn ends automatically.', 'Foorts trecken; dien Toog geiht automatisch to Enn.')
    : L('Sofort ziehen; Abschluss über Bestätigen.', 'Moves instantly; finish your turn with confirm.', 'Foorts trecken; Enn över Bestätigen.'));
  const rollNote = !cfgAutoRoll
   ? L('Du würfelst zu Beginn jedes Zugs selbst.', 'You roll the dice manually at the start of each turn.', 'Du wörpelst bi jeden Toog sülvst.')
   : (cfgAutoSkipNoMoves
    ? L('Würfelt automatisch und überspringt Fehlwürfe.', 'Rolls automatically and skips blocked turns.', 'Wörpelt automatisch un överspringt Fehlwörp.')
    : L('Würfelt automatisch, außer wenn du doppeln darfst.', 'Rolls automatically unless you can offer a double.', 'Wörpelt automatisch, buten bi Dubbel-Anbott.'));
  panelInner = `<div class="bg-opt-group bg-opt-group-first"><p class="bg-opt-label">${esc(L('Steuerung', 'Controls', 'Stüern'))}</p>`
   + `<div class="bg-seg-grid bg-seg-3">`
   + `<button type="button" class="${ctrlVal === '0' ? 'is-active' : ''}" data-bg-opt="one-click" data-val="0">${esc(L('2-Klick', '2-Click', '2-Klick'))}</button>`
   + `<button type="button" class="${ctrlVal === '1' ? 'is-active' : ''}" data-bg-opt="one-click" data-val="1">${esc(L('1-Klick', '1-Click', '1-Klick'))}</button>`
   + `<button type="button" class="${ctrlVal === '1-auto' ? 'is-active' : ''}" data-bg-opt="one-click" data-val="1-auto">${esc(L('Turbo', 'Turbo', 'Turbo'))}</button>`
   + `</div><p class="bg-style-note">${esc(ctrlNote)}</p></div>`
   + `<div class="bg-opt-group"><p class="bg-opt-label">${esc(L('Auto-Würfeln', 'Auto-roll', 'Auto-Wörpeln'))}</p>`
   + `<div class="bg-seg-grid bg-seg-3">`
   + `<button type="button" class="${rollVal === '0' ? 'is-active' : ''}" data-bg-opt="auto-roll" data-val="0">${esc(L('Aus', 'Off', 'Ut'))}</button>`
   + `<button type="button" class="${rollVal === '1' ? 'is-active' : ''}" data-bg-opt="auto-roll" data-val="1">${esc(L('An', 'On', 'An'))}</button>`
   + `<button type="button" class="${rollVal === '1-skip' ? 'is-active' : ''}" data-bg-opt="auto-roll" data-val="1-skip">${esc(L('An + Skip', 'On + Skip', 'An + Skip'))}</button>`
   + `</div><p class="bg-style-note">${esc(rollNote)}</p></div>`
   + bgRenderSpeedCardHtml(pulseDice);
 }
 const footerStatus = bgSettingsResetNotice
  ? L('Zurückgesetzt', 'Reset to default', 'Trüggsett')
  : L('Sofort gespeichert', 'Saved automatically', 'Foorts spiekert');
 return tabsHtml
  + `<div id="bg-settings-panel" class="bg-tab-panel" role="tabpanel" aria-labelledby="${isLook ? tabIdLook : tabIdCtrl}">${panelInner}</div>`
  + `<div class="bg-style-footer">`
  + `<button type="button" class="bg-style-reset-btn" data-bg-opt="reset-defaults"${isDefault ? ' disabled' : ''}>↺ ${esc(L('Standard', 'Default', 'Standard'))}</button>`
  + `<span class="bg-style-saved">✓ ${esc(footerStatus)}</span>`
  + `<button type="button" class="bg-primary" data-bg-opt="done">✓ ${esc(L('Fertig', 'Done', 'Klaar'))}</button></div>`;
}

function renderOnlineLobby() {
 const o = bgOnline;
 let body = '';
 if (o.view === 'host-wait') {
  const roomNum = o.roomCode ? (Number(o.roomCode) - 999) : '…';
  const canStart = o.players.length === 2;
  body = `<div class="bg-online-box">`
   + `<div style="font-weight:800;color:#fde68a">${esc(L('Raum ', 'Room ', 'Ruum ') + roomNum)} · ${esc(L('Zugangscode', 'Access code', 'Togangscode'))}</div>`
   + `<div class="bg-code-box">${esc(o.pin)}</div>`
   + `<button type="button" class="pg-share-btn" data-bg="online-share-host" style="width:100%;margin-top:4px">${SHARE_SVG}<span>${esc(L('Code teilen & einladen', 'Share code & invite', 'Code delen & inladen'))}</span></button>`
   + `<p class="bg-note" style="margin-top:10px">${esc(L('Spieler in der Lobby: ', 'Players in lobby: ', 'Spelers in de Lobby: ') + o.players.length + '/2')}</p>`
   + `<ul style="margin:6px 0 10px;padding-left:18px">${o.players.map((p, i) => `<li><strong>${esc(p.name)}</strong>${i === 0 ? ' (Host)' : ''}</li>`).join('')}</ul>`
   + bgRenderMatchRulesHtml(true)
   + `<div class="bg-prefs-section"><p class="bg-prefs-title">${esc(L('Nur auf deinem Gerät', 'This device only', 'Bloots op dien Gerät'))}</p>`
   + bgRenderPrefsButtonHtml()
   + `</div>`
   + `<div style="display:grid;gap:8px;margin-top:12px">`
   + `<button type="button" class="bg-primary" data-bg="online-start"${canStart ? '' : ' disabled'}>${esc(L('Partie starten', 'Start match', 'Partie starten'))}</button>`
   + `<button type="button" data-bg="csv-import-btn"${canStart ? '' : ' disabled'}>📂 ${esc(L('Gespeicherte CSV laden (Online)', 'Load saved CSV (Online)', 'Spiekert CSV laden (Online)'))}</button>`
   + `<button type="button" data-bg="online-leave">${esc(L('Raum verlassen', 'Leave room', 'Ruum verlaten'))}</button>`
   + `</div></div>`;
 } else if (o.view === 'guest-wait') {
  body = `<div class="bg-online-box">`
   + `<p><strong>${esc(L('Raum ', 'Room ', 'Ruum ') + (Number(o.roomCode) - 999))}</strong> · Host: <strong>${esc(o.hostName)}</strong></p>`
   + `<p class="bg-note">${esc(o.status)}</p>`
   + `<div class="bg-prefs-section"><p class="bg-prefs-title">${esc(L('Nur auf deinem Gerät', 'This device only', 'Bloots op dien Gerät'))}</p>`
   + bgRenderPrefsButtonHtml()
   + `</div>`
   + `<button type="button" data-bg="online-leave" style="width:100%;margin-top:12px">${esc(L('Raum verlassen', 'Leave room', 'Ruum verlaten'))}</button>`
   + `</div>`;
 } else {
  let roomsHtml = '';
  if (o.joinExpanded) {
   roomsHtml = `<div class="bg-online-box" style="margin-top:10px">`
    + `<div class="pg-rooms-bar"><strong>${esc(L('Räume (1–4)', 'Rooms (1–4)', 'Rüüm (1–4)'))}</strong>`
    + `<div class="pg-rooms-bar-actions">`
    + `<button type="button" data-bg="online-open-manual" class="bg-primary">${esc(L('Code eingeben', 'Enter code', 'Code ingeven'))}</button>`
    + `<button type="button" data-bg="online-scan"${o.scanning ? ' disabled' : ''}>${esc(L('Aktualisieren', 'Refresh', 'Aktualiseren'))}</button>`
    + `</div></div>`
    + `<div class="bg-room-list">`
    + BG_ROOM_SLOTS.map(slot => {
     const num = Number(slot) - 999;
     const rm = o.knownRooms[slot];
     const st = o.probeState[slot] || 'idle';
     if (rm) {
      const full = rm.started || rm.count >= 2;
      return `<button type="button" class="bg-room-btn" data-bg="online-pick-room" data-slot="${slot}"${full ? ' disabled' : ''}>`
       + `<div style="display:flex;justify-content:space-between"><strong>${esc(L('Raum ','Room ','Ruum ') + num)} · ${esc(rm.hostName)}</strong><span>${rm.count}/2</span></div>`
       + `<div class="bg-note">${esc(full ? L('Bereits voll / läuft', 'Full / in progress', 'Al vull / löppt') : L('Tippen zum Beitreten', 'Tap to join', 'Antippen to’n Bitreden'))}</div></button>`;
     }
     const txt = st === 'searching' ? L('Suche …', 'Searching …', 'Söök …') : L('Kein aktiver Raum gefunden', 'No active room found', 'Keen aktiven Ruum funnen');
     return `<button type="button" class="bg-room-btn" disabled><div style="display:flex;justify-content:space-between"><strong>${esc(L('Raum ','Room ','Ruum ') + num)}</strong><span class="bg-note">${esc(st)}</span></div><div class="bg-note">${esc(txt)}</div></button>`;
    }).join('')
    + `</div></div>`;
  }
  const modalHtml = o.pinModalCode ? `<div class="bg-online-box" style="border-color:#fbbf24">`
   + `<strong>${esc(L('Raum beitreten', 'Join room', 'Ruum bitreden'))}</strong>`
   + (o.pinModalCode === 'manual'
    ? `<label for="bg-join-slot">${esc(L('Raum (1–4)', 'Room (1–4)', 'Ruum (1–4)'))}</label><select id="bg-join-slot">${BG_ROOM_SLOTS.map(s => `<option value="${s}">${esc(L('Raum ','Room ','Ruum ') + (Number(s)-999))}</option>`).join('')}</select>`
    : `<p class="bg-note">${esc(L('Raum ','Room ','Ruum ') + (Number(o.pinModalCode)-999))}</p>`)
   + `<label for="bg-join-pin">${esc(L('4-stelliger Zugangscode', '4-digit access code', '4-stelligen Togangscode'))}</label>`
   + `<input id="bg-join-pin" inputmode="numeric" maxlength="4" value="1111" autocomplete="off"/>`
   + (o.pinModalError ? `<p style="color:#fca5a5;font-size:13px">${esc(o.pinModalError)}</p>` : '')
   + `<div style="display:flex;gap:8px;margin-top:10px">`
   + `<button type="button" class="bg-primary" data-bg="online-confirm-join" style="flex:1">${esc(L('Beitreten', 'Join', 'Bitreden'))}</button>`
   + `<button type="button" data-bg="online-cancel-join">${esc(L('Abbrechen', 'Cancel', 'Afbreken'))}</button>`
   + `</div></div>` : '';

  body = bgRenderPrefsButtonHtml()
   + `<div class="bg-online-box" style="margin-top:8px">`
   + `<div class="pg-lobby-actions">`
   + `<button type="button" class="bg-primary pg-lobby-action-btn" data-bg="online-create"><span class="pg-lobby-action-title"><svg aria-hidden="true" style="width:15px;height:15px;flex:none"><use href="#fa-circle-plus"></use></svg><span>${esc(L('Lobby Erstellen', 'Create lobby', 'Lobby erstellen'))}</span></span><span class="pg-lobby-action-sub">${esc(L('Du wirst Host', 'You become host', 'Du warrst Host'))}</span></button>`
   + `<button type="button" class="pg-lobby-action-btn" data-bg="online-join-menu"><span class="pg-lobby-action-title"><svg aria-hidden="true" style="width:15px;height:15px;flex:none"><use href="#fa-right-to-bracket"></use></svg><span>${esc(L('Lobby beitreten', 'Join lobby', 'Lobby bitreden'))}</span></span><span class="pg-lobby-action-sub">${esc(L('Raum1 bis Raum4 anzeigen', 'Show Room1 to Room4', 'Ruum1 bet Ruum4 wiesen'))}</span></button>`
   + `</div>${modalHtml}${roomsHtml}`
   + `</div>`;
 }

 return `<p class="bg-note">${esc(L('Online · 2 Spieler · Klassisches Brettspiel', 'Online · 2 players · Classic Board Game', 'Online · 2 Spelers · Klassisch Brettspöl'))}</p>`
  + `<div class="bg-box"><div class="pg-setup-head-row"><h2>${esc(L('Online mit Freunden', 'Online with friends', 'Online mit Frünnen'))}</h2></div>`
  + (o.status ? `<p role="status" aria-live="polite" style="text-align:center;font-size:12.5px;font-weight:700;color:#bee4cc;margin:2px 0 8px">${esc(o.status)}</p>` : '')
  + `<label for="bg-online-name">${esc(L('Dein Name', 'Your name', 'Dien Naam'))}</label>`
  + `<input id="bg-online-name" maxlength="24" value="${esc(o.onlineName)}" placeholder="${esc(L('Name eingeben', 'Enter name', 'Naam ingeven'))}"/>`
  + `<div class="online-pin-diag-row">`
  + `<div class="online-pin-field-wrap"><label for="bg-pin-input">${esc(L('Zugangscode (4 Ziffern)', 'Access code (4 digits)', 'Togangscode (4 Ziffern)'))}</label>`
  + `<input id="bg-pin-input" class="online-pin-input" type="text" inputmode="numeric" maxlength="4" value="${esc(o.pin)}" placeholder="1111" autocomplete="off"/></div>`
  + `<button type="button" data-bg="online-diag" class="online-inline-diag-btn">${esc(L('Netzwerkdiagnose', 'Network diagnostics', 'Nettwarkdiagnose'))}</button>`
  + `</div>`
  + (o.view === 'lobby' ? `<button type="button" class="pg-share-btn" data-bg="online-share-pre" style="width:100%;margin-top:8px">${SHARE_SVG}<span>${esc(L('Code teilen & einladen', 'Share code & invite', 'Code delen & inladen'))}</span></button>` : '')
  + body
  + `<input type="file" id="bg-csv-file" accept=".csv,text/csv" hidden/></div>`;
}

function renderLocalSetup() {
 const vsAi = localOpponent !== 'human';
 const aiTag = 'KI (' + bgAiShortLabel(localAiLevel) + ')';
 const wVal = localOpponent === 'ai-w' ? aiTag : localNames.w;
 const bVal = localOpponent === 'ai-b' ? aiTag : localNames.b;

 return `<div class="bg-box"><div class="pg-setup-head-row"><h2>${esc(L('Auf einem Gerät spielen', 'Play on one device', 'Up een Gerät spölen'))}</h2></div>`
  + `<label for="bg-local-opponent">${esc(L('Spielmodus', 'Game mode', 'Spölmodus'))}</label>`
  + `<select id="bg-local-opponent">`
  + `<option value="ai-b"${localOpponent==='ai-b'?' selected':''}>${esc(L('Gegen KI (Du spielst Weiß)', 'Vs. AI (You play White)', 'Gegen KI (Du spölst Witt)'))}</option>`
  + `<option value="ai-w"${localOpponent==='ai-w'?' selected':''}>${esc(L('Gegen KI (Du spielst Schwarz)', 'Vs. AI (You play Black)', 'Gegen KI (Du spölst Swatt)'))}</option>`
  + `<option value="human"${localOpponent==='human'?' selected':''}>${esc(L('2 Spieler (Mensch gegen Mensch)', '2 Players (Human vs. Human)', '2 Spelers (Mensch gegen Mensch)'))}</option>`
  + `</select>`
  + (vsAi
   ? `<div class="bg-ai-slider-box">`
     + `<div class="bg-ai-slider-head"><label for="bg-local-ai-level">${esc(L('KI-Spielstärke', 'AI strength', 'KI-Spölstärk'))}</label>`
     + `<span id="bg-ai-level-readout" class="bg-ai-slider-val">${esc(bgAiLevelText(localAiLevel))}</span></div>`
     + `<input type="range" id="bg-local-ai-level" min="1" max="7" step="1" value="${localAiLevel}"/>`
     + `<div class="bg-ai-slider-scale"><span>1 · ${esc(L('Einsteiger','Beginner','Instieger'))}</span><span>4 · ${esc(L('Stark','Strong','Stark'))}</span><span>7 · ${esc(L('Meister','Master','Meester'))}</span></div>`
     + `</div>`
   : '')
  + `<div class="bg-setup-grid" style="margin-top:8px">`
  + `<div><label for="bg-local-w">${esc(L('Weiß', 'White', 'Witt'))}</label><input id="bg-local-w" maxlength="24" value="${esc(wVal)}"${localOpponent==='ai-w'?' disabled':''}/></div>`
  + `<div><label for="bg-local-b">${esc(L('Schwarz', 'Black', 'Swatt'))}</label><input id="bg-local-b" maxlength="24" value="${esc(bVal)}"${localOpponent==='ai-b'?' disabled':''}/></div>`
  + `</div>`
  + bgRenderMatchRulesHtml(false)
  + bgRenderPrefsButtonHtml()
  + `<div style="display:grid;gap:8px;margin-top:12px">`
  + `<button type="button" class="bg-primary" data-bg="local-start">${esc(L('Partie starten', 'Start match', 'Partie starten'))}</button>`
  + `<button type="button" data-bg="csv-import-btn">📂 ${esc(L('Gespeicherte CSV laden', 'Load saved CSV', 'Spiekert CSV laden'))}</button>`
  + `</div>`
  + (csvFeedback ? `<p class="bg-note">${esc(csvFeedback)}</p>` : '')
  + `<input type="file" id="bg-csv-file" accept=".csv,text/csv" hidden/></div>`;
}

function renderLearnMenu() {
 const begLessons = bgGetTrackLessons('beginner');
 const advLessons = bgGetTrackLessons('advanced');
 const begDone = begLessons.filter(l => tutDoneBeg.includes(l.id)).length;
 const advDone = advLessons.filter(l => tutDoneAdv.includes(l.id)).length;

 return `<div class="bg-box"><h2>${esc(L('Backgammon lernen', 'Learn Backgammon', 'Backgammon lehren'))}</h2>`
  + `<p class="bg-note">${esc(L('Wähle deinen Lernmodus – von den Grundregeln über taktische Spielsituationen bis zur Übungspartie mit Coach.', 'Choose your learning mode — from basic rules and tactical situations to a coached practice match.', 'Wähl dienen Lehrmodus – vun de Grundregeln över taktische Spölsituatschoonen bet to de Övenspartie mit Coach.'))}</p>`
  + `<div class="bg-learn-list">`
  + `<button type="button" class="bg-learn-btn bg-learn-primary" data-bg="learn-open-beg">`
  + `<div><div class="bg-learn-title">🎓 ${esc(L('Einsteiger-Tutorial', 'Beginner Tutorial', 'Instieger-Tutorial'))}</div>`
  + `<div class="bg-learn-sub">${esc(L('6 Grundlagen-Übungen · Ziehen, Schlagen, Bar, Pasch & Abtragen', '6 basic exercises · Moving, hitting, bar, doubles & bear-off', '6 Grundlagen-Öven · Teihn, Slahn, Bar, Pasch & Afdragen'))}</div></div>`
  + `<span class="bg-pill">${begDone} / ${begLessons.length}</span></button>`
  + `<button type="button" class="bg-learn-btn" data-bg="learn-open-adv">`
  + `<div><div class="bg-learn-title">🧠 ${esc(L('Fortgeschrittenen-Tutorial', 'Advanced Tutorial', 'Fortschreden-Tutorial'))}</div>`
  + `<div class="bg-learn-sub">${esc(L('10 Spielsituationen & Taktiken · 5er-Punkt, Prime, Anker, sicheres Abtragen', '10 game situations & tactics · 5-point, primes, anchors, safe bear-off', '10 Spölsituatschoonen & Taktiken · 5er-Punkt, Prime, Anker, seker Afdragen'))}</div></div>`
  + `<span class="bg-pill">${advDone} / ${advLessons.length}</span></button>`
  + `<button type="button" class="bg-learn-btn" data-bg="learn-open-practice">`
  + `<div><div class="bg-learn-title">🎲 ${esc(L('Übungspartie (mit Coach)', 'Practice Match (with Coach)', 'Övenspartie (mit Coach)'))}</div>`
  + `<div class="bg-learn-sub">${esc(L('Komplette Partie gegen KI · Tipp vorab & Zugbewertung nach jedem Zug', 'Full game vs. AI · pre-move hints & turn rating after every move', 'Komplette Partie gegen KI · Tipp vöraf & Toogbewerten na jeden Toog'))}</div></div>`
  + `<span class="bg-pill">Coach</span></button>`
  + `</div></div>`;
}

function renderPracticeSetup() {
 return `<div class="bg-box"><h2>🎲 ${esc(L('Übungspartie mit Coach', 'Coached Practice Match', 'Övenspartie mit Coach'))}</h2>`
  + `<p class="bg-note">${esc(L('Spiele eine komplette Partie gegen die KI. Nach jedem Wurf kannst du dir vorab den besten Zug anzeigen lassen – und nach dem Bestätigen bewertet der Coach deinen Zug.', 'Play a full match against the AI. Ask for the best move hint after any roll, and after confirming your turn the coach rates your play.', 'Spöl eene komplette Partie gegen de KI. Na jeden Worp kannst du di vöraf den besten Toog wiesen laten – un dorna bewertet de Coach dienen Toog.'))}</p>`
  + `<label for="bg-practice-color">${esc(L('Deine Farbe', 'Your color', 'Diene Farv'))}</label>`
  + `<select id="bg-practice-color">`
  + `<option value="w"${practiceColor==='w'?' selected':''}>${esc(L('Weiß (du startest)', 'White (you start)', 'Witt (du startst)'))}</option>`
  + `<option value="b"${practiceColor==='b'?' selected':''}>${esc(L('Schwarz (KI startet)', 'Black (AI starts)', 'Swatt (KI start)'))}</option>`
  + `</select>`
  + `<div class="bg-ai-slider-box">`
  + `<div class="bg-ai-slider-head"><label for="bg-practice-ai-level">${esc(L('KI-Spielstärke', 'AI strength', 'KI-Spölstärk'))}</label>`
  + `<span id="bg-practice-level-readout" class="bg-ai-slider-val">${esc(bgAiLevelText(practiceAiLevel))}</span></div>`
  + `<input type="range" id="bg-practice-ai-level" min="1" max="7" step="1" value="${practiceAiLevel}"/>`
  + `<div class="bg-ai-slider-scale"><span>1 · ${esc(L('Einsteiger','Beginner','Instieger'))}</span><span>4 · ${esc(L('Stark','Strong','Stark'))}</span><span>7 · ${esc(L('Meister','Master','Meester'))}</span></div>`
  + `</div>`
  + `<div style="display:grid;gap:8px;margin-top:12px">`
  + `<button type="button" class="bg-primary" data-bg="practice-start">${esc(L('Übungspartie starten', 'Start practice match', 'Övenspartie starten'))}</button>`
  + `<button type="button" data-bg="learn-back">← ${esc(L('Zurück zu Backgammon lernen', 'Back to Learn Backgammon', 'Trügg to Backgammon lehren'))}</button>`
  + `</div></div>`;
}

function renderGameView() {
 const isOnline = g.mode === 'online';
 const isPractice = g.mode === 'practice';
 const flipForBlack = isOnline ? (bgOnline?.myColor === 'b') : (g.aiColor === 'w');
 const topCol = flipForBlack ? 'w' : 'b';
 const botCol = flipForBlack ? 'b' : 'w';

 const renderBar = col => {
  const active = (g.phase === 'roll' || g.phase === 'move') && g.turn === col;
  const name = col === 'w' ? g.names.w : g.names.b;
  const meTag = (isOnline && bgOnline?.myColor === col) ? ' (' + L('Du', 'You', 'Du') + ')' : '';
  const pip = bgPipCount(g, col);
  const offCnt = col === 'w' ? g.off.w : g.off.b;
  const sc = col === 'w' ? g.scores.w : g.scores.b;
  return `<div class="bg-player-bar${active ? ' bg-active' : ''}">`
   + `<div class="bg-player-id"><span class="bg-dot ${col}"></span><span class="bg-player-name">${esc(name + meTag)}</span>`
   + (active ? `<span class="bg-pill turn">${esc(g.aiColor === col && aiThinking ? L('KI denkt …', 'AI thinking …', 'KI denkt …') : L('Am Zug', 'Turn', 'An’n Toog'))}</span>` : '')
   + `</div><div class="bg-meta-pills">`
   + (g.timeLimitSec > 0 ? (active ? `<span class="bg-pill delay${(g.delaySec ?? 10) <= 0 ? ' expired' : ''}" data-bg-delay="${col}">+${Math.max(0, Number(g.delaySec ?? 10))}s</span>` : '') + `<span class="bg-pill clock${(g.clocks?.[col] ?? 0) <= 20 ? ' low' : ''}" data-bg-clock="${col}">⏱ ${bgFormatClock(g.clocks?.[col] ?? 0)}</span>` : '')
   + (g.matchTarget > 1 ? `<span class="bg-pill">${sc}/${g.matchTarget}</span>` : '')
   + `<span class="bg-pill">Off ${offCnt}/15</span>`
   + `</div></div>`;
 };

 const canAct = bgCanActNow();
 const allowed = (canAct && g.phase === 'move') ? bgAllowedFirstSteps(g, g.turn, g.remDice) : [];
 const canBearOffSelected = selectedFrom !== null && allowed.some(s => s.from === selectedFrom && s.to === 'off');
 const turnComplete = canAct && g.phase === 'move' && (g.remDice.length === 0 || allowed.length === 0);

 let diceHtml = '';
 const canSwapDice = canAct && g.phase === 'move' && !g.noMoves && g.remDice.length >= 2 && g.remDice.some(d => d !== g.remDice[0]);
 if (g.dice.length) {
  const diceCol = g.turn === 'b' ? 'b' : 'w';
  const unusedHtml = g.remDice.map((d, i) => bgDieHTML(d, false, diceRollAnim, i === 0 && canAct && g.phase === 'move' && !g.noMoves, diceCol)).join('');
  const usedHtml = g.usedDice.map(d => bgDieHTML(d, true, false, false, diceCol)).join('');
  diceHtml = `<button type="button" class="bg-dice-btn${canSwapDice ? ' can-swap' : ''}" data-bg="swap-dice"${canSwapDice ? '' : ' disabled'} title="${esc(L('Klicken zum Tauschen der Würfel-Reihenfolge', 'Tap to swap dice order', 'Antippen to’n Tuschen vun de Wörpels'))}">`
   + unusedHtml + usedHtml
   + (canSwapDice ? `<span class="bg-swap-hint" aria-hidden="true">⇄</span>` : '')
   + `</button>`;
 } else {
  diceHtml = `<span class="bg-note">${esc(L('Noch nicht gewürfelt', 'Not rolled yet', 'Noch nich wörpelt'))}</span>`;
 }

 let bannerHtml = '';
 if (g.phase === 'game-over' || g.phase === 'match-over') {
  const wL = bgFormatLuck(g.reviewLog?.luckTotals?.w || 0);
  const bL = bgFormatLuck(g.reviewLog?.luckTotals?.b || 0);
  const luckCnt = (g.reviewLog?.luckCount?.w || 0) + (g.reviewLog?.luckCount?.b || 0);
  const cubeCnt = g.reviewLog?.cubeMistakes?.length || 0;
  const luckBadge = (luckCnt ? `<span>🎲 Luck: ⚪ ${esc(wL)} · ⚫ ${esc(bL)}</span>` : '') + (cubeCnt ? `<span>✖️ Cube: ${cubeCnt}</span>` : '');
  bannerHtml = `<div class="bg-banner">🏆 ${esc(g.lastNotice)}`
   + `<div class="bg-banner-stats">${g.lastStatsSummary ? `<span>${esc(g.lastStatsSummary)}</span>` : ''}${luckBadge}<button type="button" data-bg="open-review" style="min-height:30px;padding:3px 10px;font-size:12px">📊 ${esc(L('Rückschau', 'Review', 'Trüggkiek'))}</button><button type="button" data-bg="mat-export" style="min-height:30px;padding:3px 10px;font-size:12px">⤓ .mat</button><button type="button" data-bg="open-stats" style="min-height:30px;padding:3px 10px;font-size:12px">▤ ${esc(L('Statistik', 'Stats', 'Statistik'))}</button></div>`
   + `</div>`;
 } else if (g.phase === 'resign-offer') {
  const rPts = (g.cubeVal || 1) * ([1,2,3].includes(Number(g.resignOfferMult)) ? Number(g.resignOfferMult) : 1);
  bannerHtml = `<div class="bg-banner">🏳️ ${esc(g.lastNotice)}`
   + (canAct
    ? `<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:8px"><button type="button" class="bg-primary" data-bg="resign-accept" style="min-height:36px;padding:5px 12px">${esc(L('Annehmen (+' + rPts + ')', 'Accept (+' + rPts + ')', 'Annehmen (+' + rPts + ')'))}</button><button type="button" data-bg="resign-decline" style="min-height:36px;padding:5px 12px">${esc(L('Weiterspielen', 'Play on', 'Wieder spölen'))}</button></div>`
    : '')
   + `</div>`;
 } else if (g.phase === 'double-offer') {
  const canAnswer = canAct;
  const showBeaver = canAnswer && bgCanBeaverNow();
  bannerHtml = `<div class="bg-banner">🎲 ${esc(g.lastNotice)}`
   + (canAnswer
    ? `<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:8px"><button type="button" class="bg-primary" data-bg="double-accept" style="min-height:36px;padding:5px 12px">${esc(L('Annehmen (×' + (g.cubeVal*2) + ')', 'Take (×' + (g.cubeVal*2) + ')', 'Annehmen (×' + (g.cubeVal*2) + ')'))}</button>${showBeaver ? `<button type="button" data-bg="double-beaver" style="min-height:36px;padding:5px 12px;border-color:#fbbf24;color:#fde68a">🦫 ${esc('Beaver (×' + (g.cubeVal*4) + ')')}</button>` : ''}<button type="button" class="bg-danger" data-bg="double-drop" style="min-height:36px;padding:5px 12px">${esc(L('Ablehnen', 'Drop', 'Aflehnen'))}</button></div>`
    : '')
   + `</div>`;
 } else if (g.lastNotice) {
  bannerHtml = `<div class="bg-banner">${esc(g.lastNotice)}</div>`;
 }

 const canHintNow = isPractice && canAct && g.phase === 'move' && !g.noMoves && g.remDice.length > 0;
 const coachHtml = isPractice
  ? `<div class="bg-coach-box${coachFeedback?.cls ? ' ' + coachFeedback.cls : ''}">`
    + `<div class="bg-coach-head"><span class="bg-coach-title">${esc(coachFeedback?.title || L('🎓 Backgammon-Coach bereit', '🎓 Backgammon Coach ready', '🎓 Backgammon-Coach klaar'))}</span>`
    + `<button type="button" class="bg-primary" data-bg="practice-hint" style="min-height:32px;padding:4px 10px;font-size:12px"${canHintNow ? '' : ' disabled'}>💡 ${esc(L('Tipp vorab', 'Pre-move hint', 'Tipp vöraf'))}</button></div>`
    + `<p class="bg-coach-text">${esc(coachFeedback?.text || L('Würfle und ziehe selbst oder hol dir vorab einen Tipp. Nach „Zug beenden“ bewertet der Coach deinen Zug.', 'Roll and play or request a hint first. After confirming your turn, the coach rates your play.', 'Wörpel un teeh sülvst oder haal di vöraf eenen Tipp. Na „Toog beennen“ bewertet de Coach dienen Toog.'))}</p></div>`
  : '';

 const jacTag = (g.useJacoby && g.matchTarget === 1 && g.cubeVal === 1) ? ' · J' : '';
 const bvTag = g.useBeaver ? ' · B' : '';
 const cubeBadge = g.useCube ? `<span class="bg-cube-badge">🎲 ×${g.cubeVal}${g.cubeOwner ? ' (' + (g.cubeOwner === 'w' ? L('W','W','W') : L('S','B','S')) + ')' : ''}${jacTag}${bvTag}</span>` : '';
 const canCsvImport = !isOnline || (bgOnline?.isHost);
 const hFrom = isPractice && coachHintStep ? coachHintStep.from : null;
 const hTo = isPractice && coachHintStep ? coachHintStep.to : null;

 return `<div class="bg-play-grid">`
  + `<div class="bg-board-col">`
  + renderBar(topCol)
  + `<div class="bg-board-stage${(cfgMirrorBoard === 'left' && g.mode !== 'tutorial') ? ' bg-mirror' : ''}">`
  + bgRenderBoardMarkup(flipForBlack, hFrom, hTo)
  + (g.dice.length ? `<div class="bg-board-dice side-${g.turn === 'b' ? 'b' : 'w'}${g.noMoves ? ' no-moves' : (g.remDice.length > 0 ? ' has-moves' : '')}">${diceHtml}</div>` : '')
  + ((turnComplete && (!cfgAutoConfirm || g.noMoves))
     ? `<div class="bg-quick-confirm" role="region" aria-label="${esc(L('Zug bestätigen', 'Confirm turn', 'Toog bestätigen'))}">`
       + `<button type="button" class="bg-primary" data-bg="confirm-turn" title="${esc(L('Zug beenden', 'Confirm turn', 'Toog beennen'))}" aria-label="${esc(L('Zug beenden', 'Confirm turn', 'Toog beennen'))}">✓</button>`
       + ((pendingSteps.length || g.noMoves) ? `<button type="button" data-bg="undo-turn"${pendingSteps.length ? '' : ' disabled'} title="${esc(L('Zug zurück', 'Undo move', 'Toog trügg'))}" aria-label="${esc(L('Zug zurück', 'Undo move', 'Toog trügg'))}">↩</button>` : '')
       + `</div>`
     : '')
  + `</div>`
  + renderBar(botCol)
  + (g.mode !== 'tutorial' && Array.isArray(g.moveHistory) && g.moveHistory.length
     ? `<div class="bg-move-log" aria-label="${esc(L('Letzte Züge', 'Recent moves', 'Leste Töög'))}">`
       + g.moveHistory.slice(-3).reverse().map((m, idx) => {
          const dot = `<span class="bg-dot ${m.col === 'b' ? 'b' : 'w'}" style="width:10px;height:10px;display:inline-block;margin-right:5px;vertical-align:middle"></span>`;
          return `<div class="bg-move-log-item${idx === 0 ? ' latest' : ''}"><span>${dot}${esc(m.text)}</span></div>`;
         }).join('')
       + `</div>`
     : '')
  + `</div>`
  + `<div class="bg-side-col">`
  + `<div class="bg-side-bars">${renderBar(topCol)}${renderBar(botCol)}</div>`
  + ((isOnline && bgOnline?.gameNotice) ? `<p class="bg-conn-banner${bgOnline.gameNoticeTone === 'ok' ? ' bg-conn-ok' : ''}" role="status" aria-live="polite">${esc(bgOnline.gameNotice)}</p>` : '')
  + bannerHtml
  + coachHtml
  + `<div class="bg-actions-primary">`
  + (cfgAutoRoll
     ? `<button type="button"${turnComplete ? ' class="bg-primary"' : ''} data-bg="confirm-turn"${turnComplete ? '' : ' disabled'}>✓ ${esc(L('Zug beenden', 'Confirm turn', 'Toog beennen'))}</button>`
       + `<button type="button" data-bg="undo-turn"${(g.phase === 'move' && canAct && pendingSteps.length) ? '' : ' disabled'}>↩️ ${esc(L('Zug zurück', 'Undo move', 'Toog trügg'))}</button>`
       + ((g.phase === 'game-over' || g.phase === 'match-over')
          ? `<button type="button" class="bg-primary" data-bg="next-game">↻ ${esc(g.phase === 'match-over' ? L('Neues Match', 'New match', 'Nieget Match') : L('Nächstes Spiel', 'Next game', 'Nächstet Spöl'))}</button>`
          : `<button type="button"${(g.phase === 'roll' && canAct) ? ' class="bg-primary"' : ''} data-bg="roll"${(g.phase === 'roll' && canAct) ? '' : ' disabled'}>🎲 ${esc(L('Würfeln', 'Roll dice', 'Wörpeln'))}</button>`)
     : ((g.phase === 'game-over' || g.phase === 'match-over')
          ? `<button type="button" class="bg-primary" data-bg="next-game">↻ ${esc(g.phase === 'match-over' ? L('Neues Match', 'New match', 'Nieget Match') : L('Nächstes Spiel', 'Next game', 'Nächstet Spöl'))}</button>`
          : `<button type="button"${(g.phase === 'roll' && canAct) ? ' class="bg-primary"' : ''} data-bg="roll"${(g.phase === 'roll' && canAct) ? '' : ' disabled'}>🎲 ${esc(L('Würfeln', 'Roll dice', 'Wörpeln'))}</button>`)
       + `<button type="button" data-bg="undo-turn"${(g.phase === 'move' && canAct && pendingSteps.length) ? '' : ' disabled'}>↩️ ${esc(L('Zug zurück', 'Undo move', 'Toog trügg'))}</button>`
       + `<button type="button"${turnComplete ? ' class="bg-primary"' : ''} data-bg="confirm-turn"${turnComplete ? '' : ' disabled'}>✓ ${esc(L('Zug beenden', 'Confirm turn', 'Toog beennen'))}</button>`)
  + (g.useCube ? `<button type="button" data-bg="offer-double"${(g.phase === 'roll' && canAct && bgCanOfferDoubleNow()) ? '' : ' disabled'}>×${g.cubeVal * 2} ${esc(L('Verdoppeln', 'Double', 'Verdubbeln'))}</button>` : '')
  + (!cfgOneClick ? `<button type="button"${canBearOffSelected ? ' class="bg-off-btn"' : ''} data-bg="bear-off"${canBearOffSelected ? '' : ' disabled'}>🏁 ${esc(L('Abtragen', 'Bear off', 'Afdragen'))}</button>` : '')
  + `</div>`
  + `<div class="bg-actions-secondary">`
  + cubeBadge
  + `<button type="button" class="bg-danger" data-bg="resign"${(g.phase === 'roll' || g.phase === 'move' || g.phase === 'double-offer') ? '' : ' disabled'}>🏳️ ${esc(L('Aufgeben', 'Resign', 'Upgeven'))}</button>`
  + `<button type="button" data-bg="csv-export">⤓ ${esc(L('CSV speichern', 'Save CSV', 'CSV spiekern'))}</button>`
  + (canCsvImport ? `<button type="button" data-bg="csv-import-btn">📂 ${esc(L('CSV laden', 'Load CSV', 'CSV laden'))}</button>` : '')
  + (isPractice ? `<button type="button" data-bg="learn-back">← ${esc(L('Lernen', 'Learn', 'Lehren'))}</button>` : '')
  + `<button type="button" data-bg="open-review" title="${esc(L('Analyse & .mat-Export', 'Analysis & .mat export', 'Analyse & .mat-Export'))}">📊 ${esc(L('Analyse', 'Review', 'Analyse'))}</button>`
  + `<button type="button" data-bg="open-settings" title="${esc(L('Bedienung & Optik', 'Controls & look', 'Stüern & Optik'))}" aria-label="${esc(L('Bedienung & Optik', 'Controls & look', 'Stüern & Optik'))}">⚙️ ${esc(L('Optionen', 'Options', 'Opschonen'))}</button>`
  + `<button type="button" data-bg="bg-diag">🩺 ${esc(L('BG-Diagnose', 'BG Diagnostics', 'BG-Diagnose'))}</button>`
  + (isOnline ? `<button type="button" data-bg="online-diag">📡 ${esc(L('Netzwerk', 'Network', 'Nettwark'))}</button>` : '')
  + `</div>`
  + (csvFeedback ? `<p class="bg-note" style="text-align:center">${esc(csvFeedback)}</p>` : '')
  + (isOnline && bgOnline?.status ? `<p class="bg-note" style="text-align:center">${esc(bgOnline.status)}</p>` : '')
  + `</div></div>`
  + `<input type="file" id="bg-csv-file" accept=".csv,text/csv" hidden/>`;
}


function bgRenderDirectionOverlaySvg() {
 return `<svg class="bg-tut-dir-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">`
  // White (Weiss, outer): top-right (24) -> left -> down -> right into bottom-right (1)
  + `<polyline points="90,12 12,12 12,88 85.5,88" fill="none" stroke="#09090b" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`
  + `<polygon points="84.5,84 92.2,88 84.5,92" fill="#ffffff" stroke="#09090b" stroke-width="1.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`
  + `<polyline points="90,12 12,12 12,88 85.5,88" fill="none" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`
  // Black (Schwarz, inner): bottom-right (1) -> left -> up -> right into top-right (24)
  + `<polyline points="90,77 19.5,77 19.5,23 85.5,23" fill="none" stroke="#ffffff" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`
  + `<polygon points="84.5,19 92.2,23 84.5,27" fill="#18181b" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`
  + `<polyline points="90,77 19.5,77 19.5,23 85.5,23" fill="none" stroke="#18181b" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`
  + `</svg>`;
}

function renderTutorialView() {
 const lessons = bgGetTrackLessons(tutTrack);
 const doneArr = bgGetTrackDone(tutTrack);
 if (!lessons.length || !g) return '';
 if (tutTrack === 'beginner' && tutShowIntro) {
  const doneCount = lessons.filter(l => doneArr.includes(l.id)).length;
  const dotsHtml = `<button type="button" class="bg-tut-dot cur" data-bg="tut-intro" title="${esc(L('Regeleinführung', 'Rules intro', 'Regelinföhrung'))}">i</button>`
   + lessons.map((l, i) => {
    const isDone = doneArr.includes(l.id);
    return `<button type="button" class="bg-tut-dot${isDone ? ' done' : ''}" data-bg="tut-jump" data-idx="${i}">${i + 1}${isDone ? '✓' : ''}</button>`;
   }).join('');
  return `<div class="bg-play-grid pg-tut-swipe-brackets">`
   + `<div class="bg-board-col">`
   + `<div class="bg-board-stage">`
   + bgRenderBoardMarkup(false, null, null)
   + bgRenderDirectionOverlaySvg()
   + `</div>`
   + `</div>`
   + `<div class="bg-side-col">`
   + `<div class="bg-box" style="padding:10px;margin:0">`
   + `<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap">`
   + `<h2 style="margin:0;font-size:17px">📖 ${esc(L('Einführung & Zugrichtung', 'Rules & Direction', 'Inföhrung & Toogrichtung'))}</h2>`
   + `<span class="bg-pill">${doneCount} / ${lessons.length} ${esc(L('gelöst', 'done', 'löst'))}</span></div>`
   + `<div class="bg-tut-dots">${dotsHtml}</div>`
   + `<div class="bg-tut-card">`
   + `<p style="margin:0;font-size:13px"><strong>${esc(L('Worum geht es?', 'What is the goal?', 'Worum geiht dat?'))}</strong> ${esc(L('Bringe alle 15 eigenen Steine in dein Heimfeld und trage sie als Erster vom Brett ab.', 'Move all 15 of your checkers into your home board and bear them off first.', 'Bring all 15 egen Stenen in dien Heimfeld un drag se as Eerster vun’t Brett af.'))}</p>`
   + `<div class="bg-tut-legend">`
   + `<span class="bg-tut-leg-item"><span class="bg-tut-swatch w"></span>${esc(L('Weiß: 24 → 1 (unten rechts)', 'White: 24 → 1 (bottom right)', 'Witt: 24 → 1 (ünnen rechts)'))}</span>`
   + `<span class="bg-tut-leg-item"><span class="bg-tut-swatch b"></span>${esc(L('Schwarz: 1 → 24 (oben rechts)', 'Black: 1 → 24 (top right)', 'Swatt: 1 → 24 (baven rechts)'))}</span>`
   + `</div>`
   + `<ul class="bg-tut-rules-list">`
   + `<li>${esc(L('Du würfelst mit 2 Würfeln und ziehst einen oder zwei Steine um die Augenzahlen (Pasch = 4× ziehen).', 'Roll 2 dice and move one or two checkers by those numbers (doubles = 4 moves).', 'Du wörpelst mit 2 Wörpels un teihst een oder twee Stenen (Pasch = 4× teihn).'))}</li>`
   + `<li>${esc(L('Zwei oder mehr gegnerische Steine blockieren ein Feld. Ein einzelner Stein („Blot“) kann geschlagen werden und kommt auf die Bar.', 'Two or more opposing checkers block a point. A single checker (“blot”) can be hit and sent to the bar.', 'Twee oder mehr gegnersche Stenen blockeert een Feld. Een enkelten Steen („Blot“) kann slahn warrn.'))}</li>`
   + `<li>${esc(L('Sobald alle 15 eigenen Steine im Heimfeld liegen, darfst du sie abtragen (Off).', 'Once all 15 checkers are in your home board, you can bear them off.', 'Wenn all 15 egen Stenen in’t Heimfeld sünd, kannst du se afdragen (Off).'))}</li>`
   + `</ul>`
   + `</div>`
   + `<div class="bg-actions-row">`
   + `<button type="button" data-bg="learn-back">← ${esc(L('Menü', 'Menu', 'Menü'))}</button>`
   + `<button type="button" class="bg-primary" data-bg="tut-start-beg">${esc(L('Lektion 1 starten ▶', 'Start lesson 1 ▶', 'Lektschoon 1 starten ▶'))}</button>`
   + `</div></div></div></div>`;
 }
 const les = lessons[tutIdx];
 const doneCount = lessons.filter(l => doneArr.includes(l.id)).length;
 const canMoveNow = bgCanActNow() && g.phase === 'move';
 const allowed = canMoveNow ? bgAllowedFirstSteps(g, 'w', g.remDice) : [];
 const canBearOffSel = selectedFrom !== null && allowed.some(s => s.from === selectedFrom && s.to === 'off');
 const canSwapDice = canMoveNow && g.remDice.length >= 2 && g.remDice.some(d => d !== g.remDice[0]);

 const introDotHtml = tutTrack === 'beginner' ? `<button type="button" class="bg-tut-dot" data-bg="tut-intro" title="${esc(L('Regeleinführung', 'Rules intro', 'Regelinföhrung'))}">i</button>` : '';
 const dotsHtml = introDotHtml + lessons.map((l, i) => {
  const isDone = doneArr.includes(l.id);
  const isCur = i === tutIdx;
  return `<button type="button" class="bg-tut-dot${isCur ? ' cur' : ''}${isDone ? ' done' : ''}" data-bg="tut-jump" data-idx="${i}">${i + 1}${isDone ? '✓' : ''}</button>`;
 }).join('');

 const tutSide = (g.turn === 'b' || g.turn === 'w') ? g.turn : (les.turn === 'b' ? 'b' : 'w');
 const tutDiceCol = tutSide;
 const unusedHtml = g.remDice.map((d, i) => bgDieHTML(d, false, false, i === 0 && canMoveNow, tutDiceCol)).join('');
 const usedHtml = g.usedDice.map(d => bgDieHTML(d, true, false, false, tutDiceCol)).join('');
 const diceHtml = `<button type="button" class="bg-dice-btn${canSwapDice ? ' can-swap' : ''}" data-bg="swap-dice"${canSwapDice ? '' : ' disabled'} title="${esc(L('Klicken zum Tauschen der Würfel-Reihenfolge', 'Tap to swap dice order', 'Antippen to’n Tuschen vun de Wörpels'))}">`
  + unusedHtml + usedHtml
  + (canSwapDice ? `<span class="bg-swap-hint" aria-hidden="true">⇄</span>` : '')
  + `</button>`;

 const cardCls = 'bg-tut-card' + (tutFeedbackType ? ' ' + tutFeedbackType : '');
 const hasNext = tutIdx < lessons.length - 1;
 const hFrom = tutShowHint ? les.hintFrom : null;
 const hTo = tutShowHint ? les.hintTo : null;

 return `<div class="bg-play-grid pg-tut-swipe-brackets">`
  + `<div class="bg-board-col">`
  + `<div class="bg-board-stage">`
  + bgRenderBoardMarkup(false, hFrom, hTo)
  + (g.dice.length ? `<div class="bg-board-dice side-${tutSide}${g.remDice.length > 0 ? ' has-moves' : ''}">${diceHtml}</div>` : '')
  + `</div>`
  + `</div>`
  + `<div class="bg-side-col">`
  + `<div class="bg-box" style="padding:10px;margin:0">`
  + `<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap">`
  + `<h2 style="margin:0;font-size:17px">${esc(L(les.title.de, les.title.en, les.title.pd))}</h2>`
  + `<span class="bg-pill">${doneCount} / ${lessons.length} ${esc(L('gelöst', 'done', 'löst'))}</span></div>`
  + `<div class="bg-tut-dots">${dotsHtml}</div>`
  + `<div class="${cardCls}"><p style="margin:0;font-size:13px">${esc(L(les.desc.de, les.desc.en, les.desc.pd))}</p>`
  + (tutShowHint && !tutSolved ? `<p class="bg-note" style="margin:5px 0 0;color:#fde68a">💡 ${esc(L(les.hint.de, les.hint.en, les.hint.pd))}</p>` : '')
  + (tutFeedback ? `<p style="margin:5px 0 0;font-weight:800;font-size:12.5px">${tutFeedbackType === 'ok' ? '✅ ' : '⚠️ '}${esc(tutFeedback)}</p>` : '')
  + `</div>`
  + `<div class="bg-mid-strip"><span class="bg-note">${esc(L('Würfel liegen auf dem Brett', 'Dice are on the board', 'Wörpels liggt op’t Brett'))}</span><span class="bg-pill">Off ${g.off.w}/15</span></div>`
  + `<div class="bg-actions-row">`
  + (canBearOffSel ? `<button type="button" class="bg-off-btn" data-bg="bear-off">🏁 ${esc(L('Stein abtragen', 'Bear off checker', 'Steen afdragen'))}</button>` : '')
  + `<button type="button" data-bg="learn-back">← ${esc(L('Menü', 'Menu', 'Menü'))}</button>`
  + `<button type="button" data-bg="tut-prev"${tutIdx > 0 ? '' : ' disabled'}>◀ ${esc(L('Zurück', 'Prev', 'Trügg'))}</button>`
  + (!tutSolved ? `<button type="button" data-bg="tut-hint">💡 ${esc(L('Tipp', 'Hint', 'Tipp'))}</button>` : '')
  + `<button type="button" data-bg="tut-reset">↺ ${esc(L('Neu', 'Reset', 'Nieg'))}</button>`
  + (tutSolved && hasNext
   ? `<button type="button" class="bg-primary" data-bg="tut-next">${esc(L('Nächste Lektion ▶', 'Next lesson ▶', 'Nächste Lektschoon ▶'))}</button>`
   : (tutSolved && !hasNext && tutTrack === 'beginner' && bgGetTrackLessons('advanced').length > 0
    ? `<button type="button" class="bg-primary" data-bg="tut-next-track">${esc(L('Weiter: Fortgeschrittene ▶', 'Next: Advanced ▶', 'Wieter: Fortschreden ▶'))}</button>`
    : (tutSolved && !hasNext && tutTrack === 'advanced'
     ? `<button type="button" class="bg-primary" data-bg="learn-open-practice">${esc(L('Weiter zum Match Coach ▶', 'Continue to Match Coach ▶', 'Wieter to’n Match Coach ▶'))}</button>`
     : `<button type="button" data-bg="tut-next"${hasNext ? '' : ' disabled'}>${esc(L('Weiter', 'Next', 'Wieter'))} ▶</button>`)))
  + `</div></div></div></div>`;
}

function bgRender() {
 document.getElementById('bg-title').textContent = (bgMode === 'learn-menu' || bgMode === 'tutorial' || bgMode === 'practice')
  ? L('Backgammon lernen', 'Learn Backgammon', 'Backgammon lehren')
  : 'Backgammon';
 document.getElementById('bg-rules-button').textContent = L('Spielregeln', 'Rules', 'Spölregeln');
 document.getElementById('bg-exit').textContent = L('Zum Menü', 'Main menu', 'To’n Menü');
 bgUpdateOrientBtn();
 app.classList.toggle('bg-fast', cfgMoveSpeed === 'fast');
 app.dataset.navPage = (g || bgMode === 'tutorial') ? 'play' : 'setup';
 if (bgMode === 'learn-menu') {
  out.innerHTML = renderLearnMenu();
 } else if (bgMode === 'tutorial') {
  out.innerHTML = renderTutorialView();
 } else if (bgMode === 'practice' && !g) {
  out.innerHTML = renderPracticeSetup();
 } else if (g) {
  out.innerHTML = renderGameView();
 } else if (bgMode === 'online') {
  if (!bgOnline) bgResetOnline(false);
  out.innerHTML = renderOnlineLobby();
 } else {
  out.innerHTML = renderLocalSetup();
 }
}

function bgRenderRules() {
 document.getElementById('bg-rules-title').textContent = L('Backgammon – Spielregeln', 'Backgammon – Rules', 'Backgammon – Spölregeln');
 document.getElementById('bg-rules-close').textContent = L('Schließen', 'Close', 'Tomaken');
 rulesOut.innerHTML = window.gameLanguage === 'en'
  ? `<p>Classic Backgammon for 2 players — online, on one device, or against the 7-level AI.</p><h3>Core Rules</h3><ul><li><strong>Goal:</strong> Move all 15 checkers into your home board (points 1–6 for White, 19–24 for Black) and bear them off first.</li><li><strong>Dice &amp; Doubles:</strong> Play both rolled dice (separately or with one checker). Rolling doubles lets you play that number four times.</li><li><strong>Hitting &amp; Bar:</strong> Landing on a single enemy checker (blot) sends it to the bar. Bar checkers must re-enter before any other move. Points with 2+ opposing checkers are blocked.</li><li><strong>Scoring:</strong> Normal win = 1× cube, Gammon (opponent has 0 off) = 2×, Backgammon (0 off + checker on bar or in winner’s home) = 3×.</li><li><strong>Matches &amp; Options:</strong> Play single games or matches to 3, 5, 7, 9, or 11 points. Optional doubling cube with Jacoby (single game) and Beaver (redouble to ×4 keeping the cube). “Options” toggles controls, auto-roll, theme, point numbers, and a mirrored board (home board on the left).</li><li><strong>Resign, Review &amp; .mat:</strong> Resign offers Single (×1), Gammon (×2), or Backgammon (×3) for your opponent (or AI) to accept or play on. Match Review highlights top errors and dice luck (separate from PR); the last 5 matches can also be downloaded as JellyFish <code>.mat</code> files from Statistics.</li></ul>`
  : window.gameLanguage === 'pd'
  ? `<p>Klassisch Backgammon för 2 Spelers – online, an een Gerät oder gegen de 7-Stufen-KI.</p><h3>Regeln up eenen Blick</h3><ul><li><strong>Teel:</strong> Bring all 15 Stenen in dien Heimfeld (Punkte 1–6 för Witt, 19–24 för Swatt) un drag se toeerst ut.</li><li><strong>Wörpeln &amp; Pasch:</strong> Spöl beide Wörpelogen. Bi eenen Pasch dröffst du de Tall veermaal teihn.</li><li><strong>Slahn &amp; Bar:</strong> Landst du up eenen eenzelnen gegnerschen Steen, geiht de up de Bar un mutt toeerst wedder instiegen. Punkte mit 2+ gegnersche Stenen sünd blockeert.</li><li><strong>Weerten:</strong> Normal = 1×, Gammon (Gegner 0 rut) = 2×, Backgammon (0 rut + Steen up Bar/Heimfeld) = 3×.</li><li><strong>Matches &amp; Opschonen:</strong> Enkelspöl oder Matches bet 3, 5, 7, 9 oder 11 Punkte. Optional Verdubbel-Wörpel mit Jacoby (Enkelspöl) un Beaver (×4, Wörpel behollen). In „Opschonen“ givt dat ok en Spegel-Brett (Heemfeld links).</li><li><strong>Upgaav, Trüggkiek &amp; .mat:</strong> „Upgeven“ bütt Enkel (×1), Gammon (×2) oder Backgammon (×3) an. De Trüggkiek wiest Top-Fehler un Wörpelglück (Luck, getrennt vun PR); de lesten 5 Matches laat sik ut de Statistik as <code>.mat</code> daalladen.</li></ul>`
  : `<p>Klassisches Backgammon für 2 Spieler – online, an einem Gerät oder gegen die 7-Stufen-KI.</p><h3>Regeln im Überblick</h3><ul><li><strong>Spielziel:</strong> Bringe alle 15 eigenen Steine in dein Heimfeld (Weiß: Punkte 1–6, Schwarz: Punkte 19–24) und trage sie als Erster komplett aus.</li><li><strong>Würfeln &amp; Pasch:</strong> Ziehe mit beiden gewürfelten Zahlen (mit einem oder zwei Steinen). Bei einem Pasch wird die Augenzahl viermal gezogen. Solange der Zug nicht bestätigt ist, kannst du Teilzüge mit „Zug zurück“ rückgängig machen.</li><li><strong>Schlagen &amp; Bar:</strong> Ein einzelner gegnerischer Stein (Blot) wird geschlagen und auf die Bar in der Mitte gesetzt. Steine auf der Bar müssen zuerst wieder einsteigen. Punkte mit 2+ gegnerischen Steinen sind blockiert.</li><li><strong>Wertung &amp; Dopplerwürfel:</strong> Normaler Sieg = 1×, Gammon (Gegner hat 0 Steine abgetragen) = 2×, Backgammon (0 abgetragen + Stein auf Bar oder im Sieger-Heimfeld) = 3× (multipliziert mit dem optionalen Dopplerwürfel).</li><li><strong>Matches &amp; Optionen:</strong> Einzelspiel oder Matches bis 3, 5, 7, 9 oder 11 Punkte. Optionaler Dopplerwürfel mit Jacoby-Regel (Einzelspiel: kein Gammon/Backgammon vor ×2) und Beaver-Regel (Rück-Doppler auf ×4 mit Behalten des Würfels). Über „Optionen“ lassen sich Steuerung, Auto-Würfeln, Design, Punktnummern und das Spiegel-Brett (Heimfeld links) live umschalten.</li><li><strong>Aufgabe, Rückschau &amp; .mat:</strong> „Aufgeben“ bietet Einfach (×1), Gammon (×2) oder Backgammon (×3) an, das Gegner oder KI annehmen oder ablehnen können. Die Rückschau zeigt Top-Fehler und Würfelglück (Luck, getrennt von PR); die letzten 5 Matches lassen sich aus Spielende-Banner und Statistik als JellyFish-<code>.mat</code> speichern.</li></ul>`;
}

// ============================================================================
// Events & Navigation
// ============================================================================
out.addEventListener('focusin', e => {
 const t = e.target;
 if (t && (t.id === 'bg-local-w' || t.id === 'bg-local-b' || t.id === 'bg-online-name')) {
  try { t.select(); } catch (_) {}
 }
});

out.addEventListener('click', e => {
 const btn = e.target.closest?.('[data-bg]');
 if (!btn) return;
 const act = btn.dataset.bg;

 if (act === 'open-stats') { bgOpenStatsModal(); return; }
 if (act === 'open-review') { bgOpenReviewModal('mistakes'); return; }
 if (act === 'open-settings') { bgOpenSettingsModal(); return; }
 if (act === 'bg-diag') { bgOpenDiagnostics(); return; }

 if (act === 'resign') { bgOpenResignModal(); return; }
 if (act === 'resign-accept' && g && g.phase === 'resign-offer' && bgCanActNow()) {
  if (g.mode === 'online' && !bgOnline.isHost) { if (!bgSendToHost({ type: 'BG_ACT', protocol: BG_PROTOCOL, action: 'respondResign', accept: true })) bgHandleSendFail(L('Antwort', 'response', 'Antwoort')); return; }
  bgRespondResign(true); return;
 }
 if (act === 'resign-decline' && g && g.phase === 'resign-offer' && bgCanActNow()) {
  if (g.mode === 'online' && !bgOnline.isHost) { if (!bgSendToHost({ type: 'BG_ACT', protocol: BG_PROTOCOL, action: 'respondResign', accept: false })) bgHandleSendFail(L('Antwort', 'response', 'Antwoort')); return; }
  bgRespondResign(false); return;
 }
 if (act === 'swap-dice') { bgSwapDice(); return; }
 if (act === 'pt') { bgHandlePointOrBarClick(Number(btn.dataset.idx)); return; }
 if (act === 'bar') { bgHandlePointOrBarClick('bar'); return; }
 if (act === 'bear-off') { bgHandlePointOrBarClick('off'); return; }

 if (act === 'roll' && g && g.phase === 'roll' && bgCanActNow()) {
  if (g.mode === 'online' && !bgOnline.isHost) { if (!bgSendToHost({ type: 'BG_ACT', protocol: BG_PROTOCOL, action: 'roll' })) bgHandleSendFail(L('Wurf', 'roll', 'Worp')); return; }
  bgDoRoll(); return;
 }
 if (act === 'undo-turn') { bgUndoPartial(); return; }
 if (act === 'confirm-turn' && g && g.phase === 'move' && bgCanActNow()) {
  if (g.mode === 'online' && !bgOnline.isHost) {
   if (!bgSendToHost({ type: 'BG_ACT', protocol: BG_PROTOCOL, action: 'commitMoves', steps: pendingSteps })) bgHandleSendFail(L('Zug', 'move', 'Toog'));
   return;
  }
  bgCommitTurn(); return;
 }
 if (act === 'offer-double' && bgCanActNow() && bgCanOfferDoubleNow()) {
  if (g.mode === 'online' && !bgOnline.isHost) { if (!bgSendToHost({ type: 'BG_ACT', protocol: BG_PROTOCOL, action: 'offerDouble' })) bgHandleSendFail(L('Doppler', 'double', 'Verdubbeln')); return; }
  bgOfferDouble(); return;
 }
 if (act === 'double-beaver' && g && g.phase === 'double-offer' && bgCanActNow() && bgCanBeaverNow()) {
  if (g.mode === 'online' && !bgOnline.isHost) { if (!bgSendToHost({ type: 'BG_ACT', protocol: BG_PROTOCOL, action: 'beaverDouble' })) bgHandleSendFail('Beaver'); return; }
  bgBeaverDouble(); return;
 }
 if (act === 'double-accept' && g && g.phase === 'double-offer' && bgCanActNow()) {
  if (g.mode === 'online' && !bgOnline.isHost) { if (!bgSendToHost({ type: 'BG_ACT', protocol: BG_PROTOCOL, action: 'respondDouble', accept: true })) bgHandleSendFail(L('Antwort', 'response', 'Antwoort')); return; }
  bgRespondDouble(true); return;
 }
 if (act === 'double-drop' && g && g.phase === 'double-offer' && bgCanActNow()) {
  if (g.mode === 'online' && !bgOnline.isHost) { if (!bgSendToHost({ type: 'BG_ACT', protocol: BG_PROTOCOL, action: 'respondDouble', accept: false })) bgHandleSendFail(L('Antwort', 'response', 'Antwoort')); return; }
  bgRespondDouble(false); return;
 }
 if (act === 'next-game' && g) {
  if (g.mode === 'online' && !bgOnline.isHost) { if (!bgSendToHost({ type: 'BG_ACT', protocol: BG_PROTOCOL, action: 'nextGame' })) bgHandleSendFail(L('Start', 'start', 'Start')); return; }
  bgStartNextGameInMatch(); return;
 }

 if (act === 'local-start') {
  bgClearAiTimer(); bgStopCelebration();
  const wEl = document.getElementById('bg-local-w');
  const bEl = document.getElementById('bg-local-b');
  if (localOpponent !== 'ai-w' && wEl) localNames.w = wEl.value.trim().slice(0, 24) || 'Weiß';
  if (localOpponent !== 'ai-b' && bEl) localNames.b = bEl.value.trim().slice(0, 24) || 'Schwarz';
  bgSaveCfg();
  csvFeedback = '';
  const aiColor = localOpponent === 'ai-w' ? 'w' : (localOpponent === 'ai-b' ? 'b' : null);
  const aiLabel = 'KI (' + bgAiShortLabel(localAiLevel) + ')';
  const matchNames = { w: aiColor === 'w' ? aiLabel : localNames.w, b: aiColor === 'b' ? aiLabel : localNames.b };
  g = bgMakeNewGame({ mode: 'local', names: matchNames, aiColor, aiLevel: localAiLevel, matchTarget: cfgMatchTarget, useCube: cfgUseCube, useJacoby: cfgUseJacoby, useBeaver: cfgUseBeaver, timeLimitSec: cfgTimeLimitSec });
  bgRender();
  if (bgIsAiTurn()) bgScheduleAiTurn();
  else bgMaybeAutoRoll();
  return;
 }

 if (act === 'learn-back') {
  const doLearnBack = () => {
   bgClearAiTimer(); bgStopCelebration();
   g = null; coachHintStep = null;
 coachHintUsed = false; coachFeedback = null;
   bgMode = 'learn-menu'; bgRender();
  };
  if (g && g.mode === 'practice' && (g.phase === 'roll' || g.phase === 'move' || g.phase === 'double-offer' || g.phase === 'resign-offer')) {
   window.pgConfirm(
    L('Möchtest du die laufende Übungspartie wirklich verlassen?', 'Do you really want to leave the current practice match?', 'Wullt du de lopen Övenspartie würklich verlaten?'),
    doLearnBack
   );
   return;
  }
  doLearnBack(); return;
 }
 if (act === 'learn-open-beg' || act === 'tut-intro') {
  bgClearAiTimer(); bgStopCelebration();
  tutTrack = 'beginner';
  tutShowIntro = true;
  bgMode = 'tutorial';
  selectedFrom = null; pendingSteps = [];
  g = bgMakeNewGame({ mode: 'tutorial', names: { w: L('Du', 'You', 'Du'), b: 'Tutorial' }, turn: 'w' });
  g.dice = []; g.remDice = []; g.usedDice = []; g.phase = 'move';
  bgRender(); return;
 }
 if (act === 'tut-start-beg') {
  tutShowIntro = false;
  bgLoadTutorialLesson(0, 'beginner'); return;
 }
 if (act === 'learn-open-adv') {
  tutShowIntro = false;
  const ls = bgGetTrackLessons('advanced');
  const firstOpen = ls.findIndex(l => !tutDoneAdv.includes(l.id));
  bgLoadTutorialLesson(firstOpen >= 0 ? firstOpen : 0, 'advanced'); return;
 }
 if (act === 'learn-open-practice') {
  bgClearAiTimer(); bgStopCelebration();
  g = null; coachHintStep = null;
 coachHintUsed = false; coachFeedback = null;
  bgMode = 'practice'; bgRender(); return;
 }
 if (act === 'practice-start') {
  bgClearAiTimer(); bgStopCelebration();
  coachHintStep = null;
 coachHintUsed = false; coachFeedback = null;
  const aiCol = practiceColor === 'w' ? 'b' : 'w';
  const aiLabel = 'KI (' + bgAiShortLabel(practiceAiLevel) + ')';
  const pNames = practiceColor === 'w' ? { w: L('Du', 'You', 'Du'), b: aiLabel } : { w: aiLabel, b: L('Du', 'You', 'Du') };
  g = bgMakeNewGame({ mode: 'practice', names: pNames, aiColor: aiCol, aiLevel: practiceAiLevel, matchTarget: 1, useCube: false, timeLimitSec: 0 });
  bgRender();
  if (bgIsAiTurn()) bgScheduleAiTurn();
  else bgMaybeAutoRoll();
  return;
 }
 if (act === 'practice-hint') { bgRequestPracticeHint(); return; }
 if (act === 'tut-jump') { tutShowIntro = false; bgLoadTutorialLesson(Number(btn.dataset.idx), tutTrack); return; }
 if (act === 'tut-prev') { bgLoadTutorialLesson(tutIdx - 1, tutTrack); return; }
 if (act === 'tut-next') { bgLoadTutorialLesson(tutIdx + 1, tutTrack); return; }
 if (act === 'tut-next-track') { bgLoadTutorialLesson(0, 'advanced'); return; }
 if (act === 'tut-reset') { bgLoadTutorialLesson(tutIdx, tutTrack); return; }
 if (act === 'tut-hint') { tutShowHint = true; bgRender(); return; }

 if (act === 'csv-export') { exportBackgammonCSV(); return; }
 if (act === 'mat-export') { exportBackgammonMAT(); return; }
 if (act === 'csv-import-btn') { document.getElementById('bg-csv-file')?.click(); return; }
 if (act === 'online-diag') { window.PartygamesNet.openDiagnostics(); return; }
 if (act === 'online-create') { bgCreateRoom(); return; }
 if (act === 'online-start') { bgStartOnlineMatch(); return; }
 if (act === 'online-share-pre') { bgShareCode(false); return; }
 if (act === 'online-share-host') { bgShareCode(true); return; }
 if (act === 'online-join-menu') {
  if (!bgRequireOnlineName()) return;
  bgOnline.joinExpanded = !bgOnline.joinExpanded;
  if (bgOnline.joinExpanded) bgScanRooms(); else bgRender();
  return;
 }
 if (act === 'online-scan') { bgScanRooms(); return; }
 if (act === 'online-open-manual') { bgOnline.pinModalCode = 'manual'; bgOnline.pinModalError = ''; bgRender(); return; }
 if (act === 'online-pick-room') { bgOnline.pinModalCode = btn.dataset.slot; bgOnline.pinModalError = ''; bgRender(); return; }
 if (act === 'online-cancel-join') { bgOnline.pinModalCode = null; bgOnline.pinModalError = ''; bgRender(); return; }
 if (act === 'online-confirm-join') {
  const slot = bgOnline.pinModalCode === 'manual' ? document.getElementById('bg-join-slot')?.value : bgOnline.pinModalCode;
  const pin = document.getElementById('bg-join-pin')?.value.trim() || '';
  bgJoinRoom(slot, pin); return;
 }
 if (act === 'online-leave') { bgNotifyLeave(); bgStopCelebration(); g = null; bgResetOnline(true); bgRender(); return; }
});

out.addEventListener('change', e => {
 const t = e.target;
 if (t.id === 'bg-local-opponent') { localOpponent = t.value; bgSaveCfg(); bgRender(); return; }
 if (t.id === 'bg-practice-color') { practiceColor = t.value === 'b' ? 'b' : 'w'; return; }
 if (t.id === 'bg-practice-ai-level') {
  practiceAiLevel = Math.max(1, Math.min(7, Number(t.value) || 3));
  const ro = document.getElementById('bg-practice-level-readout');
  if (ro) ro.textContent = bgAiLevelText(practiceAiLevel);
  return;
 }
 if (t.id === 'bg-local-ai-level') { localAiLevel = Math.max(1, Math.min(7, Number(t.value) || 3)); bgSaveCfg(); return; }
 if (t.id === 'bg-match-target') { cfgMatchTarget = [1,3,5,7,9,11].includes(Number(t.value)) ? Number(t.value) : 1; bgSaveCfg(); bgRender(); return; }
 if (t.id === 'bg-use-cube') { cfgUseCube = t.value === '1'; bgSaveCfg(); bgRender(); return; }
 if (t.id === 'bg-use-jacoby') { cfgUseJacoby = t.value === '1'; bgSaveCfg(); return; }
 if (t.id === 'bg-use-beaver') { cfgUseBeaver = t.value === '1'; bgSaveCfg(); return; }
 if (t.id === 'bg-time-limit') { cfgTimeLimitSec = [0,60,180,300].includes(Number(t.value)) ? Number(t.value) : 0; bgSaveCfg(); return; }
 if (t.dataset?.bgPref && bgApplyPrefChange(t.dataset.bgPref, t.value)) return;
 if (t.id === 'bg-csv-file') {
  const file = t.files?.[0];
  t.value = '';
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
   try { importBackgammonCSVText(String(reader.result || '')); }
   catch (err) { csvFeedback = String(err?.message || err); bgRender(); }
  };
  reader.readAsText(file);
 }
});
let bgSwipeStart = null;
const bgOnSwipeStart = e => {
 if (bgMode !== 'tutorial' || !e.touches || e.touches.length !== 1) { bgSwipeStart = null; return; }
 const target = e.target;
 if (target.closest('.bg-board-stage, .bg-board-shell, button, input, select, textarea, a')) { bgSwipeStart = null; return; }
 bgSwipeStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
};
const bgOnSwipeEnd = e => {
 if (!bgSwipeStart || bgMode !== 'tutorial' || !e.changedTouches || !e.changedTouches.length) { bgSwipeStart = null; return; }
 const dx = e.changedTouches[0].clientX - bgSwipeStart.x;
 const dy = e.changedTouches[0].clientY - bgSwipeStart.y;
 bgSwipeStart = null;
 if (Math.abs(dx) < 64 || Math.abs(dx) <= Math.abs(dy) * 1.4) return;
 const lessons = bgGetTrackLessons(tutTrack);
 if (tutTrack === 'beginner' && tutShowIntro) {
  if (dx < 0) { tutShowIntro = false; tutShowHint = false; tutFeedback = ''; tutFeedbackType = ''; bgLoadTutorialLesson(0, 'beginner'); }
  return;
 }
 if (dx < 0) {
  if (tutIdx < lessons.length - 1) bgLoadTutorialLesson(tutIdx + 1, tutTrack);
  else if (tutSolved && tutTrack === 'beginner' && bgGetTrackLessons('advanced').length > 0) bgLoadTutorialLesson(0, 'advanced');
 } else if (dx > 0) {
  if (tutIdx > 0) bgLoadTutorialLesson(tutIdx - 1, tutTrack);
  else if (tutTrack === 'beginner') {
   tutShowIntro = true; tutShowHint = false; tutFeedback = ''; tutFeedbackType = '';
   bgMode = 'tutorial'; selectedFrom = null; pendingSteps = [];
   g = bgMakeNewGame({ mode: 'tutorial', names: { w: L('Du', 'You', 'Du'), b: 'Tutorial' }, turn: 'w' });
   g.dice = []; g.remDice = []; g.usedDice = []; g.phase = 'move';
   bgRender();
  }
 }
};
out.addEventListener('touchstart', bgOnSwipeStart, { passive: true });
out.addEventListener('touchend', bgOnSwipeEnd, { passive: true });
app.addEventListener('touchstart', bgOnSwipeStart, { passive: true });
app.addEventListener('touchend', bgOnSwipeEnd, { passive: true });


out.addEventListener('input', e => {
 const t = e.target;
 if (t.id === 'bg-practice-ai-level') {
  practiceAiLevel = Math.max(1, Math.min(7, Number(t.value) || 3));
  const ro = document.getElementById('bg-practice-level-readout');
  if (ro) ro.textContent = bgAiLevelText(practiceAiLevel);
  return;
 }
 if (t.id === 'bg-local-ai-level') {
  localAiLevel = Math.max(1, Math.min(7, Number(t.value) || 3));
  const ro = document.getElementById('bg-ai-level-readout');
  if (ro) ro.textContent = bgAiLevelText(localAiLevel);
  const aiInp = document.getElementById(localOpponent === 'ai-w' ? 'bg-local-w' : 'bg-local-b');
  if (aiInp && aiInp.disabled) aiInp.value = 'KI (' + bgAiShortLabel(localAiLevel) + ')';
  return;
 }
 if (t.id === 'bg-online-name' && bgOnline) {
  bgOnline.onlineName = t.value.slice(0, 24);
  if (t.value.trim()) window.PartygamesNet.setOnlineName(t.value, 24);
 } else if (t.id === 'bg-pin-input' && bgOnline) {
  bgOnline.pin = t.value.replace(/\D/g, '').slice(0, 4);
 }
});

function bgLeave(mode = 'hide') {
 const toSetup = mode === 'setup' || mode === 'force-setup';
 if (g && g.mode !== 'tutorial' && (g.phase === 'roll' || g.phase === 'move' || g.phase === 'double-offer' || g.phase === 'resign-offer') && mode !== 'force' && mode !== 'force-setup') {
  window.pgConfirm(
   L('Möchtest du die laufende Partie wirklich verlassen?', 'Do you really want to leave the current match?', 'Wullt du de lopen Partie würklich verlaten?'),
   () => bgLeave(toSetup ? 'force-setup' : 'force')
  );
  return false;
 }
 bgClearAiTimer();
 window.PartygamesBackgammonAI?.cancelAsync?.(true);
 bgStopCelebration();
 bgCloseReviewModal();
 bgCloseResignModal();
 bgCloseSettingsModal();
 bgCloseStatsModal();
 bgCloseDiagnostics();
 g = null; selectedFrom = null; turnBackup = null; pendingSteps = []; csvFeedback = '';
 if (bgLandscapeMode) bgSetLandscape(false);
 if (bgOnline && (!toSetup || bgMode === 'online')) { bgNotifyLeave(); bgResetOnline(true); }
 if (toSetup) {
  if (bgMode === 'tutorial') bgMode = 'learn-menu';
  bgRender();
  window.CollectionNav?.sync();
  return true;
 }
 app.hidden = true;
 menu.inert = false;
 window.CollectionNav?.sync();
 if (previousFocus?.isConnected) previousFocus.focus();
 return true;
}

window.openBackgammon = (mode = 'online') => {
 bgClearAiTimer();
 bgStopCelebration();
 bgMode = mode === 'local' ? 'local' : (mode === 'tutorial' ? 'learn-menu' : 'online');
 g = null; selectedFrom = null; turnBackup = null; pendingSteps = []; csvFeedback = '';
 coachHintStep = null;
 coachHintUsed = false; coachFeedback = null;
 if (bgMode === 'online') bgResetOnline(true);
 previousFocus = document.activeElement;
 app.hidden = false;
 menu.inert = true;
 bgRender();
 window.CollectionNav?.sync();
};

window.openBackgammonRules = () => {
 rulesFocus = document.activeElement;
 bgRenderRules();
 if (!rules.open) rules.showModal();
};

window.CollectionGameNav ??= {};
window.CollectionGameNav.bg = {
 within() { const rsd = document.getElementById('bg-resign-modal'); if (rsd?.open) { bgCloseResignModal(); return true; } const rd = document.getElementById('bg-review-modal'); if (rd?.open) { bgCloseReviewModal(); return true; } const sd = document.getElementById('bg-settings-modal'); if (sd?.open) { bgCloseSettingsModal(); return true; } return false; },
 leave: bgLeave,
 open(view) { if (view === 'rules') window.openBackgammonRules(); else window.openBackgammon(); }
};

document.getElementById('bg-orient-btn').onclick = () => bgSetLandscape(!bgLandscapeMode);
document.getElementById('bg-exit').onclick = () => {const active = (g && g.mode !== 'tutorial' && (g.phase === 'roll' || g.phase === 'move' || g.phase === 'double-offer' || g.phase === 'resign-offer')) || (bgOnline && (bgOnline.view === 'host-wait' || bgOnline.view === 'guest-wait'));if (active && typeof window.pgConfirm === 'function') {window.pgConfirm(L('Backgammon-Lobby/Partie verlassen?', 'Leave Backgammon lobby/game?', 'Backgammon-Lobby/Partie verlaten?'), () => bgLeave('force'));return;}bgLeave('force');};
document.getElementById('bg-rules-button').onclick = window.openBackgammonRules;
document.getElementById('bg-rules-close').onclick = () => rules.close();
const bgStatsCloseBtn = document.getElementById('bg-stats-close');
if (bgStatsCloseBtn) bgStatsCloseBtn.onclick = bgCloseStatsModal;
const bgSettingsDlg = document.getElementById('bg-settings-modal');
document.getElementById('bg-settings-close')?.addEventListener('click', bgCloseSettingsModal);
bgSettingsDlg?.addEventListener('click', e => {
 if (e.target === e.currentTarget) { bgCloseSettingsModal(); return; }
 const btn = e.target.closest?.('[data-bg-opt]');
 if (!btn) return;
 const opt = btn.dataset.bgOpt;
 const val = btn.dataset.val;
 if (opt === 'done') { bgCloseSettingsModal(); return; }
 if (opt === 'reset-defaults') {
  bgResetModalPrefs();
  bgRenderSettingsModal(false);
  bgSettingsDlg.querySelector('[data-bg-opt="done"]')?.focus({ preventScroll: true });
  return;
 }
 if (opt === 'tab') {
  bgSettingsTab = val === 'controls' ? 'controls' : 'look';
  bgSettingsResetNotice = false;
  bgRenderSettingsModal(false);
  bgSettingsDlg.querySelector(`[data-bg-opt="tab"][data-val="${bgSettingsTab}"]`)?.focus({ preventScroll: true });
  return;
 }
 if (opt === 'test-speed') {
  bgRenderSettingsModal(true);
  bgSettingsDlg.querySelector('[data-bg-opt="test-speed"]')?.focus({ preventScroll: true });
  return;
 }
 if (opt === 'pv-col') {
  bgSettingsPreviewCol = val === 'w' ? 'w' : 'b';
  bgRenderSettingsModal(false);
  bgSettingsDlg.querySelector(`[data-bg-opt="pv-col"][data-val="${bgSettingsPreviewCol}"]`)?.focus({ preventScroll: true });
  return;
 }
 if (bgApplyPrefChange(opt, val)) {
  bgRenderSettingsModal(opt === 'move-speed');
  bgSettingsDlg.querySelector(`[data-bg-opt="${opt}"][data-val="${val}"]`)?.focus({ preventScroll: true });
 }
});
bgSettingsDlg?.addEventListener('keydown', e => {
 const tab = e.target.closest?.('[role="tab"][data-bg-opt="tab"]');
 if (!tab) return;
 if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'Home' && e.key !== 'End') return;
 e.preventDefault();
 bgSettingsTab = e.key === 'Home' ? 'look' : (e.key === 'End' ? 'controls' : (bgSettingsTab === 'look' ? 'controls' : 'look'));
 bgRenderSettingsModal(false);
 bgSettingsDlg.querySelector(`[data-bg-opt="tab"][data-val="${bgSettingsTab}"]`)?.focus({ preventScroll: true });
});
bgSettingsDlg?.addEventListener('close', () => { if (settingsFocus?.isConnected) settingsFocus.focus(); settingsFocus = null; });
const bgReviewDlg = document.getElementById('bg-review-modal');
document.getElementById('bg-review-close')?.addEventListener('click', bgCloseReviewModal);
bgReviewDlg?.addEventListener('click', async e => {
 if (e.target === e.currentTarget) { bgCloseReviewModal(); return; }
 const btn = e.target.closest?.('button');
 if (!btn) return;
 if (btn.id === 'bg-mat-export-btn') { await exportBackgammonMAT(); return; }
 if (btn.id === 'bg-mat-copy-btn') {
  const mat = bgBuildMatText();
  try {
   await navigator.clipboard.writeText(mat);
   reviewFeedback = L('.mat-Text in die Zwischenablage kopiert!', '.mat text copied to clipboard!', '.mat-Text kopeert!');
  } catch (_) {
   reviewFeedback = L('Kopieren nicht verfügbar – bitte „.mat speichern“ nutzen.', 'Copy unavailable — please use “Save .mat”.', 'Koperen nich mööglich – bruuk „.mat spiekern“.');
  }
  bgRenderReviewModal(); return;
 }
 const act = btn.dataset.bgRev;
 if (!act) return;
 if (act === 'tab-mistakes') { reviewTab = 'mistakes'; reviewIdx = 0; reviewViewMode = 'best'; bgRenderReviewModal(); }
 else if (act === 'tab-luck') { reviewTab = 'luck'; reviewIdx = 0; bgRenderReviewModal(); }
 else if (act === 'tab-cube') { reviewTab = 'cube'; reviewIdx = 0; bgRenderReviewModal(); }
 else if (act === 'mode-played') { reviewViewMode = 'played'; bgRenderReviewModal(); }
 else if (act === 'mode-best') { reviewViewMode = 'best'; bgRenderReviewModal(); }
 else if (act === 'prev') { if (reviewIdx > 0) { reviewIdx--; bgRenderReviewModal(); } }
 else if (act === 'next') { reviewIdx++; bgRenderReviewModal(); }
 else if (act === 'pick') { reviewIdx = Number(btn.dataset.idx) || 0; bgRenderReviewModal(); }
});
bgReviewDlg?.addEventListener('close', () => { if (reviewFocus?.isConnected) reviewFocus.focus(); reviewFocus = null; });
const bgResignDlg = document.getElementById('bg-resign-modal');
document.getElementById('bg-resign-close')?.addEventListener('click', bgCloseResignModal);
bgResignDlg?.addEventListener('click', e => {
 if (e.target === e.currentTarget) { bgCloseResignModal(); return; }
 const btn = e.target.closest?.('button[data-bg-res]');
 if (!btn || !g || (g.phase !== 'roll' && g.phase !== 'move')) return;
 const mult = Number(btn.dataset.bgRes) || 1;
 bgCloseResignModal();
 if (g.mode === 'online' && !bgOnline?.isHost) {
  if (!bgSendToHost({ type: 'BG_ACT', protocol: BG_PROTOCOL, action: 'offerResign', mult })) bgHandleSendFail(L('Aufgabe', 'resignation', 'Upgaav'));
  return;
 }
 const offerer = g.mode === 'online' ? bgOnline.myColor : (g.aiColor ? bgOppCol(g.aiColor) : g.turn);
 bgOfferResign(offerer, mult);
});
bgResignDlg?.addEventListener('close', () => { if (resignFocus?.isConnected) resignFocus.focus(); resignFocus = null; });
document.getElementById('bg-stats-modal')?.addEventListener('click', e => {
 if (e.target === e.currentTarget) { bgCloseStatsModal(); return; }
 const btn = e.target.closest?.('button');
 if (!btn) return;
 if (btn.dataset?.bgMatDl) { bgDownloadMatArchiveItem(btn.dataset.bgMatDl); return; }
 if (btn.id === 'bg-stats-export-btn') {
  const csv = '\uFEFF' + bgBuildStatsCSV();
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  a.href = URL.createObjectURL(blob);
  a.download = `partygames-backgammon-statistik-${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}_${p(d.getHours())}-${p(d.getMinutes())}.csv`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 60000);
  bgStatsFeedback = L('Statistik-CSV wurde heruntergeladen.', 'Statistics CSV downloaded.', 'Statistik-CSV daalladen.');
  bgRenderStatsModal();
 } else if (btn.id === 'bg-stats-import-btn') {
  document.getElementById('bg-stats-csv-file')?.click();
 } else if (btn.id === 'bg-stats-reset-btn') {
  window.pgConfirm(
   L('Möchtest du die gesamte lokale Backgammon-Statistik inklusive Elo und Historie wirklich löschen?', 'Do you really want to erase all local Backgammon statistics including Elo and history?', 'Wullt du de ganze lokale Backgammon-Statistik würklich löschen?'),
   () => {
    bgSaveStats(bgDefaultStats());
    bgStatsFeedback = L('Backgammon-Statistik wurde zurückgesetzt.', 'Backgammon statistics reset.', 'Backgammon-Statistik trüggsett.');
    bgRenderStatsModal();
   },
   { title: L('Backgammon zurücksetzen?', 'Reset Backgammon?', 'Backgammon trüggsetten?'), okText: L('Zurücksetzen', 'Reset', 'Trüggsetten') }
  );
 } else if (btn.id === 'bg-stats-reset-all-btn') {
  window.pgConfirm(
   L('Möchtest du die Backgammon-Statistik und die Statistiken aller anderen Spiele wirklich zurücksetzen?', 'Reset Backgammon statistics and statistics for all other games?', 'Wullt du de Backgammon-Statistik un all anner Spölen würklich trüggsetten?'),
   () => {
    bgSaveStats(bgDefaultStats());
    try { localStorage.removeItem('partygames_all_stats_v1'); } catch (_) {}
    bgStatsFeedback = L('Alle Statistiken wurden zurückgesetzt.', 'All statistics reset.', 'All Statistiken trüggsett.');
    bgRenderStatsModal();
   },
   { title: L('Alle Statistiken zurücksetzen?', 'Reset all statistics?', 'All Statistiken trüggsetten?'), okText: L('Alle zurücksetzen', 'Reset all', 'All trüggsetten') }
  );
 }
});
document.getElementById('bg-stats-csv-file')?.addEventListener('change', async e => {
 const file = e.target.files?.[0];
 e.target.value = '';
 if (!file) return;
 try {
  const txt = await file.text();
  const res = bgImportStatsCSVText(txt);
  bgStatsFeedback = res.msg;
 } catch (_) {
  bgStatsFeedback = L('Statistik-Datei konnte nicht gelesen werden.', 'Could not read statistics file.', 'Statistik-Datei kunn nich lesen warrn.');
 }
 bgRenderStatsModal();
});
rules.addEventListener('close', () => {
 if (rulesFocus?.isConnected) rulesFocus.focus();
 else document.getElementById('bg-rules-button')?.focus();
});

document.addEventListener('visibilitychange', () => {
 if (document.hidden) {
  bgStopCelebration();
  if (diceRollAnimTimer) { clearTimeout(diceRollAnimTimer); diceRollAnimTimer = null; diceRollAnim = false; }
 } else if (!app.hidden && bgIsAiTurn() && !aiThinking && !aiTimer) {
  bgScheduleAiTurn();
 }
});
window.addEventListener('pagehide', () => {
 bgStopCelebration();
 if (diceRollAnimTimer) { clearTimeout(diceRollAnimTimer); diceRollAnimTimer = null; diceRollAnim = false; }
 if (bgAudioCtx) { try { bgAudioCtx.close().catch(() => {}); } catch (_) {} bgAudioCtx = null; }
});
window.addEventListener('collection-languagechange', () => {
 if (!app.hidden) bgRender();
 if (rules.open) bgRenderRules();
 if (bgSettingsDlg?.open) bgRenderSettingsModal();
 if (bgReviewDlg?.open) bgRenderReviewModal();
});

window.addEventListener('beforeunload', e => {
 if (g && g.mode !== 'tutorial' && (g.phase === 'roll' || g.phase === 'move' || g.phase === 'double-offer' || g.phase === 'resign-offer') && !window.partygamesExitApproved && !window.partygamesUpdateApproved) { e.preventDefault(); e.returnValue = ''; }
});

})();
