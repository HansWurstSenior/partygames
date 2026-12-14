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
  off: { w: 13, b: 15 },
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

const ADVANCED_LESSONS = [
 {
  id: 'bg-adv-golden5',
  points: [-2,0,0,0,0,5, 0,3,0,0,0,-5, 5,0,0,0,-3,0, -5,0,0,0,0,2],
  bar: { w: 0, b: 0 },
  off: { w: 0, b: 0 },
  dice: [3, 1],
  hintFrom: 7,
  hintTo: 4,
  title: { de: '1. Der goldene 5er-Punkt', en: '1. The Golden 5-Point', pd: '1. De gollene 5er-Punkt' },
  desc: {
   de: 'Spielsituation: Eröffnungswurf 3–1 – einer der besten Würfe im Backgammon! Sichere sofort deinen wertvollsten Heimfeld-Punkt (Punkt 5) mit zwei Steinen.',
   en: 'Game situation: Opening roll 3–1 — one of the best rolls in Backgammon! Immediately secure your most valuable home-board point (point 5) with two checkers.',
   pd: 'Spölsituatschoon: Eröffnungsworp 3–1 – een vun de besten Wörp in’t Backgammon! Seker foorts dienen weertvollsten Heimfeld-Punkt (Punkt 5) mit twee Stenen.'
  },
  hint: {
   de: 'Ziehe einen Stein von Punkt 8 (3 Felder) und einen von Punkt 6 (1 Feld) auf Punkt 5.',
   en: 'Move one checker from point 8 (3 steps) and one from point 6 (1 step) onto point 5.',
   pd: 'Teeh eenen Steen vun Punkt 8 (3 Feller) un eenen vun Punkt 6 (1 Feld) up Punkt 5.'
  },
  success: {
   de: 'Perfekt! Punkt 5 ist der „goldene Punkt“ – er blockiert den Gegner beim Ausbrechen und stärkt dein Heimfeld.',
   en: 'Perfect! The 5-point is the “golden point” — it blocks enemy escapes and strengthens your home board.',
   pd: 'Perfekt! Punkt 5 is de „gollene Punkt“ – he blockeert den Gegner un stärkt dien Heimfeld.'
  }
 },
 {
  id: 'bg-adv-barpoint',
  points: [-2,0,0,0,0,5, 0,3,0,0,0,-5, 5,0,0,0,-3,0, -5,0,0,0,0,2],
  bar: { w: 0, b: 0 },
  off: { w: 0, b: 0 },
  dice: [6, 1],
  hintFrom: 12,
  hintTo: 6,
  title: { de: '2. Der Bar-Punkt (Punkt 7)', en: '2. The Bar Point (Point 7)', pd: '2. De Bar-Punkt (Punkt 7)' },
  desc: {
   de: 'Spielsituation: Eröffnungswurf 6–1. Baue direkt eine starke Barriere vor deinem Heimfeld, indem du den wichtigen Bar-Punkt (Punkt 7) sicherst!',
   en: 'Game situation: Opening roll 6–1. Build a strong barrier right outside your home board by securing the key bar point (point 7)!',
   pd: 'Spölsituatschoon: Eröffnungsworp 6–1. Bu direkt eene starke Barriere vör dien Heimfeld, indem du den wichtigen Bar-Punkt (Punkt 7) sekerst!'
  },
  hint: {
   de: 'Ziehe von Punkt 13 (mit 6) und von Punkt 8 (mit 1) beide Steine auf Punkt 7.',
   en: 'Move from point 13 (using 6) and point 8 (using 1) to secure point 7.',
   pd: 'Teeh vun Punkt 13 (mit 6) un vun Punkt 8 (mit 1) beide Stenen up Punkt 7.'
  },
  success: {
   de: 'Stark! Punkt 6, 7 und 8 bilden zusammen das Fundament für eine schwer überwindbare Blockade (Prime).',
   en: 'Strong! Points 6, 7, and 8 form the foundation of an impassable blockade (prime).',
   pd: 'Stark! Punkt 6, 7 un 8 billt tosamen de Grundlaag för eene starke Blockade (Prime).'
  }
 },
 {
  id: 'bg-adv-prime',
  points: [0,-2,0,0,2,3, 2,0,0,2,0,-3, 4,0,0,0,-2,0, -4,-4,0,0,0,2],
  bar: { w: 0, b: 0 },
  off: { w: 0, b: 0 },
  dice: [5, 2],
  hintFrom: 12,
  hintTo: 7,
  title: { de: '3. 4er-Blockade (Prime)', en: '3. Building a 4-Prime', pd: '3. 4er-Blockade (Prime)' },
  desc: {
   de: 'Spielsituation: Du besitzt bereits die Punkte 5, 6 und 7, während zwei schwarze Steine auf Punkt 2 feststecken. Schließe mit 5–2 die Lücke auf Punkt 8 zur 4er-Blockade!',
   en: 'Game situation: You already own points 5, 6, and 7 while two black checkers are trapped on point 2. Close the gap on point 8 with 5–2 to build a 4-prime!',
   pd: 'Spölsituatschoon: Du hest al de Punkte 5, 6 un 7, wiel twee swatte Stenen up Punkt 2 fastsitten. Sluut mit 5–2 de Lück up Punkt 8 to eene 4er-Blockade!'
  },
  hint: {
   de: 'Ziehe von Punkt 13 (5 Felder) und von Punkt 10 (2 Felder) auf Punkt 8.',
   en: 'Move from point 13 (5 steps) and point 10 (2 steps) onto point 8.',
   pd: 'Teeh vun Punkt 13 (5 Feller) un vun Punkt 10 (2 Feller) up Punkt 8.'
  },
  success: {
   de: 'Klasse! Vier Punkte in Folge schränken den Gegner massiv ein – bei 6 Punkten in Folge (6er-Prime) kommt kein Stein mehr vorbei.',
   en: 'Awesome! Four consecutive points severely restrict your opponent — a 6-prime traps them completely.',
   pd: 'Klasse! Veer Punkte achterenanner schränkt den Gegner bannig in – bi 6 Punkte kummt keen Steen mehr vörbi.'
  }
 },
 {
  id: 'bg-adv-anchor',
  points: [-2,0,0,0,2,3, 0,3,0,0,0,-3, 5,0,0,0,-3,0, -4,0,0,1,0,1],
  bar: { w: 0, b: 0 },
  off: { w: 0, b: 3 },
  dice: [4, 2],
  hintFrom: 23,
  hintTo: 19,
  title: { de: '4. Anker im gegnerischen Heimfeld', en: '4. Making a Defensive Anchor', pd: '4. Anker in’t gegnersche Heimfeld' },
  desc: {
   de: 'Spielsituation: Deine zwei hinteren Steine stehen vereinzelt auf 24 und 22 und drohen geschlagen zu werden. Verbinde beide mit 4–2 zu einem sicheren Anker auf Punkt 20!',
   en: 'Game situation: Your two back checkers sit exposed on 24 and 22. Join them with 4–2 to form a safe defensive anchor on point 20!',
   pd: 'Spölsituatschoon: Diene twee achtern Stenen staht alleen up 24 un 22 un droht slahn to warrn. Verbinn beide mit 4–2 to eenen sekeren Anker up Punkt 20!'
  },
  hint: {
   de: 'Ziehe den Stein von Punkt 24 (mit 4) und den Stein von Punkt 22 (mit 2) zusammen auf Punkt 20.',
   en: 'Move the checker from 24 (using 4) and the checker from 22 (using 2) onto point 20.',
   pd: 'Teeh den Steen vun Punkt 24 (mit 4) un den vun Punkt 22 (mit 2) tosamen up Punkt 20.'
  },
  success: {
   de: 'Sehr stark! Der 20er-Punkt ist der beste Defensiv-Anker: Deine Steine sind sicher und du kannst gegnerische Blots im Angriff abfangen.',
   en: 'Very strong! The 20-point is the best defensive anchor: your checkers are safe and ready to strike enemy blots.',
   pd: 'Bannig stark! De 20er-Punkt is de beste Defensiv-Anker: Diene Stenen sünd seker.'
  }
 },
 {
  id: 'bg-adv-doublehit',
  points: [0,0,-1,0,-1,3, 0,3,0,0,0,-4, 5,0,0,0,-4,0, -5,0,0,0,0,4],
  bar: { w: 0, b: 0 },
  off: { w: 0, b: 0 },
  dice: [3, 3, 3, 3],
  hintFrom: 7,
  hintTo: 4,
  title: { de: '5. Doppelschlag mit Pasch', en: '5. Double Hit with Doubles', pd: '5. Dubbelslag mit Pasch' },
  desc: {
   de: 'Spielsituation: Schwarz hat zwei Blots in deinem Heimfeld (Punkt 5 und Punkt 3) stehen lassen, und du würfelst 3–3! Schlage BEIDE Steine und sichere gleichzeitig beide Punkte!',
   en: 'Game situation: Black left two blots inside your home board (points 5 and 3) and you rolled 3–3! Hit BOTH checkers and secure both points at the same time!',
   pd: 'Spölsituatschoon: Swatt hett twee Blots in dien Heimfeld (Punkt 5 un Punkt 3) stahn laten, un du wörpelst 3–3! Slah BEIDE Stenen un seker gliektiedig beide Punkte!'
  },
  hint: {
   de: 'Ziehe zweimal von Punkt 8 auf Punkt 5 (schlagen & sichern) und zweimal von Punkt 6 auf Punkt 3 (schlagen & sichern).',
   en: 'Move twice from point 8 to point 5 (hit & cover) and twice from point 6 to point 3 (hit & cover).',
   pd: 'Teeh tweemaal vun Punkt 8 up Punkt 5 (slahn & sekern) un tweemaal vun Punkt 6 up Punkt 3 (slahn & sekern).'
  },
  success: {
   de: 'Vernichtend! Zwei gegnerische Steine auf der Bar und zwei neue Heimfeld-Punkte – oft die Vorentscheidung der Partie.',
   en: 'Devastating! Two enemy checkers on the bar plus two new home points — often game-deciding.',
   pd: 'Bannig stark! Twee gegnersche Stenen up de Bar un twee neeje Heimfeld-Punkte.'
  }
 },
 {
  id: 'bg-adv-cover',
  points: [-2,0,0,1,2,3, 0,2,2,0,0,-4, 5,0,0,0,-4,0, -5,0,0,0,0,0],
  bar: { w: 0, b: 0 },
  off: { w: 0, b: 0 },
  dice: [5, 1],
  hintFrom: 8,
  hintTo: 3,
  title: { de: '6. Blot im Heimfeld decken', en: '6. Covering a Home Blot', pd: '6. Blot in’t Heimfeld decken' },
  desc: {
   de: 'Spielsituation: Dein einzelner Stein auf Punkt 4 steht in direkter Schlagdistanz der schwarzen Steine auf Punkt 1. Nutze 5–1, um Punkt 4 sicher abzudecken – ohne neue Blots zu hinterlassen!',
   en: 'Game situation: Your lone checker on point 4 is in direct range of Black’s checkers on point 1. Use 5–1 to cover point 4 safely without leaving a new blot!',
   pd: 'Spölsituatschoon: Dien eenzelnen Steen up Punkt 4 steiht in direkte Slagwiet vun de swatten Stenen up Punkt 1. Bruuk 5–1, üm Punkt 4 seker aftodecken – ohn neeje Blots!'
  },
  hint: {
   de: 'Ziehe beide Steine von Punkt 9: einen mit der 5 auf Punkt 4 (deckt den Blot), den anderen mit der 1 auf Punkt 8.',
   en: 'Move both checkers from point 9: one with the 5 to point 4 (covers the blot), the other with the 1 to point 8 — leaving zero blots.',
   pd: 'Teeh beide Stenen vun Punkt 9: eenen mit de 5 up Punkt 4 (deckt den Blot), den annern mit de 1 up Punkt 8 – keen Blot blifft över.'
  },
  success: {
   de: 'Sauber gelöst! Du hast deinen gefährdeten Stein gerettet und gleichzeitig einen weiteren Punkt im Heimfeld ausgebaut.',
   en: 'Cleanly solved! You saved your exposed checker and reinforced your home board at the same time.',
   pd: 'Sauber löst! Du hest dienen gefährdeten Steen reddt un dien Heimfeld utboot.'
  }
 },
 {
  id: 'bg-adv-safebear',
  points: [-2,2,0,2,0,2, 0,0,0,0,0,0, 0,0,0,0,0,0, -4,-4,-3,-2,0,0],
  bar: { w: 0, b: 0 },
  off: { w: 9, b: 0 },
  dice: [4, 2],
  hintFrom: 5,
  hintTo: 1,
  title: { de: '7. Sicher abtragen (kein Blot!)', en: '7. Safe Bear-Off (No Blot!)', pd: '7. Seker afdragen (keen Blot!)' },
  desc: {
   de: 'Spielsituation: Du bist im Abtragen, aber Schwarz lauert noch mit 2 Steinen auf Punkt 1! Wer jetzt gierig abträgt, lässt Blots stehen. Spiele 4–2 so, dass kein einziger weißer Stein ungedeckt bleibt!',
   en: 'Game situation: You are bearing off, but Black still lurks on point 1! Greedily bearing off leaves blots. Play 4–2 so that ZERO white checkers are left exposed!',
   pd: 'Spölsituatschoon: Du büst bi’t Afdragen, aber Swatt luert noch mit 2 Stenen up Punkt 1! Spöl 4–2 so, dat keen eenzigen witten Steen ungedeckt blifft!'
  },
  hint: {
   de: 'Räume Punkt 6 komplett ab: Ziehe beide Steine von Punkt 6 nach innen (6→2 mit 4 und 6→4 mit 2).',
   en: 'Clear point 6 completely: tuck both checkers safely inside (6→2 with 4 and 6→4 with 2).',
   pd: 'Rüüm Punkt 6 komplett af: Teeh beide Stenen vun Punkt 6 na binnen (6→2 mit 4 un 6→4 mit 2).'
  },
  success: {
   de: 'Genau richtig! Gegen einen Gegner im eigenen Heimfeld gilt: Sicherheit geht vor Tempo – erst den höchsten Punkt sauber räumen.',
   en: 'Spot on! Against contact in your home board, safety beats speed — clear your highest point cleanly.',
   pd: 'Genau richtig! Gegen eenen Gegner in’t egen Heimfeld gellt: Sekerheit geiht vör Tempo.'
  }
 },
 {
  id: 'bg-adv-forcedhigh',
  points: [-2,0,-2,0,-2,0, 0,0,1,0,0,0, 0,0,0,0,0,0, -2,-2,-3,-2,0,0],
  bar: { w: 0, b: 0 },
  off: { w: 14, b: 0 },
  dice: [5, 3],
  hintFrom: 8,
  hintTo: 3,
  title: { de: '8. Zugzwang: Höhere Zahl zuerst', en: '8. Forced Rule: Higher Die', pd: '8. Toogzwang: Högere Tall' },
  desc: {
   de: 'Spielsituation: Dein letzter Stein steht auf Punkt 9 und du würfelst 5–3. Einzeln wären beide Würfel spielbar (5 auf Punkt 4, 3 auf Punkt 6) – danach ist Punkt 1 aber blockiert, also kannst du nur EINEN Würfel spielen. Welche Zahl MUSST du ziehen?',
   en: 'Game situation: Your last checker sits on point 9 and you rolled 5–3. Either die can be played alone (5 to point 4, 3 to point 6), but point 1 is blocked afterwards, so only ONE die can be played. Which number MUST you play?',
   pd: 'Spölsituatschoon: Dien letzte Steen steiht up Punkt 9 un du wörpelst 5–3. Elk Tall för sik is spölbor (5 up Punkt 4, 3 up Punkt 6), man dorna is Punkt 1 blockeert – du kannst blots EEN Wörpel spölen. Welke Tall MUSST du teihn?'
  },
  hint: {
   de: 'Wenn von zwei verschiedenen Würfeln nur einer spielbar ist, schreibt die Regel immer die HÖHERE Zahl vor (hier 5 → Punkt 4).',
   en: 'When only one of two distinct dice can be played, the rules always force the HIGHER die (here 5 → point 2).',
   pd: 'Wenn vun twee ünnerscheedliche Wörpels blots een spölbor is, schrifft de Regel ümmer de HÖGERE Tall vör (hier 5 → Punkt 4).'
  },
  success: {
   de: 'Richtig! Kann man nur eine von zwei Zahlen ziehen, ist immer die höhere Pflicht (hier 9→4).',
   en: 'Correct! Whenever only one of two dice is playable, you must play the higher number.',
   pd: 'Richtig! Kann man blots eene vun twee Tallen teihn, is ümmer de högere Pflicht.'
  }
 },
 {
  id: 'bg-adv-escape',
  points: [0,0,2,2,3,3, 0,2,0,0,0,-3, 2,0,0,0,-3,0, -3,-2,-2,-2,0,1],
  bar: { w: 0, b: 0 },
  off: { w: 0, b: 0 },
  dice: [6, 5],
  hintFrom: 23,
  hintTo: 17,
  title: { de: '9. Ausbruch über die Blockade', en: '9. Escaping the Blockade', pd: '9. Utbrook över de Blockade' },
  desc: {
   de: 'Spielsituation: Dein letzter hinterer Stein auf Punkt 24 ist hinter einer schwarzen 4er-Blockade (19–22) eingesperrt. Nutze den Traumwurf 6–5, um in einem Zug in Sicherheit zu springen!',
   en: 'Game situation: Your last back checker on point 24 is trapped behind Black’s 4-prime (19–22). Use your dream roll 6–5 to leap all the way to safety in one turn!',
   pd: 'Spölsituatschoon: Dien letzte achtern Steen up Punkt 24 is achter eene swatte 4er-Blockade (19–22) insperrt. Bruuk den Droomworp 6–5, üm in eenen Toog in Sekerheit to springen!'
  },
  hint: {
   de: 'Springe mit der 6 über die Blockade auf Punkt 18 (24→18) und direkt mit der 5 weiter auf deinen sicheren Stapel auf Punkt 13 (18→13)!',
   en: 'Leap over the prime with 6 to point 18 (24→18), then continue with 5 onto your safe stack on point 13 (18→13)!',
   pd: 'Spring mit de 6 över de Blockade up Punkt 18 (24→18) un direkt mit de 5 wieter up dienen Stapel up Punkt 13 (18→13)!'
  },
  success: {
   de: 'Freiheit! Der Ausbruch verwandelt die Partie in ein klares Rennen zu deinen Gunsten.',
   en: 'Freedom! Escaping turns the game into a clean race in your favor.',
   pd: 'Freeheit! De Utbrook maakt ut de Partie een klaar Rennen för di.'
  }
 },
 {
  id: 'bg-adv-race',
  points: [0,0,0,0,1,1, 0,0,0,0,0,0, 0,0,0,0,0,0, 0,0,0,0,-1,-1],
  bar: { w: 0, b: 0 },
  off: { w: 13, b: 13 },
  dice: [6, 5],
  hintFrom: 5,
  hintTo: 'off',
  title: { de: '10. Endspurt im Rennen', en: '10. Final Race Bear-Off', pd: '10. Endspurt in’t Rennen' },
  desc: {
   de: 'Spielsituation: Kopf-an-Kopf-Rennen! Schwarz braucht nur noch einen Wurf. Trage mit 6–5 beide letzten Steine ab und gewinne sofort!',
   en: 'Game situation: Neck-and-neck race! Black only needs one more roll. Bear off both remaining checkers with 6–5 and win right now!',
   pd: 'Spölsituatschoon: Kopp-an-Kopp-Rennen! Swatt bruukt blots noch eenen Worp. Drag mit 6–5 beide letzten Stenen af un winn foorts!'
  },
  hint: {
   de: 'Tippe auf Punkt 6 → „Stein abtragen“ (nutzt die 6) und auf Punkt 5 → „Stein abtragen“ (nutzt die 5).',
   en: 'Tap point 6 → “Bear off checker” (uses 6) and point 5 → “Bear off checker” (uses 5).',
   pd: 'Tipp up Punkt 6 → „Steen afdragen“ (bruukt de 6) un up Punkt 5 → „Steen afdragen“ (bruukt de 5).'
  },
  success: {
   de: 'Meisterhaft! Alle 10 Fortgeschrittenen-Lektionen geschafft – probiere jetzt gern die Übungspartie mit Coach aus!',
   en: 'Masterful! All 10 advanced lessons completed — try the Coached Practice Match next!',
   pd: 'Meesterhaft! All 10 Fortschreden-Lektschoonen schafft – prööv nu geern de Övenspartie mit Coach ut!'
  }
 }
];

const STORAGE_KEYS = {
 beginner: 'partygames_backgammon_tutorial_done',
 advanced: 'partygames_backgammon_tutorial_adv_done'
};

function loadDone(track = 'beginner') {
 const key = STORAGE_KEYS[track] || STORAGE_KEYS.beginner;
 try {
  const arr = JSON.parse(localStorage.getItem(key) || '[]');
  return Array.isArray(arr) ? arr.filter(x => typeof x === 'string') : [];
 } catch (_) { return []; }
}

function saveDone(ids, track = 'beginner') {
 const key = STORAGE_KEYS[track] || STORAGE_KEYS.beginner;
 try { localStorage.setItem(key, JSON.stringify(Array.from(new Set(ids)))); } catch (_) {}
}

window.PartygamesBackgammonTutorial = Object.freeze({
 LESSONS,
 BEGINNER_LESSONS: LESSONS,
 ADVANCED_LESSONS,
 loadDone,
 saveDone
});
})();
