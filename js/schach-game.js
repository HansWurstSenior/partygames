(() => {
'use strict';

const app = document.getElementById('ch-app');
const out = document.getElementById('ch-content');
const rules = document.getElementById('ch-rules');
const rulesOut = document.getElementById('ch-rules-content');
const menu = document.getElementById('screen-menu');

const L = window.collectionL;
const esc = window.escapeHTML;
const buzz = window.PartygamesUI.buzz;

const CH_PROTOCOL = 424;
const CH_ROOM_PREFIX = 'CHESS77-424-';
const CH_ROOM_SLOTS = window.PartygamesNet.ROOM_SLOTS;
const CH_RETRY_WINDOW = 45000;
const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const FILES = ['a','b','c','d','e','f','g','h'];
const PIECE_VAL = { P:1, N:3, B:3, R:5, Q:9, K:0 };
const SHARE_SVG = '<svg aria-hidden="true"><use href="#fa-share"></use></svg>';

// ============================================================================
// Crisp Staunton-style SVG chess pieces (12 pieces, great in Default & Dark)
// ============================================================================
const PIECE_PATHS = {
 K: '<path d="M22.5 11.63V6M20 8h5" fill="none" stroke-width="1.8"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"/><path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0" fill="none"/>',
 Q: '<circle cx="6" cy="12" r="2.6"/><circle cx="14" cy="9" r="2.6"/><circle cx="22.5" cy="8" r="2.6"/><circle cx="31" cy="9" r="2.6"/><circle cx="39" cy="12" r="2.6"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/><path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none"/>',
 R: '<path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5"/><path d="M34 14l-3 3H14l-3-3"/><path d="M31 17v12.5H14V17"/><path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/><path d="M11 14h23" fill="none"/>',
 B: '<g><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5"/></g><path d="M17.5 26h10M15 30h15M22.5 15.5v5M20 18h5" fill="none"/>',
 N: '<path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.04-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.99-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.99 2.5-3c1 0 1 3 1 3"/><circle cx="9.5" cy="25.5" r=".7" fill="currentColor"/><circle cx="14.9" cy="15.8" r="1.1" fill="currentColor"/>',
 P: '<path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"/>'
};

const CH_BOARD_THEMES = [
 { id: 'classic',    swL: '#e7dfc8', swD: '#5d8b6f', name: () => L('Klassisch', 'Classic', 'Klassisch') },
 { id: 'wood',       swL: '#ebd3a9', swD: '#9b633c', name: () => L('Holz', 'Wood', 'Holt') },
 { id: 'tournament', swL: '#e2e8f0', swD: '#48698c', name: () => L('Turnier', 'Tournament', 'Turnier') },
 { id: 'marble',     swL: '#f1f5f0', swD: '#4a6e5e', name: () => L('Marmor', 'Marble', 'Marmor') },
 { id: 'castle',     swL: '#d6cec0', swD: '#665e53', name: () => L('Burgstein', 'Stone', 'Borgsteen') },
 { id: 'neon',       swL: '#2d3c59', swD: '#121a2d', name: () => L('Neon', 'Neon', 'Neon') }
];
const CH_PIECE_SETS = [
 { id: 'staunton', name: () => L('Klassisch', 'Classic', 'Klassisch'), desc: () => L('Turnier-Standard', 'Tournament look', 'Turnier-Standard') },
 { id: 'pixel',    name: () => L('Modern Pixel', 'Modern Pixel', 'Modern Pixel'), desc: () => L('16×16 Monochrom', '16×16 monochrome', '16×16 Monochrom') },
 { id: 'modern',   name: () => L('Modern', 'Modern', 'Modern'), desc: () => L('Schlicht & kantig', 'Bold geometric', 'Schlicht & kantig') },
 { id: 'fantasy',  name: () => L('Fantasy', 'Fantasy', 'Fantasy'), desc: () => L('Ritter & Magier', 'Knights & mages', 'Ridders & Magiers') }
];
const CH_ANIM_MODES = ['smooth', 'battle', 'battleplus'];
const CH_VIEW_MODES = ['flat', 'tilt'];
let boardTheme = 'classic';
let pieceSet = 'staunton';
let animMode = 'smooth';
let viewMode = 'flat';

// Modern geometric silhouettes (zero <defs> IDs for crisp reuse)
const MODERN_PATHS = {
 K: '<rect x="19.5" y="4.5" width="6" height="10" rx="1"/><rect x="16" y="7.5" width="13" height="4.2" rx="1"/><path d="M12 37L14.5 18h16L33 37z"/><rect x="9.5" y="34" width="26" height="5.5" rx="2"/><circle cx="22.5" cy="24.5" r="3" fill="none" stroke-width="1.8"/>',
 Q: '<path d="M10.5 34L8 14l7.5 8 7-13.5L29.5 22 37 14l-2.5 20z"/><circle cx="8" cy="12" r="2.6"/><circle cx="22.5" cy="7.5" r="3"/><circle cx="37" cy="12" r="2.6"/><rect x="9.5" y="34" width="26" height="5.5" rx="2"/>',
 R: '<path d="M10 10h6v5h3.5v-5h6v5H29v-5h6v9l-3 3v12H13V22l-3-3z"/><rect x="9.5" y="34" width="26" height="5.5" rx="2"/><rect x="19" y="22" width="7" height="12" rx="3.5" fill="none" stroke-width="1.5"/>',
 B: '<path d="M22.5 7c6 5 10.5 11.5 10.5 18.5 0 4-3 7.5-6.5 8.5h-8c-3.5-1-6.5-4.5-6.5-8.5C12 18.5 16.5 12 22.5 7z"/><circle cx="22.5" cy="6" r="2.6"/><path d="M17.5 19.5l10 10" fill="none" stroke-width="2"/><rect x="10.5" y="34" width="24" height="5.5" rx="2"/>',
 N: '<path d="M13 34l3-15-5-1.5 1.5-5.5L22 7l10.5 3.5c3 5 3.5 14 2 23.5z"/><path d="M23 14.5l-5.5 3.5" fill="none" stroke-width="1.8"/><circle cx="19" cy="13" r="1.4" fill="currentColor" stroke="none"/><rect x="10" y="34" width="25" height="5.5" rx="2"/>',
 P: '<circle cx="22.5" cy="13.5" r="6.2"/><path d="M14 34c0-7.5 3.5-12 8.5-12s8.5 4.5 8.5 12z"/><rect x="11" y="34" width="23" height="5.5" rx="2"/>'
};

// Fantasy RPG / Battle-Chess silhouettes (paladin king, arcane queen, fortress rook,
// battle mage bishop, armored dragon-steed knight, shielded squire pawn)
function fantasyPieceMarkup(type, isW) {
 const main = isW ? '#faf6ec' : '#2e2e36';
 const dark = isW ? '#d6cebc' : '#18181f';
 const rim  = isW ? '#292524' : '#e5e7eb';
 const acc  = isW ? '#d97706' : '#a1a1aa';
 const gem  = isW ? '#fef08a' : '#f4f4f5';
 const shieldFill = isW ? '#e7dfd0' : '#474752';
 if (type === 'K') {
  return `<path d="M10 38c3-7 6-10 12.5-10S32 31 35 38z" fill="${shieldFill}" stroke="${rim}" stroke-width="1.6"/>`
   + `<path d="M15 24c0-5 3.3-8.5 7.5-8.5s7.5 3.5 7.5 8.5v5.5H15z" fill="${main}" stroke="${rim}" stroke-width="1.6"/>`
   + `<path d="M18 22h9v3.5l-4.5 2.5-4.5-2.5z" fill="${dark}" stroke="${rim}" stroke-width="1.2"/>`
   + `<path d="M12.5 17L10 8l7 5 5.5-7 5.5 7 7-5-2.5 9z" fill="${acc}" stroke="${rim}" stroke-width="1.5" stroke-linejoin="round"/>`
   + `<circle cx="22.5" cy="13" r="2" fill="${gem}" stroke="${rim}" stroke-width="1"/>`
   + `<path d="M9 39h27" stroke="${acc}" stroke-width="2.4" stroke-linecap="round"/>`;
 }
 if (type === 'Q') {
  return `<path d="M8.5 38.5L13 21h19l4.5 17.5z" fill="${shieldFill}" stroke="${rim}" stroke-width="1.6"/>`
   + `<path d="M16.5 22c0-4 2.7-7 6-7s6 3 6 7v4h-12z" fill="${main}" stroke="${rim}" stroke-width="1.5"/>`
   + `<path d="M11 16L8 7.5l8 5.5 6.5-8 6.5 8 8-5.5L34 16z" fill="${acc}" stroke="${rim}" stroke-width="1.4" stroke-linejoin="round"/>`
   + `<circle cx="22.5" cy="28" r="3.4" fill="${gem}" stroke="${rim}" stroke-width="1.2"/>`
   + `<circle cx="22.5" cy="5.5" r="2.2" fill="${gem}" stroke="${rim}" stroke-width="1"/>`
   + `<path d="M12 38.5h21" stroke="${acc}" stroke-width="2.2" stroke-linecap="round"/>`;
 }
 if (type === 'R') {
  return `<path d="M8 14V7.5h5.5V11h3.8V7.5h10.4V11h3.8V7.5H37V14l-3 3v18.5l2.5 3H8.5l2.5-3V17z" fill="${main}" stroke="${rim}" stroke-width="1.6" stroke-linejoin="round"/>`
   + `<rect x="11" y="14" width="23" height="3.2" fill="${dark}" stroke="${rim}" stroke-width="1.1"/>`
   + `<path d="M18 38.5v-8.5a4.5 4.5 0 0 1 9 0v8.5z" fill="${shieldFill}" stroke="${rim}" stroke-width="1.4"/>`
   + `<path d="M18 22h3v3h-3zM24 22h3v3h-3z" fill="${gem}" stroke="${rim}" stroke-width=".9"/>`
   + `<path d="M7.5 39h30" stroke="${acc}" stroke-width="2.4" stroke-linecap="round"/>`;
 }
 if (type === 'B') {
  return `<path d="M11.5 38.5l4-16c1.5-6 4.5-10.5 7-13.5 2.5 3 5.5 7.5 7 13.5l4 16z" fill="${shieldFill}" stroke="${rim}" stroke-width="1.6" stroke-linejoin="round"/>`
   + `<path d="M17.5 20.5c0-3 2.3-5.5 5-5.5s5 2.5 5 5.5l-1 4h-8z" fill="${main}" stroke="${rim}" stroke-width="1.3"/>`
   + `<path d="M22.5 16v9M19 20.5h7" stroke="${acc}" stroke-width="1.8" stroke-linecap="round"/>`
   + `<line x1="33.5" y1="38" x2="36.5" y2="10.5" stroke="${acc}" stroke-width="2.2" stroke-linecap="round"/>`
   + `<polygon points="36.5,4.5 39.8,9 36.5,13 33.2,9" fill="${gem}" stroke="${rim}" stroke-width="1"/>`
   + `<path d="M10.5 39h24" stroke="${acc}" stroke-width="2.2" stroke-linecap="round"/>`;
 }
 if (type === 'N') {
  return `<path d="M13 38.5c0-9 5-13 5.5-19l-5 1.5c-3.5 1-5-1.5-4.5-4.5L14 10l3.5-5 4 3 3-3.5 2 4.5c6 2.5 9.5 10 9 29.5z" fill="${main}" stroke="${rim}" stroke-width="1.6" stroke-linejoin="round"/>`
   + `<path d="M22 9.5l5 3 4.5 8-3.5 1.5-5-6.5z" fill="${acc}" stroke="${rim}" stroke-width="1.2"/>`
   + `<path d="M15 26l14 4v8.5H13.5z" fill="${shieldFill}" stroke="${rim}" stroke-width="1.2"/>`
   + `<circle cx="15.2" cy="13.8" r="2.1" fill="${gem}" stroke="${rim}" stroke-width=".9"/>`
   + `<path d="M10.5 39h25.5" stroke="${acc}" stroke-width="2.4" stroke-linecap="round"/>`;
 }
 return `<line x1="33" y1="38" x2="33" y2="12" stroke="${rim}" stroke-width="2" stroke-linecap="round"/>`
  + `<polygon points="33,6.5 36,13.5 30,13.5" fill="${acc}" stroke="${rim}" stroke-width="1"/>`
  + `<path d="M12.5 38.5c1-7 4-11 9.5-11s8.5 4 9.5 11z" fill="${main}" stroke="${rim}" stroke-width="1.6"/>`
  + `<circle cx="22" cy="17.5" r="5.8" fill="${main}" stroke="${rim}" stroke-width="1.6"/>`
  + `<path d="M17.5 13c2-3.5 7-3.5 9 0" fill="${acc}" stroke="${rim}" stroke-width="1.2"/>`
  + `<path d="M11 22.5h11v6.5c0 4-5.5 7-5.5 7s-5.5-3-5.5-7z" fill="${shieldFill}" stroke="${acc}" stroke-width="1.6"/>`
  + `<path d="M10.5 39h24" stroke="${rim}" stroke-width="2" stroke-linecap="round"/>`;
}

// Modern-Pixel chess sprites (16x16 geometric grid matching Modern, Monochrome A, cached RLE paths)
const PIXEL_SPRITES = {
 K: [
  '......oooo......',
  '......ohso......',
  '....ooohsooo....',
  '....ohmmmmso....',
  '....ooossooo....',
  '......oooo......',
  '..oooooooooooo..',
  '..ohmmmmmmmmso..',
  '..ohmmmoommmso..',
  '..ohmmo..ommso..',
  '..ohmmmoommmso..',
  '...ohmmmmmmso...',
  '...ohmmmmmmso...',
  '..oaaaaaaaaaao..',
  '..osssssssssso..',
  '..oooooooooooo..'
 ],
 Q: [
  'oo....oooo....oo',
  'oho...ohso...oso',
  'ooo..oohsoo..ooo',
  '.oo..ohmmso..oo.',
  '.oho.ohmmso.oso.',
  '.ohmoohmmsoomso.',
  '.ohmmohmmsoomso.',
  '..ohmmmmmmmmso..',
  '..ohmmmmmmmmso..',
  '..ohmmmmmmmmso..',
  '...ohmmmmmmso...',
  '...ohmmmmmmso...',
  '..ohmmmmmmmmso..',
  '..oaaaaaaaaaao..',
  '..osssssssssso..',
  '..oooooooooooo..'
 ],
 R: [
  '................',
  '..ooo.oooo.ooo..',
  '..oho.ohso.oso..',
  '..ohooooooohso..',
  '..ohmmmmmmmmso..',
  '...ohmmmmmmso...',
  '...ohmmmmmmso...',
  '...ohmmoommso...',
  '...ohmo..omso...',
  '...ohmo..omso...',
  '...ohmo..omso...',
  '...ohmo..omso...',
  '..ohmmo..ommso..',
  '..oaaaaaaaaaao..',
  '..osssssssssso..',
  '..oooooooooooo..'
 ],
 B: [
  '......oooo......',
  '......ohso......',
  '.....oohsoo.....',
  '....ohmmmmso....',
  '...ohmmmmmmso...',
  '..ohmmoommmmso..',
  '..ohmmmoommmso..',
  '..ohmmmmoommso..',
  '..ohmmmmmoomso..',
  '..ohmmmmmmmmso..',
  '...ohmmmmmmso...',
  '...ohmmmmmmso...',
  '..ohmmmmmmmmso..',
  '..oaaaaaaaaaao..',
  '..osssssssssso..',
  '..oooooooooooo..'
 ],
 N: [
  '................',
  '......oooo......',
  '.....ohmmmmo....',
  '....ohmmmmmmso..',
  '...ohmoommmmso..',
  '...ohmmmmmmmso..',
  '..ohmmmsommmso..',
  '.ohhmooommmmso..',
  '.oooo..ohmmmso..',
  '.......ohmmmso..',
  '......ohmmmmso..',
  '.....ohmmmmmso..',
  '....ohmmmmmmso..',
  '..oaaaaaaaaaao..',
  '..osssssssssso..',
  '..oooooooooooo..'
 ],
 P: [
  '................',
  '................',
  '......oooo......',
  '.....ohhhso.....',
  '....ohmmmmso....',
  '....ohmmmmso....',
  '.....ohmmso.....',
  '......oooo......',
  '.....ohhhso.....',
  '....ohmmmmso....',
  '...ohmmmmmmso...',
  '...ohmmmmmmso...',
  '...ohmmmmmmso...',
  '..oaaaaaaaaaao..',
  '..osssssssssso..',
  '..oooooooooooo..'
 ]
};
const PIXEL_CACHE = Object.create(null);
function pixelPieceMarkup(type, isW) {
 const key = (isW ? 'w' : 'b') + type;
 if (PIXEL_CACHE[key]) return PIXEL_CACHE[key];
 const rows = PIXEL_SPRITES[type] || PIXEL_SPRITES.P;
 const pal = isW
  ? { o: '#0f172a', s: '#cbd5e1', m: '#f8fafc', h: '#ffffff', a: '#64748b' }
  : { o: '#e2e8f0', s: '#0f172a', m: '#272f3d', h: '#646473', a: '#94a3b8' };
 const byCol = { o: '', s: '', m: '', h: '', a: '' };
 for (let y = 0; y < 16; y++) {
  const row = rows[y];
  let x = 0;
  while (x < 16) {
   const ch = row[x];
   if (!byCol.hasOwnProperty(ch)) { x++; continue; }
   let x0 = x;
   while (x < 16 && row[x] === ch) x++;
   byCol[ch] += `M${x0} ${y}h${x - x0}v1h-${x - x0}z`;
  }
 }
 let outSvg = '';
 for (const k of ['o', 's', 'm', 'h', 'a']) {
  if (byCol[k]) outSvg += `<path fill="${pal[k]}" d="${byCol[k]}"/>`;
 }
 PIXEL_CACHE[key] = outSvg;
 return outSvg;
}

function pieceSVG(code, rot180 = false, cls = 'ch-piece', forceSet = null) {
 if (!code) return '';
 const col = code[0], type = code[1];
 const isW = col === 'w';
 const useSet = forceSet || pieceSet || 'staunton';
 const c = (cls ? cls + ' ' : '') + (rot180 ? 'rot180' : '');
 const clsAttr = c.trim() ? ` class="${c.trim()}"` : '';
 if (useSet === 'fantasy') {
  return `<svg${clsAttr} viewBox="0 0 45 45" aria-hidden="true">${fantasyPieceMarkup(type, isW)}</svg>`;
 }
 if (useSet === 'pixel') {
  return `<svg${clsAttr} viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${pixelPieceMarkup(type, isW)}</svg>`;
 }
 if (useSet === 'modern') {
  const fill = isW ? '#f8fafc' : '#18181b';
  const stroke = isW ? '#0f172a' : '#e2e8f0';
  return `<svg${clsAttr} viewBox="0 0 45 45" aria-hidden="true" style="fill:${fill};stroke:${stroke};stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;color:${stroke}">${MODERN_PATHS[type] || PIECE_PATHS[type] || ''}</svg>`;
 }
 const fill = isW ? '#fffdf5' : '#18181b';
 const stroke = isW ? '#18181b' : '#e4e4e7';
 return `<svg${clsAttr} viewBox="0 0 45 45" aria-hidden="true" style="fill:${fill};stroke:${stroke};stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;color:${stroke}">${PIECE_PATHS[type] || ''}</svg>`;
}

// ============================================================================
// Pure Chess Engine (FEN, legal moves, castling, en passant, promotion, draws)
// ============================================================================
const inBounds = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
const sqName = (r, c) => FILES[c] + String(8 - r);
const parseSq = s => (!s || s === '-' || s.length < 2) ? null : { r: 8 - Number(s[1]), c: FILES.indexOf(s[0]) };

function cloneBoard(b) { return b.map(row => row.slice()); }

function posKeyFromState(st) {
 const fen = toFEN(st).split(' ');
 return fen.slice(0, 4).join(' ');
}

function fromFEN(fen) {
 const parts = String(fen || START_FEN).trim().split(/\s+/);
 if (parts.length < 4) throw Error('Invalid FEN');
 const rows = parts[0].split('/');
 if (rows.length !== 8) throw Error('Invalid FEN board');
 const board = Array.from({ length: 8 }, () => Array(8).fill(null));
 const map = { k:'K', q:'Q', r:'R', b:'B', n:'N', p:'P' };
 for (let r = 0; r < 8; r++) {
  let c = 0;
  for (const ch of rows[r]) {
   if (ch >= '1' && ch <= '8') { c += Number(ch); }
   else {
    const low = ch.toLowerCase();
    if (!map[low] || c >= 8) throw Error('Invalid FEN piece');
    board[r][c++] = (ch === ch.toUpperCase() ? 'w' : 'b') + map[low];
   }
  }
  if (c !== 8) throw Error('Invalid FEN row width');
 }
 const turn = parts[1] === 'b' ? 'b' : 'w';
 const cr = parts[2] || '-';
 const castling = { wK: cr.includes('K'), wQ: cr.includes('Q'), bK: cr.includes('k'), bQ: cr.includes('q') };
 const ep = parseSq(parts[3]);
 const halfmove = Math.max(0, parseInt(parts[4] || '0', 10) || 0);
 const fullmove = Math.max(1, parseInt(parts[5] || '1', 10) || 1);
 return { board, turn, castling, ep, halfmove, fullmove };
}

function toFEN(st) {
 const rows = [];
 for (let r = 0; r < 8; r++) {
  let s = '', empty = 0;
  for (let c = 0; c < 8; c++) {
   const p = st.board[r][c];
   if (!p) { empty++; }
   else {
    if (empty) { s += empty; empty = 0; }
    s += p[0] === 'w' ? p[1] : p[1].toLowerCase();
   }
  }
  if (empty) s += empty;
  rows.push(s);
 }
 let cr = '';
 if (st.castling.wK) cr += 'K';
 if (st.castling.wQ) cr += 'Q';
 if (st.castling.bK) cr += 'k';
 if (st.castling.bQ) cr += 'q';
 if (!cr) cr = '-';
 const epStr = st.ep ? sqName(st.ep.r, st.ep.c) : '-';
 return `${rows.join('/')} ${st.turn} ${cr} ${epStr} ${st.halfmove} ${st.fullmove}`;
}

function findKing(board, color) {
 const target = color + 'K';
 for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (board[r][c] === target) return { r, c };
 return null;
}

function isSquareAttacked(board, r, c, byColor) {
 // Pawns
 const pDir = byColor === 'w' ? 1 : -1;
 for (const dc of [-1, 1]) {
  const pr = r + pDir, pc = c + dc;
  if (inBounds(pr, pc) && board[pr][pc] === byColor + 'P') return true;
 }
 // Knights
 for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
  const nr = r + dr, nc = c + dc;
  if (inBounds(nr, nc) && board[nr][nc] === byColor + 'N') return true;
 }
 // King
 for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
  if (!dr && !dc) continue;
  const kr = r + dr, kc = c + dc;
  if (inBounds(kr, kc) && board[kr][kc] === byColor + 'K') return true;
 }
 // Orthogonal (R/Q)
 for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
  let nr = r + dr, nc = c + dc;
  while (inBounds(nr, nc)) {
   const p = board[nr][nc];
   if (p) { if (p[0] === byColor && (p[1] === 'R' || p[1] === 'Q')) return true; break; }
   nr += dr; nc += dc;
  }
 }
 // Diagonal (B/Q)
 for (const [dr, dc] of [[-1,-1],[-1,1],[1,-1],[1,1]]) {
  let nr = r + dr, nc = c + dc;
  while (inBounds(nr, nc)) {
   const p = board[nr][nc];
   if (p) { if (p[0] === byColor && (p[1] === 'B' || p[1] === 'Q')) return true; break; }
   nr += dr; nc += dc;
  }
 }
 return false;
}

function isInCheck(board, color) {
 const k = findKing(board, color);
 if (!k) return false;
 return isSquareAttacked(board, k.r, k.c, color === 'w' ? 'b' : 'w');
}

function applyRawMove(st, mv) {
 const b = cloneBoard(st.board);
 const piece = b[mv.fr][mv.fc];
 const col = piece[0], type = piece[1];
 const target = b[mv.tr][mv.tc];
 const castling = { ...st.castling };
 let ep = null;
 const isCap = !!target || !!mv.enPassant;

 b[mv.fr][mv.fc] = null;
 if (mv.enPassant) b[mv.fr][mv.tc] = null;
 b[mv.tr][mv.tc] = mv.promo ? (col + mv.promo) : piece;

 if (mv.castle === 'K') { b[mv.fr][5] = col + 'R'; b[mv.fr][7] = null; }
 else if (mv.castle === 'Q') { b[mv.fr][3] = col + 'R'; b[mv.fr][0] = null; }

 if (type === 'K') {
  if (col === 'w') { castling.wK = false; castling.wQ = false; }
  else { castling.bK = false; castling.bQ = false; }
 }
 if (mv.fr === 7 && mv.fc === 0 || mv.tr === 7 && mv.tc === 0) castling.wQ = false;
 if (mv.fr === 7 && mv.fc === 7 || mv.tr === 7 && mv.tc === 7) castling.wK = false;
 if (mv.fr === 0 && mv.fc === 0 || mv.tr === 0 && mv.tc === 0) castling.bQ = false;
 if (mv.fr === 0 && mv.fc === 7 || mv.tr === 0 && mv.tc === 7) castling.bK = false;

 if (type === 'P' && Math.abs(mv.tr - mv.fr) === 2) ep = { r: (mv.fr + mv.tr) / 2, c: mv.fc };

 return {
  board: b,
  turn: col === 'w' ? 'b' : 'w',
  castling,
  ep,
  halfmove: (type === 'P' || isCap) ? 0 : st.halfmove + 1,
  fullmove: col === 'b' ? st.fullmove + 1 : st.fullmove
 };
}

function legalMovesForSquare(st, r, c) {
 const piece = st.board[r][c];
 if (!piece || piece[0] !== st.turn) return [];
 const col = piece[0], opp = col === 'w' ? 'b' : 'w', type = piece[1];
 const pseudo = [];
 const add = (tr, tc, extra = {}) => pseudo.push({ fr: r, fc: c, tr, tc, ...extra });

 if (type === 'P') {
  const dir = col === 'w' ? -1 : 1;
  const startRow = col === 'w' ? 6 : 1;
  const promoRow = col === 'w' ? 0 : 7;
  const r1 = r + dir;
  if (inBounds(r1, c) && !st.board[r1][c]) {
   if (r1 === promoRow) for (const pr of ['Q','R','B','N']) add(r1, c, { promo: pr });
   else add(r1, c);
   const r2 = r + 2 * dir;
   if (r === startRow && !st.board[r2][c]) add(r2, c);
  }
  for (const dc of [-1, 1]) {
   const tc = c + dc;
   if (!inBounds(r1, tc)) continue;
   const t = st.board[r1][tc];
   if (t && t[0] === opp) {
    if (r1 === promoRow) for (const pr of ['Q','R','B','N']) add(r1, tc, { promo: pr, capture: true });
    else add(r1, tc, { capture: true });
   } else if (st.ep && st.ep.r === r1 && st.ep.c === tc) {
    add(r1, tc, { enPassant: true, capture: true });
   }
  }
 } else if (type === 'N') {
  for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
   const tr = r + dr, tc = c + dc;
   if (inBounds(tr, tc) && (!st.board[tr][tc] || st.board[tr][tc][0] === opp)) add(tr, tc, { capture: !!st.board[tr][tc] });
  }
 } else if (type === 'B' || type === 'R' || type === 'Q') {
  const dirs = [];
  if (type !== 'R') dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
  if (type !== 'B') dirs.push([-1,0],[1,0],[0,-1],[0,1]);
  for (const [dr, dc] of dirs) {
   let tr = r + dr, tc = c + dc;
   while (inBounds(tr, tc)) {
    const t = st.board[tr][tc];
    if (!t) { add(tr, tc); }
    else { if (t[0] === opp) add(tr, tc, { capture: true }); break; }
    tr += dr; tc += dc;
   }
  }
 } else if (type === 'K') {
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
   if (!dr && !dc) continue;
   const tr = r + dr, tc = c + dc;
   if (inBounds(tr, tc) && (!st.board[tr][tc] || st.board[tr][tc][0] === opp)) add(tr, tc, { capture: !!st.board[tr][tc] });
  }
  const homeR = col === 'w' ? 7 : 0;
  if (r === homeR && c === 4 && !isSquareAttacked(st.board, homeR, 4, opp)) {
   const canK = col === 'w' ? st.castling.wK : st.castling.bK;
   const canQ = col === 'w' ? st.castling.wQ : st.castling.bQ;
   if (canK && st.board[homeR][7] === col + 'R' && !st.board[homeR][5] && !st.board[homeR][6]
    && !isSquareAttacked(st.board, homeR, 5, opp) && !isSquareAttacked(st.board, homeR, 6, opp)) {
    add(homeR, 6, { castle: 'K' });
   }
   if (canQ && st.board[homeR][0] === col + 'R' && !st.board[homeR][1] && !st.board[homeR][2] && !st.board[homeR][3]
    && !isSquareAttacked(st.board, homeR, 3, opp) && !isSquareAttacked(st.board, homeR, 2, opp)) {
    add(homeR, 2, { castle: 'Q' });
   }
  }
 }

 return pseudo.filter(mv => {
  const next = applyRawMove(st, mv);
  return !isInCheck(next.board, col);
 });
}

function allLegalMoves(st) {
 const outMoves = [];
 for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
  if (st.board[r][c]?.[0] === st.turn) outMoves.push(...legalMovesForSquare(st, r, c));
 }
 return outMoves;
}

function isInsufficientMaterial(board) {
 const minors = [];
 for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
  const p = board[r][c];
  if (!p || p[1] === 'K') continue;
  if (p[1] === 'P' || p[1] === 'R' || p[1] === 'Q') return false;
  minors.push({ col: p[0], type: p[1], sqCol: (r + c) % 2 });
 }
 if (minors.length <= 1) return true;
 if (minors.length === 2 && minors[0].type === 'B' && minors[1].type === 'B' && minors[0].sqCol === minors[1].sqCol) return true;
 return false;
}

function computeCaptured(board) {
 const start = { w:{Q:1,R:2,B:2,N:2,P:8}, b:{Q:1,R:2,B:2,N:2,P:8} };
 const cur = { w:{Q:0,R:0,B:0,N:0,P:0}, b:{Q:0,R:0,B:0,N:0,P:0} };
 for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
  const p = board[r][c];
  if (p && p[1] !== 'K') cur[p[0]][p[1]]++;
 }
 const capByW = [], capByB = [];
 let scoreW = 0, scoreB = 0;
 for (const t of ['Q','R','B','N','P']) {
  scoreW += cur.w[t] * PIECE_VAL[t];
  scoreB += cur.b[t] * PIECE_VAL[t];
  for (let i = 0; i < Math.max(0, start.b[t] - cur.b[t]); i++) capByW.push('b' + t);
  for (let i = 0; i < Math.max(0, start.w[t] - cur.w[t]); i++) capByB.push('w' + t);
 }
 return { capByW, capByB, diff: scoreW - scoreB };
}

function buildSAN(st, mv, nextSt, nextMoves) {
 const piece = st.board[mv.fr][mv.fc];
 const type = piece[1];
 let san = '';
 if (mv.castle === 'K') san = 'O-O';
 else if (mv.castle === 'Q') san = 'O-O-O';
 else {
  const isCap = !!st.board[mv.tr][mv.tc] || !!mv.enPassant;
  if (type === 'P') {
   if (isCap) san += FILES[mv.fc] + 'x';
   san += sqName(mv.tr, mv.tc);
   if (mv.promo) san += '=' + mv.promo;
  } else {
   san += type;
   // Disambiguation
   const others = allLegalMoves(st).filter(o =>
    (o.fr !== mv.fr || o.fc !== mv.fc) && o.tr === mv.tr && o.tc === mv.tc && st.board[o.fr][o.fc] === piece
   );
   if (others.length) {
    const sameFile = others.some(o => o.fc === mv.fc);
    const sameRank = others.some(o => o.fr === mv.fr);
    if (!sameFile) san += FILES[mv.fc];
    else if (!sameRank) san += String(8 - mv.fr);
    else san += sqName(mv.fr, mv.fc);
   }
   if (isCap) san += 'x';
   san += sqName(mv.tr, mv.tc);
  }
 }
 if (isInCheck(nextSt.board, nextSt.turn)) {
  san += nextMoves.length === 0 ? '#' : '+';
 }
 return san;
}

// ============================================================================
// State & Persistence
// ============================================================================
let chMode = 'online'; // 'online' | 'local' | 'learn-menu' | 'tutorial' | 'practice'
let tutTrack = 'beginner'; // 'beginner' | 'advanced'
let tutIdx = 0;
let tutSolved = false;
let tutShowHint = false;
let tutFeedback = '';
let tutFeedbackType = ''; // '' | 'ok' | 'err'
let tutDoneBeg = window.PartygamesChessTutorial ? window.PartygamesChessTutorial.loadDone('beginner') : [];
let tutDoneAdv = window.PartygamesChessTutorial ? window.PartygamesChessTutorial.loadDone('advanced') : [];
let chIntroActive = false;
let chIntroPage = 0;
let chIntroPieceType = 'P';
let practiceColor = 'w'; // 'w' | 'b'
let practiceAiLevel = 4; // 1..10
let coachHintMove = null; // { fr, fc, tr, tc, san, tags }
let coachFeedback = null; // { cls, title, text }
let coachBusy = false;
let localNames = { w: 'Weiß', b: 'Schwarz' };
let localLayout = 'classic'; // 'classic' | 'tabletop' | 'autoflip'
let localOpponent = 'human'; // 'human' | 'ai-b' | 'ai-w'
let localAiLevel = 5; // 1..10
let hostColorPref = 'random'; // 'random' | 'w' | 'b'
let g = null;
let selectedSq = null;
let legalTargets = [];
let pendingPromo = null; // { fr, fc, tr, tc, color }
let previousFocus = null;
let rulesFocus = null;
let chOnline = null;
let csvFeedback = '';
let aiTimer = null;
let aiThinking = false;

function chClearAiTimer() {
 if (aiTimer) { clearTimeout(aiTimer); aiTimer = null; }
 window.PartygamesChessAI?.cancelAsync?.();
 aiThinking = false;
}
function chCelebrateWin() {
 if (!window.PartygamesCelebration || !g) return;
 const wName = g.winner === 'w' ? g.names.w : (g.winner === 'b' ? g.names.b : '');
 if (wName) {
  const isResign = g.status === 'resigned';
  window.PartygamesCelebration.celebrate(app, isResign ? ['♔', '♕', '🏳️', '🏆'] : ['♔', '♕', '★', '🏆'], {
   icon: isResign ? '🏳️' : '🏆',
   kicker: isResign
    ? L('AUFGABE · SIEGER', 'RESIGNATION · WINNER', 'UPGAAV · WINNER')
    : L('SCHACHMATT · SIEGER', 'CHECKMATE · WINNER', 'SCHACHMATT · WINNER'),
   title: wName
  });
 } else {
  const drawTitle = g.status === 'stalemate'
   ? L('Patt – Unentschieden', 'Stalemate — Draw', 'Patt – Unentscheden')
   : g.status === 'draw-50'
    ? L('Remis (50-Züge-Regel)', 'Draw (50-move rule)', 'Remis (50-Töög-Regel)')
    : g.status === 'draw-rep'
     ? L('Remis (3× Wiederholung)', 'Draw (3-fold repetition)', 'Remis (3× Wedderhalen)')
     : g.status === 'draw-insuff'
      ? L('Remis (Material)', 'Draw (insufficient material)', 'Remis (to wenig Material)')
      : L('Unentschieden (Remis)', 'Draw', 'Unentscheden (Remis)');
  window.PartygamesCelebration.celebrate(app, ['♔', '♕', '🤝'], {
   icon: '🤝',
   kicker: L('PARTIE BEENDET', 'GAME OVER', 'PARTIE BEENDT'),
   title: drawTitle
  });
 }
}
function chStopCelebration() {
 if (window.PartygamesCelebration) window.PartygamesCelebration.stop();
}
function chGetTrackLessons(track = tutTrack) {
 const api = window.PartygamesChessTutorial;
 if (!api) return [];
 return track === 'advanced' ? (api.ADVANCED_LESSONS || []) : (api.BEGINNER_LESSONS || api.LESSONS || []);
}
function chGetTrackDone(track = tutTrack) {
 return track === 'advanced' ? tutDoneAdv : tutDoneBeg;
}
function chLoadTutorialLesson(idx, track = tutTrack) {
 const api = window.PartygamesChessTutorial;
 tutTrack = track === 'advanced' ? 'advanced' : 'beginner';
 const lessons = chGetTrackLessons(tutTrack);
 if (!api || !lessons.length) return;
 chStopCelebration();
 chMode = 'tutorial';
 tutIdx = Math.max(0, Math.min(lessons.length - 1, idx));
 const les = lessons[tutIdx];
 tutSolved = false;
 tutShowHint = false;
 tutFeedback = '';
 tutFeedbackType = '';
 selectedSq = null;
 legalTargets = [];
 pendingPromo = null;
 g = makeNewGame({ mode: 'tutorial', names: { w: L('Du', 'You', 'Du'), b: 'Tutorial' }, fen: les.fen });
 chRender();
}
function chHandleTutorialMove(mv) {
 const api = window.PartygamesChessTutorial;
 const lessons = chGetTrackLessons(tutTrack);
 const les = lessons[tutIdx];
 if (!g || !les || tutSolved) return;
 const legal = legalMovesForSquare(g, mv.fr, mv.fc).find(m => m.tr === mv.tr && m.tc === mv.tc && (m.promo || '') === (mv.promo || ''));
 if (!legal) return;
 const uci = sqName(legal.fr, legal.fc) + sqName(legal.tr, legal.tc) + (legal.promo ? legal.promo.toLowerCase() : '');
 const next = applyRawMove(g, legal);
 const nextMoves = allLegalMoves(next);
 let ok = false;
 if (les.checkMode === 'anyLegal') ok = true;
 else if (les.checkMode === 'mate') ok = nextMoves.length === 0 && isInCheck(next.board, next.turn);
 else if (Array.isArray(les.accept)) ok = les.accept.includes(uci);

 if (ok) {
  const tutMoved = g.board[legal.fr][legal.fc];
  const tutCapSq = legal.enPassant ? { r: legal.fr, c: legal.tc } : { r: legal.tr, c: legal.tc };
  const tutCap = legal.enPassant ? g.board[legal.fr][legal.tc] : g.board[legal.tr][legal.tc];
  const tutRook = legal.castle === 'K'
   ? { fr: legal.fr, fc: 7, tr: legal.fr, tc: 5, piece: tutMoved[0] + 'R' }
   : (legal.castle === 'Q' ? { fr: legal.fr, fc: 0, tr: legal.fr, tc: 3, piece: tutMoved[0] + 'R' } : null);
  g.board = next.board;
  g.turn = next.turn;
  g.castling = next.castling;
  g.ep = next.ep;
  g.lastMove = { fr: legal.fr, fc: legal.fc, tr: legal.tr, tc: legal.tc };
  chPendingAnim = {
   from: { r: legal.fr, c: legal.fc }, to: { r: legal.tr, c: legal.tc },
   piece: tutMoved, captured: tutCap, captureSq: tutCapSq, enPassant: !!legal.enPassant,
   castleRook: tutRook, promo: legal.promo || '',
   isCheck: isInCheck(g.board, g.turn), isMate: nextMoves.length === 0 && isInCheck(g.board, g.turn),
   flipBoard: false, isTabletop: false
  };
  selectedSq = null; legalTargets = []; pendingPromo = null;
  tutSolved = true;
  tutFeedbackType = 'ok';
  tutFeedback = L(les.success.de, les.success.en, les.success.pd);
  const doneArr = chGetTrackDone(tutTrack);
  if (!doneArr.includes(les.id)) {
   doneArr.push(les.id);
   api.saveDone(doneArr, tutTrack);
  }
  buzz([30, 40, 60]);
  if (tutIdx === lessons.length - 1) chCelebrateWin();
  chRender();
 } else {
  selectedSq = null; legalTargets = []; pendingPromo = null;
  tutFeedbackType = 'err';
  tutFeedback = L('Noch nicht ganz – probiere einen anderen Zug oder tippe auf „Tipp“.', 'Not quite — try another move or tap “Hint”.', 'Noch nich ganz – prööv eenen annern Toog oder tipp up „Tipp“.');
  buzz(15);
  chRender();
 }
}
function chPieceName(type) {
 if (type === 'P') return L('Bauer', 'Pawn', 'Buer');
 if (type === 'N') return L('Springer', 'Knight', 'Springer');
 if (type === 'B') return L('Läufer', 'Bishop', 'Löper');
 if (type === 'R') return L('Turm', 'Rook', 'Toorn');
 if (type === 'Q') return L('Dame', 'Queen', 'Dame');
 if (type === 'K') return L('König', 'King', 'König');
 return L('Figur', 'Piece', 'Figur');
}
function chPieceCapName(type) {
 if (type === 'P') return L('einen Bauern', 'a pawn', 'eenen Buern');
 if (type === 'N') return L('einen Springer', 'a knight', 'eenen Springer');
 if (type === 'B') return L('einen Läufer', 'a bishop', 'eenen Löper');
 if (type === 'R') return L('einen Turm', 'a rook', 'eenen Toorn');
 if (type === 'Q') return L('die Dame', 'the queen', 'de Dame');
 if (type === 'K') return L('den König', 'the king', 'den König');
 return L('eine Figur', 'a piece', 'eene Figur');
}
function chPromoTarget(type) {
 if (type === 'Q') return L('zur Dame', 'to a Queen', 'to eene Dame');
 if (type === 'R') return L('zum Turm', 'to a Rook', 'to eenen Toorn');
 if (type === 'B') return L('zum Läufer', 'to a Bishop', 'to eenen Löper');
 if (type === 'N') return L('zum Springer', 'to a Knight', 'to eenen Springer');
 return L('zur Dame', 'to a Queen', 'to eene Dame');
}
function chFormatTagReason(tags, info = null) {
 const list = Array.isArray(tags) ? tags : [];
 if (info?.isMate || list.includes('mate')) return L('setzt Schachmatt!', 'delivers checkmate!', 'sett Schachmatt!');
 if (info?.isCheck || list.includes('check')) return L('gibt Schach', 'gives check', 'gifft Schach');
 if (info?.castle || list.includes('castle')) return L('bringt den König in Sicherheit', 'moves the king to safety', 'bringt den König in Sekerheit');
 if (list.includes('develop')) {
  if (info?.pType === 'N') return L('bringt den Springer ins Spiel', 'brings the knight into play', 'bringt den Springer in’t Spöl');
  if (info?.pType === 'B') return L('bringt den Läufer ins Spiel', 'brings the bishop into play', 'bringt den Löper in’t Spöl');
  return L('bringt eine Figur ins Spiel', 'develops a piece', 'bringt eene Figur in’t Spöl');
 }
 if (list.includes('center')) return L('stärkt die Brettmitte', 'controls the center', 'stärkt de Brettmitt');
 if (info?.promo || list.includes('promo')) return '';
 if (info?.capType || list.includes('capture')) return '';
 return list.length ? L('verbessert deine Stellung', 'improves your position', 'verbetert diene Stellung') : '';
}
function chFormatPawnLoss(loss) {
 const approx = Math.round(loss / 10) / 10;
 if (Math.abs(approx - 1) < 0.05) return L('ca. 1 Bauer Nachteil', 'approx. 1 pawn worse', 'ca. 1 Buer Nadeel');
 const numStr = approx.toFixed(1).replace('.', window.gameLanguage === 'en' ? '.' : ',').replace(/([.,])0$/, '');
 return L('ca. ' + numStr + ' Bauern Nachteil', 'approx. ' + numStr + ' pawns worse', 'ca. ' + numStr + ' Buern Nadeel');
}
function chDescribeFenMove(fen, mvObj, sanFallback = '') {
 const from = (mvObj && Number.isInteger(mvObj.fr) && Number.isInteger(mvObj.fc)) ? sqName(mvObj.fr, mvObj.fc) : '';
 const to = (mvObj && Number.isInteger(mvObj.tr) && Number.isInteger(mvObj.tc)) ? sqName(mvObj.tr, mvObj.tc) : '';
 const fallbackCoords = (from && to) ? (from + ' → ' + to) : (sanFallback || '');
 try {
  const st = fromFEN(fen);
  const leg = mvObj ? legalMovesForSquare(st, mvObj.fr, mvObj.fc).find(m => m.tr === mvObj.tr && m.tc === mvObj.tc && (m.promo || '') === (mvObj.promo || '')) : null;
  if (!leg) return { label: sanFallback || fallbackCoords, san: sanFallback || '', from, to, pType: '', capType: '', promo: '', castle: '', isCheck: false, isMate: false, fallback: true };
  const next = applyRawMove(st, leg);
  const nextMoves = allLegalMoves(next);
  const san = buildSAN(st, leg, next, nextMoves);
  const moving = st.board[leg.fr][leg.fc] || '';
  const pType = moving[1] || '';
  const capPiece = leg.enPassant ? (st.turn === 'w' ? 'bP' : 'wP') : (st.board[leg.tr][leg.tc] || '');
  const capType = capPiece ? (capPiece[1] || '') : '';
  const isCheck = isInCheck(next.board, next.turn);
  const isMate = isCheck && nextMoves.length === 0;
  let label;
  if (leg.castle === 'K') label = L('Kurze Rochade', 'Short castle', 'Korte Rochade');
  else if (leg.castle === 'Q') label = L('Lange Rochade', 'Long castle', 'Lange Rochade');
  else if (leg.promo) {
   const prTxt = chPromoTarget(leg.promo);
   label = capType
    ? L('Bauer schlägt auf ' + to + ' und wird ' + prTxt, 'Pawn captures on ' + to + ' and promotes ' + prTxt, 'Buer sleiht up ' + to + ' un warrt ' + prTxt)
    : L('Bauer zieht auf ' + to + ' und wird ' + prTxt, 'Pawn moves to ' + to + ' and promotes ' + prTxt, 'Buer tüht up ' + to + ' un warrt ' + prTxt);
  } else if (capType) {
   label = leg.enPassant
    ? (chPieceName(pType) + ' ' + L('schlägt en passant auf ', 'captures en passant on ', 'sleiht en passant up ') + to)
    : (chPieceName(pType) + ' ' + L('schlägt ', 'captures ', 'sleiht ') + chPieceCapName(capType) + ' ' + L('auf ', 'on ', 'up ') + to);
  } else {
   label = chPieceName(pType) + ' ' + L('auf ', 'to ', 'up ') + to;
  }
  return { label, san, from, to, pType, capType, promo: leg.promo || '', castle: leg.castle || '', isCheck, isMate, fallback: false };
 } catch (_) {
  return { label: sanFallback || fallbackCoords, san: sanFallback || '', from, to, pType: '', capType: '', promo: '', castle: '', isCheck: false, isMate: false, fallback: true };
 }
}
function chMoveHtml(info) {
 if (!info) return '';
 const lbl = esc(info.label || info.san || '');
 if (info.san && info.san !== info.label) return lbl + ' <span class="ch-san-ref">(' + esc(info.san) + ')</span>';
 return lbl;
}
function chMoveText(info) {
 if (!info) return '';
 if (info.san && info.san !== info.label) return info.label + ' (' + info.san + ')';
 return info.label || info.san || '';
}
function chParseUciMove(uci) {
 const s = String(uci || '').trim();
 if (s.length < 4) return null;
 const from = parseSq(s.slice(0, 2)), to = parseSq(s.slice(2, 4));
 if (!from || !to || from.c < 0 || to.c < 0 || from.r < 0 || from.r > 7 || to.r < 0 || to.r > 7) return null;
 const promo = s.length >= 5 ? s[4].toUpperCase() : '';
 return { fr: from.r, fc: from.c, tr: to.r, tc: to.c, promo };
}
function chRequestPracticeHint() {
 if (!g || g.mode !== 'practice' || g.status !== 'playing' || chIsAiTurn() || coachBusy) return;
 if (!window.PartygamesChessAI?.analyzeAsync) return;
 coachBusy = true;
 coachHintMove = null;
 chRender();
 const fenSnap = toFEN(g);
 const expectedTurn = g.turnId;
 window.PartygamesChessAI.analyzeAsync(fenSnap, null, res => {
  coachBusy = false;
  if (!g || g.mode !== 'practice' || g.turnId !== expectedTurn || !res?.best) { chRender(); return; }
  const b = res.best;
  const bInfo = chDescribeFenMove(fenSnap, b);
  const reason = chFormatTagReason(b.tags, bInfo);
  const details = [(!bInfo.fallback && bInfo.from && bInfo.to) ? (bInfo.from + ' → ' + bInfo.to) : '', reason].filter(Boolean).join(' · ');
  coachHintMove = { fr: b.fr, fc: b.fc, tr: b.tr, tc: b.tc, san: bInfo.san, reason };
  coachFeedback = {
   cls: 'good',
   title: '💡 ' + L('Tipp vorab: ', 'Pre-move hint: ', 'Tipp vöraf: ') + chMoveText(bInfo),
   titleHtml: '💡 ' + esc(L('Tipp vorab: ', 'Pre-move hint: ', 'Tipp vöraf: ')) + chMoveHtml(bInfo),
   text: details,
   textHtml: esc(details)
  };
  chRender();
 });
}
function chEvaluatePracticeMove(fenBefore, uciPlayed, sanPlayed) {
 if (!window.PartygamesChessAI?.analyzeAsync) return;
 const playedInfo = chDescribeFenMove(fenBefore, chParseUciMove(uciPlayed), sanPlayed);
 coachBusy = true;
 coachFeedback = {
  cls: '',
  title: '🔍 ' + L('Coach prüft deinen Zug: ', 'Coach analyzing your move: ', 'Coach pröövt dienen Toog: ') + chMoveText(playedInfo) + ' …',
  titleHtml: '🔍 ' + esc(L('Coach prüft deinen Zug: ', 'Coach analyzing your move: ', 'Coach pröövt dienen Toog: ')) + chMoveHtml(playedInfo) + ' …',
  text: '',
  textHtml: ''
 };
 chRender();
 window.PartygamesChessAI.analyzeAsync(fenBefore, uciPlayed, res => {
  coachBusy = false;
  if (!g || g.mode !== 'practice' || !res?.best) { chRender(); return; }
  const best = res.best;
  const bestInfo = chDescribeFenMove(fenBefore, best);
  const bestReason = chFormatTagReason(best.tags, bestInfo);
  const altDetails = [(!bestInfo.fallback && bestInfo.from && bestInfo.to) ? (bestInfo.from + ' → ' + bestInfo.to) : '', bestReason].filter(Boolean).join(' · ');
  const pl = res.played;
  const loss = pl ? pl.cpLoss : 0;
  const isBest = !pl || pl.rank === 1 || best.uci === uciPlayed || loss <= 15;

  if (isBest) {
   const sub = L('Das war der beste Zug in dieser Stellung.', 'That was the best move in this position.', 'Dat weer de beste Toog in disse Stellung.');
   coachFeedback = {
    cls: 'good',
    title: '🌟 ' + L('Starker Zug: ', 'Strong move: ', 'Starken Toog: ') + chMoveText(playedInfo),
    titleHtml: '🌟 ' + esc(L('Starker Zug: ', 'Strong move: ', 'Starken Toog: ')) + chMoveHtml(playedInfo),
    text: sub,
    textHtml: esc(sub)
   };
  } else if (loss <= 45) {
   const lead = L('Knappe Alternative: ', 'Close alternative: ', 'Knappe Alternative: ');
   const tail = altDetails ? ' · ' + altDetails : '';
   coachFeedback = {
    cls: 'good',
    title: '✅ ' + L('Guter Zug: ', 'Good move: ', 'Gooden Toog: ') + chMoveText(playedInfo),
    titleHtml: '✅ ' + esc(L('Guter Zug: ', 'Good move: ', 'Gooden Toog: ')) + chMoveHtml(playedInfo),
    text: lead + chMoveText(bestInfo) + tail,
    textHtml: esc(lead) + chMoveHtml(bestInfo) + esc(tail)
   };
  } else if (loss <= 115) {
   const lead = L('Besser war: ', 'Better was: ', 'Beter weer: ');
   const tail = altDetails ? ' · ' + altDetails : '';
   coachFeedback = {
    cls: 'inacc',
    title: '🟡 ' + L('Ungenauigkeit: ', 'Inaccuracy: ', 'Ungenauigkeit: ') + chMoveText(playedInfo),
    titleHtml: '🟡 ' + esc(L('Ungenauigkeit: ', 'Inaccuracy: ', 'Ungenauigkeit: ')) + chMoveHtml(playedInfo),
    text: lead + chMoveText(bestInfo) + tail,
    textHtml: esc(lead) + chMoveHtml(bestInfo) + esc(tail)
   };
  } else if (loss <= 260) {
   const lead = L('Besser war: ', 'Better was: ', 'Beter weer: ');
   const lossTxt = chFormatPawnLoss(loss);
   const tail = (altDetails ? ' · ' + altDetails : '') + ' · ' + lossTxt;
   coachFeedback = {
    cls: 'mistake',
    title: '🟠 ' + L('Fehler: ', 'Mistake: ', 'Fehler: ') + chMoveText(playedInfo),
    titleHtml: '🟠 ' + esc(L('Fehler: ', 'Mistake: ', 'Fehler: ')) + chMoveHtml(playedInfo),
    text: lead + chMoveText(bestInfo) + tail,
    textHtml: esc(lead) + chMoveHtml(bestInfo) + esc(tail)
   };
  } else {
   const lead = L('Deutlich besser war: ', 'Much better was: ', 'Düütlich beter weer: ');
   const undoHint = L('Mit „Zurück“ kannst du es direkt neu versuchen.', 'Use “Undo” to try again right away.', 'Mit „Trügg“ kannst du dat direkt nochmaal versöken.');
   const tail = (altDetails ? ' · ' + altDetails : '') + '. ' + undoHint;
   coachFeedback = {
    cls: 'blunder',
    title: '🔴 ' + L('Grober Patzer: ', 'Blunder: ', 'Groven Patzer: ') + chMoveText(playedInfo),
    titleHtml: '🔴 ' + esc(L('Grober Patzer: ', 'Blunder: ', 'Groven Patzer: ')) + chMoveHtml(playedInfo),
    text: lead + chMoveText(bestInfo) + tail,
    textHtml: esc(lead) + chMoveHtml(bestInfo) + esc(tail)
   };
  }
  chRender();
 });
}
const CH_AI_ELOS = window.PartygamesStats?.chessAiElos || [0, 450, 600, 750, 925, 1125, 1425, 1575, 1750, 1850, 2000];
const CH_AI_LEVELS_META = [
 null,
 { de: 'Anfänger',        en: 'Beginner',     pd: 'Anfänger' },
 { de: 'Einsteiger',      en: 'Novice',       pd: 'Instieger' },
 { de: 'Locker',          en: 'Casual',       pd: 'Locker' },
 { de: 'Gelegenheit',     en: 'Occasional',   pd: 'Gelegenheit' },
 { de: 'Solide',          en: 'Solid',        pd: 'Solide' },
 { de: 'Fortgeschritten', en: 'Intermediate', pd: 'Fortschreden' },
 { de: 'Verein',          en: 'Club',         pd: 'Vereen' },
 { de: 'Stark',           en: 'Strong',       pd: 'Stark' },
 { de: 'Experte',         en: 'Expert',       pd: 'Experte' },
 { de: 'Meister',         en: 'Master',       pd: 'Meester' }
];
function chNormalizeAiLevel(val) {
 if (val === 'easy') return 2;
 if (val === 'medium') return 5;
 if (val === 'hard') return 7;
 if (val === 'master') return 10;
 const n = Math.round(Number(val));
 return Number.isFinite(n) ? Math.max(1, Math.min(10, n)) : 5;
}
function chAiLevelLabel(lvl) {
 const n = chNormalizeAiLevel(lvl);
 return L('Stufe ', 'Lvl ', 'Stufe ') + n;
}
function chFormatElo(val) {
 const s = String(val);
 return window.gameLanguage === 'en' ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
function chAiLevelFullText(lvl) {
 const n = chNormalizeAiLevel(lvl);
 const m = CH_AI_LEVELS_META[n];
 const title = L(m.de, m.en, m.pd);
 const elo = '~' + chFormatElo(CH_AI_ELOS[n] || 1050) + ' Elo';
 return L('Stufe ', 'Level ', 'Stufe ') + n + ' · ' + title + ' (' + elo + ')';
}
function chIsAiTurn() {
 return !!(g && (g.mode === 'local' || g.mode === 'practice') && g.status === 'playing' && g.aiColor && g.turn === g.aiColor);
}
function chScheduleAiMove() {
 chClearAiTimer();
 if (!chIsAiTurn()) return;
 if (!window.PartygamesChessAI?.chooseMoveAsync) return;
 aiThinking = true;
 chRender();
 const expectedTurnId = g.turnId;
 const fenSnap = toFEN(g);
 const lvlSnap = g.aiLevel || localAiLevel;
 aiTimer = setTimeout(() => {
  aiTimer = null;
  if (!g || g.turnId !== expectedTurnId || !chIsAiTurn()) { aiThinking = false; return; }
  const rootKey = posKeyFromState(g);
  const repKeys = [];
  if (g.posCounts) {
   for (const [k, cnt] of Object.entries(g.posCounts)) {
    const adj = k === rootKey ? (cnt - 1) : cnt;
    if (adj >= 1) repKeys.push([k, adj]);
   }
  }
  window.PartygamesChessAI.chooseMoveAsync(fenSnap, lvlSnap, (mv, diag) => {
   if (!g || g.turnId !== expectedTurnId || !chIsAiTurn()) { aiThinking = false; return; }
   aiThinking = false;
   try { window.PartygamesAppDiagLog?.log('chess-ai-move', { turnId: expectedTurnId, ok: !!mv, ...(diag || {}) }); } catch (_) {}
   if (mv) executeMove(mv);
   else chRender();
  }, repKeys);
 }, 260);
}

function loadCfg() {
 try {
  const raw = JSON.parse(localStorage.getItem('partygames_chess_cfg') || 'null');
  if (raw) {
   if (raw.w) localNames.w = String(raw.w).slice(0, 24);
   if (raw.b) localNames.b = String(raw.b).slice(0, 24);
   if (['tabletop','classic','autoflip'].includes(raw.layout)) localLayout = raw.layout;
   if (['human','ai-b','ai-w'].includes(raw.opponent)) localOpponent = raw.opponent;
   if (raw.aiLevel !== undefined) localAiLevel = chNormalizeAiLevel(raw.aiLevel);
   if (['random','w','b'].includes(raw.hostColorPref)) hostColorPref = raw.hostColorPref;
   if (['0','180+2','300+0','600+5','900+10'].includes(String(raw.timePreset))) localTimePreset = String(raw.timePreset);
   if (typeof raw.showEvalBar === 'boolean') showEvalBar = raw.showEvalBar;
   if (CH_BOARD_THEMES.some(t => t.id === raw.boardTheme)) boardTheme = raw.boardTheme;
   if (CH_PIECE_SETS.some(p => p.id === raw.pieceSet)) pieceSet = raw.pieceSet;
   else if (raw.pieceSet === 'royal') pieceSet = 'pixel';
   if (CH_ANIM_MODES.includes(raw.animMode)) animMode = raw.animMode;
   else if (raw.animMode === 'off') animMode = 'smooth';
   if (CH_VIEW_MODES.includes(raw.viewMode)) viewMode = raw.viewMode;
   else if (raw.viewMode === 'iso') viewMode = 'tilt';
  }
 } catch (_) {}
}
let localTimePreset = '0';
let showEvalBar = false;
let chEvalState = { fen: '', cp: 0, text: '0.0', whitePct: 50, seq: 0 };
const CH_TIME_PRESETS = {
 '0': { base: 0, inc: 0, label: 'Ohne Uhr' },
 '180+2': { base: 180, inc: 2, label: '3+2 (Blitz)' },
 '300+0': { base: 300, inc: 0, label: '5+0 (Blitz)' },
 '600+5': { base: 600, inc: 5, label: '10+5 (Rapid)' },
 '900+10': { base: 900, inc: 10, label: '15+10 (Rapid)' }
};
function chParseTimePreset(p) { return CH_TIME_PRESETS[String(p)] || CH_TIME_PRESETS['0']; }
function chFormatClock(sec) {
 const s = Math.max(0, Math.ceil(Number(sec) || 0));
 const m = Math.floor(s / 60), r = s % 60;
 return m + ':' + String(r).padStart(2, '0');
}
function saveCfg() {
 try { localStorage.setItem('partygames_chess_cfg', JSON.stringify({ w: localNames.w, b: localNames.b, layout: localLayout, opponent: localOpponent, aiLevel: localAiLevel, hostColorPref, timePreset: localTimePreset, showEvalBar, boardTheme, pieceSet, animMode, viewMode })); } catch (_) {}
}
loadCfg();

function makeNewGame({ mode, names, fen = START_FEN, moves = [], lastMove = null, status = 'playing', winner = null, drawOffer = null, drawDeclinedBy = null, drawDeclinedTurnId = -1, rematchOffer = null, posCounts = null, statsRecorded = false, turnId = 1, aiColor = null, aiLevel = 5, timePreset = '0', clocks = null }) {
 const tp = chParseTimePreset(timePreset);
 const initClocks = (clocks && typeof clocks.w === 'number' && typeof clocks.b === 'number') ? { w: Math.max(0, clocks.w), b: Math.max(0, clocks.b) } : { w: tp.base, b: tp.base };
 const st = fromFEN(fen);
 const pc = (posCounts && typeof posCounts === 'object' && Object.keys(posCounts).length) ? { ...posCounts } : {};
 if (!Object.keys(pc).length) pc[posKeyFromState(st)] = 1;
 return {
  mode,
  names: { w: String(names?.w || 'Weiß').slice(0, 24), b: String(names?.b || 'Schwarz').slice(0, 24) },
  ...st,
  moves: Array.isArray(moves) ? moves.slice() : [],
  lastMove: lastMove || null,
  status: status || 'playing',
  winner: winner || null,
  drawOffer: drawOffer || null,
  drawDeclinedBy: drawDeclinedBy || null,
  drawDeclinedTurnId: Number.isInteger(drawDeclinedTurnId) ? drawDeclinedTurnId : -1,
  rematchOffer: rematchOffer || null,
  posCounts: pc,
  statsRecorded: !!statsRecorded,
  turnId,
  aiColor: (mode === 'local' || mode === 'practice') ? aiColor : null,
  aiLevel: (mode === 'local' || mode === 'practice') ? chNormalizeAiLevel(aiLevel) : 5,
  timePreset: (mode === 'tutorial' || !CH_TIME_PRESETS[String(timePreset)]) ? '0' : String(timePreset),
  timeBaseSec: mode === 'tutorial' ? 0 : tp.base,
  timeIncSec: mode === 'tutorial' ? 0 : tp.inc,
  clocks: initClocks,
  history: []
 };
}

function evaluateGameEnd(game) {
 const moves = allLegalMoves(game);
 if (moves.length === 0) {
  if (isInCheck(game.board, game.turn)) {
   game.status = 'checkmate';
   game.winner = game.turn === 'w' ? 'b' : 'w';
  } else {
   game.status = 'stalemate';
   game.winner = null;
  }
  return moves;
 }
 if (game.halfmove >= 100) { game.status = 'draw-50'; game.winner = null; return moves; }
 if (isInsufficientMaterial(game.board)) { game.status = 'draw-insuff'; game.winner = null; return moves; }
 const pk = posKeyFromState(game);
 if ((game.posCounts[pk] || 0) >= 3) { game.status = 'draw-rep'; game.winner = null; return moves; }
 return moves;
}

function executeMove(mv, skipBroadcast = false) {
 if (!g || g.status !== 'playing') return false;
 const legal = legalMovesForSquare(g, mv.fr, mv.fc).find(m => m.tr === mv.tr && m.tc === mv.tc && (m.promo || '') === (mv.promo || ''));
 if (!legal) return false;

 if (g.mode === 'local' || g.mode === 'practice') {
  g.history.push({ fen: toFEN(g), moves: g.moves.slice(), lastMove: g.lastMove, status: g.status, winner: g.winner, posCounts: { ...g.posCounts } });
  if (g.history.length > 150) g.history.shift();
 }

 const next = applyRawMove(g, legal);
 const nextMoves = allLegalMoves(next);
 const san = buildSAN(g, legal, next, nextMoves);

 const moverCol = g.turn;
 const movedPiece = g.board[legal.fr][legal.fc];
 const capSq = legal.enPassant ? { r: legal.fr, c: legal.tc } : { r: legal.tr, c: legal.tc };
 const capPiece = legal.enPassant ? g.board[legal.fr][legal.tc] : g.board[legal.tr][legal.tc];
 const castleRook = legal.castle === 'K'
  ? { fr: legal.fr, fc: 7, tr: legal.fr, tc: 5, piece: moverCol + 'R' }
  : (legal.castle === 'Q' ? { fr: legal.fr, fc: 0, tr: legal.fr, tc: 3, piece: moverCol + 'R' } : null);
 if (g.timeBaseSec > 0 && g.timeIncSec > 0 && g.clocks) g.clocks[moverCol] = (Number(g.clocks[moverCol]) || 0) + g.timeIncSec;
 g.board = next.board;
 g.turn = next.turn;
 g.castling = next.castling;
 g.ep = next.ep;
 g.halfmove = next.halfmove;
 g.fullmove = next.fullmove;
 g.lastMove = { fr: legal.fr, fc: legal.fc, tr: legal.tr, tc: legal.tc };
 g.moves.push({ san, from: sqName(legal.fr, legal.fc), to: sqName(legal.tr, legal.tc), promo: legal.promo || '' });
 g.drawOffer = null;
 g.turnId = (g.turnId || 0) + 1;
 const pk = posKeyFromState(g);
 g.posCounts[pk] = (g.posCounts[pk] || 0) + 1;

 evaluateGameEnd(g);
 selectedSq = null;
 legalTargets = [];
 pendingPromo = null;
 buzz(g.status !== 'playing' ? [45, 50, 75] : (legal.capture ? 32 : 16));
 if (g.status !== 'playing') chCelebrateWin();

 const execFlip = g.mode === 'online' ? (chOnline?.myColor === 'b') : (g.aiColor ? g.aiColor === 'w' : (localLayout === 'autoflip' && moverCol === 'b'));
 chPendingAnim = {
  from: { r: legal.fr, c: legal.fc }, to: { r: legal.tr, c: legal.tc },
  piece: movedPiece, captured: capPiece, captureSq: capSq, enPassant: !!legal.enPassant,
  castleRook, promo: legal.promo || '',
  isCheck: g.status === 'playing' && isInCheck(g.board, g.turn), isMate: g.status === 'checkmate',
  flipBoard: execFlip, isTabletop: g.mode !== 'online' && !g.aiColor && localLayout === 'tabletop'
 };
 if (!skipBroadcast && g.mode === 'online' && chOnline?.isHost) chBroadcastState();
 chRender();
 if (showEvalBar && g.status === 'playing') chRefreshEvalBar();
 if (chIsAiTurn()) chScheduleAiMove();
 return true;
}

function undoLocalMove() {
 chClearFX(); chPendingAnim = null;
 if (!g || (g.mode !== 'local' && g.mode !== 'practice') || !g.history.length) return;
 coachHintMove = null; coachFeedback = null; coachBusy = false;
 chClearAiTimer();
 chStopCelebration();
 let steps = 1;
 if (g.aiColor && g.turn !== g.aiColor && g.history.length >= 2) steps = 2;
 let prev = null;
 for (let i = 0; i < steps && g.history.length; i++) prev = g.history.pop();
 if (!prev) return;
 const st = fromFEN(prev.fen);
 Object.assign(g, st);
 g.moves = prev.moves;
 g.lastMove = prev.lastMove;
 g.status = prev.status;
 g.winner = prev.winner;
 g.posCounts = prev.posCounts;
 g.drawOffer = null;
 g.drawDeclinedBy = null;
 g.drawDeclinedTurnId = -1;
 g.rematchOffer = null;
 g.turnId = (g.turnId || 0) + 1;
 selectedSq = null;
 legalTargets = [];
 pendingPromo = null;
 chEvalState = { fen: '', cp: 0, text: '0.0', whitePct: 50, seq: chEvalState.seq + 1 };
 chRender();
 if (showEvalBar && g.status === 'playing') chRefreshEvalBar();
 if (chIsAiTurn()) chScheduleAiMove();
}

// ============================================================================
// CSV Export & Import (#SCHACH_CSV)
// ============================================================================
function chCsvCell(v) { return window.pgCsvCell(v, false); }

function chParseCSVRows(text) {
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

function buildChessCSV() {
 if (!g) return '';
 const lines = [];
 lines.push(['#SCHACH_CSV', '1', g.mode, g.names.w, g.names.b, g.status, g.winner || '', g.drawOffer || ''].map(chCsvCell).join(';'));
 lines.push(['FEN', toFEN(g)].map(chCsvCell).join(';'));
 const lm = g.lastMove ? `${g.lastMove.fr},${g.lastMove.fc},${g.lastMove.tr},${g.lastMove.tc}` : '';
 lines.push(['LAST_MOVE', lm].map(chCsvCell).join(';'));
 if (g.timeBaseSec > 0 && g.clocks) {
  lines.push(['CLOCKS', g.timePreset || '0', String(Math.max(0, Math.round(Number(g.clocks.w) || 0))), String(Math.max(0, Math.round(Number(g.clocks.b) || 0)))].map(chCsvCell).join(';'));
 }
 lines.push(['TYPE', 'PLY', 'SAN', 'FROM', 'TO', 'PROMO'].join(';'));
 for (const [pk, cnt] of Object.entries(g.posCounts || {})) {
  if (Number.isInteger(cnt) && cnt > 0) lines.push(['POS_COUNT', pk, String(cnt)].map(chCsvCell).join(';'));
 }
 g.moves.forEach((m, idx) => {
  lines.push(['MOVE', String(idx + 1), m.san, m.from || '', m.to || '', m.promo || ''].map(chCsvCell).join(';'));
 });
 return '\uFEFF' + lines.join('\r\n');
}

async function exportChessCSV() {
 if (!g) return;
 const csv = buildChessCSV();
 const now = new Date();
 const pad = n => String(n).padStart(2, '0');
 const stamp = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}-${pad(now.getHours())}-${pad(now.getMinutes())}`;
 const filename = `Schach-${g.mode === 'online' ? 'online' : 'offline'}-${stamp}.csv`;
 const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
 let shared = false;
 try {
  const file = new File([blob], filename, { type: 'text/csv' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
   await navigator.share({ title: filename, files: [file] });
   shared = true;
  }
 } catch (e) {
  if (e && e.name === 'AbortError') return;
 }
 if (!shared) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
 }
 csvFeedback = L('Partie als CSV gespeichert ✓', 'Game exported as CSV ✓', 'Partie as CSV spiekert ✓');
 chRender();
}

function buildChessPGN() {
 if (!g) return '';
 const now = new Date();
 const pad = n => String(n).padStart(2, '0');
 const dateStr = `${now.getFullYear()}.${pad(now.getMonth() + 1)}.${pad(now.getDate())}`;
 const result = g.status === 'playing' ? '*'
  : (g.winner === 'w' ? '1-0' : (g.winner === 'b' ? '0-1' : '1/2-1/2'));
 const termMap = {
  checkmate: 'Normal',
  resigned: 'Normal',
  timeout: 'Time forfeit',
  stalemate: 'Normal',
  'draw-50': 'Normal',
  'draw-rep': 'Normal',
  'draw-insuff': 'Normal',
  'draw-agreed': 'Normal'
 };
 const tc = g.timeBaseSec > 0 ? `${g.timeBaseSec}+${g.timeIncSec}` : '-';
 const safeTag = s => String(s || '').replace(/["\r\n]+/g, ' ').trim();
 const headers = [
  `[Event "Partygames Schach (${safeTag(g.mode)})"]`,
  `[Site "Partygames"]`,
  `[Date "${dateStr}"]`,
  `[White "${safeTag(g.names.w)}"]`,
  `[Black "${safeTag(g.names.b)}"]`,
  `[Result "${result}"]`,
  `[TimeControl "${tc}"]`,
  `[Termination "${termMap[g.status] || 'Unterminated'}"]`
 ];
 const body = [];
 for (let i = 0; i < g.moves.length; i += 2) {
  const num = Math.floor(i / 2) + 1;
  const wM = g.moves[i]?.san || '';
  const bM = g.moves[i + 1]?.san || '';
  body.push(`${num}. ${wM}${bM ? ' ' + bM : ''}`);
 }
 body.push(result);
 return headers.join('\n') + '\n\n' + body.join(' ') + '\n';
}

async function exportChessPGN() {
 if (!g) return;
 const pgn = buildChessPGN();
 const now = new Date();
 const pad = n => String(n).padStart(2, '0');
 const stamp = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}-${pad(now.getHours())}-${pad(now.getMinutes())}`;
 const filename = `Schach-${stamp}.pgn`;
 const blob = new Blob([pgn], { type: 'application/x-chess-pgn;charset=utf-8' });
 let shared = false;
 try {
  const file = new File([blob], filename, { type: 'text/plain' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
   await navigator.share({ title: filename, files: [file] });
   shared = true;
  }
 } catch (e) {
  if (e && e.name === 'AbortError') return;
 }
 if (!shared) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
 }
 csvFeedback = L('Partie als PGN gespeichert ✓', 'Game exported as PGN ✓', 'Partie as PGN spiekert ✓');
 chRender();
}

function chRefreshEvalBar() {
 if (!g || !showEvalBar || !window.PartygamesChessAI?.analyzeAsync) return;
 if (g.status !== 'playing') return;
 const fen = toFEN(g);
 if (chEvalState.fen === fen) return;
 const seq = ++chEvalState.seq;
 const turnAtReq = g.turn;
 chEvalState.fen = fen;
 window.PartygamesChessAI.analyzeAsync(fen, null, res => {
  if (seq !== chEvalState.seq || !g || toFEN(g) !== fen) return;
  const rawCp = Number(res?.best?.score) || 0;
  const whiteCp = turnAtReq === 'w' ? rawCp : -rawCp;
  let txt, pct;
  if (Math.abs(whiteCp) >= 90000) {
   const plies = Math.max(1, 100000 - Math.abs(whiteCp));
   const movesToMate = Math.ceil(plies / 2);
   txt = (whiteCp > 0 ? '+M' : '-M') + movesToMate;
   pct = whiteCp > 0 ? 100 : 0;
  } else {
   const clamped = Math.max(-1000, Math.min(1000, whiteCp));
   txt = (clamped > 0 ? '+' : '') + (clamped / 100).toFixed(1);
   pct = Math.max(4, Math.min(96, Math.round(50 + 50 * Math.tanh(clamped / 360))));
  }
  chEvalState.cp = whiteCp;
  chEvalState.text = txt;
  chEvalState.whitePct = pct;
  const fill = document.getElementById('ch-eval-fill');
  const lbl = document.getElementById('ch-eval-txt');
  if (fill) fill.style.width = pct + '%';
  if (lbl) lbl.textContent = txt;
 });
}


function importChessCSVText(text) {
 const rows = chParseCSVRows(text);
 if (rows.length < 2 || rows[0][0]?.trim() !== '#SCHACH_CSV') {
  throw Error(L('Ungültige Schach-CSV-Datei.', 'Invalid chess CSV file.', 'Ungültige Schach-CSV-Datei.'));
 }
 const meta = rows[0];
 const whiteName = String(meta[3] || 'Weiß').trim().slice(0, 24) || 'Weiß';
 const blackName = String(meta[4] || 'Schwarz').trim().slice(0, 24) || 'Schwarz';
 const savedStatus = ['playing','checkmate','stalemate','draw-50','draw-rep','draw-insuff','draw-agreed','resigned'].includes(meta[5]?.trim()) ? meta[5].trim() : 'playing';
 const savedWinner = (meta[6]?.trim() === 'w' || meta[6]?.trim() === 'b') ? meta[6].trim() : null;
 const savedDrawOffer = (meta[7]?.trim() === 'w' || meta[7]?.trim() === 'b') ? meta[7].trim() : null;

 let fen = '';
 let lastMove = null;
 let timePreset = '0';
 let clocks = null;
 const posCounts = {};
 const moves = [];
 for (let i = 1; i < rows.length; i++) {
  const k = (rows[i][0] || '').trim();
  if (k === 'FEN') fen = (rows[i][1] || '').trim();
  else if (k === 'LAST_MOVE' && rows[i][1]?.trim()) {
   const pts = rows[i][1].trim().split(',').map(Number);
   if (pts.length === 4 && pts.every(Number.isInteger)) lastMove = { fr: pts[0], fc: pts[1], tr: pts[2], tc: pts[3] };
  } else if (k === 'CLOCKS' && CH_TIME_PRESETS[rows[i][1]?.trim()]) {
   const cw = Number(rows[i][2]), cb = Number(rows[i][3]);
   if (Number.isFinite(cw) && Number.isFinite(cb) && cw >= 0 && cb >= 0) {
    timePreset = rows[i][1].trim();
    clocks = { w: Math.min(cw, 86400), b: Math.min(cb, 86400) };
   }
  } else if (k === 'POS_COUNT' && rows[i][1]?.trim()) {
   const cnt = parseInt(rows[i][2], 10);
   if (Number.isInteger(cnt) && cnt > 0) posCounts[rows[i][1].trim()] = cnt;
  } else if (k === 'MOVE') {
   moves.push({ san: String(rows[i][2] || ''), from: String(rows[i][3] || ''), to: String(rows[i][4] || ''), promo: String(rows[i][5] || '') });
  }
 }
 if (!fen) throw Error(L('FEN-Stellung fehlt in der CSV.', 'FEN position missing in CSV.', 'FEN-Stellung fehlt in de CSV.'));
 fromFEN(fen); // validate

 const isActiveOnlineHost = !!(chMode === 'online' && chOnline && chOnline.isHost && chOnline.players.length === 2 && chOnline.peer && !chOnline.peer.destroyed);
 const targetMode = isActiveOnlineHost ? 'online' : 'local';
 let effNames = { w: whiteName, b: blackName };

 if (targetMode === 'online') {
  const norm = s => String(s || '').trim().replace(/\s+/g, ' ').toLocaleLowerCase();
  const baseNorm = s => norm(String(s || '').replace(/(?:\s*\([^)]*\))+\s*$/g, ''));
  const score = (a, b) => {
   const na = norm(a), nb = norm(b);
   if (!na || !nb) return 0;
   if (na === nb) return 3;
   const ba = baseNorm(a), bb = baseNorm(b);
   if (ba && bb && ba === bb) return 2;
   return (ba.length >= 2 && bb.length >= 2 && (ba.startsWith(bb + ' ') || bb.startsWith(ba + ' '))) ? 1 : 0;
  };
  const hName = chOnline.players[0]?.name || 'Host';
  const gName = chOnline.players[1]?.name || 'Gast';
  const scoreHostW = score(hName, whiteName) + score(gName, blackName);
  const scoreHostB = score(hName, blackName) + score(gName, whiteName);
  const hostCol = scoreHostB > scoreHostW ? 'b' : 'w';
  chOnline.myColor = hostCol;
  chOnline.players[0].color = hostCol;
  chOnline.players[1].color = hostCol === 'w' ? 'b' : 'w';
  effNames = hostCol === 'w' ? { w: hName, b: gName } : { w: gName, b: hName };
 } else {
  chMode = 'local';
  localNames = { ...effNames };
  saveCfg();
 }

 const prevTurnId = g?.turnId || 0;
 chEvalState = { fen: '', cp: 0, text: '0.0', whitePct: 50, seq: chEvalState.seq + 1 };
 g = makeNewGame({
  mode: targetMode,
  names: effNames,
  fen,
  moves,
  lastMove,
  status: savedStatus,
  winner: savedWinner,
  drawOffer: savedDrawOffer,
  posCounts: Object.keys(posCounts).length ? posCounts : null,
  statsRecorded: savedStatus !== 'playing',
  turnId: prevTurnId + 1,
  timePreset,
  clocks
 });
 chStopCelebration();
 selectedSq = null; legalTargets = []; pendingPromo = null;
 csvFeedback = savedStatus === 'playing'
  ? L('CSV importiert – weiter am Zug: ', 'CSV imported — to move: ', 'CSV importeert – wieter an’n Toog: ') + (g.turn === 'w' ? g.names.w : g.names.b)
  : L('CSV importiert (beendete Partie).', 'CSV imported (finished game).', 'CSV importeert (afslaten Partie).');
 if (targetMode === 'online' && chOnline?.isHost) chBroadcastState();
 chRender();
 if (showEvalBar && g.status === 'playing') chRefreshEvalBar();
}

// ============================================================================
// Online Networking (PartygamesNet: CHESS77-424-, protocol 424)
// ============================================================================
function chMakeToken() {
 const b = new Uint8Array(12);
 crypto.getRandomValues(b);
 return Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
}

function chResetOnline(destroyPeer = true) {
 if (chOnline) {
  if (chOnline.scanController) { chOnline.scanController.cancel('reset'); chOnline.scanController = null; }
  for (const t of chOnline.timers) clearTimeout(t);
  chOnline.timers.clear();
  for (const c of chOnline.conns) { if (c) { c.intentionalClose = true; try { c.close(); } catch (_) {} } }
  if (destroyPeer && chOnline.peer) { try { chOnline.peer.destroy(); } catch (_) {} }
 }
 chOnline = {
  view: 'lobby', // 'lobby' | 'host-wait' | 'guest-wait'
  isHost: false,
  myColor: 'w',
  roomCode: '',
  pin: '1111',
  hostName: '',
  players: [], // [{name, color, peerId, resumeToken, offline}]
  peer: null,
  conns: [],
  timers: new Set(),
  status: '',
  knownRooms: {},
  probeState: {},
  scanning: false,
  joinExpanded: false,
  pinModalCode: null,
  pinModalError: '',
  onlineName: window.PartygamesNet.getOnlineName(24),
  resumeToken: '',
  retryDeadline: 0,
  retryTimer: null,
  gameNotice: '',
  gameNoticeTone: '',
  gameNoticeSeq: 0
 };
}

function chSetGameNotice(msg = '', tone = 'warn', autoClearMs = 0) {
 if (!chOnline) return;
 const session = chOnline;
 session.gameNotice = msg ? String(msg) : '';
 session.gameNoticeTone = session.gameNotice ? tone : '';
 const seq = (session.gameNoticeSeq = (session.gameNoticeSeq || 0) + 1);
 if (session.gameNotice && autoClearMs > 0) {
  chLater(() => {
   if (chOnline === session && session.gameNoticeSeq === seq) {
    session.gameNotice = ''; session.gameNoticeTone = '';
    if (g && g.mode === 'online') chRender();
   }
  }, autoClearMs);
 }
}

function chHandleSendFail(actionLabel) {
 if (!chOnline) return;
 buzz([35, 35]);
 const msg = chOnline.resumeToken
  ? L('Keine Verbindung zum Host – ' + actionLabel + ' nicht gesendet. Wiederverbindung läuft …', 'No connection to host — ' + actionLabel + ' not sent. Reconnecting …', 'Keene Verbinnen to’n Host – ' + actionLabel + ' nich schickt. Wedderverbinnen löppt …')
  : L('Keine Verbindung zum Host – ' + actionLabel + ' nicht gesendet.', 'No connection to host — ' + actionLabel + ' not sent.', 'Keene Verbinnen to’n Host – ' + actionLabel + ' nich schickt.');
 chOnline.status = msg;
 chSetGameNotice(msg, 'warn');
 if (chOnline.resumeToken && !chOnline.retryTimer) chRetryGuest(chOnline, true);
 else chRender();
}

function chNotifyLeave() {
 if (!chOnline) return;
 const msg = { type: 'CH_LEFT', protocol: CH_PROTOCOL, name: chOnline.onlineName || '' };
 for (const c of chOnline.conns) {
  if (c && c.open) { try { c.send(msg); } catch (err) { window.PartygamesNet?.logSendError?.('ch', err, msg.type); } }
 }
}

function chLater(fn, ms) {
 const t = setTimeout(() => { chOnline?.timers.delete(t); fn(); }, ms);
 chOnline?.timers.add(t);
 return t;
}

function chRequireOnlineName() {
 const inp = document.getElementById('ch-online-name');
 const val = window.PartygamesNet.setOnlineName(inp ? inp.value : chOnline?.onlineName, 24);
 if (!val) {
  if (chOnline) {
   chOnline.status = L('Bitte zuerst deinen Spielernamen eingeben.', 'Please enter your player name first.', 'Bitte toeerst dienen Spelernaam ingeven.');
   chRender();
  }
  return '';
 }
 if (chOnline) chOnline.onlineName = val;
 return val;
}

function chMakePeer(role, id) {
 return window.PartygamesNet.createDiagnosticPeer(role, id, window.PartygamesNet.peerOptions());
}

function chBroadcastLobby() {
 if (!chOnline?.isHost) return;
 const list = chOnline.players.map(p => ({ name: p.name, color: p.color, offline: !!p.offline }));
 chOnline.conns.forEach((c, i) => {
  if (c && c.open && chOnline.players[i + 1]) {
   try {
    c.send({
     type: 'CH_LOBBY', protocol: CH_PROTOCOL,
     color: chOnline.players[i + 1].color,
     resumeToken: chOnline.players[i + 1].resumeToken,
     roomCode: chOnline.roomCode, pin: chOnline.pin,
     hostName: chOnline.hostName, players: list
    });
   } catch (err) { window.PartygamesNet?.logSendError?.('ch', err, 'CH_LOBBY'); }
  }
 });
}

function chBroadcastState() {
 if (!chOnline?.isHost || !g) return;
 const payload = {
  fen: toFEN(g),
  moves: g.moves,
  lastMove: g.lastMove,
  names: g.names,
  status: g.status,
  winner: g.winner,
  drawOffer: g.drawOffer,
  drawDeclinedBy: g.drawDeclinedBy || null,
  drawDeclinedTurnId: Number.isInteger(g.drawDeclinedTurnId) ? g.drawDeclinedTurnId : -1,
  rematchOffer: g.rematchOffer || null,
  posCounts: g.posCounts,
  turnId: g.turnId,
  timePreset: g.timePreset || '0',
  timeBaseSec: Number(g.timeBaseSec) || 0,
  timeIncSec: Number(g.timeIncSec) || 0,
  clocks: g.clocks ? { w: Math.max(0, Math.round(Number(g.clocks.w) || 0)), b: Math.max(0, Math.round(Number(g.clocks.b) || 0)) } : { w: 0, b: 0 }
 };
 chOnline.conns.forEach((c, i) => {
  if (c && c.open && chOnline.players[i + 1]) {
   try {
    c.send({ type: 'CH_STATE', protocol: CH_PROTOCOL, color: chOnline.players[i + 1].color, state: payload });
   } catch (err) { window.PartygamesNet?.logSendError?.('ch', err, 'CH_STATE'); }
  }
 });
}

function chSendToHost(msg) {
 const c = chOnline?.conns?.[0];
 if (c && c.open) { try { c.send(msg); return true; } catch (err) { window.PartygamesNet?.logSendError?.('ch', err, msg?.type); } }
 return false;
}

function chApplyStateFromHost(state, myColor) {
 if (!state || !state.fen) return;
 const prevStatus = g?.status || 'playing';
 const prevBoard = (g && g.mode === 'online') ? g.board : null;
 const prevTurnId = (g && g.mode === 'online') ? (g.turnId || 0) : 0;
 if (myColor === 'w' || myColor === 'b') chOnline.myColor = myColor;
 const st = fromFEN(state.fen);
 const validPreset = CH_TIME_PRESETS[String(state.timePreset)] ? String(state.timePreset) : '0';
 const tp = chParseTimePreset(validPreset);
 const hasClocks = state.clocks && Number.isFinite(Number(state.clocks.w)) && Number.isFinite(Number(state.clocks.b));
 g = {
  mode: 'online',
  names: state.names || { w: 'Weiß', b: 'Schwarz' },
  ...st,
  moves: Array.isArray(state.moves) ? state.moves : [],
  lastMove: state.lastMove || null,
  status: state.status || 'playing',
  winner: state.winner || null,
  drawOffer: state.drawOffer || null,
  drawDeclinedBy: state.drawDeclinedBy || null,
  drawDeclinedTurnId: Number.isInteger(state.drawDeclinedTurnId) ? state.drawDeclinedTurnId : -1,
  rematchOffer: state.rematchOffer || null,
  posCounts: state.posCounts || {},
  statsRecorded: prevStatus !== 'playing' && state.status !== 'playing' ? !!g?.statsRecorded : false,
  turnId: state.turnId || 1,
  timePreset: validPreset,
  timeBaseSec: tp.base,
  timeIncSec: tp.inc,
  clocks: hasClocks ? { w: Math.max(0, Math.round(Number(state.clocks.w))), b: Math.max(0, Math.round(Number(state.clocks.b))) } : { w: tp.base, b: tp.base },
  history: []
 };
 selectedSq = null; legalTargets = []; pendingPromo = null;
 if (prevStatus === 'playing' && g.status !== 'playing') chCelebrateWin();
 else if (g.status === 'playing') chStopCelebration();
 if (prevBoard && (state.turnId || 1) > prevTurnId && g.lastMove) {
  const lm = g.lastMove;
  const mp = prevBoard[lm.fr]?.[lm.fc] || g.board[lm.tr]?.[lm.tc];
  const cpDirect = prevBoard[lm.tr]?.[lm.tc];
  const isEp = !cpDirect && mp?.[1] === 'P' && lm.fc !== lm.tc && !!prevBoard[lm.fr]?.[lm.tc];
  const cp = isEp ? prevBoard[lm.fr][lm.tc] : cpDirect;
  const rook = (mp?.[1] === 'K' && Math.abs(lm.tc - lm.fc) === 2)
   ? (lm.tc > lm.fc ? { fr: lm.fr, fc: 7, tr: lm.fr, tc: 5, piece: mp[0] + 'R' } : { fr: lm.fr, fc: 0, tr: lm.fr, tc: 3, piece: mp[0] + 'R' })
   : null;
  const finalP = g.board[lm.tr]?.[lm.tc];
  const promo = (mp && finalP && mp[1] === 'P' && finalP[1] !== 'P') ? finalP[1] : '';
  if (mp) {
   chPendingAnim = {
    from: { r: lm.fr, c: lm.fc }, to: { r: lm.tr, c: lm.tc },
    piece: mp, captured: cp || null, captureSq: isEp ? { r: lm.fr, c: lm.tc } : { r: lm.tr, c: lm.tc },
    enPassant: isEp, castleRook: rook, promo,
    isCheck: g.status === 'playing' && isInCheck(g.board, g.turn), isMate: g.status === 'checkmate',
    flipBoard: chOnline?.myColor === 'b', isTabletop: false
   };
  }
 }
 if (chOnline?.gameNotice && chOnline.gameNoticeTone === 'warn') chSetGameNotice('', '');
 chRender();
}

function chApplyRemoteAction(msg, guestColor) {
 if (!chOnline?.isHost || !g) return;
 if (msg.action === 'move') {
  if (g.status !== 'playing' || g.turn !== guestColor) return;
  const fr = Number(msg.fr), fc = Number(msg.fc), tr = Number(msg.tr), tc = Number(msg.tc);
  if (![fr,fc,tr,tc].every(n => Number.isInteger(n) && n >= 0 && n <= 7)) return;
  const promo = ['Q','R','B','N'].includes(String(msg.promo || '').toUpperCase()) ? String(msg.promo).toUpperCase() : '';
  executeMove({ fr, fc, tr, tc, promo });
  return;
 }
 if (msg.action === 'offerDraw' && g.status === 'playing' && !g.drawOffer && !(g.drawDeclinedBy === guestColor && g.drawDeclinedTurnId === g.turnId)) {
  g.drawOffer = guestColor;
  chBroadcastState(); chRender(); return;
 }
 if (msg.action === 'acceptDraw' && g.status === 'playing' && g.drawOffer && g.drawOffer !== guestColor) {
  g.status = 'draw-agreed'; g.winner = null; g.drawOffer = null;
  chCelebrateWin();
  chBroadcastState(); chRender(); return;
 }
 if (msg.action === 'declineDraw' && g.drawOffer && g.drawOffer !== guestColor) {
  g.drawDeclinedBy = g.drawOffer;
  g.drawDeclinedTurnId = g.turnId;
  g.drawOffer = null;
  chBroadcastState(); chRender(); return;
 }
 if (msg.action === 'resign' && g.status === 'playing') {
  g.status = 'resigned'; g.winner = guestColor === 'w' ? 'b' : 'w'; g.drawOffer = null;
  chCelebrateWin();
  chBroadcastState(); chRender(); return;
 }
 if (msg.action === 'rematch' && g.status !== 'playing') {
  if (g.rematchOffer && g.rematchOffer !== guestColor) { chStartOnlineMatch(true); }
  else if (!g.rematchOffer) { g.rematchOffer = guestColor; chBroadcastState(); chRender(); }
  return;
 }
 if (msg.action === 'acceptRematch' && g.status !== 'playing' && g.rematchOffer && g.rematchOffer !== guestColor) {
  chStartOnlineMatch(true);
  return;
 }
 if (msg.action === 'declineRematch' && g.status !== 'playing' && g.rematchOffer && g.rematchOffer !== guestColor) {
  g.rematchOffer = null;
  chBroadcastState(); chRender(); return;
 }
}

function chStartOnlineMatch(swapColors = false) {
 if (!chOnline?.isHost || chOnline.players.length < 2) return;
 chStopCelebration();
 let hostCol;
 if (swapColors) {
  hostCol = chOnline.myColor === 'w' ? 'b' : 'w';
 } else if (hostColorPref === 'w' || hostColorPref === 'b') {
  hostCol = hostColorPref;
 } else {
  { const rb = new Uint8Array(1); crypto.getRandomValues(rb); hostCol = (rb[0] & 1) ? 'w' : 'b'; }
 }
 chOnline.myColor = hostCol;
 chOnline.players[0].color = hostCol;
 chOnline.players[1].color = hostCol === 'w' ? 'b' : 'w';
 const names = hostCol === 'w'
  ? { w: chOnline.players[0].name, b: chOnline.players[1].name }
  : { w: chOnline.players[1].name, b: chOnline.players[0].name };
 g = makeNewGame({ mode: 'online', names, turnId: (g?.turnId || 0) + 1, timePreset: swapColors ? (g?.timePreset || localTimePreset || '0') : (localTimePreset || '0') });
 csvFeedback = '';
 chOnline.status = ''; chSetGameNotice('', '');
 chBroadcastState();
 chRender();
}

async function chCreateRoom() {
 const hostName = chRequireOnlineName();
 if (!hostName) return;
 const pinEl = document.getElementById('ch-pin-input');
 const typedPin = String(pinEl?.value || chOnline?.pin || '').trim();
 const rawPin = typedPin || String(1000 + (() => { const a = new Uint32Array(1), lim = Math.floor(4294967296 / 9000) * 9000; do { crypto.getRandomValues(a); } while (a[0] >= lim); return a[0] % 9000; })());
 if (!/^\d{4}$/.test(rawPin)) {
  chOnline.status = L('Der Zugangscode muss aus 4 Ziffern bestehen.', 'The access code must be 4 digits.', 'De Togangscode mutt ut 4 Ziffern bestahn.');
  chRender(); return;
 }
 chResetOnline(true);
 chOnline.onlineName = hostName;
 window.PartygamesNet?.resetPinAttempts?.('ch');
 chOnline.isHost = true;
 chOnline.hostName = hostName;
 chOnline.pin = rawPin;
 chOnline.players = [{ name: hostName, color: 'w', peerId: 'host', resumeToken: '', offline: false }];
 chOnline.view = 'host-wait';
 chOnline.status = L('Erstelle Raum …', 'Creating room …', 'Maak Ruum apen …');
 chRender();
 const session = chOnline;
 try {
  await window.PartygamesNet.loadPeerLib();
  if (typeof window.Peer !== 'function') throw Error('PeerJS missing');
 } catch (_) {
  if (chOnline === session) {
   chOnline.status = L('Online-Bibliothek nicht erreichbar.', 'Online library unreachable.', 'Online-Bibliothek nich erreichbar.');
   chRender();
  }
  return;
 }
 const trySlot = idx => {
  if (chOnline !== session) return;
  if (idx >= CH_ROOM_SLOTS.length) {
   chOnline.status = L('Alle 4 Räume sind belegt. Bitte später erneut versuchen.', 'All 4 rooms are busy. Please try again later.', 'All 4 Rüüm sünd belegt. Bitte later nochmaal versöken.');
   chOnline.view = 'lobby';
   chRender(); return;
  }
  const slot = CH_ROOM_SLOTS[idx];
  const p = chMakePeer('ch-host', CH_ROOM_PREFIX + slot);
  chOnline.peer = p;
  let opened = false;
  const openT = chLater(() => { if (!opened && chOnline === session) { try { p.destroy(); } catch (_) {} trySlot(idx + 1); } }, 8000);
  p.on('open', () => {
   if (chOnline !== session) return;
   opened = true; clearTimeout(openT);
   chOnline.roomCode = slot;
   chOnline.status = L('Raum bereit. Code an Freunde weitergeben. Seite geöffnet lassen.', 'Room ready. Share code with friends. Keep page open.', 'Ruum bereit. Code an Frünnen wietergeven. Siet apen laten.');
   chRender();
  });
  p.on('error', err => {
   if (chOnline !== session) return;
   if (!opened && err?.type === 'unavailable-id') { clearTimeout(openT); try { p.destroy(); } catch (_) {} trySlot(idx + 1); return; }
   chOnline.status = L('Verbindungsfehler: ', 'Connection error: ', 'Verbindungsfehler: ') + (err?.type || 'error');
   chRender();
  });
  p.on('disconnected', () => {
   if (chOnline === session && !p.destroyed) { try { p.reconnect(); } catch (_) {} }
  });
  p.on('connection', conn => {
   if (chOnline !== session) return;
   conn.on('data', d => {
    if (chOnline !== session || !d || d.protocol !== CH_PROTOCOL) return;
    if (d.type === 'CH_DISCOVER') {
     try { conn.send({ type: 'CH_ROOM_INFO', protocol: CH_PROTOCOL, hostName: chOnline.hostName, count: chOnline.players.length, started: !!g }); } catch (err) { window.PartygamesNet?.logSendError?.('ch', err, 'CH_ROOM_INFO'); }
     chLater(() => { if (!chOnline?.conns.includes(conn)) { try { conn.close(); } catch (_) {} } }, 3500);
     return;
    }
    if (d.type === 'CH_PING') { try { conn.send({ type: 'CH_PONG', protocol: CH_PROTOCOL }); } catch (err) { window.PartygamesNet?.logSendError?.('ch', err, 'CH_PONG'); } return; }
    if (d.type === 'CH_PONG') return;
    if (d.type === 'CH_LEFT') {
     const idxL = chOnline.conns.indexOf(conn);
     if (idxL >= 0) {
      const pl = chOnline.players[idxL + 1];
      const leftName = String(d.name || pl?.name || L('Gegenspieler', 'Opponent', 'Gegenspeler')).slice(0, 24);
      conn.intentionalClose = true;
      try { conn.close(); } catch (_) {}
      if (g) {
       if (pl) { pl.offline = true; pl.resumeToken = ''; }
       chOnline.conns[idxL] = null;
       const note = leftName + L(' hat die Partie verlassen.', ' left the match.', ' hett de Partie verlaten.');
       chOnline.status = note; chSetGameNotice(note, 'warn');
      } else {
       chOnline.conns.splice(idxL, 1);
       chOnline.players.splice(idxL + 1, 1);
       chOnline.status = leftName + L(' hat die Lobby verlassen.', ' left the lobby.', ' hett de Lobby verlaten.');
      }
      chRender();
     }
     return;
    }
    if (d.type === 'CH_RESUME' && typeof d.token === 'string') {
     const pIdx = chOnline.players.findIndex((pl, k) => k > 0 && pl.resumeToken === d.token);
     if (pIdx < 1) { try { conn.send({ type: 'CH_REJECT', protocol: CH_PROTOCOL, reason: 'expired' }); } catch (err) { window.PartygamesNet?.logSendError?.('ch', err, 'CH_REJECT'); } return; }
     const oldConn = chOnline.conns[pIdx - 1];
     chOnline.conns[pIdx - 1] = conn;
     chOnline.players[pIdx].peerId = conn.peer;
     chOnline.players[pIdx].offline = false;
     chOnline.status = chOnline.players[pIdx].name + L(' ist wieder verbunden.', ' reconnected.', ' is wedder verbunden.');
     if (g) chSetGameNotice(chOnline.status, 'ok', 4000);
     if (oldConn && oldConn !== conn) { oldConn.intentionalClose = true; try { oldConn.close(); } catch (_) {} }
     chBroadcastLobby();
     if (g) chBroadcastState();
     chRender();
     return;
    }
    if (d.type === 'CH_JOIN') {
     const chPinChk = window.PartygamesNet?.checkPinAttempt ? window.PartygamesNet.checkPinAttempt('ch', conn.peer, String(d.pin || '') === chOnline.pin) : { allowed: String(d.pin || '') === chOnline.pin, locked: false, retryAfterSec: 0 };
     if (!chPinChk.allowed) { try { conn.send({ type: 'CH_REJECT', protocol: CH_PROTOCOL, reason: chPinChk.locked ? 'pin-locked' : 'pin', retryAfterSec: chPinChk.retryAfterSec }); setTimeout(() => { try { conn.close(); } catch (_) {} }, 250); } catch (err) { window.PartygamesNet?.logSendError?.('ch', err, 'CH_REJECT'); } return; }
     if (g || chOnline.players.length >= 2) { try { conn.send({ type: 'CH_REJECT', protocol: CH_PROTOCOL, reason: 'full' }); } catch (err) { window.PartygamesNet?.logSendError?.('ch', err, 'CH_REJECT'); } return; }
     const guestName = String(d.name || 'Gast').trim().slice(0, 24) || 'Gast';
     if (chOnline.players.some(pl => String(pl.name || '').trim().toLocaleLowerCase() === guestName.toLocaleLowerCase())) { try { conn.send({ type: 'CH_REJECT', protocol: CH_PROTOCOL, reason: 'name' }); } catch (err) { window.PartygamesNet?.logSendError?.('ch', err, 'CH_REJECT'); } return; }
     chOnline.conns = [conn];
     chOnline.players = [
      chOnline.players[0],
      { name: guestName, color: 'b', peerId: conn.peer, resumeToken: chMakeToken(), offline: false }
     ];
     chOnline.status = guestName + L(' ist beigetreten – bereit zum Starten!', ' joined — ready to start!', ' is bitreden – klaar to’n Starten!');
     chBroadcastLobby();
     chRender();
     return;
    }
    const cIdx = chOnline.conns.indexOf(conn);
    if (cIdx >= 0 && !chOnline.players[cIdx + 1]?.offline && d.type === 'CH_ACT') {
     chApplyRemoteAction(d, chOnline.players[cIdx + 1].color);
    }
   });
   const drop = () => {
    if (chOnline !== session || conn.intentionalClose) return;
    const idxC = chOnline.conns.indexOf(conn);
    if (idxC < 0) return;
    if (g) {
     const pl = chOnline.players[idxC + 1];
     if (pl) pl.offline = true;
     chOnline.status = L('Gegenspieler kurz getrennt – warte auf Wiederverbindung …', 'Opponent disconnected — waiting for reconnect …', 'Gegenspeler kort trennt – warte up Wedderverbindung …');
     chSetGameNotice(chOnline.status, 'warn');
     if (pl?.resumeToken) {
      chLater(() => {
       if (chOnline === session && pl.offline && pl.resumeToken) {
        const note = L('Gegenspieler getrennt (Wiederverbindung abgelaufen).', 'Opponent disconnected (reconnect timed out).', 'Gegenspeler trennt (Wedderverbindung aflopen).');
        chOnline.status = note; chSetGameNotice(note, 'warn'); chRender();
       }
      }, CH_RETRY_WINDOW);
     }
    } else {
     chOnline.conns.splice(idxC, 1);
     chOnline.players.splice(idxC + 1, 1);
     chOnline.status = L('Gast hat die Lobby verlassen.', 'Guest left the lobby.', 'Gast hett de Lobby verlaten.');
    }
    chRender();
   };
   conn.on('close', drop);
   conn.on('error', drop);
  });
 };
 trySlot(0);
}

async function chScanRooms() {
 if (!chOnline || chOnline.scanning) return;
 const guestName = chRequireOnlineName();
 if (!guestName) return;
 chOnline.onlineName = guestName;
 chOnline.joinExpanded = true;
 chOnline.view = 'lobby';
 chOnline.knownRooms = {};
 chOnline.probeState = Object.fromEntries(CH_ROOM_SLOTS.map(s => [s, 'searching']));
 chOnline.scanning = true;
 chOnline.status = L('Prüfe Räume 1–4 …', 'Checking rooms 1–4 …', 'Prööv Rüüm 1–4 …');
 chRender();
 const session = chOnline;
 session.scanController = window.PartygamesNet.scanRooms({
  role: 'ch-scan',
  slots: CH_ROOM_SLOTS,
  prefix: CH_ROOM_PREFIX,
  protocol: CH_PROTOCOL,
  queryType: 'CH_DISCOVER',
  probeTimeoutMs: 22000,
  regTimeoutMs: 15000,
  retryDelayMs: 300,
  parallel: 2,
  onPeerCreated: p => { if (chOnline === session) session.peer = p; },
  parseReply: (d, code) => d && d.protocol === CH_PROTOCOL && d.type === 'CH_ROOM_INFO'
   ? { slot: code, num: Number(code) - 999, hostName: String(d.hostName || 'Host').slice(0, 24), count: Math.max(1, Math.min(2, Number.isInteger(Number(d.count)) ? Number(d.count) : 1)), started: !!d.started }
   : null,
  onState: (code, st, room) => {
   if (chOnline !== session) return;
   session.probeState[code] = st;
   if (st === 'found' && room) session.knownRooms[code] = room;
   chRender();
  },
  onFinish: reason => {
   if (chOnline !== session) return;
   session.scanning = false;
   session.scanController = null;
   for (const s of CH_ROOM_SLOTS) if (session.probeState[s] === 'searching') session.probeState[s] = 'unreachable';
   const msgs = {
    'library-failed': L('Online-Bibliothek nicht erreichbar.', 'Online library unreachable.', 'Online-Bibliothek nich erreichbar.'),
    'reg-timeout': L('Vermittlungsdienst antwortet nicht.', 'Signaling service not responding.', 'Vermittlungsdienst antwortet nich.'),
    'peer-error': L('Verbindungsfehler bei der Raumsuche.', 'Connection error during room scan.', 'Verbindungsfehler bi de Ruumsook.')
   };
   session.status = msgs[reason] || (Object.keys(session.knownRooms).length + ' ' + L('von 4 Räumen aktiv.', 'of 4 rooms active.', 'vun 4 Rüümen aktiv.'));
   { const blocked = CH_ROOM_SLOTS.filter(s => session.probeState[s] === 'unreachable').length; if (blocked && !msgs[reason]) session.status += ' · ' + L('Raum gefunden, aber keine Direktverbindung möglich (Mobilfunk oder strenges WLAN?). Beide Geräte ins selbe WLAN oder einen TURN-Server in ice-config.js eintragen.','Room found, but no direct connection is possible (mobile data or strict Wi-Fi?). Use the same Wi-Fi or add a TURN server in ice-config.js.','Ruum funnen, man keen Direktverbinnen mööglich (Mobilfunk oder strengt WLAN?). Beide Geräte int sülvige WLAN oder een TURN-Server in ice-config.js indregen.'); }
   chRender();
  }
 });
}

function chRetryGuest(session, keepNotice = false) {
 if (chOnline !== session || !session.resumeToken || session.retryTimer) return;
 session.retryDeadline ||= Date.now() + CH_RETRY_WINDOW;
 if (Date.now() >= session.retryDeadline) {
  session.resumeToken = '';
  session.retryDeadline = 0;
  session.status = L('Wiederverbindung nicht gelungen. Bitte neu beitreten.', 'Could not reconnect. Please rejoin.', 'Wedderverbindung nich gelungen. Bitte nieg bitreden.');
  if (g) chSetGameNotice(session.status, 'warn');
  chRender();
  return;
 }
 session.status = L('Verbindung unterbrochen – verbinde neu …', 'Connection lost — reconnecting …', 'Verbindung ünnerbroken – verbinn nieg …');
 if (g && (!keepNotice || !session.gameNotice)) chSetGameNotice(session.status, 'warn');
 chRender();
 session.retryTimer = chLater(() => {
  session.retryTimer = null;
  if (chOnline === session) chJoinRoom(session.roomCode, session.pin, session);
 }, 2500);
}

async function chJoinRoom(slot, pin, resume = null) {
 if (!chOnline) return;
 if (!CH_ROOM_SLOTS.includes(String(slot)) || !/^\d{4}$/.test(String(pin))) {
  chOnline.pinModalError = L('Bitte einen 4-stelligen Zugangscode eingeben.', 'Please enter a 4-digit access code.', 'Bitte eenen 4-stelligen Togangscode ingeven.');
  chRender(); return;
 }
 const guestName = resume ? resume.onlineName : chRequireOnlineName();
 if (!guestName) return;
 if (!resume) chResetOnline(true);
 else {
  const old = resume.peer; resume.peer = null;
  for (const c of resume.conns) { c.intentionalClose = true; try { c.close(); } catch (_) {} }
  resume.conns = [];
  try { old?.destroy(); } catch (_) {}
 }
 const session = chOnline;
 chOnline.onlineName = guestName;
 chOnline.isHost = false;
 chOnline.roomCode = String(slot);
 chOnline.pin = String(pin);
 chOnline.pinModalCode = null;
 chOnline.pinModalError = '';
 chOnline.view = 'guest-wait';
 chOnline.status = L('Verbinde mit Raum ', 'Connecting to room ', 'Verbinn mit Ruum ') + (Number(slot) - 999) + ' …';
 chRender();
 try {
  await window.PartygamesNet.loadPeerLib();
  if (typeof window.Peer !== 'function') throw Error('PeerJS missing');
 } catch (_) {
  if (chOnline !== session) return;
  if (resume) { chRetryGuest(session); return; }
  chOnline.status = L('Online-Bibliothek nicht erreichbar.', 'Online library unreachable.', 'Online-Bibliothek nich erreichbar.');
  chRender(); return;
 }
 if (chOnline !== session) return;
 const p = chMakePeer('ch-guest', null);
 chOnline.peer = p;
 let joined = false;
 const joinT = chLater(() => {
  if (!joined && chOnline === session && session.peer === p) {
   if (resume) { chRetryGuest(session); return; }
   chOnline.status = L('Zeitüberschreitung beim Beitreten. Raum & Code prüfen.', 'Join timed out. Check room & code.', 'Tietöverschritten bi’n Bitreden. Ruum & Code pröven.');
   chRender();
  }
 }, resume ? 5000 : 25000);
 p.on('open', () => {
  if (chOnline !== session || session.peer !== p) return;
  const conn = p.connect(CH_ROOM_PREFIX + chOnline.roomCode, { reliable: true });
  chOnline.conns = [conn];
  window.PartygamesNet.watchTransportFailure(conn, () => {
   if (chOnline !== session || session.peer !== p || conn.intentionalClose) return;
   try { conn.close(); } catch (_) {}
   if (session.resumeToken) chRetryGuest(session);
  });
  conn.on('open', () => {
   if (chOnline !== session || session.peer !== p) return;
   try {
    conn.send(resume
     ? { type: 'CH_RESUME', protocol: CH_PROTOCOL, token: session.resumeToken }
     : { type: 'CH_JOIN', protocol: CH_PROTOCOL, pin: chOnline.pin, name: guestName });
   } catch (err) { window.PartygamesNet?.logSendError?.('ch', err, resume ? 'CH_RESUME' : 'CH_JOIN'); }
  });
  conn.on('data', d => {
   if (chOnline !== session || !d || d.protocol !== CH_PROTOCOL) return;
   if (d.type === 'CH_PING') { try { conn.send({ type: 'CH_PONG', protocol: CH_PROTOCOL }); } catch (err) { window.PartygamesNet?.logSendError?.('ch', err, 'CH_PONG'); } return; }
   if (d.type === 'CH_PONG') return;
   if (d.type === 'CH_LEFT') {
    clearTimeout(joinT);
    session.resumeToken = ''; session.retryDeadline = 0;
    if (session.retryTimer) { clearTimeout(session.retryTimer); session.retryTimer = null; }
    conn.intentionalClose = true;
    try { conn.close(); } catch (_) {}
    const leftName = String(d.name || session.hostName || 'Host').slice(0, 24);
    const note = leftName + L(' hat den Raum geschlossen.', ' closed the room.', ' hett den Ruum dichtmaakt.');
    chOnline.status = note; if (g) chSetGameNotice(note, 'warn');
    chRender(); return;
   }
   if (d.type === 'CH_REJECT') {
    clearTimeout(joinT);
    session.resumeToken = ''; session.retryDeadline = 0;
    if (session.retryTimer) { clearTimeout(session.retryTimer); session.retryTimer = null; }
    conn.intentionalClose = true;
    try { conn.close(); } catch (_) {}
    const chWait = Math.max(1, Number(d.retryAfterSec) || 15);
    chOnline.status = d.reason === 'pin-locked'
     ? L('Zu viele falsche Zugangscodes. Bitte ' + chWait + ' Sek. warten.', 'Too many wrong access codes. Please wait ' + chWait + 's.', 'To vele verkehrte Togangscodes. Bitte ' + chWait + ' Sek. töven.')
     : d.reason === 'pin'
     ? L('Falscher Zugangscode.', 'Wrong access code.', 'Falscher Togangscode.')
     : d.reason === 'name'
      ? L('Dieser Name ist in der Lobby bereits vergeben. Bitte einen anderen Namen wählen.', 'That name is already taken in this lobby. Please pick another name.', 'Disse Naam is in de Lobby al vergeven. Bitte eenen annern Naam wählen.')
     : d.reason === 'expired'
      ? L('Sitzung abgelaufen – bitte neu beitreten.', 'Session expired — please rejoin.', 'Sitzung aflopen – bitte nieg bitreden.')
      : L('Raum ist bereits voll oder Partie läuft schon.', 'Room is already full or match has started.', 'Ruum is al vull oder Partie löppt al.');
    chOnline.view = 'lobby';
    chRender(); return;
   }
   if (d.type === 'CH_LOBBY') {
    joined = true; clearTimeout(joinT);
    session.retryDeadline = 0;
    if (session.retryTimer) { clearTimeout(session.retryTimer); session.retryTimer = null; }
    if (d.color === 'w' || d.color === 'b') chOnline.myColor = d.color;
    if (typeof d.resumeToken === 'string') session.resumeToken = d.resumeToken;
    chOnline.hostName = String(d.hostName || 'Host');
    chOnline.players = Array.isArray(d.players) ? d.players : [];
    chOnline.view = 'guest-wait';
    chOnline.status = L('In der Lobby – warte auf Spielstart durch den Host …', 'In lobby — waiting for host to start …', 'In de Lobby – warte up Spölstart dörch den Host …');
    chRender(); return;
   }
   if (d.type === 'CH_STATE' && d.state) {
    const wasResuming = !!resume || session.retryDeadline > 0;
    joined = true; clearTimeout(joinT);
    session.retryDeadline = 0;
    if (session.retryTimer) { clearTimeout(session.retryTimer); session.retryTimer = null; }
    if (wasResuming) { session.status = L('Wieder verbunden.', 'Reconnected.', 'Wedder verbunden.'); chSetGameNotice(session.status, 'ok', 4000); }
    chApplyStateFromHost(d.state, d.color);
   }
  });
  const drop = () => {
   if (chOnline !== session || session.peer !== p || conn.intentionalClose) return;
   if (session.resumeToken) chRetryGuest(session);
   else { chOnline.status = L('Verbindung zum Host getrennt.', 'Disconnected from host.', 'Verbindung to’n Host trennt.'); chRender(); }
  };
  conn.on('close', drop);
  conn.on('error', drop);
 });
 p.on('error', () => { if (chOnline === session && session.resumeToken) chRetryGuest(session); });
}

async function chShareCode(fromHostRoom = false) {
 const pinEl = document.getElementById('ch-pin-input');
 let pin = fromHostRoom ? String(chOnline?.pin || '') : String(pinEl?.value || chOnline?.pin || '').trim();
 if (!fromHostRoom && !pin) { pin = '1111'; if (pinEl) pinEl.value = pin; if (chOnline) chOnline.pin = pin; }
 if (!/^\d{4}$/.test(pin)) {
  if (chOnline) { chOnline.status = L('Der Zugangscode muss aus 4 Ziffern bestehen.', 'The access code must be 4 digits.', 'De Togangscode mutt ut 4 Ziffern bestahn.'); chRender(); }
  return;
 }
 const hostName = chRequireOnlineName();
 if (!hostName) return;
 const roomLabel = fromHostRoom && chOnline?.roomCode ? (L('Raum ', 'Room ', 'Ruum ') + (Number(chOnline.roomCode) - 999)) : L('Raum 1–4', 'Room 1–4', 'Ruum 1–4');
 const text = L('Schach · ', 'Chess · ', 'Schach · ') + hostName + ' · ' + roomLabel + ' · ' + L('Zugangscode ', 'Access code ', 'Togangscode ') + pin + '\n' + window.PartygamesNet.APP_URL + '\n' + L('Code in der Lobby eingeben und beitreten.', 'Enter the code in the lobby and join.', 'Code in de Lobby ingeven un bitreden.');
 const res = await window.PartygamesNet.shareOrCopy('Partygames – ' + L('Schach', 'Chess', 'Schach'), text);
 if (res === 'aborted') return;
 if (chOnline) {
  chOnline.status = res === 'shared'
   ? L('Einladung geteilt ✓', 'Invitation shared ✓', 'Inladung deelt ✓')
   : (res === 'copied' ? L('Zugangscode & Einladung in Zwischenablage kopiert ✓', 'Access code & invite copied ✓', 'Togangscode & Inladung kopeert ✓') : text);
  chRender();
 }
}

setInterval(() => {
 if (app.hidden || document.hidden || !chOnline) return;
 for (const c of chOnline.conns) {
  if (c && c.open) { try { c.send({ type: 'CH_PING', protocol: CH_PROTOCOL }); } catch (err) { window.PartygamesNet?.logSendError?.('ch', err, 'CH_PING'); } }
 }
}, 8000);

window.chOnlineSnapshot = () => chOnline ? {
 view: chOnline.view, isHost: chOnline.isHost, myColor: chOnline.myColor,
 roomCode: chOnline.roomCode, registered: !!chOnline.peer?.open, playersCount: chOnline.players.length,
 scanning: chOnline.scanning, probeState: chOnline.probeState,
 inGame: !!g && g.mode === 'online', status: chOnline.status
} : null;

// ============================================================================
// Board Interaction
// ============================================================================
function canInteractNow() {
 if (!g || g.status !== 'playing' || pendingPromo || aiThinking) return false;
 if (g.mode === 'tutorial') return !tutSolved;
 if (g.mode === 'online') return !!chOnline && g.turn === chOnline.myColor;
 if (g.aiColor && g.turn === g.aiColor) return false;
 return true;
}

function handleSquareClick(r, c) {
 if (!canInteractNow()) return;
 if (chActiveAnim) chClearFX();
 // If clicking a legal destination for currently selected piece
 if (selectedSq) {
  const matches = legalTargets.filter(m => m.tr === r && m.tc === c);
  if (matches.length) {
   if (matches.some(m => m.promo)) {
    pendingPromo = { fr: selectedSq.r, fc: selectedSq.c, tr: r, tc: c, color: g.turn };
    chRender();
    return;
   }
   submitMove(matches[0]);
   return;
  }
 }
 // Select own piece
 const piece = g.board[r][c];
 if (piece && piece[0] === g.turn) {
  if (selectedSq && selectedSq.r === r && selectedSq.c === c) {
   selectedSq = null; legalTargets = [];
  } else {
   selectedSq = { r, c };
   legalTargets = legalMovesForSquare(g, r, c);
  }
  chRender();
 } else if (selectedSq) {
  selectedSq = null; legalTargets = []; chRender();
 }
}

function submitMove(mv) {
 if (g.mode === 'tutorial') { chHandleTutorialMove(mv); return; }
 if (g.mode === 'practice') {
  const fenBefore = toFEN(g);
  const leg = legalMovesForSquare(g, mv.fr, mv.fc).find(m => m.tr === mv.tr && m.tc === mv.tc && (m.promo || '') === (mv.promo || ''));
  if (!leg) return;
  const uciPlayed = sqName(leg.fr, leg.fc) + sqName(leg.tr, leg.tc) + (leg.promo ? leg.promo.toLowerCase() : '');
  const nextPreview = applyRawMove(g, leg);
  const sanPlayed = buildSAN(g, leg, nextPreview, allLegalMoves(nextPreview));
  coachHintMove = null;
  if (executeMove(mv)) chEvaluatePracticeMove(fenBefore, uciPlayed, sanPlayed);
  return;
 }
 if (g.mode === 'online' && !chOnline.isHost) {
  selectedSq = null; legalTargets = []; pendingPromo = null;
  if (!chSendToHost({ type: 'CH_ACT', protocol: CH_PROTOCOL, action: 'move', fr: mv.fr, fc: mv.fc, tr: mv.tr, tc: mv.tc, promo: mv.promo || '' })) { chHandleSendFail(L('Zug', 'move', 'Toog')); return; }
  chRender();
  return;
 }
 executeMove(mv);
}

// ============================================================================
// Rendering
// ============================================================================
function statusBannerHTML() {
 if (!g) return '';
 let endBanner = '';
 if (g.status === 'checkmate') {
  const wName = g.winner === 'w' ? g.names.w : g.names.b;
  endBanner = `<div class="ch-banner">🏆 ${esc(L('Schachmatt! Gewinner: ', 'Checkmate! Winner: ', 'Schachmatt! Winner: ') + wName)}</div>`;
 } else if (g.status === 'timeout') {
  const wName = g.winner === 'w' ? g.names.w : g.names.b;
  endBanner = `<div class="ch-banner">⏱️ ${esc(L('Zeit abgelaufen! Gewinner: ', 'Time out! Winner: ', 'Tiet aflopen! Winner: ') + wName)}</div>`;
 } else if (g.status === 'resigned') {
  const wName = g.winner === 'w' ? g.names.w : g.names.b;
  endBanner = `<div class="ch-banner">🏳️ ${esc(L('Aufgabe! Gewinner: ', 'Resignation! Winner: ', 'Upgaav! Winner: ') + wName)}</div>`;
 } else if (g.status === 'stalemate') endBanner = `<div class="ch-banner">🤝 ${esc(L('Patt – Unentschieden!', 'Stalemate — Draw!', 'Patt – Unentscheden!'))}</div>`;
 else if (g.status === 'draw-50') endBanner = `<div class="ch-banner">🤝 ${esc(L('Remis (50-Züge-Regel)', 'Draw (50-move rule)', 'Remis (50-Töög-Regel)'))}</div>`;
 else if (g.status === 'draw-rep') endBanner = `<div class="ch-banner">🤝 ${esc(L('Remis (3× Stellungswiederholung)', 'Draw (threefold repetition)', 'Remis (3× Stellungswedderhalen)'))}</div>`;
 else if (g.status === 'draw-insuff') endBanner = `<div class="ch-banner">🤝 ${esc(L('Remis (ungenügendes Material)', 'Draw (insufficient material)', 'Remis (to wenig Material)'))}</div>`;
 else if (g.status === 'draw-agreed') endBanner = `<div class="ch-banner">🤝 ${esc(L('Remis vereinbart!', 'Draw agreed!', 'Remis afmaakt!'))}</div>`;
 if (endBanner) {
  if (g.mode === 'online' && g.rematchOffer) {
   const fromName = g.rematchOffer === 'w' ? g.names.w : g.names.b;
   const canAnswer = chOnline && g.rematchOffer !== chOnline.myColor;
   endBanner += canAnswer
    ? `<div class="ch-banner">${esc(fromName + L(' möchte eine Revanche.', ' wants a rematch.', ' will een Revanche.'))}`
      + `<div style="display:flex;gap:8px;justify-content:center;margin-top:8px">`
      + `<button type="button" class="ch-primary" data-ch="accept-rematch" style="min-height:36px;padding:5px 12px">${esc(L('Annehmen', 'Accept', 'Annehmen'))}</button>`
      + `<button type="button" data-ch="decline-rematch" style="min-height:36px;padding:5px 12px">${esc(L('Ablehnen', 'Decline', 'Aflehnen'))}</button>`
      + `</div></div>`
    : `<div class="ch-banner">${esc(L('Revanche-Anfrage gesendet …', 'Rematch request sent …', 'Revanche-Anfraag schickt …'))}</div>`;
  }
  return endBanner;
 }
 if (isInCheck(g.board, g.turn)) {
  const who = g.turn === 'w' ? g.names.w : g.names.b;
  return `<div class="ch-banner ch-check-banner">⚠️ ${esc(L('Schach! ', 'Check! ', 'Schach! ') + who + L(' muss den König schützen.', ' must defend the king.', ' mutt den König schütten.'))}</div>`;
 }
 if (g.drawOffer && !g.aiColor) {
  const fromName = g.drawOffer === 'w' ? g.names.w : g.names.b;
  const canAnswer = g.mode === 'local' || (chOnline && g.drawOffer !== chOnline.myColor);
  if (canAnswer) {
   return `<div class="ch-banner">${esc(fromName + L(' bietet Remis an.', ' offers a draw.', ' büddt Remis an.'))} `
    + `<div style="display:flex;gap:8px;justify-content:center;margin-top:8px">`
    + `<button type="button" class="ch-primary" data-ch="accept-draw" style="min-height:36px;padding:5px 12px">${esc(L('Annehmen', 'Accept', 'Annehmen'))}</button>`
    + `<button type="button" data-ch="decline-draw" style="min-height:36px;padding:5px 12px">${esc(L('Ablehnen', 'Decline', 'Aflehnen'))}</button>`
    + `</div></div>`;
  }
  return `<div class="ch-banner">${esc(L('Remis-Angebot gesendet …', 'Draw offer sent …', 'Remis-Anbott schickt …'))}</div>`;
 }
 return '';
}

function renderOnlineLobby() {
 const o = chOnline;
 let body = '';
 if (o.view === 'host-wait') {
  const roomNum = o.roomCode ? (Number(o.roomCode) - 999) : '…';
  const canStart = o.players.length === 2;
  body = `<div class="ch-online-box">`
   + `<div style="font-weight:800;color:#fde68a">${esc(L('Raum ', 'Room ', 'Ruum ') + roomNum)} · ${esc(L('Zugangscode', 'Access code', 'Togangscode'))}</div>`
   + `<div class="ch-code-box">${esc(o.pin)}</div>`
   + `<button type="button" class="pg-share-btn" data-ch="online-share-host" style="width:100%;margin-top:4px">${SHARE_SVG}<span>${esc(L('Code teilen & einladen', 'Share code & invite', 'Code delen & inladen'))}</span></button>`
   + `<p class="ch-note" style="margin-top:10px">${esc(L('Spieler in der Lobby: ', 'Players in lobby: ', 'Spelers in de Lobby: ') + o.players.length + '/2')}</p>`
   + `<ul style="margin:6px 0 12px;padding-left:18px">${o.players.map((p, i) => `<li><strong>${esc(p.name)}</strong>${i === 0 ? ' (Host)' : ''}</li>`).join('')}</ul>`
   + `<label for="ch-host-color">${esc(L('Farbwahl (Host)', 'Host color', 'Farvwahl (Host)'))}</label>`
   + `<select id="ch-host-color">`
   + `<option value="random"${hostColorPref==='random'?' selected':''}>${esc(L('Zufällig', 'Random', 'Tofällig'))}</option>`
   + `<option value="w"${hostColorPref==='w'?' selected':''}>${esc(L('Weiß (zieht zuerst)', 'White (moves first)', 'Witt (tüht toeerst)'))}</option>`
   + `<option value="b"${hostColorPref==='b'?' selected':''}>${esc(L('Schwarz', 'Black', 'Swatt'))}</option>`
   + `</select>`
   + `<label for="ch-online-time" style="margin-top:10px">${esc(L('Schachuhr (Zeit pro Spieler)', 'Chess clock (time per player)', 'Schachklock (Tiet pro Speler)'))}</label>`
   + `<select id="ch-online-time">`
   + `<option value="0"${localTimePreset==='0'?' selected':''}>${esc(L('Ohne Uhr', 'No clock', 'Ahn Klock'))}</option>`
   + `<option value="180+2"${localTimePreset==='180+2'?' selected':''}>3+2 (Blitz)</option>`
   + `<option value="300+0"${localTimePreset==='300+0'?' selected':''}>5+0 (Blitz)</option>`
   + `<option value="600+5"${localTimePreset==='600+5'?' selected':''}>10+5 (Rapid)</option>`
   + `<option value="900+10"${localTimePreset==='900+10'?' selected':''}>15+10 (Rapid)</option>`
   + `</select>`
   + `<div style="display:grid;gap:8px;margin-top:12px">`
   + `<button type="button" class="ch-primary" data-ch="online-start"${canStart ? '' : ' disabled'}>${esc(L('Partie starten', 'Start match', 'Partie starten'))}</button>`
   + `<button type="button" data-ch="csv-import-btn"${canStart ? '' : ' disabled'}>📂 ${esc(L('Gespeicherte CSV laden (Online fortsetzen)', 'Load saved CSV (resume online)', 'Spiekert CSV laden (Online wieterspölen)'))}</button>`
   + `<button type="button" data-ch="online-leave">${esc(L('Raum verlassen', 'Leave room', 'Ruum verlaten'))}</button>`
   + `</div></div>`;
 } else if (o.view === 'guest-wait') {
  body = `<div class="ch-online-box">`
   + `<p><strong>${esc(L('Raum ', 'Room ', 'Ruum ') + (Number(o.roomCode) - 999))}</strong> · Host: <strong>${esc(o.hostName)}</strong></p>`
   + `<p class="ch-note">${esc(o.status)}</p>`
   + `<button type="button" data-ch="online-leave" style="width:100%;margin-top:8px">${esc(L('Raum verlassen', 'Leave room', 'Ruum verlaten'))}</button>`
   + `</div>`;
 } else {
  let roomsHtml = '';
  if (o.joinExpanded) {
   roomsHtml = `<div class="ch-online-box" style="margin-top:10px">`
    + `<div class="pg-rooms-bar"><strong>${esc(L('Räume (1–4)', 'Rooms (1–4)', 'Rüüm (1–4)'))}</strong>`
    + `<div class="pg-rooms-bar-actions">`
    + `<button type="button" data-ch="online-open-manual" class="ch-primary">${esc(L('Code eingeben', 'Enter code', 'Code ingeven'))}</button>`
    + `<button type="button" data-ch="online-scan"${o.scanning ? ' disabled' : ''}>${esc(L('Aktualisieren', 'Refresh', 'Aktualiseren'))}</button>`
    + `</div></div>`
    + `<div class="ch-room-list">`
    + CH_ROOM_SLOTS.map(slot => {
     const num = Number(slot) - 999;
     const rm = o.knownRooms[slot];
     const st = o.probeState[slot] || 'idle';
     if (rm) {
      const full = rm.started || rm.count >= 2;
      return `<button type="button" class="ch-room-btn" data-ch="online-pick-room" data-slot="${slot}"${full ? ' disabled' : ''}>`
       + `<div style="display:flex;justify-content:space-between"><strong>${esc(L('Raum ','Room ','Ruum ') + num)} · ${esc(rm.hostName)}</strong><span>${rm.count}/2</span></div>`
       + `<div class="ch-note">${esc(full ? L('Bereits voll / läuft', 'Full / in progress', 'Al vull / löppt') : L('Tippen zum Beitreten', 'Tap to join', 'Antippen to’n Bitreden'))}</div></button>`;
     }
     const txt = st === 'searching' ? L('Suche …', 'Searching …', 'Söök …') : L('Kein aktiver Raum gefunden', 'No active room found', 'Keen aktiven Ruum funnen');
     return `<button type="button" class="ch-room-btn" disabled><div style="display:flex;justify-content:space-between"><strong>${esc(L('Raum ','Room ','Ruum ') + num)}</strong><span class="ch-note">${esc(st)}</span></div><div class="ch-note">${esc(txt)}</div></button>`;
    }).join('')
    + `</div></div>`;
  }
  const modalHtml = o.pinModalCode ? `<div class="ch-online-box" style="border-color:#fbbf24">`
   + `<strong>${esc(L('Raum beitreten', 'Join room', 'Ruum bitreden'))}</strong>`
   + (o.pinModalCode === 'manual'
    ? `<label for="ch-join-slot">${esc(L('Raum (1–4)', 'Room (1–4)', 'Ruum (1–4)'))}</label><select id="ch-join-slot">${CH_ROOM_SLOTS.map(s => `<option value="${s}">${esc(L('Raum ','Room ','Ruum ') + (Number(s)-999))}</option>`).join('')}</select>`
    : `<p class="ch-note">${esc(L('Raum ','Room ','Ruum ') + (Number(o.pinModalCode)-999))}</p>`)
   + `<label for="ch-join-pin">${esc(L('4-stelliger Zugangscode', '4-digit access code', '4-stelligen Togangscode'))}</label>`
   + `<input id="ch-join-pin" inputmode="numeric" maxlength="4" value="1111" autocomplete="off"/>`
   + (o.pinModalError ? `<p style="color:#fca5a5;font-size:13px">${esc(o.pinModalError)}</p>` : '')
   + `<div style="display:flex;gap:8px;margin-top:10px">`
   + `<button type="button" class="ch-primary" data-ch="online-confirm-join" style="flex:1">${esc(L('Beitreten', 'Join', 'Bitreden'))}</button>`
   + `<button type="button" data-ch="online-cancel-join">${esc(L('Abbrechen', 'Cancel', 'Afbreken'))}</button>`
   + `</div></div>` : '';

  body = `<div class="ch-online-box">`
   + `<div class="pg-lobby-actions">`
   + `<button type="button" class="ch-primary pg-lobby-action-btn" data-ch="online-create"><span class="pg-lobby-action-title"><svg aria-hidden="true" style="width:15px;height:15px;flex:none"><use href="#fa-circle-plus"></use></svg><span>${esc(L('Lobby Erstellen', 'Create lobby', 'Lobby erstellen'))}</span></span><span class="pg-lobby-action-sub">${esc(L('Du wirst Host', 'You become host', 'Du warrst Host'))}</span></button>`
   + `<button type="button" class="pg-lobby-action-btn" data-ch="online-join-menu"><span class="pg-lobby-action-title"><svg aria-hidden="true" style="width:15px;height:15px;flex:none"><use href="#fa-right-to-bracket"></use></svg><span>${esc(L('Lobby beitreten', 'Join lobby', 'Lobby bitreden'))}</span></span><span class="pg-lobby-action-sub">${esc(L('Raum1 bis Raum4 anzeigen', 'Show Room1 to Room4', 'Ruum1 bet Ruum4 wiesen'))}</span></button>`
   + `</div>${modalHtml}${roomsHtml}</div>`;
 }

 return `<p class="ch-note">${esc(L('Online · 2 Spieler · Klassisches Schach', 'Online · 2 players · Classic Chess', 'Online · 2 Spelers · Klassisch Schach'))}</p>`
  + `<div class="ch-box"><div class="pg-setup-head-row"><h2>${esc(L('Online mit Freunden', 'Online with friends', 'Online mit Frünnen'))}</h2></div>`
  + (o.status ? `<p role="status" aria-live="polite" style="text-align:center;font-size:12.5px;font-weight:700;color:#bee4cc;margin:2px 0 8px">${esc(o.status)}</p>` : '')
  + `<label for="ch-online-name">${esc(L('Dein Name', 'Your name', 'Dien Naam'))}</label>`
  + `<input id="ch-online-name" maxlength="24" value="${esc(o.onlineName)}" placeholder="${esc(L('Name eingeben', 'Enter name', 'Naam ingeven'))}"/>`
  + `<div class="online-pin-diag-row">`
  + `<div class="online-pin-field-wrap"><label for="ch-pin-input">${esc(L('Zugangscode (4 Ziffern)', 'Access code (4 digits)', 'Togangscode (4 Ziffern)'))}</label>`
  + `<input id="ch-pin-input" class="online-pin-input" type="text" inputmode="numeric" maxlength="4" value="${esc(o.pin)}" placeholder="1111" autocomplete="off"/></div>`
  + `<button type="button" data-ch="online-diag" class="online-inline-diag-btn">${esc(L('Netzwerkdiagnose', 'Network diagnostics', 'Nettwarkdiagnose'))}</button>`
  + `</div>`
  + (o.view === 'lobby' ? `<button type="button" class="pg-share-btn" data-ch="online-share-pre" style="width:100%;margin-top:8px">${SHARE_SVG}<span>${esc(L('Code teilen & einladen', 'Share code & invite', 'Code delen & inladen'))}</span></button>` : '')
  + `<button type="button" class="ch-style-btn" data-ch="open-style"><span>🎨 ${esc(L('Optik & Battle-Modus', 'Look & Battle Mode', 'Optik & Battle-Modus'))}</span><span class="ch-style-btn-sub">${esc(chStyleSummaryText())}</span></button>`
  + body
  + `<input type="file" id="ch-csv-file" accept=".csv,text/csv" hidden/></div>`;
}

function renderLocalSetup() {
 const vsAi = localOpponent !== 'human';
 const aiTag = 'KI (' + chAiLevelLabel(localAiLevel) + ')';
 const wDisabled = localOpponent === 'ai-w' ? ' disabled' : '';
 const bDisabled = localOpponent === 'ai-b' ? ' disabled' : '';
 const wVal = localOpponent === 'ai-w' ? aiTag : localNames.w;
 const bVal = localOpponent === 'ai-b' ? aiTag : localNames.b;
 return `<div class="ch-box"><div class="pg-setup-head-row"><h2>${esc(L('Auf einem Gerät spielen', 'Play on one device', 'Up een Gerät spölen'))}</h2></div>`
  + `<label for="ch-local-opponent">${esc(L('Spielmodus', 'Game mode', 'Spölmodus'))}</label>`
  + `<select id="ch-local-opponent">`
  + `<option value="human"${localOpponent==='human'?' selected':''}>${esc(L('2 Spieler (Mensch gegen Mensch)', '2 Players (Human vs. Human)', '2 Spelers (Mensch gegen Mensch)'))}</option>`
  + `<option value="ai-b"${localOpponent==='ai-b'?' selected':''}>${esc(L('Gegen KI (Du spielst Weiß)', 'Vs. AI (You play White)', 'Gegen KI (Du spölst Witt)'))}</option>`
  + `<option value="ai-w"${localOpponent==='ai-w'?' selected':''}>${esc(L('Gegen KI (Du spielst Schwarz)', 'Vs. AI (You play Black)', 'Gegen KI (Du spölst Swatt)'))}</option>`
  + `</select>`
  + (vsAi
   ? `<div class="ch-ai-slider-box">`
     + `<div class="ch-ai-slider-head"><label for="ch-local-ai-level">${esc(L('KI-Spielstärke', 'AI strength', 'KI-Spölstärk'))}</label>`
     + `<span id="ch-ai-level-readout" class="ch-ai-slider-val">${esc(chAiLevelFullText(localAiLevel))}</span></div>`
     + `<input type="range" id="ch-local-ai-level" min="1" max="10" step="1" value="${localAiLevel}" aria-label="${esc(L('KI-Spielstärke (1 bis 10)', 'AI strength (1 to 10)', 'KI-Spölstärk (1 bet 10)'))}"/>`
     + `<div class="ch-ai-slider-scale"><span>1 · ~${chFormatElo(CH_AI_ELOS[1])}</span><span>5 · ~${chFormatElo(CH_AI_ELOS[5])}</span><span>10 · ~${chFormatElo(CH_AI_ELOS[10])}</span></div>`
     + `<p class="ch-note" style="margin:6px 0 0;font-size:11px">${esc(L('Richtwerte nach Online-Rapid-Skala (FIDE startet seit 2024 bei 1.400).', 'Approximate Online Rapid scale (FIDE floor is 1,400 since 2024).', 'Richtweerte na Online-Rapid-Skala (FIDE fangt siet 2024 bi 1.400 an).'))}</p>`
     + `</div>`
   : '')
  + `<label for="ch-local-time" style="margin-top:10px">${esc(L('Schachuhr (Zeit pro Spieler)', 'Chess clock (time per player)', 'Schachklock (Tiet pro Speler)'))}</label>`
  + `<select id="ch-local-time">`
  + `<option value="0"${localTimePreset==='0'?' selected':''}>${esc(L('Ohne Uhr', 'No clock', 'Ahn Klock'))}</option>`
  + `<option value="180+2"${localTimePreset==='180+2'?' selected':''}>3 + 2 (${esc(L('Blitz', 'Blitz', 'Blitz'))})</option>`
  + `<option value="300+0"${localTimePreset==='300+0'?' selected':''}>5 + 0 (${esc(L('Blitz', 'Blitz', 'Blitz'))})</option>`
  + `<option value="600+5"${localTimePreset==='600+5'?' selected':''}>10 + 5 (${esc(L('Rapid', 'Rapid', 'Rapid'))})</option>`
  + `<option value="900+10"${localTimePreset==='900+10'?' selected':''}>15 + 10 (${esc(L('Rapid', 'Rapid', 'Rapid'))})</option>`
  + `</select>`
  + `<div class="ch-setup-grid" style="margin-top:8px">`
  + `<div><label for="ch-local-w">${esc(L('Weiß (zieht zuerst)', 'White (moves first)', 'Witt (tüht toeerst)'))}</label><input id="ch-local-w" maxlength="24" value="${esc(wVal)}"${wDisabled}/></div>`
  + `<div><label for="ch-local-b">${esc(L('Schwarz', 'Black', 'Swatt'))}</label><input id="ch-local-b" maxlength="24" value="${esc(bVal)}"${bDisabled}/></div>`
  + `</div>`
  + (!vsAi
   ? `<label for="ch-local-layout" style="margin-top:10px">${esc(L('Tisch-Ansicht', 'Board view', 'Disch-Ansicht'))}</label>`
     + `<select id="ch-local-layout">`
     + `<option value="classic"${localLayout==='classic'?' selected':''}>${esc(L('Klassisch (Brett fest, alle Figuren aufrecht)', 'Classic (fixed board, all pieces upright)', 'Klassisch (Brett fast, all Figuren uprecht)'))}</option>`
     + `<option value="tabletop"${localLayout==='tabletop'?' selected':''}>${esc(L('Gegenüber am Tisch (Schwarz 180° gedreht)', 'Face-to-face tabletop (Black rotated 180°)', 'Gegenöver an’n Disch (Swatt 180° dreiht)'))}</option>`
     + `<option value="autoflip"${localLayout==='autoflip'?' selected':''}>${esc(L('Brett nach jedem Zug automatisch drehen', 'Auto-flip board after each move', 'Brett na jeden Toog automatisch dreihn'))}</option>`
     + `</select>`
     + `<p class="ch-note">${esc(L('Statistik wird lokal aus Sicht von Weiß (ohne Elo-Änderung) gezählt.', 'Local 2-player stats are tracked from White’s perspective (no Elo change).', 'Statistik warrt lokal ut Sicht vun Witt (ahn Elo-Ännern) tellt.'))}</p>`
   : `<p class="ch-note">${esc(L('Deine Figuren stehen automatisch unten. Die KI rechnet lokal im Browser – komplett offline.', 'Your pieces are automatically at the bottom. The AI runs locally in your browser — 100% offline.', 'Diene Figuren staht automatisch ünnen. De KI rekent lokal in’n Browser – komplett offline.'))}</p>`)
  + `<div style="display:grid;gap:8px;margin-top:12px">`
  + `<button type="button" class="ch-style-btn" data-ch="open-style"><span>🎨 ${esc(L('Optik & Battle-Modus', 'Look & Battle Mode', 'Optik & Battle-Modus'))}</span><span class="ch-style-btn-sub">${esc(chStyleSummaryText())}</span></button>`
  + `<button type="button" class="ch-primary" data-ch="local-start">${esc(L('Partie starten', 'Start match', 'Partie starten'))}</button>`
  + `<button type="button" data-ch="csv-import-btn">📂 ${esc(L('Gespeicherte CSV laden', 'Load saved CSV', 'Spiekert CSV laden'))}</button>`
  + `</div>`
  + (csvFeedback ? `<p class="ch-note">${esc(csvFeedback)}</p>` : '')
  + `<input type="file" id="ch-csv-file" accept=".csv,text/csv" hidden/></div>`;
}

function renderGameBoard() {
 const isOnline = g.mode === 'online';
 const isTabletop = !isOnline && !g.aiColor && localLayout === 'tabletop';
 const flipBoard = isOnline ? (chOnline?.myColor === 'b') : (g.aiColor ? g.aiColor === 'w' : (localLayout === 'autoflip' && g.turn === 'b'));
 const topColor = flipBoard ? 'w' : 'b';
 const botColor = flipBoard ? 'b' : 'w';
 const cap = computeCaptured(g.board);
 const checkK = isInCheck(g.board, g.turn) ? findKing(g.board, g.turn) : null;

 const renderPlayerBar = (col, flipBar) => {
  const active = g.status === 'playing' && g.turn === col;
  const name = col === 'w' ? g.names.w : g.names.b;
  const caps = col === 'w' ? cap.capByW : cap.capByB;
  const adv = col === 'w' ? cap.diff : -cap.diff;
  const meTag = (isOnline && chOnline?.myColor === col) ? ' (' + L('Du', 'You', 'Du') + ')' : '';
  return `<div class="ch-player-bar${active ? ' ch-active' : ''}${flipBar ? ' ch-flipped' : ''}">`
   + `<div class="ch-player-id"><span class="ch-color-dot ${col}"></span><span class="ch-player-name">${esc(name + meTag)}</span>`
   + (active ? `<span class="ch-turn-pill">${esc(g.aiColor === col && aiThinking ? L('KI denkt …', 'AI thinking …', 'KI denkt na …') : L('Am Zug', 'To move', 'An’n Toog'))}</span>` : '')
   + `</div><div style="display:flex;align-items:center;gap:6px;min-width:0"><div class="ch-captured">${caps.map(p => pieceSVG(p, false, '')).join('')}${adv > 0 ? `<span class="ch-adv">+${adv}</span>` : ''}</div>`
   + (g.timeBaseSec > 0 ? `<span class="ch-clock-pill${active ? ' active' : ''}${(Number(g.clocks?.[col]) || 0) <= 30 ? ' low' : ''}" data-ch-clock="${col}">⏱ ${chFormatClock(g.clocks?.[col])}</span>` : '')
   + `</div></div>`;
 };

 let sqHtml = '';
 const targetMap = new Map();
 for (const m of legalTargets) targetMap.set(`${m.tr},${m.tc}`, m);

 for (let vr = 0; vr < 8; vr++) {
  for (let vc = 0; vc < 8; vc++) {
   const r = flipBoard ? 7 - vr : vr;
   const c = flipBoard ? 7 - vc : vc;
   const isLight = (r + c) % 2 === 0;
   const piece = g.board[r][c];
   const isSel = selectedSq && selectedSq.r === r && selectedSq.c === c;
   const isLastFrom = g.lastMove && g.lastMove.fr === r && g.lastMove.fc === c;
   const isLastTo = g.lastMove && g.lastMove.tr === r && g.lastMove.tc === c;
   const isCheckSq = checkK && checkK.r === r && checkK.c === c;
   const tgt = targetMap.get(`${r},${c}`);
   const cls = ['ch-sq', isLight ? 'light' : 'dark'];
   if (isLastFrom) cls.push('last-from');
   if (isLastTo) cls.push('last-to');
   if (isSel) cls.push('selected');
   if (isCheckSq) cls.push('in-check');
   if (g.status === 'checkmate' && piece && piece[1] === 'K' && piece[0] !== g.winner) cls.push('ch-king-fall');
   if (g.mode === 'practice' && coachHintMove) {
    if (coachHintMove.fr === r && coachHintMove.fc === c) cls.push('tut-hint-from');
    if (coachHintMove.tr === r && coachHintMove.tc === c) cls.push('tut-hint-to');
   }
   const rotPiece = isTabletop && piece && piece[0] === 'b';
   sqHtml += `<button type="button" class="${cls.join(' ')}" data-ch="sq" data-r="${r}" data-c="${c}" aria-label="${sqName(r, c)}">`
    + (vc === 0 ? `<span class="ch-coord ch-coord-rank">${8 - r}</span>` : '')
    + (vr === 7 ? `<span class="ch-coord ch-coord-file">${FILES[c]}</span>` : '')
    + (piece ? pieceSVG(piece, rotPiece) : '')
    + (tgt ? (tgt.capture ? '<span class="ch-ring"></span>' : '<span class="ch-dot"></span>') : '')
    + `</button>`;
  }
 }

 let promoHtml = '';
 if (pendingPromo) {
  const flipPromo = isTabletop && pendingPromo.color === 'b';
  promoHtml = `<div class="ch-promo-overlay"><div class="ch-promo-card${flipPromo ? ' ch-flipped' : ''}">`
   + `<strong>${esc(L('Bauernumwandlung wählen', 'Choose promotion piece', 'Buernümwanneln utwählen'))}</strong>`
   + `<div class="ch-promo-grid">`
   + ['Q','R','B','N'].map(pr => `<button type="button" class="ch-promo-btn" data-ch="promo" data-p="${pr}">${pieceSVG(pendingPromo.color + pr, false, '')}</button>`).join('')
   + `</div></div></div>`;
 }

 // Move list pairs
 const pairs = [];
 for (let i = 0; i < g.moves.length; i += 2) {
  const wM = g.moves[i]?.san || '';
  const bM = g.moves[i + 1]?.san || '';
  pairs.push(`<span>${Math.floor(i / 2) + 1}. ${esc(wM)}${bM ? ' ' + esc(bM) : ''}</span>`);
 }

 const myDrawColor = isOnline ? chOnline?.myColor : g.turn;
 const drawBlockedThisTurn = !!(g.drawDeclinedBy && g.drawDeclinedBy === myDrawColor && g.drawDeclinedTurnId === g.turnId);
 const canDrawOffer = g.status === 'playing' && !g.drawOffer && !g.aiColor && !drawBlockedThisTurn;
 const canResign = g.status === 'playing';
 const canCsvImport = !isOnline || (chOnline?.isHost);

 const isPractice = g.mode === 'practice';
 const canHintNow = isPractice && g.status === 'playing' && !chIsAiTurn() && !coachBusy;
 const coachHtml = isPractice
  ? `<div class="ch-coach-box${coachFeedback?.cls ? ' ' + coachFeedback.cls : ''}">`
    + `<div class="ch-coach-head"><span class="ch-coach-title">${coachFeedback ? (coachFeedback.titleHtml || esc(coachFeedback.title || '')) : esc(L('🎓 Schach-Coach bereit', '🎓 Chess Coach ready', '🎓 Schach-Coach klaar'))}</span>`
    + `<button type="button" class="ch-primary" data-ch="practice-hint" style="min-height:32px;padding:4px 10px;font-size:12px"${canHintNow ? '' : ' disabled'}>💡 ${esc(L('Tipp vorab', 'Pre-move hint', 'Tipp vöraf'))}</button></div>`
    + (() => { const ct = coachFeedback ? (coachFeedback.textHtml !== undefined ? coachFeedback.textHtml : esc(coachFeedback.text || '')) : esc(L('Ziehe selbst oder hol dir vorab einen Tipp. Nach jedem eigenen Zug bewertet der Coach deinen Zug.', 'Make a move or ask for a hint first. After every move, the coach rates your play.', 'Teeh sülvst oder haal di vöraf eenen Tipp. Na jeden egen Toog bewertet de Coach dienen Toog.')); return ct ? `<p class="ch-coach-text">${ct}</p>` : ''; })()
    + `</div>`
  : '';

 return ((isOnline && chOnline?.gameNotice) ? `<p class="ch-conn-banner${chOnline.gameNoticeTone === 'ok' ? ' ch-conn-ok' : ''}" role="status" aria-live="polite">${esc(chOnline.gameNotice)}</p>` : '')
  + statusBannerHTML()
  + coachHtml
  + renderPlayerBar(topColor, isTabletop && topColor === 'b')
  + (showEvalBar ? `<div class="ch-eval-wrap" aria-label="${esc(L('Stellungsbewertung', 'Evaluation bar', 'Stellungsbewertung'))}"><div class="ch-eval-bar"><div class="ch-eval-fill" id="ch-eval-fill" style="width:${chEvalState.whitePct}%"></div></div><span class="ch-eval-txt" id="ch-eval-txt">${esc(chEvalState.text)}</span></div>` : '')
  + `<div class="ch-board-frame" data-ch-board="${boardTheme}" data-ch-view="${viewMode}"><div class="ch-board-wrap"><div class="ch-board" data-board-kind="play" data-flip="${flipBoard ? 1 : 0}">${sqHtml}</div></div>${promoHtml}</div>`
  + renderPlayerBar(botColor, false)
  + `<div class="ch-actions-row">`
  + (isPractice ? `<button type="button" data-ch="learn-back">← ${esc(L('Schach lernen', 'Learn Chess', 'Schach lehren'))}</button>` : '')
  + (!isOnline ? `<button type="button" data-ch="undo"${g.history.length ? '' : ' disabled'}>↩️ ${esc(L('Zurück', 'Undo', 'Trügg'))}</button>` : '')
  + (g.status === 'playing'
   ? `<button type="button" data-ch="offer-draw"${canDrawOffer ? '' : ' disabled'}${g.aiColor ? ` title="${esc(L('Gegen KI nicht verfügbar', 'Not available vs. AI', 'Gegen KI nich verfügbar'))}"` : (drawBlockedThisTurn ? ` title="${esc(L('Erst im nächsten Zug wieder möglich', 'Available again next move', 'Eerst in’n nächsten Toog wedder mööglich'))}"` : '')}>🤝 ${esc(L('Remis', 'Draw', 'Remis'))}</button>`
     + `<button type="button" class="ch-danger" data-ch="resign"${canResign ? '' : ' disabled'}>🏳️ ${esc(L('Aufgeben', 'Resign', 'Upgeven'))}</button>`
   : `<button type="button" class="ch-primary" data-ch="rematch"${(isOnline && g.rematchOffer === chOnline?.myColor) ? ' disabled' : ''}>↻ ${esc(L('Revanche', 'Rematch', 'Revanche'))}</button><button type="button" onclick="window.PartygamesStats?.open('chess')">▤ ${esc(L('Statistik', 'Stats', 'Statistik'))}</button>`)
  + `<button type="button" data-ch="pgn-export">⤓ PGN</button>`
  + `<button type="button" data-ch="open-style">🎨 ${esc(L('Optik', 'Style', 'Optik'))}</button>`
  + `<button type="button" data-ch="toggle-eval">${showEvalBar ? '📊 ' + esc(L('Eval: An', 'Eval: On', 'Eval: An')) : '📊 ' + esc(L('Eval: Aus', 'Eval: Off', 'Eval: Ut'))}</button>`
  + `<button type="button" data-ch="csv-export">⤓ ${esc(L('CSV speichern', 'Save CSV', 'CSV spiekern'))}</button>`
  + (canCsvImport ? `<button type="button" data-ch="csv-import-btn">📂 ${esc(L('CSV laden', 'Load CSV', 'CSV laden'))}</button>` : '')
  + (isOnline ? `<button type="button" data-ch="online-diag">📡 ${esc(L('Diagnose', 'Diagnostics', 'Diagnose'))}</button>` : '')
  + `</div>`
  + (csvFeedback ? `<p class="ch-note" style="text-align:center">${esc(csvFeedback)}</p>` : '')
  + (isOnline && chOnline?.status ? `<p class="ch-note" style="text-align:center">${esc(chOnline.status)}</p>` : '')
  + `<details class="ch-moves-box"><summary><span>${esc(L('Zugliste', 'Move list', 'Tooglist'))} (${g.moves.length})</span><span>▾</span></summary>`
  + `<div class="ch-moves-list">${pairs.length ? pairs.join('') : `<span class="ch-note">${esc(L('Noch keine Züge.', 'No moves yet.', 'Noch keen Töög.'))}</span>`}</div></details>`
  + `<input type="file" id="ch-csv-file" accept=".csv,text/csv" hidden/>`;
}

function renderLearnMenu() {
 const begLessons = chGetTrackLessons('beginner');
 const advLessons = chGetTrackLessons('advanced');
 const begDone = begLessons.filter(l => tutDoneBeg.includes(l.id)).length;
 const advDone = advLessons.filter(l => tutDoneAdv.includes(l.id)).length;

 return `<div class="ch-box"><h2>${esc(L('Schach lernen', 'Learn Chess', 'Schach lehren'))}</h2>`
  + `<p class="ch-note">${esc(L('Wähle deinen Lernmodus – von den Grundregeln bis zur begleiteten Übungspartie mit Coach.', 'Choose your learning mode — from core rules to a coached practice game.', 'Wähl dienen Lehrmodus – vun de Grundregeln bet to de begleite Övenspartie mit Coach.'))}</p>`
  + `<div class="ch-learn-list">`
  + `<button type="button" class="ch-learn-btn ch-learn-primary" data-ch="learn-open-beg">`
  + `<div><div class="ch-learn-title">🎓 ${esc(L('Einsteiger-Tutorial', 'Beginner Tutorial', 'Instieger-Tutorial'))}</div>`
  + `<div class="ch-learn-sub">${esc(L('10 Grundlagen-Übungen · Figuren, Rochade & Matt (mit Zielstern)', '10 foundational exercises · Pieces, castling & mate (with target star)', '10 Grundlagen-Öven · Figuren, Rochade & Matt (mit Teelstern)'))}</div></div>`
  + `<span class="ch-tut-prog">${begDone} / ${begLessons.length}</span></button>`
  + `<button type="button" class="ch-learn-btn" data-ch="learn-open-adv">`
  + `<div><div class="ch-learn-title">🧠 ${esc(L('Fortgeschrittenen-Tutorial', 'Advanced Tutorial', 'Fortschreden-Tutorial'))}</div>`
  + `<div class="ch-learn-sub">${esc(L('20 Spielsituationen & Taktiken · ohne Zielstern, mit Tipps', '20 game situations & tactics · no target star, with hints', '20 Spölsituatschoonen & Taktiken · ohn Teelstern, mit Tipps'))}</div></div>`
  + `<span class="ch-tut-prog">${advDone} / ${advLessons.length}</span></button>`
  + `<button type="button" class="ch-learn-btn" data-ch="learn-open-practice">`
  + `<div><div class="ch-learn-title">♟️ ${esc(L('Übungspartie (mit Coach)', 'Practice Match (with Coach)', 'Övenspartie (mit Coach)'))}</div>`
  + `<div class="ch-learn-sub">${esc(L('Komplette Partie gegen KI · Vorab-Tipp & Zugbewertung nach jedem Zug', 'Full game vs. AI · pre-move hints & feedback after every move', 'Komplette Partie gegen KI · Tipp vöraf & Toogbewerten na jeden Toog'))}</div></div>`
  + `<span class="ch-tut-prog">Coach</span></button>`
  + `</div></div>`;
}

function renderPracticeSetup() {
 return `<div class="ch-box"><h2>♟️ ${esc(L('Übungspartie mit Coach', 'Coached Practice Match', 'Övenspartie mit Coach'))}</h2>`
  + `<p class="ch-note">${esc(L('Spiele eine komplette Partie gegen die KI. Vor jedem eigenen Zug kannst du dir einen Tipp holen, und nach jedem Zug bewertet der Coach, ob dein Zug stark war oder ob es bessere Alternativen gab.', 'Play a full game against the AI. Request a hint before any move, and after each move the coach rates your play and shows better alternatives.', 'Spöl eene komplette Partie gegen de KI. Vör jeden egen Toog kannst du di eenen Tipp halen, un na jeden Toog bewertet de Coach dienen Toog un wiest betere Alternativen.'))}</p>`
  + `<label for="ch-practice-color">${esc(L('Deine Farbe', 'Your color', 'Diene Farv'))}</label>`
  + `<select id="ch-practice-color">`
  + `<option value="w"${practiceColor==='w'?' selected':''}>${esc(L('Weiß (du ziehst zuerst)', 'White (you move first)', 'Witt (du tühst toeerst)'))}</option>`
  + `<option value="b"${practiceColor==='b'?' selected':''}>${esc(L('Schwarz (KI zieht zuerst)', 'Black (AI moves first)', 'Swatt (KI tüht toeerst)'))}</option>`
  + `</select>`
  + `<div class="ch-ai-slider-box">`
  + `<div class="ch-ai-slider-head"><label for="ch-practice-ai-level">${esc(L('KI-Spielstärke', 'AI strength', 'KI-Spölstärk'))}</label>`
  + `<span id="ch-practice-level-readout" class="ch-ai-slider-val">${esc(chAiLevelFullText(practiceAiLevel))}</span></div>`
  + `<input type="range" id="ch-practice-ai-level" min="1" max="10" step="1" value="${practiceAiLevel}"/>`
  + `<div class="ch-ai-slider-scale"><span>1 · ~${chFormatElo(CH_AI_ELOS[1])}</span><span>5 · ~${chFormatElo(CH_AI_ELOS[5])}</span><span>10 · ~${chFormatElo(CH_AI_ELOS[10])}</span></div>`
  + `<p class="ch-note" style="margin:6px 0 0;font-size:11px">${esc(L('Richtwerte nach Online-Rapid-Skala (FIDE startet seit 2024 bei 1.400).', 'Approximate Online Rapid scale (FIDE floor is 1,400 since 2024).', 'Richtweerte na Online-Rapid-Skala (FIDE fangt siet 2024 bi 1.400 an).'))}</p>`
  + `</div>`
  + `<div style="display:grid;gap:8px;margin-top:12px">`
  + `<button type="button" class="ch-primary" data-ch="practice-start">${esc(L('Übungspartie starten', 'Start practice match', 'Övenspartie starten'))}</button>`
  + `<button type="button" data-ch="learn-back">← ${esc(L('Zurück zu Schach lernen', 'Back to Learn Chess', 'Trügg to Schach lehren'))}</button>`
  + `</div></div>`;
}


function chGetIntroPages() {
 return [
  {
   id: 'goal',
   title: L('1. Ziel & Aufbau', '1. Goal & Setup', '1. Teel & Upbau'),
   fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
   body: `<p style="margin:0;font-size:13px"><strong>${esc(L('Worum geht es?', 'What is the goal?', 'Worum geiht dat?'))}</strong> ${esc(L('Schach ist ein Strategiespiel für zwei Personen. Ziel ist es, den gegnerischen König mattzusetzen – er wird bedroht und kann weder wegziehen noch den Angriff abwehren.', 'Chess is a two-player strategy game. The goal is to checkmate the opponent’s king — it is under attack and cannot escape or block.', 'Schach is een Strategiespöl för twee Lüüd. Teel is dat, den gegnerschen König matttosetten.'))}</p>`
    + `<ul class="ch-intro-list">`
    + `<li>${esc(L('Weiß zieht immer zuerst. Danach wechseln sich beide Spieler ab.', 'White always moves first, then players alternate turns.', 'Witt treckt jümmers toeerst. Dorna wesselt sik beide af.'))}</li>`
    + `<li>${esc(L('Beide starten mit 16 Figuren: 1 König, 1 Dame, 2 Türme, 2 Läufer, 2 Springer und 8 Bauern.', 'Both start with 16 pieces: 1 king, 1 queen, 2 rooks, 2 bishops, 2 knights, and 8 pawns.', 'Beide start mit 16 Figuren: 1 König, 1 Dame, 2 Toorns, 2 Löpers, 2 Springers un 8 Buern.'))}</li>`
    + `<li>${esc(L('Grundstellung: „Weiße Dame auf weißes Feld, schwarze Dame auf schwarzes Feld“ (d1 bzw. d8).', 'Setup tip: “Queen on her own color” (d1 for White, d8 for Black).', 'Grundstellung: „Witte Dame up witt Feld, swatte Dame up swatt Feld“ (d1 un d8).'))}</li>`
    + `</ul>`
  },
  {
   id: 'pieces-main',
   title: L('2. Die Figuren', '2. The Pieces', '2. De Figuren'),
   fen: '8/8/4k3/8/3Q4/2NpB3/4P2R/4K3 w - - 0 1',
   interactivePieces: true,
   body: `<p style="margin:0;font-size:13px">${esc(L('Jede Figur zieht auf ihre eigene Weise. Außer dem Springer darf keine Figur über andere hinwegspringen.', 'Each piece moves in its own way. Only the knight can jump over other pieces.', 'Jede Figur treckt up ehr egen Oort. Bloots de Springer darf över anner Figuren springen.'))}</p>`
  },
  {
   id: 'special',
   title: L('3. Sonderregeln & Matt', '3. Special Rules & Mate', '3. Sünnerregeln & Matt'),
   fen: 'r3k2r/8/8/3pP3/8/8/8/R3K2R w KQkq d6 0 1',
   body: `<ul class="ch-intro-list">`
    + `<li><strong>${esc(L('Rochade:', 'Castling:', 'Rochade:'))}</strong> ${esc(L('König zieht 2 Felder zum Turm, der Turm springt auf die andere Seite (nur wenn beide ungezogen sind, nichts dazwischen steht und kein Feld bedroht ist).', 'King moves 2 squares toward a rook, rook jumps across (only if unmoved, clear path, not through check).', 'König treckt 2 Feller to’n Toorn, de Toorn springt över.'))}</li>`
    + `<li><strong>${esc(L('En passant:', 'En passant:', 'En passant:'))}</strong> ${esc(L('Zieht ein gegnerischer Bauer 2 Felder neben deinen Bauern, darfst du ihn sofort diagonal „im Vorbeigehen“ schlagen.', 'When a pawn advances 2 squares beside yours, you may capture it diagonally on the next move.', 'Treckt een Buer 2 Feller blangen dien, kannst du em sofort diagonal slahn.'))}</li>`
    + `<li><strong>${esc(L('Umwandlung:', 'Promotion:', 'Ümwanneln:'))}</strong> ${esc(L('Erreicht ein Bauer die letzte Reihe, wird er zur Dame, zum Turm, Läufer oder Springer.', 'A pawn reaching the last rank promotes to a queen, rook, bishop, or knight.', 'Kummt een Buer na de leste Reeg, warrt he Dame, Toorn, Löper oder Springer.'))}</li>`
    + `<li><strong>${esc(L('Schach, Matt & Patt:', 'Check, Mate & Stalemate:', 'Schach, Matt & Patt:'))}</strong> ${esc(L('Bedrohung des Königs = Schach. Keine Rettung = Matt (Sieg). Kein Zug möglich ohne Schach = Patt (Unentschieden).', 'Threatening the king = check. No escape = mate (win). No legal moves without check = stalemate (draw).', 'Bedroht = Schach. Keen Utweg = Matt. Keen Toog mehr ahn Schach = Patt.'))}</li>`
    + `</ul>`
  }
 ];
}

function chFindIntroPieceSquare(board, pieceType) {
 for (let r = 0; r < 8; r++) {
  for (let c = 0; c < 8; c++) {
   if (board[r][c] === 'w' + pieceType) return { r, c };
  }
 }
 return null;
}

function renderChessIntro() {
 const lessons = chGetTrackLessons('beginner');
 const doneArr = chGetTrackDone('beginner');
 const doneCount = lessons.filter(l => doneArr.includes(l.id)).length;
 const pages = chGetIntroPages();
 chIntroPage = Math.max(0, Math.min(pages.length - 1, chIntroPage));
 const p = pages[chIntroPage];
 const previewGame = makeNewGame({ mode: 'tutorial', names: { w: 'W', b: 'B' }, fen: p.fen });
 const isPiecePage = !!p.interactivePieces;
 const selPos = isPiecePage ? chFindIntroPieceSquare(previewGame.board, chIntroPieceType) : null;
 const targetMap = new Map();
 if (selPos) {
  for (const m of legalMovesForSquare(previewGame, selPos.r, selPos.c)) {
   targetMap.set(`${m.tr},${m.tc}`, m);
  }
 }

 let sqHtml = '';
 for (let r = 0; r < 8; r++) {
  for (let c = 0; c < 8; c++) {
   const isLight = (r + c) % 2 === 0;
   const piece = previewGame.board[r][c];
   const isSel = selPos && selPos.r === r && selPos.c === c;
   const tgt = targetMap.get(`${r},${c}`);
   const cls = ['ch-sq', isLight ? 'light' : 'dark'];
   if (isSel) cls.push('selected');
   const clickAttr = (isPiecePage && piece && piece[0] === 'w')
    ? ` data-ch="intro-piece" data-piece="${piece[1]}" style="cursor:pointer"`
    : '';
   sqHtml += `<div class="ch-sq ${cls.join(' ')}" data-r="${r}" data-c="${c}"${clickAttr}>`
    + (c === 0 ? `<span class="ch-coord ch-coord-rank">${8 - r}</span>` : '')
    + (r === 7 ? `<span class="ch-coord ch-coord-file">${FILES[c]}</span>` : '')
    + (piece ? pieceSVG(piece, false) : '')
    + (tgt ? (tgt.capture ? '<span class="ch-ring"></span>' : '<span class="ch-dot"></span>') : '')
    + `</div>`;
  }
 }

 let cardHtml = p.body;
 if (isPiecePage) {
  const pieceCards = [
   { t: 'K', code: 'wK', name: L('König', 'King', 'König'), rule: L('1 Feld in alle Richtungen.', '1 square any direction.', '1 Feld in all Richtungen.') },
   { t: 'Q', code: 'wQ', name: L('Dame', 'Queen', 'Dame'), rule: L('Beliebig weit gerade & diagonal.', 'Any distance straight & diagonal.', 'Beloovig wiet graad & diagonal.') },
   { t: 'R', code: 'wR', name: L('Turm', 'Rook', 'Toorn'), rule: L('Beliebig weit waagerecht/senkrecht.', 'Any distance horizontally/vertically.', 'Beloovig wiet graadut.') },
   { t: 'B', code: 'wB', name: L('Läufer', 'Bishop', 'Löper'), rule: L('Beliebig weit diagonal.', 'Any distance diagonally.', 'Beloovig wiet diagonal.') },
   { t: 'N', code: 'wN', name: L('Springer', 'Knight', 'Springer'), rule: L('L-Form (2+1), darf springen.', 'L-shape (2+1), can jump.', 'L-Form (2+1), darf springen.') },
   { t: 'P', code: 'wP', name: L('Bauer', 'Pawn', 'Buer'), rule: L('Gerade vorwärts, schlägt diagonal.', 'Forward straight, captures diagonally.', 'Graad vörut, sleit diagonal.') }
  ];
  cardHtml += `<div class="ch-intro-piece-grid">`
   + pieceCards.map(pc => `<button type="button" class="ch-intro-piece${chIntroPieceType === pc.t ? ' active' : ''}" data-ch="intro-piece" data-piece="${pc.t}">`
    + `${pieceSVG(pc.code, false)}<div><strong>${esc(pc.name)}</strong><br>${esc(pc.rule)}</div></button>`).join('')
   + `</div>`
   + `<p class="ch-intro-hint">👆 ${esc(L('Klick auf die Figuren, um Dir die möglichen Züge anzeigen zu lassen', 'Tap the pieces to see their possible moves', 'Tipp up de Figuren, üm di de mööglichen Töög wiesen to laten'))}</p>`;
 }

 const dotsHtml = pages.map((pg, i) => `<button type="button" class="ch-tut-dot${i === chIntroPage ? ' cur' : ''}" data-ch="intro-page" data-idx="${i}">i${i + 1}</button>`).join('')
  + lessons.map((l, i) => {
   const isDone = doneArr.includes(l.id);
   return `<button type="button" class="ch-tut-dot${isDone ? ' done' : ''}" data-ch="tut-jump" data-idx="${i}">${i + 1}${isDone ? '✓' : ''}</button>`;
  }).join('');

 const hasPrev = chIntroPage > 0;
 const hasNext = chIntroPage < pages.length - 1;

 return `<div class="ch-box pg-tut-swipe-brackets" style="padding:12px">`
  + `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">`
  + `<h2 style="margin:0;font-size:19px">📖 ${esc(p.title)}</h2>`
  + `<span class="ch-tut-prog">${doneCount} / ${lessons.length} ${esc(L('gelöst', 'done', 'löst'))}</span></div>`
  + `<div class="ch-tut-dots">${dotsHtml}</div>`
  + `<div class="ch-tut-card">${cardHtml}</div>`
  + `<div class="ch-board-frame" data-ch-board="${boardTheme}" data-ch-view="${viewMode}"><div class="ch-board-wrap"><div class="ch-board" data-board-kind="intro" data-flip="0" aria-label="${esc(p.title)}">${sqHtml}</div></div></div>`
  + `<div class="ch-actions-row">`
  + `<button type="button" data-ch="learn-back">← ${esc(L('Menü', 'Menu', 'Menü'))}</button>`
  + `<button type="button" data-ch="open-style">🎨 ${esc(L('Optik', 'Style', 'Optik'))}</button>`
  + (hasPrev ? `<button type="button" data-ch="intro-prev">◀ ${esc(L('Zurück', 'Prev', 'Trügg'))}</button>` : '')
  + (hasNext
   ? `<button type="button" class="ch-primary" data-ch="intro-next">${esc(L('Weiter', 'Next', 'Wieter'))} ▶</button>`
   : `<button type="button" class="ch-primary" data-ch="intro-start-beg">${esc(L('Lektion 1 starten ▶', 'Start lesson 1 ▶', 'Lektschoon 1 starten ▶'))}</button>`)
  + `</div></div>`;
}

function renderTutorial() {
 if (tutTrack === 'beginner' && chIntroActive) return renderChessIntro();
 const lessons = chGetTrackLessons(tutTrack);
 const doneArr = chGetTrackDone(tutTrack);
 if (!lessons.length || !g) return `<div class="ch-box"><p>${esc(L('Tutorial nicht verfügbar.', 'Tutorial unavailable.', 'Tutorial nich verföögbor.'))}</p></div>`;
 const les = lessons[tutIdx];
 const doneCount = lessons.filter(l => doneArr.includes(l.id)).length;
 const targetMap = new Map();
 for (const m of legalTargets) targetMap.set(`${m.tr},${m.tc}`, m);
 const hintFrom = tutShowHint ? parseSq(les.highlightFrom) : null;
 const hintTo = tutShowHint ? parseSq(les.highlightTo) : null;
 const starSq = (!tutSolved && les.showStar !== false) ? parseSq(les.highlightTo) : null;

 let sqHtml = '';
 for (let r = 0; r < 8; r++) {
  for (let c = 0; c < 8; c++) {
   const isLight = (r + c) % 2 === 0;
   const piece = g.board[r][c];
   const isSel = selectedSq && selectedSq.r === r && selectedSq.c === c;
   const isLastFrom = g.lastMove && g.lastMove.fr === r && g.lastMove.fc === c;
   const isLastTo = g.lastMove && g.lastMove.tr === r && g.lastMove.tc === c;
   const tgt = targetMap.get(`${r},${c}`);
   const cls = ['ch-sq', isLight ? 'light' : 'dark'];
   if (isLastFrom) cls.push('last-from');
   if (isLastTo) cls.push('last-to');
   if (isSel) cls.push('selected');
   if (hintFrom && hintFrom.r === r && hintFrom.c === c) cls.push('tut-hint-from');
   if (hintTo && hintTo.r === r && hintTo.c === c) cls.push('tut-hint-to');
   const showStar = starSq && starSq.r === r && starSq.c === c;
   sqHtml += `<button type="button" class="${cls.join(' ')}" data-ch="sq" data-r="${r}" data-c="${c}" aria-label="${sqName(r, c)}">`
    + (c === 0 ? `<span class="ch-coord ch-coord-rank">${8 - r}</span>` : '')
    + (r === 7 ? `<span class="ch-coord ch-coord-file">${FILES[c]}</span>` : '')
    + (showStar ? '<span class="ch-tut-star" aria-hidden="true">⭐</span>' : '')
    + (piece ? pieceSVG(piece, false) : '')
    + (tgt ? (tgt.capture ? '<span class="ch-ring"></span>' : '<span class="ch-dot"></span>') : '')
    + `</button>`;
  }
 }

 let promoHtml = '';
 if (pendingPromo) {
  promoHtml = `<div class="ch-promo-overlay"><div class="ch-promo-card">`
   + `<strong>${esc(L('Bauernumwandlung wählen', 'Choose promotion piece', 'Buernümwanneln utwählen'))}</strong>`
   + `<div class="ch-promo-grid">`
   + ['Q','R','B','N'].map(pr => `<button type="button" class="ch-promo-btn" data-ch="promo" data-p="${pr}">${pieceSVG('w' + pr, false, '')}</button>`).join('')
   + `</div></div></div>`;
 }

 const introDotHtml = tutTrack === 'beginner' ? `<button type="button" class="ch-tut-dot" data-ch="intro-open" title="${esc(L('Regeleinführung', 'Rules intro', 'Regelinföhrung'))}">i</button>` : '';
 const dotsHtml = introDotHtml + lessons.map((l, i) => {
  const isDone = doneArr.includes(l.id);
  const isCur = i === tutIdx;
  return `<button type="button" class="ch-tut-dot${isCur ? ' cur' : ''}${isDone ? ' done' : ''}" data-ch="tut-jump" data-idx="${i}">${i + 1}${isDone ? '✓' : ''}</button>`;
 }).join('');

 const hasNext = tutIdx < lessons.length - 1;
 const cardCls = 'ch-tut-card' + (tutFeedbackType ? ' ' + tutFeedbackType : '');

 return `<div class="ch-box pg-tut-swipe-brackets" style="padding:12px">`
  + `<div class="ch-tut-head"><h2 style="margin:0;font-size:19px">${esc(L(les.title.de, les.title.en, les.title.pd))}</h2>`
  + `<span class="ch-tut-prog">${doneCount} / ${lessons.length} ${esc(L('gelöst', 'done', 'löst'))}</span></div>`
  + `<div class="ch-tut-dots">${dotsHtml}</div>`
  + `<div class="${cardCls}"><p style="margin:0;font-size:14px">${esc(L(les.desc.de, les.desc.en, les.desc.pd))}</p>`
  + (tutShowHint && !tutSolved ? `<p class="ch-note" style="margin:6px 0 0;color:#fde68a">💡 ${esc(L(les.hint.de, les.hint.en, les.hint.pd))}</p>` : '')
  + (tutFeedback ? `<p style="margin:6px 0 0;font-weight:800;font-size:13.5px">${tutFeedbackType === 'ok' ? '✅ ' : '⚠️ '}${esc(tutFeedback)}</p>` : '')
  + `</div>`
  + `<div class="ch-board-frame" data-ch-board="${boardTheme}" data-ch-view="${viewMode}"><div class="ch-board-wrap"><div class="ch-board" data-board-kind="tut" data-flip="0">${sqHtml}</div></div>${promoHtml}</div>`
  + `<div class="ch-actions-row">`
  + `<button type="button" data-ch="learn-back">← ${esc(L('Menü', 'Menu', 'Menü'))}</button>`
  + `<button type="button" data-ch="open-style">🎨 ${esc(L('Optik', 'Style', 'Optik'))}</button>`
  + `<button type="button" data-ch="tut-prev"${tutIdx > 0 ? '' : ' disabled'}>◀ ${esc(L('Zurück', 'Prev', 'Trügg'))}</button>`
  + (!tutSolved ? `<button type="button" data-ch="tut-hint">💡 ${esc(L('Tipp', 'Hint', 'Tipp'))}</button>` : '')
  + `<button type="button" data-ch="tut-reset">↺ ${esc(L('Neu', 'Reset', 'Nieg'))}</button>`
  + (tutSolved && hasNext
   ? `<button type="button" class="ch-primary" data-ch="tut-next">${esc(L('Nächste Lektion ▶', 'Next lesson ▶', 'Nächste Lektschoon ▶'))}</button>`
   : (tutSolved && !hasNext && tutTrack === 'beginner' && chGetTrackLessons('advanced').length > 0
    ? `<button type="button" class="ch-primary" data-ch="tut-next-track">${esc(L('Weiter: Fortgeschrittene ▶', 'Next: Advanced ▶', 'Wieter: Fortschreden ▶'))}</button>`
    : (tutSolved && !hasNext && tutTrack === 'advanced'
     ? `<button type="button" class="ch-primary" data-ch="learn-open-practice">${esc(L('Weiter zum Match Coach ▶', 'Continue to Match Coach ▶', 'Wieter to’n Match Coach ▶'))}</button>`
     : `<button type="button" data-ch="tut-next"${hasNext ? '' : ' disabled'}>${esc(L('Weiter', 'Next', 'Wieter'))} ▶</button>`)))
  + `</div></div>`;
}

function chRender() {
 document.getElementById('ch-title').textContent = (chMode === 'learn-menu' || chMode === 'tutorial' || chMode === 'practice')
  ? L('Schach lernen', 'Learn Chess', 'Schach lehren')
  : L('Schach', 'Chess', 'Schach');
 document.getElementById('ch-rules-button').textContent = L('Spielregeln', 'Rules', 'Spölregeln');
 document.getElementById('ch-exit').textContent = L('Zum Menü', 'Main menu', 'To’n Menü');
 app.dataset.navPage = (g || chMode === 'tutorial') ? 'play' : 'setup';
 if (chMode === 'learn-menu') {
  out.innerHTML = renderLearnMenu();
 } else if (chMode === 'tutorial') {
  out.innerHTML = renderTutorial();
  chMountPendingAnim();
 } else if (chMode === 'practice' && !g) {
  out.innerHTML = renderPracticeSetup();
 } else if (g) {
  if (g.mode !== 'tutorial' && g.status && g.status !== 'playing' && !g.statsRecorded && window.PartygamesStats) {
   g.statsRecorded = true;
   const myCol = g.mode === 'online' ? (chOnline?.myColor || 'w') : (g.aiColor ? (g.aiColor === 'w' ? 'b' : 'w') : 'w');
   const oppCol = myCol === 'w' ? 'b' : 'w';
   const outcome = !g.winner ? 'draw' : (g.winner === myCol ? 'win' : 'loss');
   const aiLvl = g.aiColor ? (g.aiLevel || localAiLevel || 3) : 0;
   const oppName = g.aiColor ? ('KI (Stufe ' + aiLvl + ')') : (oppCol === 'w' ? g.names.w : g.names.b);
   if (g.mode !== 'practice') {
    window.PartygamesStats.recordChess({
     outcome,
     aiLevel: aiLvl,
     isOnline: g.mode === 'online',
     opponent: oppName,
     reason: g.status,
     moves: Array.isArray(g.moves) ? g.moves.length : 0
    });
   }
  }
  out.innerHTML = renderGameBoard();
  chMountPendingAnim();
 } else if (chMode === 'online') {
  if (!chOnline) chResetOnline(false);
  out.innerHTML = renderOnlineLobby();
 } else {
  out.innerHTML = renderLocalSetup();
 }
}

function chRenderRules() {
 document.getElementById('ch-rules-title').textContent = L('Schach – Spielregeln', 'Chess – Rules', 'Schach – Spölregeln');
 document.getElementById('ch-rules-close').textContent = L('Schließen', 'Close', 'Tomaken');
 rulesOut.innerHTML = window.gameLanguage === 'en'
  ? `<p>Classic Chess for 2 players — online on separate devices or face-to-face on one phone.</p><h3>Core Rules</h3><ul><li>White moves first. Tap a piece to highlight all legal destination squares, then tap a target square to move.</li><li><strong>Special moves supported:</strong> Kingside &amp; queenside castling, en passant capture, and pawn promotion (Queen, Rook, Bishop, Knight).</li><li><strong>Game end:</strong> Checkmate wins immediately. Stalemate, insufficient material, 50-move rule, threefold repetition, or mutual draw agreement end the game in a draw.</li></ul><h3>Save &amp; Resume (CSV)</h3><ul><li>Save any ongoing game via <strong>Save CSV</strong> and resume it later offline or as the online host in a 2-player lobby.</li></ul>`
  : window.gameLanguage === 'pd'
  ? `<p>Klassisch Schach för 2 Spelers – online up egen Geräte oder offline gegenöver an een Gerät.</p><h3>Regeln up eenen Blick</h3><ul><li>Witt tüht toeerst. Tipp eene egen Figur an, üm all tolatene Teelfeller to wiesen, un tipp denn up dat Teelfeld.</li><li><strong>All Sünnertöög dorbi:</strong> Korte un lange Rochade, Slahn in’t Vörbigahn (En passant) un Buernümwanneln (Dame, Toorn, Löper, Springer).</li><li><strong>Spölend:</strong> Schachmatt winnt foorts. Patt, to wenig Material, 50-Töög-Regel, dreefache Stellungswedderhalen oder een annahmen Remis-Anbott maakt de Partie unentscheden.</li></ul><h3>Twüschenspiekern &amp; Wieterspölen (CSV)</h3><ul><li>Över <strong>CSV spiekern</strong> lett sik jede lopen Partie sekern un later offline oder as Host in eene neeje Online-Lobby direkt wieterspölen.</li></ul>`
  : `<p>Klassisches Schach für 2 Spieler – online auf eigenen Geräten oder offline gegenüber an einem Gerät.</p><h3>Regeln im Überblick</h3><ul><li>Weiß zieht zuerst. Tippe eine eigene Figur an, um alle legalen Zielfelder anzuzeigen, und tippe dann auf das Zielfeld.</li><li><strong>Alle Sonderzüge enthalten:</strong> Kurze und lange Rochade, Schlagen im Vorbeigehen (En passant) sowie Bauernumwandlung (Dame, Turm, Läufer, Springer).</li><li><strong>Spielende:</strong> Schachmatt gewinnt sofort. Patt, ungenügendes Material, 50-Züge-Regel, dreifache Stellungswiederholung oder ein angenommenes Remis-Angebot beenden die Partie unentschieden.</li></ul><h3>Zwischenspeichern &amp; Fortsetzen (CSV)</h3><ul><li>Über <strong>CSV speichern</strong> lässt sich jede laufende Partie sichern und später offline oder als Host in einer neuen Online-Lobby nahtlos fortsetzen.</li></ul>`;
}

// ============================================================================
// Events & Navigation Integration
// ============================================================================

// ============================================================================
// Exact inverse-perspective hit-testing for 3D-Tisch view (10.9.5)
// Prevents Blink/WebKit CSS 3D preserve-3d hit-test misses & negative-Z drops.
// Constants MUST match CSS on .ch-board-frame[data-ch-view="tilt"] .ch-board-wrap.
// ============================================================================
const CH_TILT_P = 980;
const CH_TILT_TZ = 120;
const CH_TILT_RX = 30 * Math.PI / 180;
const CH_TILT_S = 0.7986;

function chHitTestTiltSquare(clientX, clientY, frame) {
 const wrap = frame?.querySelector('.ch-board-wrap');
 const board = wrap?.querySelector('.ch-board');
 if (!wrap || !board) return null;
 const fRect = frame.getBoundingClientRect();
 if (!fRect.width || !fRect.height) return null;
 const cx = fRect.left + fRect.width / 2;
 const cy = fRect.top + fRect.height / 2;
 const bW = board.offsetWidth;
 const bH = board.offsetHeight;
 if (!bW || !bH) return null;
 const dx = clientX - cx;
 const dy = clientY - cy;
 const cosR = Math.cos(CH_TILT_RX);
 const sinR = Math.sin(CH_TILT_RX);
 const Pd = CH_TILT_P - CH_TILT_TZ;
 const denom = CH_TILT_P * cosR + dy * sinR;
 if (denom <= 1e-6) return null;
 const y1 = dy * Pd / denom;
 const z3 = CH_TILT_TZ + y1 * sinR;
 if (z3 >= CH_TILT_P - 1) return null;
 const x1 = dx * (CH_TILT_P - z3) / CH_TILT_P;
 const xL = x1 / CH_TILT_S;
 const yL = y1 / CH_TILT_S;
 const u = (xL / bW + 0.5) * 8;
 const v = (yL / bH + 0.5) * 8;
 const pad = 0.28;
 if (u < -pad || u > 8 + pad || v < -pad || v > 8 + pad) return null;
 const vc = Math.max(0, Math.min(7, Math.floor(u)));
 const vr = Math.max(0, Math.min(7, Math.floor(v)));
 const flip = board.dataset.flip === '1';
 return { r: flip ? 7 - vr : vr, c: flip ? 7 - vc : vc, vr, vc, board };
}

app.addEventListener('click', e => {
 if (app.hidden || viewMode !== 'tilt' || pendingPromo) return;
 if (e.detail === 0) return; // Keyboard activation uses native <button> handler
 if (rules?.open || styleDlg?.open || document.querySelector('dialog[open]')) return;
 const t = e.target;
 if (t && t.closest?.('button:not([data-ch="sq"]), a, input, select, summary, details, dialog, .ch-promo-overlay')) return;
 const frame = out.querySelector('.ch-board-frame[data-ch-view="tilt"]');
 if (!frame) return;
 const hit = chHitTestTiltSquare(e.clientX, e.clientY, frame);
 if (!hit) return;
 e.stopPropagation();
 e.preventDefault();
 if (hit.board.dataset.boardKind === 'intro') {
  const introEl = hit.board.querySelector(`[data-r="${hit.r}"][data-c="${hit.c}"][data-ch="intro-piece"]`);
  if (introEl && introEl.dataset.piece) {
   chIntroPieceType = introEl.dataset.piece;
   chRender();
  }
  return;
 }
 handleSquareClick(hit.r, hit.c);
}, true);

out.addEventListener('click', e => {
 const btn = e.target.closest?.('[data-ch]');
 if (!btn) return;
 const act = btn.dataset.ch;
 if (act === 'sq') { handleSquareClick(Number(btn.dataset.r), Number(btn.dataset.c)); return; }
 if (act === 'learn-back') {
  const doLearnBack = () => {
   chClearAiTimer(); chStopCelebration();
   g = null; coachHintMove = null; coachFeedback = null; coachBusy = false;
   chMode = 'learn-menu'; chRender();
  };
  if (g && g.mode === 'practice' && g.status === 'playing') {
   window.pgConfirm(
    L('Möchtest du die laufende Übungspartie wirklich verlassen?', 'Do you really want to leave the current practice match?', 'Wullt du de lopen Övenspartie würklich verlaten?'),
    doLearnBack
   );
   return;
  }
  doLearnBack(); return;
 }
 if (act === 'learn-open-beg' || act === 'intro-open') {
  chClearAiTimer(); chStopCelebration();
  tutTrack = 'beginner';
  chIntroActive = true;
  chIntroPage = 0;
  chMode = 'tutorial';
  chRender(); return;
 }
 if (act === 'intro-page') { chIntroPage = Math.max(0, Math.min(2, Number(btn.dataset.idx) || 0)); chRender(); return; }
 if (act === 'intro-piece') { const pt = String(btn.dataset.piece || '').toUpperCase(); if (['K','Q','R','B','N','P'].includes(pt)) { chIntroPieceType = pt; chRender(); } return; }
 if (act === 'intro-prev') { chIntroPage = Math.max(0, chIntroPage - 1); chRender(); return; }
 if (act === 'intro-next') { chIntroPage = Math.min(2, chIntroPage + 1); chRender(); return; }
 if (act === 'intro-start-beg') { chIntroActive = false; chLoadTutorialLesson(0, 'beginner'); return; }
 if (act === 'learn-open-adv') {
  chIntroActive = false;
  const ls = chGetTrackLessons('advanced');
  const firstOpen = ls.findIndex(l => !tutDoneAdv.includes(l.id));
  chLoadTutorialLesson(firstOpen >= 0 ? firstOpen : 0, 'advanced'); return;
 }
 if (act === 'learn-open-practice') {
  chClearAiTimer(); chStopCelebration();
  g = null; coachHintMove = null; coachFeedback = null; coachBusy = false;
  chMode = 'practice'; chRender(); return;
 }
 if (act === 'practice-start') {
  chClearAiTimer(); chStopCelebration();
  coachHintMove = null; coachFeedback = null; coachBusy = false;
  const aiCol = practiceColor === 'w' ? 'b' : 'w';
  const aiLabel = 'KI (' + chAiLevelLabel(practiceAiLevel) + ')';
  const pNames = practiceColor === 'w' ? { w: L('Du', 'You', 'Du'), b: aiLabel } : { w: aiLabel, b: L('Du', 'You', 'Du') };
  g = makeNewGame({ mode: 'practice', names: pNames, aiColor: aiCol, aiLevel: practiceAiLevel });
  chRender();
  if (chIsAiTurn()) chScheduleAiMove();
  return;
 }
 if (act === 'practice-hint') { chRequestPracticeHint(); return; }
 if (act === 'tut-jump') { chIntroActive = false; chLoadTutorialLesson(Number(btn.dataset.idx), tutTrack); return; }
 if (act === 'tut-prev') { chLoadTutorialLesson(tutIdx - 1, tutTrack); return; }
 if (act === 'tut-next') { chLoadTutorialLesson(tutIdx + 1, tutTrack); return; }
 if (act === 'tut-next-track') { chLoadTutorialLesson(0, 'advanced'); return; }
 if (act === 'tut-reset') { chLoadTutorialLesson(tutIdx, tutTrack); return; }
 if (act === 'tut-hint') { tutShowHint = true; chRender(); return; }
 if (act === 'promo' && pendingPromo) {
  submitMove({ fr: pendingPromo.fr, fc: pendingPromo.fc, tr: pendingPromo.tr, tc: pendingPromo.tc, promo: btn.dataset.p });
  return;
 }
 if (act === 'local-start') {
  chClearAiTimer();
  chStopCelebration();
  const wEl = document.getElementById('ch-local-w');
  const bEl = document.getElementById('ch-local-b');
  if (localOpponent !== 'ai-w' && wEl) localNames.w = wEl.value.trim().slice(0, 24) || 'Weiß';
  if (localOpponent !== 'ai-b' && bEl) localNames.b = bEl.value.trim().slice(0, 24) || 'Schwarz';
  saveCfg();
  csvFeedback = '';
  const aiColor = localOpponent === 'ai-w' ? 'w' : (localOpponent === 'ai-b' ? 'b' : null);
  const aiLabel = 'KI (' + chAiLevelLabel(localAiLevel) + ')';
  const matchNames = {
   w: aiColor === 'w' ? aiLabel : localNames.w,
   b: aiColor === 'b' ? aiLabel : localNames.b
  };
  chEvalState = { fen: '', cp: 0, text: '0.0', whitePct: 50, seq: chEvalState.seq + 1 };
  g = makeNewGame({ mode: 'local', names: matchNames, aiColor, aiLevel: localAiLevel, timePreset: localTimePreset });
  chRender();
  if (chIsAiTurn()) chScheduleAiMove();
  return;
 }
 if (act === 'undo') { undoLocalMove(); return; }
 if (act === 'offer-draw' && g && g.status === 'playing' && !g.aiColor && !g.drawOffer) {
  const myCol = g.mode === 'online' ? chOnline?.myColor : g.turn;
  if (g.drawDeclinedBy === myCol && g.drawDeclinedTurnId === g.turnId) return;
  if (g.mode === 'online' && !chOnline.isHost) { if (!chSendToHost({ type: 'CH_ACT', protocol: CH_PROTOCOL, action: 'offerDraw' })) chHandleSendFail(L('Remis-Angebot', 'draw offer', 'Remis-Anbott')); return; }
  g.drawOffer = myCol;
  if (g.mode === 'online') chBroadcastState();
  chRender(); return;
 }
 if (act === 'accept-draw' && g && g.status === 'playing' && !g.aiColor && g.drawOffer) {
  if (g.mode === 'online' && !chOnline.isHost) { if (!chSendToHost({ type: 'CH_ACT', protocol: CH_PROTOCOL, action: 'acceptDraw' })) chHandleSendFail(L('Antwort', 'response', 'Antwoort')); return; }
  g.status = 'draw-agreed'; g.winner = null; g.drawOffer = null;
  chCelebrateWin();
  if (g.mode === 'online') chBroadcastState();
  chRender(); return;
 }
 if (act === 'decline-draw' && g && g.drawOffer) {
  if (g.mode === 'online' && !chOnline.isHost) { if (!chSendToHost({ type: 'CH_ACT', protocol: CH_PROTOCOL, action: 'declineDraw' })) chHandleSendFail(L('Antwort', 'response', 'Antwoort')); return; }
  g.drawDeclinedBy = g.drawOffer;
  g.drawDeclinedTurnId = g.turnId;
  g.drawOffer = null;
  if (g.mode === 'online') chBroadcastState();
  chRender(); return;
 }
 if (act === 'resign' && g && g.status === 'playing') {
  const doResign = () => {
   if (!g || g.status !== 'playing') return;
   if (g.mode === 'online' && !chOnline.isHost) { if (!chSendToHost({ type: 'CH_ACT', protocol: CH_PROTOCOL, action: 'resign' })) chHandleSendFail(L('Aufgabe', 'resignation', 'Upgaav')); return; }
   const loser = g.mode === 'online' ? chOnline.myColor : g.turn;
   g.status = 'resigned'; g.winner = loser === 'w' ? 'b' : 'w'; g.drawOffer = null;
   chCelebrateWin();
   if (g.mode === 'online') chBroadcastState();
   chRender();
  };
  if (typeof window.pgConfirm === 'function') { window.pgConfirm(L('Partie wirklich aufgeben?', 'Really resign this game?', 'Partie würklich upgeven?'), doResign); return; }
  if (!window.collectionConfirm(L('Partie wirklich aufgeben?', 'Really resign this game?', 'Partie würklich upgeven?'))) return;
  doResign(); return;
 }
 if (act === 'accept-rematch' && g && g.mode === 'online' && g.status !== 'playing' && g.rematchOffer && g.rematchOffer !== chOnline?.myColor) {
  if (chOnline.isHost) chStartOnlineMatch(true);
  else if (!chSendToHost({ type: 'CH_ACT', protocol: CH_PROTOCOL, action: 'acceptRematch' })) chHandleSendFail(L('Revanche', 'rematch', 'Revanche'));
  return;
 }
 if (act === 'decline-rematch' && g && g.mode === 'online' && g.status !== 'playing' && g.rematchOffer && g.rematchOffer !== chOnline?.myColor) {
  if (chOnline.isHost) { g.rematchOffer = null; chBroadcastState(); chRender(); }
  else if (!chSendToHost({ type: 'CH_ACT', protocol: CH_PROTOCOL, action: 'declineRematch' })) chHandleSendFail(L('Antwort', 'response', 'Antwoort'));
  return;
 }
 if (act === 'rematch' && g) {
  if (g.mode === 'online') {
   if (!chOnline.isHost) { if (!chSendToHost({ type: 'CH_ACT', protocol: CH_PROTOCOL, action: 'rematch' })) chHandleSendFail(L('Revanche', 'rematch', 'Revanche')); return; }
   if (g.rematchOffer && g.rematchOffer !== chOnline.myColor) chStartOnlineMatch(true);
   else if (!g.rematchOffer) { g.rematchOffer = chOnline.myColor; chBroadcastState(); chRender(); }
  } else {
   chClearAiTimer();
   chStopCelebration();
   coachHintMove = null; coachFeedback = null; coachBusy = false;
   const nextAiCol = g.aiColor ? (g.aiColor === 'w' ? 'b' : 'w') : null;
   const keepMode = g.mode === 'practice' ? 'practice' : 'local';
   chEvalState = { fen: '', cp: 0, text: '0.0', whitePct: 50, seq: chEvalState.seq + 1 };
   g = makeNewGame({ mode: keepMode, names: { w: g.names.b, b: g.names.w }, aiColor: nextAiCol, aiLevel: g.aiLevel || localAiLevel, timePreset: g.timePreset || '0' });
   chRender();
   if (chIsAiTurn()) chScheduleAiMove();
  }
  return;
 }
 if (act === 'open-style') { chOpenStyleModal(); return; }
 if (act === 'pgn-export') { exportChessPGN(); return; }
 if (act === 'toggle-eval') { showEvalBar = !showEvalBar; saveCfg(); chRender(); if (showEvalBar && g?.status === 'playing') chRefreshEvalBar(); return; }
 if (act === 'csv-export') { exportChessCSV(); return; }
 if (act === 'csv-import-btn') { document.getElementById('ch-csv-file')?.click(); return; }
 if (act === 'online-diag') { window.PartygamesNet.openDiagnostics(); return; }
 if (act === 'online-create') { chCreateRoom(); return; }
 if (act === 'online-start') { chStartOnlineMatch(false); return; }
 if (act === 'online-share-pre') { chShareCode(false); return; }
 if (act === 'online-share-host') { chShareCode(true); return; }
 if (act === 'online-join-menu') {
  if (!chRequireOnlineName()) return;
  chOnline.joinExpanded = !chOnline.joinExpanded;
  if (chOnline.joinExpanded) chScanRooms();
  else chRender();
  return;
 }
 if (act === 'online-scan') { chScanRooms(); return; }
 if (act === 'online-open-manual') { chOnline.pinModalCode = 'manual'; chOnline.pinModalError = ''; chRender(); return; }
 if (act === 'online-pick-room') { chOnline.pinModalCode = btn.dataset.slot; chOnline.pinModalError = ''; chRender(); return; }
 if (act === 'online-cancel-join') { chOnline.pinModalCode = null; chOnline.pinModalError = ''; chRender(); return; }
 if (act === 'online-confirm-join') {
  const slot = chOnline.pinModalCode === 'manual' ? document.getElementById('ch-join-slot')?.value : chOnline.pinModalCode;
  const pin = document.getElementById('ch-join-pin')?.value.trim() || '';
  chJoinRoom(slot, pin); return;
 }
 if (act === 'online-leave') { chNotifyLeave(); chStopCelebration(); g = null; chResetOnline(true); chRender(); return; }
});

out.addEventListener('focusin', e => {
 const t = e.target;
 if (t && (t.id === 'ch-local-w' || t.id === 'ch-local-b' || t.id === 'ch-online-name')) {
  try { t.select(); } catch (_) {}
 }
});

out.addEventListener('change', e => {
 const t = e.target;
 if (t.id === 'ch-local-opponent') { localOpponent = t.value; saveCfg(); chRender(); return; }
 if (t.id === 'ch-practice-color') { practiceColor = t.value === 'b' ? 'b' : 'w'; return; }
 if (t.id === 'ch-practice-ai-level') {
  practiceAiLevel = chNormalizeAiLevel(t.value);
  const ro = document.getElementById('ch-practice-level-readout');
  if (ro) ro.textContent = chAiLevelFullText(practiceAiLevel);
  return;
 }
 if (t.id === 'ch-local-ai-level') { localAiLevel = chNormalizeAiLevel(t.value); saveCfg(); return; }
 if (t.id === 'ch-local-layout') { localLayout = t.value; saveCfg(); return; }
 if (t.id === 'ch-local-time' || t.id === 'ch-online-time') { localTimePreset = CH_TIME_PRESETS[t.value] ? t.value : '0'; saveCfg(); return; }
 if (t.id === 'ch-host-color') { hostColorPref = t.value; saveCfg(); return; }
 if (t.id === 'ch-csv-file') {
  const file = t.files?.[0];
  t.value = '';
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
   try { importChessCSVText(String(reader.result || '')); }
   catch (err) { const msg = String(err?.message || err); if (typeof window.pgAlert === 'function') window.pgAlert(msg); else window.collectionAlert(msg); }
  };
  reader.readAsText(file);
 }
});
let chSwipeStart = null;
const chOnSwipeStart = e => {
 if (chMode !== 'tutorial' || !e.touches || e.touches.length !== 1) { chSwipeStart = null; return; }
 const target = e.target;
 if (target.closest('.ch-board, .ch-board-frame, button, input, select, textarea, a')) { chSwipeStart = null; return; }
 chSwipeStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
};
const chOnSwipeEnd = e => {
 if (!chSwipeStart || chMode !== 'tutorial' || !e.changedTouches || !e.changedTouches.length) { chSwipeStart = null; return; }
 const dx = e.changedTouches[0].clientX - chSwipeStart.x;
 const dy = e.changedTouches[0].clientY - chSwipeStart.y;
 chSwipeStart = null;
 if (Math.abs(dx) < 64 || Math.abs(dx) <= Math.abs(dy) * 1.4) return;
 const lessons = chGetTrackLessons(tutTrack);
 if (tutTrack === 'beginner' && chIntroActive) {
  if (dx < 0) {
   if (chIntroPage < 2) { chIntroPage++; chRender(); }
   else { chIntroActive = false; chLoadTutorialLesson(0, 'beginner'); }
  } else if (dx > 0 && chIntroPage > 0) {
   chIntroPage--; chRender();
  }
  return;
 }
 if (dx < 0) {
  if (tutIdx < lessons.length - 1) chLoadTutorialLesson(tutIdx + 1, tutTrack);
  else if (tutSolved && tutTrack === 'beginner' && chGetTrackLessons('advanced').length > 0) chLoadTutorialLesson(0, 'advanced');
 } else if (dx > 0) {
  if (tutIdx > 0) chLoadTutorialLesson(tutIdx - 1, tutTrack);
  else if (tutTrack === 'beginner') { chIntroActive = true; chIntroPage = 2; chRender(); }
 }
};
out.addEventListener('touchstart', chOnSwipeStart, { passive: true });
out.addEventListener('touchend', chOnSwipeEnd, { passive: true });
app.addEventListener('touchstart', chOnSwipeStart, { passive: true });
app.addEventListener('touchend', chOnSwipeEnd, { passive: true });


out.addEventListener('input', e => {
 const t = e.target;
 if (t.id === 'ch-practice-ai-level') {
  practiceAiLevel = chNormalizeAiLevel(t.value);
  const ro = document.getElementById('ch-practice-level-readout');
  if (ro) ro.textContent = chAiLevelFullText(practiceAiLevel);
  return;
 }
 if (t.id === 'ch-local-ai-level') {
  localAiLevel = chNormalizeAiLevel(t.value);
  const ro = document.getElementById('ch-ai-level-readout');
  if (ro) ro.textContent = chAiLevelFullText(localAiLevel);
  const aiInp = document.getElementById(localOpponent === 'ai-w' ? 'ch-local-w' : 'ch-local-b');
  if (aiInp && aiInp.disabled) aiInp.value = 'KI (' + chAiLevelLabel(localAiLevel) + ')';
  return;
 }
 if (t.id === 'ch-online-name' && chOnline) {
  chOnline.onlineName = t.value.slice(0, 24);
  if (t.value.trim()) window.PartygamesNet.setOnlineName(t.value, 24);
 } else if (t.id === 'ch-pin-input' && chOnline) {
  chOnline.pin = t.value.replace(/\D/g, '').slice(0, 4);
 }
});


// ============================================================================
// Audio SFX, Move Animations & Battle-Chess Choreography (10.7.0)
// ============================================================================
let chAudioCtx = null;
let chPendingAnim = null;
let chActiveAnim = null;
let chFxTimers = [];
let chDemoTimers = [];
let chDemoCycle = 0;
let styleFocus = null;
const styleDlg = document.getElementById('ch-style-modal');

function chReducedMotion() {
 try { return !!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches; } catch (_) { return false; }
}
function chEffectiveAnimMode() {
 return chReducedMotion() ? 'off' : (CH_ANIM_MODES.includes(animMode) ? animMode : 'smooth');
}
function chGetAudioCtx() {
 if (window.soundOn === false) return null;
 try {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!chAudioCtx || chAudioCtx.state === 'closed') chAudioCtx = new Ctx();
  if (chAudioCtx.state === 'suspended') chAudioCtx.resume().catch(() => {});
  return chAudioCtx;
 } catch (_) { return null; }
}
function chPlaySfx(kind, pType = 'P', sfxTier = 'mid') {
 const ctx = chGetAudioCtx();
 if (!ctx) return;
 try {
  const now = ctx.currentTime;
  const vScale = sfxTier === 'light' ? 0.65 : (sfxTier === 'heavy' ? 1.12 : (sfxTier === 'epic' ? 1.25 : 0.92));
  const tone = (type, f0, f1, t0, dur, vol) => {
   const osc = ctx.createOscillator();
   const gain = ctx.createGain();
   osc.type = type;
   osc.frequency.setValueAtTime(f0, t0);
   if (f1 && f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t0 + dur);
   const scaledVol = Math.min(0.2, vol * ((kind === 'battle' || kind === 'battleplus') ? vScale : 1));
   gain.gain.setValueAtTime(0.001, t0);
   gain.gain.linearRampToValueAtTime(scaledVol, t0 + 0.006);
   gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
   osc.connect(gain); gain.connect(ctx.destination);
   osc.start(t0); osc.stop(t0 + dur + 0.02);
  };
  if (kind === 'move') {
   tone('triangle', 270, 120, now, 0.055, 0.08);
  } else if (kind === 'castle') {
   tone('triangle', 240, 110, now, 0.055, 0.08);
   tone('triangle', 310, 140, now + 0.08, 0.06, 0.08);
  } else if (kind === 'capture-smooth') {
   tone('square', 190, 75, now, 0.08, 0.06);
   tone('triangle', 420, 150, now + 0.02, 0.07, 0.05);
  } else if (kind === 'battleplus') {
   // Layered power-up + impact synth scaled by captured piece value
   if (sfxTier !== 'light') tone('sine', 160, sfxTier === 'epic' ? 520 : 420, now, 0.22, 0.045);
   if (pType === 'Q') {
    tone('sawtooth', 880, 170, now + 0.22, 0.34, 0.065);
    tone('triangle', 1320, 260, now + 0.26, 0.32, 0.055);
    tone('sine', 120, 36, now + 0.32, 0.36, 0.14);
    tone('triangle', 523.25, 1046.5, now + 0.42, 0.28, 0.045);
   } else if (pType === 'B') {
    tone('sawtooth', 1480, 220, now + 0.2, 0.22, 0.055);
    tone('square', 960, 180, now + 0.3, 0.2, 0.045);
    tone('sawtooth', 1680, 280, now + 0.36, 0.18, 0.04);
    tone('sine', 140, 48, now + 0.26, 0.24, 0.1);
   } else if (pType === 'R') {
    tone('triangle', 135, 34, now + 0.22, 0.38, 0.16);
    tone('square', 92, 30, now + 0.24, 0.3, 0.075);
    tone('sawtooth', 210, 52, now + 0.34, 0.24, 0.055);
   } else if (pType === 'N') {
    tone('square', 580, 150, now + 0.22, 0.14, 0.06);
    tone('triangle', 190, 52, now + 0.28, 0.26, 0.13);
    tone('sawtooth', 720, 240, now + 0.38, 0.16, 0.045);
   } else if (pType === 'K') {
    tone('sawtooth', 360, 88, now + 0.22, 0.24, 0.065);
    tone('triangle', 150, 42, now + 0.26, 0.32, 0.14);
    tone('triangle', 440, 880, now + 0.4, 0.24, 0.05);
   } else {
    tone('square', 380, 115, now + 0.2, 0.13, 0.055);
    tone('triangle', 180, 62, now + 0.26, 0.2, 0.11);
    tone('square', 520, 160, now + 0.35, 0.1, 0.04);
   }
  } else if (kind === 'battle') {
   if (pType === 'Q') {
    tone('sawtooth', 760, 190, now, 0.22, 0.055);
    tone('triangle', 1080, 320, now + 0.04, 0.22, 0.05);
    tone('sine', 130, 48, now + 0.14, 0.22, 0.1);
   } else if (pType === 'B') {
    tone('sawtooth', 1240, 260, now, 0.16, 0.05);
    tone('square', 880, 220, now + 0.06, 0.12, 0.04);
   } else if (pType === 'R') {
    tone('triangle', 145, 42, now, 0.24, 0.13);
    tone('square', 98, 40, now + 0.04, 0.18, 0.06);
   } else if (pType === 'N') {
    tone('square', 520, 180, now, 0.1, 0.055);
    tone('triangle', 200, 65, now + 0.06, 0.16, 0.1);
   } else if (pType === 'K') {
    tone('sawtooth', 320, 95, now, 0.14, 0.06);
    tone('triangle', 160, 52, now + 0.05, 0.2, 0.11);
   } else {
    tone('square', 340, 130, now, 0.09, 0.05);
    tone('triangle', 180, 80, now + 0.04, 0.1, 0.07);
   }
   if (sfxTier === 'epic') {
    tone('triangle', 587.33, 880, now + 0.08, 0.22, 0.048);
    tone('sine', 110, 34, now + 0.02, 0.34, 0.12);
   }
  } else if (kind === 'check') {
   tone('triangle', 660, 660, now, 0.09, 0.065);
   tone('triangle', 880, 880, now + 0.09, 0.13, 0.065);
  } else if (kind === 'promo') {
   tone('triangle', 523.25, 523.25, now, 0.12, 0.06);
   tone('triangle', 659.25, 659.25, now + 0.08, 0.12, 0.06);
   tone('triangle', 783.99, 1046.5, now + 0.16, 0.28, 0.075);
  } else if (kind === 'mate') {
   tone('triangle', 392, 392, now, 0.14, 0.06);
   tone('triangle', 523.25, 523.25, now + 0.12, 0.14, 0.07);
   tone('triangle', 659.25, 783.99, now + 0.24, 0.34, 0.08);
  }
 } catch (_) {}
}

function chClearFX() {
 while (chFxTimers.length) {
  clearTimeout(chFxTimers.pop());
 }
 chActiveAnim = null;
 out.querySelectorAll('.ch-fx-layer,.ch-fx-hud').forEach(el => el.remove());
 out.querySelectorAll('.ch-anim-hide').forEach(el => el.classList.remove('ch-anim-hide'));
 out.querySelectorAll('.ch-board-frame.ch-shake-sm,.ch-board-frame.ch-shake-lg,.ch-board-frame.ch-shake-xl').forEach(el => el.classList.remove('ch-shake-sm', 'ch-shake-lg', 'ch-shake-xl'));
}

function chClearDemoFX() {
 while (chDemoTimers.length) clearTimeout(chDemoTimers.pop());
 const prev = styleDlg?.querySelector('#ch-style-preview');
 if (prev) {
  prev.classList.remove('ch-shake-sm', 'ch-shake-lg', 'ch-shake-xl');
  prev.querySelectorAll('.ch-fx-layer').forEach(el => el.remove());
 }
}
function chDemoLater(fn, ms) {
 const id = setTimeout(() => {
  const i = chDemoTimers.indexOf(id);
  if (i >= 0) chDemoTimers.splice(i, 1);
  fn();
 }, ms);
 chDemoTimers.push(id);
 return id;
}
function chFxLater(fn, ms) {
 const id = setTimeout(() => {
  const idx = chFxTimers.indexOf(id);
  if (idx >= 0) chFxTimers.splice(idx, 1);
  fn();
 }, ms);
 chFxTimers.push(id);
 return id;
}

function chSquareToVisual(r, c, flipBoard) {
 return { vr: flipBoard ? 7 - r : r, vc: flipBoard ? 7 - c : c };
}

function chClashSVG(pType) {
 if (pType === 'Q') {
  return '<svg viewBox="0 0 64 64" aria-hidden="true"><polygon points="32,2 39,23 62,24 43,38 50,60 32,47 14,60 21,38 2,24 25,23" fill="#fde047" stroke="#b45309" stroke-width="3"/><circle cx="32" cy="32" r="10" fill="#fff"/></svg>';
 }
 if (pType === 'B') {
  return '<svg viewBox="0 0 64 64" aria-hidden="true"><polygon points="36,3 14,35 30,35 24,61 50,27 34,27" fill="#38bdf8" stroke="#0c4a6e" stroke-width="3" stroke-linejoin="round"/></svg>';
 }
 if (pType === 'R') {
  return '<svg viewBox="0 0 64 64" aria-hidden="true"><polygon points="32,4 42,18 60,14 50,32 60,50 40,46 32,60 24,46 4,50 14,32 4,14 22,18" fill="#fb923c" stroke="#7c2d12" stroke-width="3"/><circle cx="32" cy="32" r="11" fill="#fef08a"/></svg>';
 }
 return '<svg viewBox="0 0 64 64" aria-hidden="true">'
  + '<line x1="12" y1="52" x2="50" y2="10" stroke="#f8fafc" stroke-width="6" stroke-linecap="round"/>'
  + '<line x1="52" y1="52" x2="14" y2="10" stroke="#fde047" stroke-width="6" stroke-linecap="round"/>'
  + '<circle cx="32" cy="32" r="9" fill="#fef08a" stroke="#b45309" stroke-width="2.5"/>'
  + '</svg>';
}

function chBattleWord(de, en) {
 return window.gameLanguage === 'en' ? en : de;
}
function chBattleMeta(attType, capType, isEp, isPlus = false) {
 const aT = attType || 'P';
 const cT = capType || 'P';
 const capVal = PIECE_VAL[cT] || 1;
 // Exclude King from David-vs-Goliath upset (KxQ stays 'queen', KxR stays 'rook')
 const attVal = PIECE_VAL[aT] || 1;
 const isUpset = aT !== 'K' && capVal >= 5 && (capVal - attVal) >= 4;
 const tier = isUpset ? 'upset' : (cT === 'Q' ? 'queen' : (cT === 'R' ? 'rook' : ((cT === 'N' || cT === 'B') ? 'minor' : 'pawn')));

 let word;
 if (isEp) {
  word = isPlus ? chBattleWord('RAFFINIERT', 'SHARP') : chBattleWord('EN PASSANT', 'EN PASSANT');
 } else if (tier === 'upset') {
  word = isPlus ? chBattleWord('ÜBERRAGEND', 'BRILLIANT') : chBattleWord('COUP', 'UPSET');
 } else if (tier === 'queen') {
  word = isPlus ? chBattleWord('DAME GEFALLEN', 'QUEEN FALLS') : chBattleWord('DAME WEG', 'QUEEN DOWN');
 } else if (tier === 'rook') {
  word = isPlus ? chBattleWord('ENTSCHEIDEND', 'DECISIVE') : chBattleWord('WUCHTIG', 'HEAVY');
 } else if (tier === 'minor') {
  word = isPlus ? chBattleWord('AUSGEKONTERT', 'OUTPLAYED') : chBattleWord('STARK', 'STRONG');
 } else {
  word = isPlus ? chBattleWord('PRÄZISE', 'PRECISE') : chBattleWord('TREFFER', 'STRIKE');
 }
 const isEpic = tier === 'queen' || tier === 'upset';
 const isHeavy = tier === 'rook';
 const isMid = tier === 'minor';

 if (!isPlus) {
  return {
   tier, word,
   sfxTier: isEpic ? 'epic' : (isHeavy ? 'heavy' : (isMid ? 'mid' : 'light')),
   shake: isEpic ? 'ch-shake-xl' : (isHeavy ? 'ch-shake-lg' : (isMid ? 'ch-shake-sm' : '')),
   particles: isEpic ? 17 : (isHeavy ? 13 : (isMid ? 9 : 6)),
   partDist: isEpic ? 52 : (isHeavy ? 46 : (isMid ? 40 : 28)),
   partLg: isEpic,
   clashCls: isEpic ? 'ch-fx-clash is-mega' : (isMid || isHeavy ? 'ch-fx-clash' : 'ch-fx-clash is-sm'),
   badgeCls: isEpic ? 'is-mega' : (isMid || isHeavy ? '' : 'is-sm'),
   flash: isEpic,
   dim: false,
   comboRing: isEpic,
   ghosts: 0
  };
 }
 return {
  tier, word,
  sfxTier: isEpic ? 'epic' : (isHeavy ? 'heavy' : (isMid ? 'mid' : 'light')),
  shake: (isEpic || isHeavy) ? 'ch-shake-xl' : (isMid ? 'ch-shake-lg' : 'ch-shake-sm'),
  particles: isEpic ? 22 : (isHeavy ? 17 : (isMid ? 13 : 9)),
  partDist: isEpic ? 60 : (isHeavy ? 54 : (isMid ? 46 : 34)),
  partLg: isEpic || isHeavy,
  clashCls: (isEpic || isHeavy) ? 'ch-fx-clash is-mega' : 'ch-fx-clash',
  badgeCls: (isEpic || isHeavy) ? 'is-mega' : (isMid ? '' : 'is-sm'),
  flash: tier !== 'pawn',
  dim: tier !== 'pawn',
  comboRing: isEpic || isHeavy,
  ghosts: isEpic || isHeavy || isMid ? 2 : 1
 };
}
function chSpawnParticleBurst(layer, cxPct, cyPct, colors, count = 10, distPx = 38, isLg = false) {
 for (let i = 0; i < count; i++) {
  const ang = (Math.PI * 2 * i) / count + (i % 2 ? 0.18 : -0.15);
  const d = distPx * (0.68 + (i % 3) * 0.28);
  const el = document.createElement('span');
  el.className = 'ch-fx-particle' + (isLg ? ' is-lg' : '');
  el.style.left = cxPct + '%';
  el.style.top = cyPct + '%';
  el.style.background = colors[i % colors.length];
  el.style.color = colors[i % colors.length];
  el.style.setProperty('--dx', Math.round(Math.cos(ang) * d) + 'px');
  el.style.setProperty('--dy', Math.round(Math.sin(ang) * d) + 'px');
  el.style.setProperty('--rot', ((i % 2 ? 1 : -1) * (150 + i * 32)) + 'deg');
  layer.appendChild(el);
 }
}
function chSpawnGhost(layer, pieceCode, rot, xPx, yPx) {
 const gEl = document.createElement('div');
 gEl.className = 'ch-fx-ghost';
 gEl.innerHTML = pieceSVG(pieceCode, rot, '');
 gEl.style.setProperty('--gx', Math.round(xPx) + 'px');
 gEl.style.setProperty('--gy', Math.round(yPx) + 'px');
 layer.appendChild(gEl);
}
function chSpawnFlash(layer, cxPct, cyPct, variant = '') {
 const fl = document.createElement('span');
 fl.className = 'ch-fx-flash' + (variant ? ' ' + variant : '');
 fl.style.setProperty('--cx', cxPct + '%');
 fl.style.setProperty('--cy', cyPct + '%');
 layer.appendChild(fl);
 chFxLater(() => fl.remove(), 300);
}
function chSpawnBeamEx(layer, x1Pct, y1Pct, x2Pct, y2Pct, color, isMega = false) {
 const w = layer.clientWidth || 320;
 const h = layer.clientHeight || 320;
 const x1 = (x1Pct / 100) * w, y1 = (y1Pct / 100) * h;
 const x2 = (x2Pct / 100) * w, y2 = (y2Pct / 100) * h;
 const len = Math.max(10, Math.hypot(x2 - x1, y2 - y1));
 const ang = Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI);
 const beam = document.createElement('span');
 beam.className = 'ch-fx-beam' + (isMega ? ' is-mega' : '');
 beam.style.left = x1Pct + '%';
 beam.style.top = y1Pct + '%';
 beam.style.width = len + 'px';
 beam.style.background = `linear-gradient(90deg, transparent, ${color}, #fff)`;
 beam.style.color = color;
 beam.style.rotate = ang + 'deg';
 layer.appendChild(beam);
}

function chSpawnRing(layer, cxPct, cyPct, extraCls = '') {
 const ring = document.createElement('span');
 ring.className = 'ch-fx-ring' + (extraCls ? ' ' + extraCls : '');
 ring.style.left = cxPct + '%';
 ring.style.top = cyPct + '%';
 layer.appendChild(ring);
}

function chProjectTiltToFrame(frame, wrap, cxPct, cyPct, zL = 4) {
 const board = wrap?.querySelector('.ch-board');
 const fW = frame?.clientWidth || 320;
 const fH = frame?.clientHeight || 320;
 const bW = board?.offsetWidth || (fW - 10);
 const bH = board?.offsetHeight || (fH - 10);
 const xL = (cxPct / 100 - 0.5) * bW;
 const yL = (cyPct / 100 - 0.5) * bH;
 const x1 = xL * CH_TILT_S;
 const y1 = yL * CH_TILT_S;
 const z1 = zL * CH_TILT_S;
 const cosR = Math.cos(CH_TILT_RX);
 const sinR = Math.sin(CH_TILT_RX);
 const y2 = y1 * cosR - z1 * sinR;
 const z2 = y1 * sinR + z1 * cosR;
 const z3 = z2 + CH_TILT_TZ;
 const k = CH_TILT_P / Math.max(1, CH_TILT_P - z3);
 return {
  x: ((fW / 2 + x1 * k) / fW) * 100,
  y: ((fH / 2 + y2 * k) / fH) * 100
 };
}

function chSpawnBadge(layer, cxPct, cyPct, text, extraCls = '') {
 const b = document.createElement('span');
 b.className = 'ch-fx-badge' + (extraCls ? ' ' + extraCls : '');
 b.style.left = Math.max(17, Math.min(83, cxPct)) + '%';
 b.style.top = Math.max(10, Math.min(88, cyPct)) + '%';
 const inner = document.createElement('span');
 inner.className = 'ch-fx-badge-in';
 inner.textContent = text;
 b.appendChild(inner);
 layer.appendChild(b);
}

function chMountPendingAnim() {
 const anim = chPendingAnim;
 chPendingAnim = null;
 if (!anim || !g) return;
 const mode = chEffectiveAnimMode();
 const isPlus = mode === 'battleplus';
 const isAnyBattle = mode === 'battle' || isPlus;
 const pType = anim.piece?.[1] || 'P';
 const capType = anim.captured?.[1] || null;
 const capMeta = (anim.captured && isAnyBattle) ? chBattleMeta(pType, capType, !!anim.enPassant, isPlus) : null;
 if (anim.isMate) chPlaySfx('mate', pType);
 else if (anim.promo) chPlaySfx('promo', pType);
 else if (anim.captured) chPlaySfx(isPlus ? 'battleplus' : (mode === 'battle' ? 'battle' : 'capture-smooth'), pType, capMeta?.sfxTier || 'mid');
 else if (anim.castleRook) chPlaySfx('castle', pType);
 else chPlaySfx('move', pType);
 if (anim.isCheck && !anim.isMate) chFxLater(() => chPlaySfx('check', pType), isAnyBattle && anim.captured ? (isPlus ? 480 : 300) : 140);

 if (mode === 'off') return;
 const wrap = out.querySelector('.ch-board-wrap');
 const frame = out.querySelector('.ch-board-frame');
 if (!wrap || !frame) return;

 chClearFX();
 chActiveAnim = anim;
 const flip = !!anim.flipBoard;
 const isTable = !!anim.isTabletop;
 const rotA = isTable && anim.piece?.[0] === 'b';
 const rotD = isTable && anim.captured?.[0] === 'b';

 const fV = chSquareToVisual(anim.from.r, anim.from.c, flip);
 const tV = chSquareToVisual(anim.to.r, anim.to.c, flip);
 const capV = anim.captureSq ? chSquareToVisual(anim.captureSq.r, anim.captureSq.c, flip) : tV;
 const sqW = wrap.clientWidth || 320;
 const sqH = wrap.clientHeight || 320;
 const fxPx = (v) => ({ x: (v.vc / 8) * sqW, y: (v.vr / 8) * sqH });
 const fP = fxPx(fV), tP = fxPx(tV), cP = fxPx(capV);
 const tCx = (tV.vc + 0.5) * 12.5, tCy = (tV.vr + 0.5) * 12.5;
 const fCx = (fV.vc + 0.5) * 12.5, fCy = (fV.vr + 0.5) * 12.5;
 const cCx = (capV.vc + 0.5) * 12.5, cCy = (capV.vr + 0.5) * 12.5;

 const hideSq = (r, c) => {
  const el = wrap.querySelector(`.ch-sq[data-r="${r}"][data-c="${c}"]`);
  if (el) el.classList.add('ch-anim-hide');
 };
 hideSq(anim.to.r, anim.to.c);
 if (anim.castleRook) hideSq(anim.castleRook.tr, anim.castleRook.tc);

 const layer = document.createElement('div');
 layer.className = 'ch-fx-layer';
 wrap.appendChild(layer);

 const isTiltView = frame.dataset.chView === 'tilt';
 const badgeHost = isTiltView ? document.createElement('div') : layer;
 if (isTiltView) {
  badgeHost.className = 'ch-fx-hud';
  frame.appendChild(badgeHost);
 }
 const spawnHudBadge = (cxPct, cyPct, text, extraCls = '') => {
  if (isTiltView) {
   const pt = chProjectTiltToFrame(frame, wrap, cxPct, cyPct, 4);
   chSpawnBadge(badgeHost, pt.x, pt.y, text, extraCls);
  } else {
   chSpawnBadge(layer, cxPct, cyPct, text, extraCls);
  }
 };

 const attEl = document.createElement('div');
 attEl.className = 'ch-fx-piece is-lifted';
 attEl.innerHTML = pieceSVG(anim.piece, rotA, '');
 attEl.style.transform = `translate3d(${fP.x}px,${fP.y}px,0) scale(1.08)`;
 layer.appendChild(attEl);

 const isBattleCapture = isAnyBattle && !!anim.captured;
 const isBattlePlusCapture = isPlus && !!anim.captured;
 const isRanged = isBattleCapture && (pType === 'Q' || pType === 'B') && !anim.enPassant;
 const totalMs = isBattlePlusCapture ? 2150 : (isBattleCapture ? 1420 : 440);

 if (!isBattleCapture) {
  // Enjoyable Smooth glide (~380ms) with knight hop, castling rook & promo ring
  if (anim.captured) {
   const defEl = document.createElement('div');
   defEl.className = 'ch-fx-piece';
   defEl.innerHTML = pieceSVG(anim.captured, rotD, '');
   defEl.style.transform = `translate3d(${cP.x}px,${cP.y}px,0) scale(1)`;
   defEl.style.transition = 'transform .32s ease-in, opacity .32s ease-in';
   layer.insertBefore(defEl, attEl);
   requestAnimationFrame(() => {
    defEl.style.transform = `translate3d(${cP.x}px,${cP.y}px,0) scale(.2) rotate(32deg)`;
    defEl.style.opacity = '0';
   });
  }
  if (anim.castleRook) {
   const rfV = chSquareToVisual(anim.castleRook.fr, anim.castleRook.fc, flip);
   const rtV = chSquareToVisual(anim.castleRook.tr, anim.castleRook.tc, flip);
   const rfP = fxPx(rfV), rtP = fxPx(rtV);
   const rkEl = document.createElement('div');
   rkEl.className = 'ch-fx-piece';
   rkEl.innerHTML = pieceSVG(anim.castleRook.piece, isTable && anim.castleRook.piece?.[0] === 'b', '');
   rkEl.style.transform = `translate3d(${rfP.x}px,${rfP.y}px,0)`;
   rkEl.style.transition = 'transform .38s cubic-bezier(.22,.85,.32,1)';
   layer.appendChild(rkEl);
   requestAnimationFrame(() => { rkEl.style.transform = `translate3d(${rtP.x}px,${rtP.y}px,0)`; });
  }
  const midX = (fP.x + tP.x) / 2;
  const midY = (fP.y + tP.y) / 2 - (pType === 'N' ? (isPlus ? 28 : 22) : (isPlus ? 10 : 7));
  if (isPlus) chSpawnGhost(layer, anim.piece, rotA, fP.x, fP.y);
  if (typeof attEl.animate === 'function') {
   attEl.animate([
    { transform: `translate3d(${fP.x}px,${fP.y}px,0) scale(1.06)` },
    { transform: `translate3d(${midX}px,${midY}px,0) scale(${pType === 'N' ? 1.26 : 1.13})`, offset: 0.5 },
    { transform: `translate3d(${tP.x}px,${tP.y}px,0) scale(1)` }
   ], { duration: isPlus ? 410 : 380, easing: 'cubic-bezier(.22,.85,.32,1)', fill: 'forwards' });
  } else {
   attEl.style.transition = 'transform .36s cubic-bezier(.22,.85,.32,1)';
   requestAnimationFrame(() => { attEl.style.transform = `translate3d(${tP.x}px,${tP.y}px,0) scale(1)`; });
  }
  chFxLater(() => {
   if (anim.promo) {
    attEl.innerHTML = pieceSVG(anim.piece[0] + anim.promo, rotA, '');
    chSpawnRing(layer, tCx, tCy, isPlus ? 'is-shock is-gold' : 'is-promo');
    chSpawnParticleBurst(layer, tCx, tCy, ['#fde047', '#fbbf24', '#fff'], isPlus ? 14 : 9, isPlus ? 42 : 30, isPlus);
   } else if (anim.castleRook) {
    chSpawnRing(layer, tCx, tCy, isPlus ? 'is-shock is-gold' : '');
   } else if (isPlus) {
    chSpawnRing(layer, tCx, tCy);
   }
  }, 310);
 } else if (!isBattlePlusCapture) {
  // ===== BATTLE (4 Phases, ~1.42s — relaxed & enjoyable) =====
  const defEl = document.createElement('div');
  defEl.className = 'ch-fx-piece';
  defEl.innerHTML = pieceSVG(anim.captured, rotD, '');
  defEl.style.transform = `translate3d(${cP.x}px,${cP.y}px,0) scale(1)`;
  layer.insertBefore(defEl, attEl);

  const dx = cP.x - fP.x, dy = cP.y - fP.y;
  const dist = Math.hypot(dx, dy) || 1;
  const stopDist = isRanged ? 0 : Math.min(dist * 0.68, Math.max(0, dist - (sqW / 8) * 0.45));
  const approachX = isRanged ? fP.x : (fP.x + (dx / dist) * stopDist);
  const approachY = isRanged ? fP.y : (fP.y + (dy / dist) * stopDist);

  // Phase 1: Charge (0..380ms)
  if (typeof attEl.animate === 'function') {
   attEl.animate([
    { transform: `translate3d(${fP.x}px,${fP.y}px,0) scale(1.06)` },
    { transform: `translate3d(${(fP.x + approachX) / 2}px,${(fP.y + approachY) / 2 - (pType === 'N' ? 28 : 12)}px,0) scale(1.26)` },
    { transform: `translate3d(${approachX}px,${approachY}px,0) scale(1.18)` }
   ], { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
  } else {
   attEl.style.transform = `translate3d(${approachX}px,${approachY}px,0) scale(1.18)`;
  }

  // Phase 2: Clash / Beam + Shake + Comic Word (380..760ms)
  chFxLater(() => {
   if (isRanged) {
    chSpawnBeamEx(layer, fCx, fCy, cCx, cCy, pType === 'Q' ? '#fde047' : '#38bdf8', false);
   } else if (typeof attEl.animate === 'function') {
    attEl.animate([
     { transform: `translate3d(${approachX}px,${approachY}px,0) scale(1.18)` },
     { transform: `translate3d(${cP.x - (dx / dist) * 4}px,${cP.y - (dy / dist) * 4}px,0) scale(1.28) rotate(${dx >= 0 ? 14 : -14}deg)` },
     { transform: `translate3d(${approachX}px,${approachY}px,0) scale(1.1)` }
    ], { duration: 340, easing: 'ease-out', fill: 'forwards' });
   }
   const bm = capMeta || chBattleMeta(pType, capType, !!anim.enPassant, false);
   if (bm.flash) {
    const fVar = pType === 'B' ? 'is-cyan' : (bm.tier === 'queen' || bm.tier === 'upset' ? 'is-gold' : 'is-fire');
    chSpawnFlash(layer, cCx, cCy, fVar);
   }
   if (bm.comboRing) {
    chSpawnRing(layer, cCx, cCy, bm.tier === 'upset' ? 'is-shock is-gold' : 'is-shock');
   }
   const clash = document.createElement('div');
   clash.className = bm.clashCls;
   clash.style.left = cCx + '%';
   clash.style.top = cCy + '%';
   clash.innerHTML = chClashSVG(pType);
   layer.appendChild(clash);

   frame.classList.remove('ch-shake-sm', 'ch-shake-lg', 'ch-shake-xl');
   if (bm.shake) {
    void frame.offsetWidth;
    frame.classList.add(bm.shake);
   }

   if (typeof defEl.animate === 'function') {
    defEl.animate([
     { transform: `translate3d(${cP.x}px,${cP.y}px,0) scale(1)`, filter: 'brightness(1)' },
     { transform: `translate3d(${cP.x + 7}px,${cP.y - 4}px,0) scale(1.14) rotate(14deg)`, filter: 'brightness(2.2) saturate(0)' },
     { transform: `translate3d(${cP.x - 6}px,${cP.y + 4}px,0) scale(.95) rotate(-14deg)`, filter: 'brightness(1.35)' }
    ], { duration: 360, easing: 'linear', fill: 'forwards' });
   }
   const pal = bm.tier === 'upset'
    ? ['#fde047', '#fb7185', '#38bdf8', '#fff']
    : (pType === 'B' ? ['#38bdf8', '#bae6fd', '#fff'] : (bm.tier === 'queen' ? ['#fde047', '#f59e0b', '#fb7185', '#fff'] : ['#fb923c', '#fde047', '#ef4444', '#fff']));
   chSpawnParticleBurst(layer, cCx, cCy, pal, bm.particles, bm.partDist, bm.partLg);
   spawnHudBadge(cCx, cCy - 5, bm.word, bm.badgeCls);
  }, 380);

  // Phase 3: K.O. spin-out + Phase 4: Victor claims square (760..1220ms)
  chFxLater(() => {
   const spin = (dx >= 0 ? 1 : -1) * 360;
   if (typeof defEl.animate === 'function') {
    defEl.animate([
     { transform: `translate3d(${cP.x}px,${cP.y}px,0) scale(.96) rotate(0deg)`, opacity: 1 },
     { transform: `translate3d(${cP.x + (dx >= 0 ? 22 : -22)}px,${cP.y - 20}px,0) scale(.18) rotate(${spin}deg)`, opacity: 0 }
    ], { duration: 420, easing: 'ease-in', fill: 'forwards' });
   } else {
    defEl.style.opacity = '0';
   }
   if (typeof attEl.animate === 'function') {
    attEl.animate([
     { transform: `translate3d(${approachX}px,${approachY}px,0) scale(1.1)` },
     { transform: `translate3d(${tP.x}px,${tP.y - 10}px,0) scale(1.2)` },
     { transform: `translate3d(${tP.x}px,${tP.y}px,0) scale(1)` }
    ], { duration: 440, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'forwards' });
   } else {
    attEl.style.transform = `translate3d(${tP.x}px,${tP.y}px,0) scale(1)`;
   }
  }, 760);

  if (anim.promo) {
   chFxLater(() => {
    attEl.innerHTML = pieceSVG(anim.piece[0] + anim.promo, rotA, '');
    chSpawnRing(layer, tCx, tCy, 'is-promo');
    spawnHudBadge(tCx, tCy - 7, '👑', 'is-promo');
   }, 1080);
  }
 } else {
  // ===== BATTLE+ (5 Cinematic Phases, ~2.15s — dramatic yet snappy!) =====
  const bpMeta = capMeta || chBattleMeta(pType, capType, !!anim.enPassant, true);
  if (bpMeta.dim) {
   const dimEl = document.createElement('div');
   dimEl.className = 'ch-fx-dim';
   dimEl.style.setProperty('--cx', cCx + '%');
   dimEl.style.setProperty('--cy', cCy + '%');
   dimEl.style.setProperty('--dur', '1.95s');
   layer.appendChild(dimEl);
  }

  const defEl = document.createElement('div');
  defEl.className = 'ch-fx-piece';
  defEl.innerHTML = pieceSVG(anim.captured, rotD, '');
  defEl.style.transform = `translate3d(${cP.x}px,${cP.y}px,0) scale(1)`;
  layer.appendChild(defEl);
  layer.appendChild(attEl);

  const dx = cP.x - fP.x, dy = cP.y - fP.y;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist, uy = dy / dist;
  const stopDist = isRanged ? 0 : Math.min(dist * 0.68, Math.max(0, dist - (sqW / 8) * 0.45));
  const approachX = isRanged ? fP.x : (fP.x + ux * stopDist);
  const approachY = isRanged ? fP.y : (fP.y + uy * stopDist);
  const flashVar = pType === 'B' ? 'is-cyan' : (pType === 'Q' || pType === 'K' ? 'is-gold' : 'is-fire');
  const ringVar = pType === 'B' ? 'is-shock is-cyan' : (pType === 'Q' || pType === 'K' ? 'is-shock is-gold' : 'is-shock');
  const pal = pType === 'B'
   ? ['#38bdf8', '#e0f2fe', '#a855f7', '#fff']
   : (pType === 'Q' || pType === 'K'
    ? ['#fde047', '#f59e0b', '#fb7185', '#fff']
    : ['#fb923c', '#fde047', '#ef4444', '#fff']);

  // Phase 0: Power-Up / Anticipation (0..320ms)
  chSpawnRing(layer, fCx, fCy, 'is-charge');
  if (typeof attEl.animate === 'function') {
   attEl.animate([
    { transform: `translate3d(${fP.x}px,${fP.y}px,0) scale(1.05)` },
    { transform: `translate3d(${fP.x - ux * 8}px,${fP.y - uy * 8 - 6}px,0) scale(1.26)` }
   ], { duration: 300, easing: 'ease-out', fill: 'forwards' });
  }

  // Phase 1: Charge with ghost afterimages (300..660ms)
  chFxLater(() => {
   if (!isRanged && bpMeta.ghosts > 0) {
    chSpawnGhost(layer, anim.piece, rotA, fP.x, fP.y);
    if (bpMeta.ghosts >= 2) chFxLater(() => chSpawnGhost(layer, anim.piece, rotA, (fP.x + approachX) / 2, (fP.y + approachY) / 2 - 12), 110);
   }
   if (typeof attEl.animate === 'function') {
    attEl.animate([
     { transform: `translate3d(${fP.x - ux * 8}px,${fP.y - uy * 8 - 6}px,0) scale(1.26)` },
     { transform: `translate3d(${(fP.x + approachX) / 2}px,${(fP.y + approachY) / 2 - (pType === 'N' ? 38 : 16)}px,0) scale(${pType === 'N' ? 1.42 : 1.3})` },
     { transform: `translate3d(${approachX}px,${approachY}px,0) scale(1.24)` }
    ], { duration: 360, easing: 'cubic-bezier(.22,.82,.26,1)', fill: 'forwards' });
   } else {
    attEl.style.transform = `translate3d(${approachX}px,${approachY}px,0) scale(1.24)`;
   }
  }, 300);

  // Phase 2: Impact Hit-Stop, scaled Flash, Beam/Clash, Shockwave & Combo (660..1200ms)
  chFxLater(() => {
   if (bpMeta.flash) chSpawnFlash(layer, cCx, cCy, bpMeta.tier === 'upset' ? 'is-gold' : flashVar);
   chSpawnRing(layer, cCx, cCy, bpMeta.comboRing ? ringVar : '');
   if (isRanged) {
    const beamCol = pType === 'Q' ? '#fde047' : '#38bdf8';
    chSpawnBeamEx(layer, fCx, fCy, cCx, cCy, beamCol, bpMeta.tier !== 'pawn');
    if (bpMeta.comboRing && pType === 'B') chFxLater(() => chSpawnBeamEx(layer, fCx, fCy + 2, cCx, cCy - 2, '#c084fc', false), 140);
    if (bpMeta.comboRing && pType === 'Q') chFxLater(() => chSpawnBeamEx(layer, fCx, fCy - 2, cCx, cCy + 2, '#fb7185', false), 150);
   } else if (typeof attEl.animate === 'function') {
    attEl.animate([
     { transform: `translate3d(${approachX}px,${approachY}px,0) scale(1.24)` },
     { transform: `translate3d(${cP.x - ux * 3}px,${cP.y - uy * 3}px,0) scale(1.38) rotate(${dx >= 0 ? 18 : -18}deg)` },
     { transform: `translate3d(${approachX}px,${approachY}px,0) scale(1.16)` }
    ], { duration: 280, easing: 'ease-out', fill: 'forwards' });
   }
   const clash = document.createElement('div');
   clash.className = bpMeta.clashCls;
   clash.style.left = cCx + '%';
   clash.style.top = cCy + '%';
   clash.innerHTML = chClashSVG(pType);
   layer.appendChild(clash);

   frame.classList.remove('ch-shake-sm', 'ch-shake-lg', 'ch-shake-xl');
   if (bpMeta.shake) {
    void frame.offsetWidth;
    frame.classList.add(bpMeta.shake);
   }

   if (typeof defEl.animate === 'function') {
    defEl.animate([
     { transform: `translate3d(${cP.x}px,${cP.y}px,0) scale(1)`, filter: 'brightness(1)' },
     { transform: `translate3d(${cP.x + 10}px,${cP.y - 6}px,0) scale(1.22) rotate(16deg)`, filter: 'brightness(2.8) saturate(0)' },
     { transform: `translate3d(${cP.x - 9}px,${cP.y + 5}px,0) scale(.92) rotate(-18deg)`, filter: 'brightness(1.8)' },
     { transform: `translate3d(${cP.x + 6}px,${cP.y - 3}px,0) scale(1.04) rotate(8deg)`, filter: 'brightness(2.1)' }
    ], { duration: 500, easing: 'linear', fill: 'forwards' });
   }
   const bpPal = bpMeta.tier === 'upset' ? ['#fde047', '#fb7185', '#38bdf8', '#fff'] : pal;
   chSpawnParticleBurst(layer, cCx, cCy, bpPal, bpMeta.particles, bpMeta.partDist, bpMeta.partLg);
   spawnHudBadge(cCx, cCy - 6, bpMeta.word, bpMeta.badgeCls);

   // Secondary combo shockwave beat only for heavy / epic captures
   if (bpMeta.comboRing) {
    chFxLater(() => {
     chSpawnRing(layer, cCx, cCy, 'is-shock');
     chSpawnParticleBurst(layer, cCx, cCy, bpPal, 8, 36, false);
    }, 220);
   }
  }, 660);

  // Phase 3: Dramatic K.O. spin-out + Phase 4: Victor claims square (1200..1950ms)
  chFxLater(() => {
   const spin = (dx >= 0 ? 1 : -1) * 540;
   if (typeof defEl.animate === 'function') {
    defEl.animate([
     { transform: `translate3d(${cP.x}px,${cP.y}px,0) scale(1) rotate(0deg)`, opacity: 1 },
     { transform: `translate3d(${cP.x + (dx >= 0 ? 32 : -32)}px,${cP.y - 28}px,0) scale(.12) rotate(${spin}deg)`, opacity: 0 }
    ], { duration: 520, easing: 'ease-in', fill: 'forwards' });
   } else {
    defEl.style.opacity = '0';
   }
   chFxLater(() => {
    if (typeof attEl.animate === 'function') {
     attEl.animate([
      { transform: `translate3d(${approachX}px,${approachY}px,0) scale(1.16)` },
      { transform: `translate3d(${tP.x}px,${tP.y - 14}px,0) scale(1.28)` },
      { transform: `translate3d(${tP.x}px,${tP.y}px,0) scale(1)` }
     ], { duration: 480, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'forwards' });
    } else {
     attEl.style.transform = `translate3d(${tP.x}px,${tP.y}px,0) scale(1)`;
    }
   }, 160);
  }, 1200);

  // Landing shockwave / promotion reveal
  chFxLater(() => {
   if (anim.promo) {
    attEl.innerHTML = pieceSVG(anim.piece[0] + anim.promo, rotA, '');
    chSpawnRing(layer, tCx, tCy, 'is-shock is-gold');
    chSpawnParticleBurst(layer, tCx, tCy, ['#fde047', '#fbbf24', '#fff'], 14, 46, true);
    spawnHudBadge(tCx, tCy - 8, '👑', 'is-promo');
   } else {
    chSpawnRing(layer, tCx, tCy, 'is-gold');
   }
  }, 1680);
 }

 if (anim.isCheck || anim.isMate) {
  const kPos = findKing(g.board, g.turn);
  if (kPos) {
   const kV = chSquareToVisual(kPos.r, kPos.c, flip);
   const kCx = (kV.vc + 0.5) * 12.5, kCy = (kV.vr + 0.5) * 12.5;
   const checkDelay = isBattlePlusCapture ? 1680 : (isBattleCapture ? 1120 : 320);
   chFxLater(() => {
    chSpawnRing(layer, kCx, kCy, isPlus ? 'is-shock is-check' : 'is-check');
    spawnHudBadge(kCx, kCy - 6, anim.isMate ? chBattleWord('MATT!', 'MATE!') : chBattleWord('SCHACH!', 'CHECK!'), anim.isMate ? 'is-mate' : 'is-check');
   }, checkDelay);
  }
 }

 chFxLater(() => {
  chClearFX();
 }, totalMs + (anim.isCheck || anim.isMate ? 420 : 80));
}
function chStyleSummaryText() {
 const bName = (CH_BOARD_THEMES.find(t => t.id === boardTheme) || CH_BOARD_THEMES[0]).name();
 const pName = (CH_PIECE_SETS.find(p => p.id === pieceSet) || CH_PIECE_SETS[0]).name();
 const vName = viewMode === 'tilt' ? L('3D', '3D', '3D') : '';
 const aName = animMode === 'battleplus' ? '💥 Battle+' : (animMode === 'battle' ? '⚔️ Battle' : L('Flüssig', 'Smooth', 'Fletend'));
 return `${bName} · ${pName}${vName ? ' · ' + vName : ''} · ${aName}`;
}

function chRunStyleDemoBattle(demoMode = null) {
 if (!styleDlg) return;
 const prev = styleDlg.querySelector('#ch-style-preview');
 const grid = prev?.querySelector('.ch-style-preview-grid');
 if (!prev || !grid) return;
 chClearDemoFX();
 const isPlus = (demoMode || (animMode === 'battleplus' ? 'battleplus' : 'battle')) === 'battleplus';
 const fighters = [
  { p: 'wN', d: 'bP', ranged: false, pal: ['#fb923c', '#fde047', '#fff'] },
  { p: 'wB', d: 'bN', ranged: true,  pal: ['#38bdf8', '#bae6fd', '#c084fc', '#fff'] },
  { p: 'wQ', d: 'bR', ranged: true,  pal: ['#fde047', '#f59e0b', '#fb7185', '#fff'] },
  { p: 'wP', d: 'bQ', ranged: false, pal: ['#fde047', '#fb7185', '#38bdf8', '#fff'] }
 ];
 const pick = fighters[chDemoCycle % fighters.length];
 chDemoCycle++;
 const pType = pick.p[1];
 const dType = pick.d[1];
 const dm = chBattleMeta(pType, dType, false, isPlus);
 chPlaySfx(isPlus ? 'battleplus' : 'battle', pType, dm.sfxTier);

 const layer = document.createElement('div');
 layer.className = 'ch-fx-layer';
 prev.appendChild(layer);
 if (isPlus && dm.dim) {
  const dim = document.createElement('div');
  dim.className = 'ch-fx-dim';
  dim.style.setProperty('--cx', '87.5%');
  dim.style.setProperty('--cy', '75%');
  dim.style.setProperty('--dur', '1.9s');
  layer.appendChild(dim);
 }

 const w = prev.clientWidth || 280;
 const h = prev.clientHeight || 140;
 const fX = 0, fY = h * 0.5, tX = w * 0.75, tY = h * 0.5;
 const midX = pick.ranged ? fX : w * 0.56;

 const def = document.createElement('div');
 def.className = 'ch-fx-piece';
 def.innerHTML = pieceSVG(pick.d, false, '');
 def.style.transform = `translate3d(${tX}px,${tY}px,0)`;
 layer.appendChild(def);

 const att = document.createElement('div');
 att.className = 'ch-fx-piece is-lifted';
 att.innerHTML = pieceSVG(pick.p, false, '');
 att.style.transform = `translate3d(${fX}px,${fY}px,0)`;
 layer.appendChild(att);

 if (!isPlus) {
  if (typeof att.animate === 'function') {
   att.animate([
    { transform: `translate3d(${fX}px,${fY}px,0) scale(1.05)` },
    { transform: `translate3d(${midX}px,${fY - 10}px,0) scale(1.24)` }
   ], { duration: 360, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
  }
  chDemoLater(() => {
   if (!layer.isConnected) return;
   if (pick.ranged) chSpawnBeamEx(layer, 12.5, 75, 87.5, 75, pType === 'Q' ? '#fde047' : '#38bdf8', false);
   const clash = document.createElement('div');
   if (dm.flash) chSpawnFlash(layer, 87.5, 75, dm.tier === 'upset' ? 'is-gold' : 'is-fire');
   if (dm.comboRing) chSpawnRing(layer, 87.5, 75, 'is-shock is-gold');
   clash.className = dm.clashCls;
   clash.style.left = '87.5%'; clash.style.top = '75%';
   clash.innerHTML = chClashSVG(pType);
   layer.appendChild(clash);
   if (dm.shake) prev.classList.add(dm.shake);
   chSpawnParticleBurst(layer, 87.5, 75, pick.pal, dm.particles, Math.round(dm.partDist * 0.8), dm.partLg);
   chSpawnBadge(layer, 74, 34, dm.word, dm.badgeCls);
   if (typeof def.animate === 'function') {
    def.animate([
     { transform: `translate3d(${tX}px,${tY}px,0) scale(1)`, opacity: 1 },
     { transform: `translate3d(${tX + 14}px,${tY - 14}px,0) scale(.18) rotate(320deg)`, opacity: 0 }
    ], { duration: 420, easing: 'ease-in', fill: 'forwards' });
   }
  }, 360);
  chDemoLater(() => {
   if (!layer.isConnected) return;
   if (typeof att.animate === 'function') {
    att.animate([
     { transform: `translate3d(${midX}px,${fY - 10}px,0) scale(1.24)` },
     { transform: `translate3d(${tX}px,${tY}px,0) scale(1)` }
    ], { duration: 400, easing: 'ease-out', fill: 'forwards' });
   }
  }, 760);
  chDemoLater(() => { chClearDemoFX(); }, 1440);
 } else {
  // Battle+ preview (~2.05s)
  chSpawnRing(layer, 12.5, 75, 'is-charge');
  if (typeof att.animate === 'function') {
   att.animate([
    { transform: `translate3d(${fX}px,${fY}px,0) scale(1.05)` },
    { transform: `translate3d(${fX}px,${fY - 6}px,0) scale(1.26)` }
   ], { duration: 280, easing: 'ease-out', fill: 'forwards' });
  }
  chDemoLater(() => {
   if (!layer.isConnected) return;
   if (!pick.ranged && dm.ghosts > 0) chSpawnGhost(layer, pick.p, false, fX, fY);
   if (typeof att.animate === 'function') {
    att.animate([
     { transform: `translate3d(${fX}px,${fY - 6}px,0) scale(1.26)` },
     { transform: `translate3d(${midX}px,${fY - 16}px,0) scale(1.34)` }
    ], { duration: 340, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
   }
  }, 280);
  chDemoLater(() => {
   if (!layer.isConnected) return;
   const flashVar = pType === 'B' ? 'is-cyan' : (pType === 'Q' ? 'is-gold' : 'is-fire');
   const ringVar = pType === 'B' ? 'is-shock is-cyan' : (pType === 'Q' ? 'is-shock is-gold' : 'is-shock');
   if (dm.flash) chSpawnFlash(layer, 87.5, 75, dm.tier === 'upset' ? 'is-gold' : flashVar);
   chSpawnRing(layer, 87.5, 75, dm.comboRing ? ringVar : '');
   if (pick.ranged) {
    chSpawnBeamEx(layer, 12.5, 75, 87.5, 75, pType === 'Q' ? '#fde047' : '#38bdf8', dm.tier !== 'pawn');
    if (dm.comboRing) chDemoLater(() => { if (layer.isConnected) chSpawnBeamEx(layer, 12.5, 72, 87.5, 78, pType === 'Q' ? '#fb7185' : '#c084fc', false); }, 140);
   }
   const clash = document.createElement('div');
   clash.className = dm.clashCls;
   clash.style.left = '87.5%'; clash.style.top = '75%';
   clash.innerHTML = chClashSVG(pType);
   layer.appendChild(clash);
   if (dm.shake) prev.classList.add(dm.shake);
   chSpawnParticleBurst(layer, 87.5, 75, pick.pal, dm.particles, Math.round(dm.partDist * 0.8), dm.partLg);
   chSpawnBadge(layer, 72, 28, dm.word, dm.badgeCls);
   if (typeof def.animate === 'function') {
    def.animate([
     { transform: `translate3d(${tX}px,${tY}px,0) scale(1)`, filter: 'brightness(1)' },
     { transform: `translate3d(${tX + 8}px,${tY - 5}px,0) scale(1.22) rotate(14deg)`, filter: 'brightness(2.6) saturate(0)' },
     { transform: `translate3d(${tX - 6}px,${tY + 4}px,0) scale(.94) rotate(-14deg)`, filter: 'brightness(1.8)' }
    ], { duration: 480, easing: 'linear', fill: 'forwards' });
   }
   if (dm.comboRing) chDemoLater(() => { if (layer.isConnected) chSpawnRing(layer, 87.5, 75, 'is-shock'); }, 220);
  }, 620);
  chDemoLater(() => {
   if (!layer.isConnected) return;
   if (typeof def.animate === 'function') {
    def.animate([
     { transform: `translate3d(${tX}px,${tY}px,0) scale(.96) rotate(0deg)`, opacity: 1 },
     { transform: `translate3d(${tX + 24}px,${tY - 22}px,0) scale(.12) rotate(500deg)`, opacity: 0 }
    ], { duration: 480, easing: 'ease-in', fill: 'forwards' });
   }
   chDemoLater(() => {
    if (!layer.isConnected) return;
    if (typeof att.animate === 'function') {
     att.animate([
      { transform: `translate3d(${midX}px,${fY - 16}px,0) scale(1.34)` },
      { transform: `translate3d(${tX}px,${tY}px,0) scale(1)` }
     ], { duration: 440, easing: 'ease-out', fill: 'forwards' });
    }
   }, 140);
  }, 1120);
  chDemoLater(() => { chClearDemoFX(); }, 2120);
 }
}
function chRenderStyleModal() {
 if (!styleDlg) return;
 const box = document.getElementById('ch-style-content');
 const titleEl = document.getElementById('ch-style-title');
 const closeBtn = document.getElementById('ch-style-close');
 if (titleEl) titleEl.textContent = '🎨 ' + L('Optik & Battle-Modus', 'Look & Battle Mode', 'Optik & Battle-Modus');
 if (closeBtn) closeBtn.textContent = '✕';
 if (!box) return;

 const previewPieces = ['bK', 'bQ', 'bR', 'bN', 'wP', 'wB', 'wN', 'wK'];
 const previewCells = previewPieces.map((pc, i) => {
  const r = Math.floor(i / 4), c = i % 4;
  return `<div class="ch-style-preview-sq ${(r + c) % 2 === 0 ? 'light' : 'dark'}">${pieceSVG(pc, false, '')}</div>`;
 }).join('');

 const boardBtns = CH_BOARD_THEMES.map(bt =>
  `<button type="button" class="ch-style-card${boardTheme === bt.id ? ' is-active' : ''}" data-ch-style="board" data-val="${bt.id}">`
  + `<span class="ch-swatch"><span class="ch-sw-l" style="background:${bt.swL}"></span><span class="ch-sw-d" style="background:${bt.swD}"></span></span>`
  + `<span>${esc(bt.name())}</span></button>`
 ).join('');

 const pieceBtns = CH_PIECE_SETS.map(ps =>
  `<button type="button" class="ch-piece-card${pieceSet === ps.id ? ' is-active' : ''}" data-ch-style="pieces" data-val="${ps.id}">`
  + `<span class="ch-piece-card-icons">${pieceSVG('wN', false, '', ps.id)}${pieceSVG('bQ', false, '', ps.id)}</span>`
  + `<span style="min-width:0"><strong>${esc(ps.name())}</strong><br><span style="font-size:10.5px;opacity:.82">${esc(ps.desc())}</span></span></button>`
 ).join('');

 const reducedNote = chReducedMotion()
  ? `<p class="ch-style-note" style="color:#fde68a">ℹ️ ${esc(L('Bewegungen reduzieren aktiv – Effekte aus.', 'Reduced motion active — effects off.', 'Bewegen minnern an – Effekten ut.'))}</p>`
  : '';

 box.innerHTML = `<div id="ch-style-preview" class="ch-style-preview" data-ch-board="${boardTheme}" data-ch-view="${viewMode}"><div class="ch-style-preview-grid">${previewCells}</div></div>`
  + `<div class="ch-demo-row"><button type="button" class="ch-primary" data-ch-style="demo-battle" style="min-height:36px;padding:5px 14px;font-size:12.5px">${animMode === 'battleplus' ? '💥 ' + esc(L('Battle+-Vorschau abspielen', 'Play Battle+ preview', 'Battle+-Vörschau afspölen')) : '⚔️ ' + esc(L('Kampf-Vorschau abspielen', 'Play battle preview', 'Kampf-Vörschau afspölen'))}</button></div>`
  + `<h3>${esc(L('Brett-Optik', 'Board style', 'Brett-Optik'))}</h3>`
  + `<div class="ch-theme-grid">${boardBtns}</div>`
  + `<h3>${esc(L('Figuren-Stil', 'Piece set', 'Figuren-Stil'))}</h3>`
  + `<div class="ch-piece-grid">${pieceBtns}</div>`
  + `<h3>${esc(L('Perspektive', 'Perspective', 'Perspektiv'))}</h3>`
  + `<div class="ch-view-grid">`
  + `<button type="button" class="${viewMode === 'flat' ? 'is-active' : ''}" data-ch-style="view" data-val="flat">${esc(L('2D', '2D', '2D'))}</button>`
  + `<button type="button" class="${viewMode === 'tilt' ? 'is-active' : ''}" data-ch-style="view" data-val="tilt">${esc(L('3D-Tisch', '3D Table', '3D-Disch'))}</button>`
  + `</div>`
  + `<h3>${esc(L('Animationen & Battle-Modus', 'Animations & Battle Mode', 'Animationen & Battle-Modus'))}</h3>`
  + `<div class="ch-anim-grid">`
  + `<button type="button" class="${animMode === 'smooth' ? 'is-active' : ''}" data-ch-style="anim" data-val="smooth">${esc(L('Flüssig', 'Smooth', 'Fletend'))}</button>`
  + `<button type="button" class="${animMode === 'battle' ? 'is-active' : ''}" data-ch-style="anim" data-val="battle">⚔️ Battle</button>`
  + `<button type="button" class="${animMode === 'battleplus' ? 'is-active' : ''}" data-ch-style="anim" data-val="battleplus">💥 Battle+</button>`
  + `</div>`
  + `<p class="ch-style-note">${esc(animMode === 'battleplus'
   ? L('Battle+ (~2,1 s): Aufladung, Spotlight, Doppel-Schockwelle & kräftiger Sound – skaliert nach Figurenwert (inkl. Coup).', 'Battle+ (~2.1s): charge, spotlight, double shockwave & punchy sound — scaled by piece value (incl. upset).', 'Battle+ (~2,1 s): Opladen, Spotlight, Dubbel-Schockwell & starker Sound – na Figurenweert.')
   : (animMode === 'battle'
    ? L('Battle (~1,4 s): Mini-Kämpfe beim Schlagen mit Wertung, Wackeln & Sound – skaliert nach Figurenwert.', 'Battle (~1.4s): capture clashes with labels, shake & sound — scaled by piece value.', 'Battle (~1,4 s): Mini-Kämpf bi’t Slahn mit Wertung, Wackeln & Sound – na Figurenweert.')
    : L('Flüssig (Standard): ruhiges Gleiten mit Bogensprung beim Springer & dezentem Sound.', 'Smooth (default): calm glide with a knight hop & subtle sound.', 'Fletend (Standard): ruhig Glieden mit Bagensprung bi’n Springer & sachtem Sound.')))}</p>`
  + reducedNote
  + `<div class="ch-style-footer"><span class="ch-style-saved">✓ ${esc(L('Sofort gespeichert', 'Saved automatically', 'Foorts spiekert'))}</span>`
  + `<button type="button" class="ch-primary" data-ch-style="done">✓ ${esc(L('Fertig', 'Done', 'Klaar'))}</button></div>`;
}

function chOpenStyleModal() {
 if (!styleDlg) return;
 styleFocus = document.activeElement;
 chRenderStyleModal();
 if (!styleDlg.open) styleDlg.showModal();
}
function chCloseStyleModal() {
 if (styleDlg?.open) styleDlg.close();
}

function chLeave(mode = 'hide') {
 const toSetup = mode === 'setup' || mode === 'force-setup';
 if (g && g.mode !== 'tutorial' && g.status === 'playing' && mode !== 'force' && mode !== 'force-setup') {
  window.pgConfirm(
   L('Möchtest du die laufende Partie wirklich verlassen?', 'Do you really want to leave the current match?', 'Wullt du de lopen Partie würklich verlaten?'),
   () => chLeave(toSetup ? 'force-setup' : 'force')
  );
  return false;
 }
 chClearFX(); chPendingAnim = null;
 chClearAiTimer();
 chStopCelebration();
 g = null; selectedSq = null; legalTargets = []; pendingPromo = null; csvFeedback = '';
 if (chOnline && (!toSetup || chMode === 'online')) { chNotifyLeave(); chResetOnline(true); }
 if (toSetup) {
  if (chMode === 'tutorial') chMode = 'learn-menu';
  chRender();
  window.CollectionNav?.sync();
  return true;
 }
 app.hidden = true;
 menu.inert = false;
 window.CollectionNav?.sync();
 if (previousFocus?.isConnected) previousFocus.focus();
 return true;
}

window.openSchach = (mode = 'online') => {
 chClearFX(); chPendingAnim = null;
 chClearAiTimer();
 chStopCelebration();
 chMode = mode === 'local' ? 'local' : (mode === 'tutorial' ? 'learn-menu' : 'online');
 g = null; selectedSq = null; legalTargets = []; pendingPromo = null; csvFeedback = '';
 coachHintMove = null; coachFeedback = null; coachBusy = false;
 if (chMode === 'online') chResetOnline(true);
 previousFocus = document.activeElement;
 app.hidden = false;
 menu.inert = true;
 chRender();
 window.CollectionNav?.sync();
};

window.openSchachRules = () => {
 rulesFocus = document.activeElement;
 chRenderRules();
 if (!rules.open) rules.showModal();
};

window.CollectionGameNav ??= {};
window.CollectionGameNav.ch = {
 within() { if (styleDlg?.open) { chCloseStyleModal(); return true; } return false; },
 leave: chLeave,
 open(view) { if (view === 'rules') window.openSchachRules(); else window.openSchach(); }
};

document.getElementById('ch-exit').onclick = () => {const active = (g && g.mode !== 'tutorial' && g.status === 'playing') || (chOnline && (chOnline.view === 'host-wait' || chOnline.view === 'guest-wait'));if (active && typeof window.pgConfirm === 'function') {window.pgConfirm(L('Schach-Lobby/Partie verlassen?', 'Leave Chess lobby/game?', 'Schach-Lobby/Partie verlaten?'), () => chLeave('force'));return;}chLeave('force');};
document.getElementById('ch-rules-button').onclick = window.openSchachRules;
document.getElementById('ch-rules-close').onclick = () => rules.close();
rules.addEventListener('close', () => {
 if (rulesFocus?.isConnected) rulesFocus.focus();
 else document.getElementById('ch-rules-button')?.focus();
});

document.getElementById('ch-style-close')?.addEventListener('click', chCloseStyleModal);
styleDlg?.addEventListener('click', e => {
 if (e.target === e.currentTarget) { chCloseStyleModal(); return; }
 const btn = e.target.closest?.('button[data-ch-style]');
 if (!btn) return;
 const kind = btn.dataset.chStyle;
 const val = btn.dataset.val;
 if (kind === 'board' && CH_BOARD_THEMES.some(t => t.id === val)) {
  boardTheme = val; saveCfg(); chRenderStyleModal(); if (!app.hidden) chRender();
 } else if (kind === 'pieces' && CH_PIECE_SETS.some(p => p.id === val)) {
  pieceSet = val; saveCfg(); chRenderStyleModal(); if (!app.hidden) chRender();
 } else if (kind === 'view' && CH_VIEW_MODES.includes(val)) {
  viewMode = val; saveCfg(); chRenderStyleModal(); if (!app.hidden) chRender();
 } else if (kind === 'anim' && CH_ANIM_MODES.includes(val)) {
  animMode = val; saveCfg(); chRenderStyleModal(); if (!app.hidden) chRender();
  if (val === 'battle' || val === 'battleplus') chRunStyleDemoBattle(val);
 } else if (kind === 'demo-battle') {
  chRunStyleDemoBattle();
 } else if (kind === 'done') {
  chCloseStyleModal();
 }
});
styleDlg?.addEventListener('close', () => {
 chClearDemoFX();
 if (styleFocus?.isConnected) styleFocus.focus();
 styleFocus = null;
});
document.addEventListener('visibilitychange', () => {
 if (document.hidden) { chClearFX(); chClearDemoFX(); chStopCelebration(); }
 else if (!app.hidden && chIsAiTurn() && !aiThinking && !aiTimer) { chScheduleAiMove(); }
});
window.addEventListener('pagehide', () => {
 chClearFX(); chClearDemoFX();
 if (chAudioCtx) { try { chAudioCtx.close().catch(() => {}); } catch (_) {} chAudioCtx = null; }
});


window.addEventListener('collection-languagechange', () => {
 if (!app.hidden) chRender();
 if (rules.open) chRenderRules();
 if (styleDlg?.open) chRenderStyleModal();
});

setInterval(() => {
 if (app.hidden || !g || g.mode === 'tutorial' || g.status !== 'playing' || !g.timeBaseSec || !g.clocks) return;
 if (g.mode !== 'online' && document.querySelector('dialog[open]')) return;
 const col = g.turn;
 if (typeof g.clocks[col] !== 'number') return;
 g.clocks[col] = Math.max(0, g.clocks[col] - 1);
 const rem = g.clocks[col];
 out.querySelectorAll(`[data-ch-clock="${col}"]`).forEach(el => {
  el.textContent = '⏱ ' + chFormatClock(rem);
  el.classList.toggle('low', rem <= 30);
 });
 if (rem <= 0) {
  if (g.mode === 'online' && !chOnline?.isHost) return; // host is authoritative
  chClearAiTimer();
  g.status = 'timeout';
  g.winner = col === 'w' ? 'b' : 'w';
  g.drawOffer = null;
  chCelebrateWin();
  if (g.mode === 'online' && chOnline?.isHost) chBroadcastState();
  chRender();
 }
}, 1000);

window.addEventListener('beforeunload', e => {
 if (g && g.mode !== 'tutorial' && g.status === 'playing' && !window.partygamesExitApproved && !window.partygamesUpdateApproved) { e.preventDefault(); e.returnValue = ''; }
});

})();
