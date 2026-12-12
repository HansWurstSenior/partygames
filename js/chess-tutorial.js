(() => {
'use strict';

// ============================================================================
// Partygames Chess Tutorial (10 interactive beginner lessons, DE / EN / PD)
// ============================================================================
const LESSONS = [
 {
  id: 'rook',
  fen: '4k3/8/8/3p4/8/8/8/3RK3 w - - 0 1',
  highlightFrom: 'd1',
  highlightTo: 'd5',
  accept: ['d1d5'],
  title: { de: '1. Der Turm', en: '1. The Rook', pd: '1. De Toorn' },
  desc: {
   de: 'Der Turm zieht beliebig weit geradeaus – waagerecht oder senkrecht. Schlage den schwarzen Bauern auf d5!',
   en: 'The rook moves any number of squares horizontally or vertically. Capture the black pawn on d5!',
   pd: 'De Toorn tüht so wiet as he will liekut – waagrecht oder pielrecht. Slah den swatten Buern up d5!'
  },
  hint: {
   de: 'Tippe auf den weißen Turm auf d1 und dann auf den schwarzen Bauern auf d5.',
   en: 'Tap the white rook on d1, then tap the black pawn on d5.',
   pd: 'Tipp up den witten Toorn up d1 un denn up den swatten Buern up d5.'
  },
  success: {
   de: 'Perfekt! Der Turm räumt ganze Linien ab.',
   en: 'Perfect! The rook controls entire ranks and files.',
   pd: 'Perfekt! De Toorn rüümt hele Linien af.'
  }
 },
 {
  id: 'bishop',
  fen: '4k3/8/5p2/8/8/2B5/8/4K3 w - - 0 1',
  highlightFrom: 'c3',
  highlightTo: 'f6',
  accept: ['c3f6'],
  title: { de: '2. Der Läufer', en: '2. The Bishop', pd: '2. De Löper' },
  desc: {
   de: 'Der Läufer bewegt sich beliebig weit diagonal und bleibt immer auf seiner Feldfarbe. Schlage den Bauern auf f6!',
   en: 'The bishop glides any distance diagonally, always staying on its starting square color. Capture the pawn on f6!',
   pd: 'De Löper löppt so wiet as he will schraag över’t Brett un blifft ümmer up siene Feldfarv. Slah den Buern up f6!'
  },
  hint: {
   de: 'Wähle den weißen Läufer auf c3 und ziehe diagonal nach f6.',
   en: 'Select the white bishop on c3 and move diagonally to f6.',
   pd: 'Wähl den witten Löper up c3 un teeh schraag na f6.'
  },
  success: {
   de: 'Klasse! Auf freien Diagonalen ist der Läufer extrem stark.',
   en: 'Great! Bishops shine on open diagonals.',
   pd: 'Klasse! Up freeje Diagonalen is de Löper bannig stark.'
  }
 },
 {
  id: 'queen',
  fen: '4k3/8/8/6r1/8/8/3Q4/4K3 w - - 0 1',
  highlightFrom: 'd2',
  highlightTo: 'g5',
  accept: ['d2g5'],
  title: { de: '3. Die Dame', en: '3. The Queen', pd: '3. De Dame' },
  desc: {
   de: 'Die Dame ist die stärkste Figur: Sie kombiniert Turm und Läufer (gerade und diagonal). Schlage den schwarzen Turm auf g5!',
   en: 'The queen is the most powerful piece, combining rook and bishop moves. Capture the black rook on g5!',
   pd: 'De Dame is de stärkste Figur: Se kann as Toorn un as Löper teihn (liekut un schraag). Slah den swatten Toorn up g5!'
  },
  hint: {
   de: 'Tippe auf die weiße Dame auf d2 und schlage diagonal auf g5.',
   en: 'Tap the white queen on d2 and capture diagonally on g5.',
   pd: 'Tipp up de witte Dame up d2 un slah schraag up g5.'
  },
  success: {
   de: 'Stark! Die Dame beherrscht das ganze Brett.',
   en: 'Awesome! The queen dominates the board.',
   pd: 'Stark! De Dame beherrscht dat hele Brett.'
  }
 },
 {
  id: 'knight',
  fen: '4k3/8/8/3p4/3PPP2/4N3/8/4K3 w - - 0 1',
  highlightFrom: 'e3',
  highlightTo: 'd5',
  accept: ['e3d5'],
  title: { de: '4. Der Springer', en: '4. The Knight', pd: '4. De Springer' },
  desc: {
   de: 'Der Springer zieht in einer L-Form (2 Felder gerade, 1 zur Seite) und kann als einzige Figur über andere springen. Schlage auf d5!',
   en: 'The knight moves in an L-shape (2 squares + 1 sideways) and is the only piece that can jump over others. Capture on d5!',
   pd: 'De Springer tüht in eene L-Form (2 Feller liekut, 1 na de Siet) un kann as eenzige Figur över annere springen. Slah up d5!'
  },
  hint: {
   de: 'Tippe auf den Springer auf e3 – er springt über deine Bauernmauer direkt auf d5.',
   en: 'Tap the knight on e3 — it jumps right over your pawn wall onto d5.',
   pd: 'Tipp up den Springer up e3 – he springt över diene Buernmuer direkt up d5.'
  },
  success: {
   de: 'Genau richtig! Springer sind Meister für Überraschungsangriffe.',
   en: 'Spot on! Knights excel at surprise attacks.',
   pd: 'Genau richtig! Springers sünd Meester för Överraschungsangrepen.'
  }
 },
 {
  id: 'pawn',
  fen: '7k/3P4/8/8/8/8/8/4K3 w - - 0 1',
  highlightFrom: 'd7',
  highlightTo: 'd8',
  accept: ['d7d8q', 'd7d8r', 'd7d8b', 'd7d8n'],
  title: { de: '5. Bauernumwandlung', en: '5. Pawn Promotion', pd: '5. Buernümwanneln' },
  desc: {
   de: 'Erreicht ein Bauer die gegnerische Grundreihe, darfst du ihn in eine stärkere Figur (meist Dame) umwandeln. Ziehe d7 nach d8!',
   en: 'When a pawn reaches the far rank, it promotes into a stronger piece (usually a queen). Push d7 to d8!',
   pd: 'Kummt een Buer up de gegnersche Grundreeg an, dröffst du em in eene stärkere Figur (meist Dame) ümwanneln. Teeh d7 na d8!'
  },
  hint: {
   de: 'Ziehe den weißen Bauern von d7 auf d8 und wähle im Fenster z. B. die Dame.',
   en: 'Move the white pawn from d7 to d8 and pick a piece (e.g. Queen) in the popup.',
   pd: 'Teeh den witten Buern vun d7 up d8 un wähl in dat Fenster t. B. de Dame.'
  },
  success: {
   de: 'Super! Ein durchgekommener Freibauer entscheidet oft die Partie.',
   en: 'Great! A promoted passed pawn often decides the game.',
   pd: 'Super! Een dörchkamen Friebuer entscheedt faken de Partie.'
  }
 },
 {
  id: 'king',
  fen: '7k/8/8/8/4p3/4K3/8/8 w - - 0 1',
  highlightFrom: 'e3',
  highlightTo: 'e4',
  accept: ['e3e4'],
  title: { de: '6. Der König', en: '6. The King', pd: '6. De König' },
  desc: {
   de: 'Der König zieht immer genau ein Feld in jede Richtung – aber niemals auf ein bedrohtes Feld. Schlage den ungedeckten Bauern auf e4!',
   en: 'The king moves exactly one square in any direction, never into check. Capture the undefended pawn on e4!',
   pd: 'De König tüht ümmer genau een Feld in jede Richtung – aber nie up een bedroht Feld. Slah den ungedeckten Buern up e4!'
  },
  hint: {
   de: 'Tippe auf deinen König auf e3 und ziehe ein Feld nach oben auf e4.',
   en: 'Tap your king on e3 and step one square up to e4.',
   pd: 'Tipp up dienen König up e3 un teeh een Feld na baven up e4.'
  },
  success: {
   de: 'Richtig! Im Endspiel wird der König selbst zur aktiven Kampffigur.',
   en: 'Correct! In the endgame, the king becomes an active fighter.',
   pd: 'Richtig! In’t Endspöl warrt de König sülvst to eene aktive Kampffigur.'
  }
 },
 {
  id: 'check',
  fen: '4k3/8/8/8/1b6/8/2R5/4K3 w - - 0 1',
  highlightFrom: 'c2',
  highlightTo: 'd2',
  checkMode: 'anyLegal',
  title: { de: '7. Schach abwehren', en: '7. Escaping Check', pd: '7. Schach afwehren' },
  desc: {
   de: 'Dein König steht im Schach durch den Läufer auf b4! Du musst das Schach sofort abwehren: Figur dazwischenstellen (Turm auf d2) oder den König wegziehen.',
   en: 'Your king is in check from the bishop on b4! You must get out of check immediately: block with the rook on d2 or move the king.',
   pd: 'Dien König steiht in’t Schach dörch den Löper up b4! Du musst dat Schach foorts afwehren: Figur dortwüschenstellen (Toorn up d2) oder den König wegteihn.'
  },
  hint: {
   de: 'Stelle den weißen Turm von c2 nach d2 dazwischen – oder ziehe den König aus der Diagonale.',
   en: 'Block by moving the rook from c2 to d2 — or step the king off the diagonal.',
   pd: 'Stell den witten Toorn vun c2 na d2 dortwüschen – oder teeh den König ut de Diagonale.'
  },
  success: {
   de: 'Sehr gut! Gegen Schach gibt es immer drei Mittel: wegziehen, blocken oder Angreifer schlagen.',
   en: 'Well done! Against check you can always move, block, or capture the attacker.',
   pd: 'Bannig good! Gegen Schach gifft dat ümmer dree Middels: wegteihn, blocken oder Angriper slahn.'
  }
 },
 {
  id: 'castling',
  fen: '4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1',
  highlightFrom: 'e1',
  highlightTo: 'g1',
  accept: ['e1g1'],
  title: { de: '8. Die Rochade', en: '8. Castling', pd: '8. De Rochade' },
  desc: {
   de: 'Mit der Rochade bringst du den König in Sicherheit und aktivierst den Turm in einem Zug. Ziehe den König zwei Felder nach rechts (e1 → g1)!',
   en: 'Castling tucks your king to safety and activates your rook in one move. Move your king two squares right (e1 → g1)!',
   pd: 'Mit de Rochade bringst du den König in Sekerheit un aktiveerst den Toorn in eenen Toog. Teeh den König twee Feller na rechts (e1 → g1)!'
  },
  hint: {
   de: 'Tippe auf den König auf e1 und dann auf das Feld g1 – der Turm springt automatisch nach f1.',
   en: 'Tap the king on e1, then tap g1 — the rook automatically jumps to f1.',
   pd: 'Tipp up den König up e1 un denn up dat Feld g1 – de Toorn springt automatisch na f1.'
  },
  success: {
   de: 'Perfekt rochiert! Voraussetzung: König und Turm wurden noch nicht bewegt und dazwischen ist alles frei.',
   en: 'Perfectly castled! Remember: neither king nor rook may have moved, and no squares between them may be attacked.',
   pd: 'Perfekt rocheert! Vörutsetten: König un Toorn wöörn noch nich bewegt un dortwüschen is allens free.'
  }
 },
 {
  id: 'mate1',
  fen: '6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1',
  highlightFrom: 'a1',
  highlightTo: 'a8',
  checkMode: 'mate',
  title: { de: '9. Grundreihen-Matt', en: '9. Back-Rank Mate', pd: '9. Grundregen-Matt' },
  desc: {
   de: 'Der schwarze König ist hinter seinen eigenen Bauern eingesperrt. Setze mit dem Turm in einem Zug Schachmatt!',
   en: 'The black king is trapped behind its own pawns. Deliver checkmate in one move with your rook!',
   pd: 'De swatte König is achter siene egen Buern insperrt. Sett mit den Toorn in eenen Toog Schachmatt!'
  },
  hint: {
   de: 'Ziehe den weißen Turm von a1 ganz nach oben auf a8.',
   en: 'Slide the white rook from a1 all the way up to a8.',
   pd: 'Teeh den witten Toorn vun a1 ganz na baven up a8.'
  },
  success: {
   de: 'Schachmatt! Das Grundreihen-Matt ist eines der wichtigsten Motive im Schach.',
   en: 'Checkmate! The back-rank mate is one of the most important patterns in chess.',
   pd: 'Schachmatt! Dat Grundregen-Matt is een vun de wichtigsten Motiven in’t Schach.'
  }
 },
 {
  id: 'mate2',
  fen: '7k/5Q2/6K1/8/8/8/8/8 w - - 0 1',
  highlightFrom: 'f7',
  highlightTo: 'g7',
  checkMode: 'mate',
  title: { de: '10. Damen-Matt (ohne Patt)', en: '10. Queen Checkmate', pd: '10. Damen-Matt (ohn Patt)' },
  desc: {
   de: 'Finale Übung! Setze den schwarzen König mit Hilfe deines Königs und der Dame in einem Zug Schachmatt (Vorsicht: kein Patt!).',
   en: 'Final exercise! Use your king and queen together to checkmate the black king in one move (watch out for stalemate!).',
   pd: 'Finale Öven! Sett den swatten König mit Hülp vun dienen König un de Dame in eenen Toog Schachmatt (Vörsicht: keen Patt!).'
  },
  hint: {
   de: 'Ziehe die Dame direkt vor den König auf g7 (gedeckt von deinem König auf g6) – oder auf f8 / h7.',
   en: 'Move the queen right next to the king on g7 (protected by your king on g6) — or to f8 / h7.',
   pd: 'Teeh de Dame direkt vör den König up g7 (deckt vun dienen König up g6) – oder up f8 / h7.'
  },
  success: {
   de: 'Glückwunsch! Du hast alle 10 Lektionen gemeistert und bist bereit für deine ersten Partien!',
   en: 'Congratulations! You completed all 10 lessons and are ready for real games!',
   pd: 'Glückwunsch! Du hest all 10 Lektschoonen meestert un büst klaar för diene eersten Partien!'
  }
 }
];

const STORAGE_KEY = 'partygames_chess_tutorial_done';

function loadDone() {
 try {
  const arr = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  return Array.isArray(arr) ? arr.filter(x => typeof x === 'string') : [];
 } catch (_) { return []; }
}

function saveDone(ids) {
 try { localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(new Set(ids)))); } catch (_) {}
}

window.PartygamesChessTutorial = Object.freeze({
 LESSONS,
 loadDone,
 saveDone
});
})();
