(() => {
'use strict';

// ============================================================================
// Partygames Backgammon Tutorial (6 interactive beginner lessons, DE / EN / PD)
// ============================================================================
const LESSONS = [
 {
  id: 'bg-move',
  points: [0,0,0,0,0,0, 0,0,0,0,0,0, 2,0,0,0,0,0, 0,0,0,0,0,0],
  bar: { w: 0, b: 0 },
  off: { w: 13, b: 15 },
  dice: [4],
  hintFrom: 12,
  hintTo: 8,
  title: { de: '1. Grundbewegung', en: '1. Basic Movement', pd: '1. Grundbewegung' },
  desc: {
   de: 'Deine weißen Steine ziehen gegen den Uhrzeigersinn in Richtung Punkt 1 (unten rechts). Du hast eine 4 gewürfelt – ziehe einen Stein von Punkt 13 vier Felder weiter auf Punkt 9!',
   en: 'Your white checkers move counter-clockwise toward point 1 (bottom right). You rolled a 4 — move one checker from point 13 four steps to point 9!',
   pd: 'Diene witten Stenen teiht gegen den Klockenwieser na Punkt 1 (ünnen rechts). Du hest eene 4 wörpelt – teeh eenen Steen vun Punkt 13 veer Feller wieter up Punkt 9!'
  },
  hint: {
   de: 'Tippe auf den Stapel auf Punkt 13 (oben links) und dann auf das markierte Zielfeld Punkt 9.',
   en: 'Tap the stack on point 13 (top left) and then tap the highlighted point 9.',
   pd: 'Tipp up den Stapel up Punkt 13 (baven links) un denn up dat markeerte Teelfeld Punkt 9.'
  },
  success: {
   de: 'Genau richtig! Beide Spieler ziehen in entgegengesetzte Richtungen über die 24 Punkte.',
   en: 'Spot on! Both players move in opposite directions across the 24 points.',
   pd: 'Genau richtig! Beide Spelers teiht in gegenöverliggende Richtungen över de 24 Punkte.'
  }
 },
 {
  id: 'bg-hit',
  points: [0,0,0,0,0,2, 0,-1,0,0,0,0, 2,0,0,0,0,0, 0,0,0,0,0,0],
  bar: { w: 0, b: 0 },
  off: { w: 11, b: 14 },
  dice: [5],
  hintFrom: 12,
  hintTo: 7,
  title: { de: '2. Einen Stein schlagen', en: '2. Hitting a Blot', pd: '2. Eenen Steen slahn' },
  desc: {
   de: 'Ein einzelner gegnerischer Stein heißt „Blot“ und ist verwundbar. Schlage mit der 5 den einzelnen schwarzen Stein auf Punkt 8, um ihn auf die Bar in der Mitte zu schicken!',
   en: 'A single opposing checker is called a “blot” and can be hit. Use your 5 to hit the lone black checker on point 8 and send it to the bar!',
   pd: 'Een eenzelnen gegnerschen Steen heet „Blot“ un kann slahn warrn. Slah mit de 5 den eenzelnen swatten Steen up Punkt 8, üm em up de Bar in de Midd to schicken!'
  },
  hint: {
   de: 'Tippe auf Punkt 13 und ziehe 5 Felder weiter direkt auf den schwarzen Stein auf Punkt 8.',
   en: 'Tap point 13 and move 5 steps directly onto the black checker on point 8.',
   pd: 'Tipp up Punkt 13 un teeh 5 Feller wieter direkt up den swatten Steen up Punkt 8.'
  },
  success: {
   de: 'Volltreffer! Der geschlagene Stein liegt jetzt auf der Bar und muss ganz von vorn wieder einsteigen.',
   en: 'Direct hit! The black checker is now on the bar and must re-enter from the far end.',
   pd: 'Vulltreffer! De slagene Steen liggt nu up de Bar un mutt ganz vun vörn wedder instiegen.'
  }
 },
 {
  id: 'bg-bar',
  points: [0,0,0,0,0,2, 0,0,0,0,0,0, 0,0,0,0,0,0, 0,0,0,-2,0,-2],
  bar: { w: 1, b: 0 },
  off: { w: 12, b: 11 },
  dice: [2],
  hintFrom: 'bar',
  hintTo: 22,
  title: { de: '3. Von der Bar einsteigen', en: '3. Entering from the Bar', pd: '3. Vun de Bar instiegen' },
  desc: {
   de: 'Solange ein eigener Stein auf der Bar liegt, musst du ihn zuerst wieder im gegnerischen Heimfeld (Punkte 19–24) ins Spiel bringen. Steige mit der 2 auf Punkt 23 ein!',
   en: 'Whenever you have a checker on the bar, you must enter it into the opponent’s home board (points 19–24) before moving anything else. Enter on point 23 with your 2!',
   pd: 'Solang een egen Steen up de Bar liggt, musst du em toeerst wedder in’t gegnersche Heimfeld (Punkte 19–24) bringen. Stieg mit de 2 up Punkt 23 in!'
  },
  hint: {
   de: 'Tippe zuerst auf die Bar in der Mitte (dein weißer Stein) und dann auf das freie Feld Punkt 23.',
   en: 'Tap the bar in the center (your white checker) and then tap the open point 23.',
   pd: 'Tipp toeerst up de Bar in de Midd (dien witten Steen) un denn up dat freeje Feld Punkt 23.'
  },
  success: {
   de: 'Super! Punkte mit 2 oder mehr gegnerischen Steinen (wie 22 und 24) sind blockiert – auf freie Punkte darfst du einsteigen.',
   en: 'Great! Points with 2+ opposing checkers (like 22 and 24) are blocked — open points let you re-enter.',
   pd: 'Super! Punkte mit 2 oder mehr gegnersche Stenen (as 22 un 24) sünd blockeert – up freeje Punkte dröffst du instiegen.'
  }
 },
 {
  id: 'bg-point',
  points: [0,0,0,0,1,2, 0,2,0,0,0,0, 0,0,0,0,0,0, 0,0,0,0,0,0],
  bar: { w: 0, b: 0 },
  off: { w: 10, b: 15 },
  dice: [3],
  hintFrom: 7,
  hintTo: 4,
  title: { de: '4. Sicheren Punkt bauen', en: '4. Making a Safe Point', pd: '4. Sekeren Punkt buen' },
  desc: {
   de: 'Ein einzelner Stein auf Punkt 5 könnte geschlagen werden. Ziehe mit der 3 einen zweiten Stein von Punkt 8 auf Punkt 5, um einen sicheren Punkt zu bauen!',
   en: 'Your lone checker on point 5 is vulnerable. Use your 3 to move a second checker from point 8 onto point 5 to make a safe point!',
   pd: 'Een eenzelnen Steen up Punkt 5 kann slahn warrn. Teeh mit de 3 eenen tweeten Steen vun Punkt 8 up Punkt 5, üm eenen sekeren Punkt to buen!'
  },
  hint: {
   de: 'Tippe auf Punkt 8 und setze den Stein auf Punkt 5 zu deinem anderen Stein.',
   en: 'Tap point 8 and place the checker on point 5 to join your other checker.',
   pd: 'Tipp up Punkt 8 un sett den Steen up Punkt 5 to dienen annern Steen.'
  },
  success: {
   de: 'Stark! Zwei oder mehr eigene Steine auf einem Punkt schützen sich gegenseitig und blockieren den Gegner.',
   en: 'Strong! Two or more of your checkers on a point protect each other and block your opponent.',
   pd: 'Stark! Twee oder mehr egen Stenen up eenen Punkt schütt sik gegensiedig un blockeert den Gegner.'
  }
 },
 {
  id: 'bg-double',
  points: [0,0,0,0,0,0, 0,0,0,2,0,0, 0,0,0,0,0,0, 0,0,0,0,0,0],
  bar: { w: 0, b: 0 },
  off: { w: 13, b: 15 },
  dice: [2, 2, 2, 2],
  hintFrom: 9,
  hintTo: 7,
  title: { de: '5. Pasch (4× ziehen)', en: '5. Doubles (4 Moves)', pd: '5. Pasch (4× teihn)' },
  desc: {
   de: 'Wenn beide Würfel dieselbe Zahl zeigen (Pasch), darfst du die Zahl viermal ziehen! Bringe beide Steine von Punkt 10 mit vier 2er-Sprüngen bis ins Heimfeld (Punkt 6)!',
   en: 'When both dice show the same number (doubles), you play it four times! Bring both checkers from point 10 into your home board (point 6) using four steps of 2!',
   pd: 'Wenn beide Wörpels desülvige Tall wiest (Pasch), dröffst du de Tall veermaal teihn! Bring beide Stenen vun Punkt 10 mit veer 2er-Sprüngen bet in’t Heimfeld (Punkt 6)!'
  },
  hint: {
   de: 'Ziehe jeden Stein zweimal um 2 Felder (10 → 8 → 6), bis alle vier 2er verbraucht sind.',
   en: 'Move each checker twice by 2 squares (10 → 8 → 6) until all four 2s are used.',
   pd: 'Teeh jeden Steen tweemaal üm 2 Feller (10 → 8 → 6), bet all veer 2er upbruukt sünd.'
  },
  success: {
   de: 'Klasse! Paschwürfe sind im Backgammon echte Turbozüge für Angriff und Aufholjagd.',
   en: 'Awesome! Doubles are turbo moves in Backgammon for building primes or racing ahead.',
   pd: 'Klasse! Paschwörp sünd in’t Backgammon echte Turbotöög för Angreep un Uphooljagd.'
  }
 },
 {
  id: 'bg-bearoff',
  points: [0,1,0,1,0,0, 0,0,0,0,0,0, 0,0,0,0,0,0, 0,0,0,0,0,0],
  bar: { w: 0, b: 0 },
  off: { w: 13, b: 14 },
  dice: [4, 2],
  hintFrom: 3,
  hintTo: 'off',
  title: { de: '6. Abtragen (Bear-Off)', en: '6. Bearing Off', pd: '6. Afdragen (Bear-Off)' },
  desc: {
   de: 'Finale! Sobald alle deine Steine in deinem Heimfeld (Punkte 1–6) stehen, darfst du sie aus dem Spiel tragen. Trage beide letzten Steine (Punkt 4 und Punkt 2) mit 4 und 2 ins Ziel aus!',
   en: 'Finale! Once all your checkers are inside your home board (points 1–6), you can bear them off. Bear off both remaining checkers (points 4 and 2) using your 4 and 2!',
   pd: 'Finale! Sobald all diene Stenen in dien Heimfeld (Punkte 1–6) staht, dröffst du se ut dat Spöl dragen. Drag beide letzten Stenen (Punkt 4 un Punkt 2) mit 4 un 2 in’t Teel ut!'
  },
  hint: {
   de: 'Tippe auf Punkt 4 und dann auf den Button „Stein abtragen“ (und dasselbe für Punkt 2). Wer zuerst alle 15 Steine draußen hat, gewinnt!',
   en: 'Tap point 4 and then tap “Bear off checker” (and do the same for point 2). First to bear off all 15 checkers wins!',
   pd: 'Tipp up Punkt 4 un denn up den Knoop „Steen afdragen“ (un datsülvige för Punkt 2). Wokeen toeerst all 15 Stenen rut hett, winnt!'
  },
  success: {
   de: 'Glückwunsch! Du beherrschst alle Grundregeln von Backgammon und bist bereit für echte Partien!',
   en: 'Congratulations! You mastered all Backgammon basics and are ready for real matches!',
   pd: 'Glückwunsch! Du kannst nu all Grundregeln vun Backgammon un büst klaar för echte Partien!'
  }
 }
];

const STORAGE_KEY = 'partygames_backgammon_tutorial_done';

function loadDone() {
 try {
  const arr = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  return Array.isArray(arr) ? arr.filter(x => typeof x === 'string') : [];
 } catch (_) { return []; }
}

function saveDone(ids) {
 try { localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(new Set(ids)))); } catch (_) {}
}

window.PartygamesBackgammonTutorial = Object.freeze({
 LESSONS,
 loadDone,
 saveDone
});
})();
