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
  fen: '4k3/8/5p2/8/8/2B5/P7/4K3 w - - 0 1',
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

const ADVANCED_LESSONS = [
 {
  id: 'adv-fork',
  fen: 'r3k3/ppp2ppp/4q3/1N6/8/8/PPP2PPP/6K1 w - - 0 1',
  showStar: false,
  highlightFrom: 'b5',
  highlightTo: 'c7',
  accept: ['b5c7'],
  title: { de: '1. Königliche Springergabel', en: '1. Royal Knight Fork', pd: '1. Königliche Springergavel' },
  desc: {
   de: 'Spielsituation: Schwarz hat König, Dame und Turm unglücklich stehen. Finde den einen Springerzug, der gleich mehrere Schwerfiguren und den König gleichzeitig angreift!',
   en: 'Game situation: Black’s king, queen, and rook are awkwardly placed. Find the knight move that attacks the king and heavy pieces at once!',
   pd: 'Spölsituatschoon: Swatt hett König, Dame un Toorn unglücklich stahn. Finn den Springertoog, de König un Sweerfiguren gliektiedig angrippt!'
  },
  hint: {
   de: 'Welches Feld greift sowohl e8 (König) als auch e6 (Dame) und a8 (Turm) mit einem L-Sprung an?',
   en: 'Which square attacks e8 (king), e6 (queen), and a8 (rook) in a single L-jump?',
   pd: 'Welket Feld grippt e8 (König), e6 (Dame) un a8 (Toorn) mit eenen L-Sprung an?'
  },
  success: {
   de: 'Stark! Mit Sc7+ gibst du Schach und gewinnst im nächsten Zug sicher die Dame auf e6 (oder den Turm).',
   en: 'Great! Nc7+ gives check and wins the black queen on e6 (or the rook) on the very next move.',
   pd: 'Stark! Mit Sc7+ giffst du Schach un winnst in’n nächsten Toog seker de Dame up e6 (oder den Toorn).'
  }
 },
 {
  id: 'adv-pin',
  fen: '4k3/ppp2ppp/4q3/8/8/8/PPP2PPP/3R1K2 w - - 0 1',
  showStar: false,
  highlightFrom: 'd1',
  highlightTo: 'e1',
  accept: ['d1e1'],
  title: { de: '2. Die Fesselung', en: '2. The Pin', pd: '2. De Fesseln' },
  desc: {
   de: 'Spielsituation: Die schwarze Dame steht ungeschützt genau vor ihrem König auf der offenen e-Linie. Fessele die Dame an den König!',
   en: 'Game situation: The black queen stands unprotected right in front of her king on the open e-file. Pin the queen to the king!',
   pd: 'Spölsituatschoon: De swatte Dame steiht ungeschütt genau vör ehren König up de apene e-Linie. Fessel de Dame an den König!'
  },
  hint: {
   de: 'Ziehe deinen Turm auf die e-Linie – die Dame darf dann nicht mehr wegziehen.',
   en: 'Slide your rook onto the e-file — the queen will no longer be allowed to move away.',
   pd: 'Teeh dienen Toorn up de e-Linie – de Dame draff denn nich mehr wegteihn.'
  },
  success: {
   de: 'Genau! Eine absolute Fesselung gegen den König gewinnt die Dame gegen den Turm (nach Dxe1+ Kxe1), weil sie die Linie nicht verlassen darf.',
   en: 'Spot on! An absolute pin against the king wins the queen for the rook (after Qxe1+ Kxe1) because it cannot legally leave the file.',
   pd: 'Genau! Eene absolute Fesseln gegen den König winnt de Dame gegen den Toorn (na Dxe1+ Kxe1), wiel se de Linie nich verlaten draff.'
  }
 },
 {
  id: 'adv-skewer',
  fen: '4r3/ppp2ppp/8/4k3/8/8/PPP2PPP/R5K1 w - - 0 1',
  showStar: false,
  highlightFrom: 'a1',
  highlightTo: 'e1',
  accept: ['a1e1'],
  title: { de: '3. Der Spieß', en: '3. The Skewer', pd: '3. De Speet' },
  desc: {
   de: 'Spielsituation: Der schwarze König ist ins Zentrum gelaufen, dahinter steht der ungedeckte Turm auf e8. Nutze einen Spieß, um den Turm zu gewinnen!',
   en: 'Game situation: The black king marched to the center with an undefended rook behind it on e8. Use a skewer to win the rook!',
   pd: 'Spölsituatschoon: De swatte König is in’t Zentrum lopen, dorachter steiht de ungedeckte Toorn up e8. Bruuk eenen Speet, üm den Toorn to winnen!'
  },
  hint: {
   de: 'Gib mit dem Turm Schach auf der e-Linie – der König muss weichen und gibt den Turm dahinter frei.',
   en: 'Check the king along the e-file with your rook — the king must step aside, leaving the rook behind.',
   pd: 'Giff mit den Toorn Schach up de e-Linie – de König mutt wieken un gifft den Toorn dorachter free.'
  },
  success: {
   de: 'Perfekt! Der Spieß ist das Gegenstück zur Fesselung: Erst wird die wertvollere Figur (König) vertrieben, dann fällt die Figur dahinter.',
   en: 'Perfect! A skewer is the reverse of a pin: drive away the more valuable piece first, then capture the piece behind it.',
   pd: 'Perfekt! De Speet is dat Gegenstück to’t Fesseln: Toeerst warrt de weertvollere Figur (König) verdreven, denn fallt de Figur dorachter.'
  }
 },
 {
  id: 'adv-discovered',
  fen: '4k3/pppp1ppq/8/8/4B3/8/PPP2PPP/4R1K1 w - - 0 1',
  showStar: false,
  highlightFrom: 'e4',
  highlightTo: 'h7',
  accept: ['e4h7'],
  title: { de: '4. Abzugsschach', en: '4. Discovered Check', pd: '4. Aftoogschach' },
  desc: {
   de: 'Spielsituation: Dein Läufer auf e4 steht genau zwischen deinem Turm (e1) und dem schwarzen König (e8). Ziehe den Läufer so weg, dass du mit Abzugsschach die schwarze Dame gewinnst!',
   en: 'Game situation: Your bishop on e4 sits right between your rook (e1) and the black king (e8). Move the bishop to win the black queen with discovered check!',
   pd: 'Spölsituatschoon: Dien Löper up e4 steiht genau twüschen dienen Toorn (e1) un den swatten König (e8). Teeh den Löper so weg, dat du mit Aftoogschach de swatte Dame winnst!'
  },
  hint: {
   de: 'Schlage mit dem Läufer die Dame auf h7 – gleichzeitig deckt dein Turm auf e1 das Schach auf!',
   en: 'Capture the queen on h7 with your bishop — your rook on e1 simultaneously unleashes check!',
   pd: 'Slah mit den Löper de Dame up h7 – gliektiedig deckt dien Toorn up e1 dat Schach up!'
  },
  success: {
   de: 'Weltklasse! Beim Abzugsschach hat der Gegner keine Zeit zurückzuschlagen, weil er zuerst das Schach abwehren muss.',
   en: 'Brilliant! With discovered check, the opponent has no time to recapture because the king must escape check first.',
   pd: 'Weltklasse! Bi’n Aftoogschach hett de Gegner keen Tiet trüggtoslahn, wiel he toeerst dat Schach afwehren mutt.'
  }
 },
 {
  id: 'adv-enpassant',
  fen: '4k3/ppp2ppp/8/3pP3/8/8/PPP2PPP/6K1 w - d6 0 1',
  showStar: false,
  highlightFrom: 'e5',
  highlightTo: 'd6',
  accept: ['e5d6'],
  title: { de: '5. En passant', en: '5. En Passant', pd: '5. En passant' },
  desc: {
   de: 'Spielsituation: Schwarz hat gerade einen Doppelschritt mit dem Bauern von d7 nach d5 gemacht, um an deinem e5-Bauern vorbeizuschlüpfen. Nutze sofort die Sonderregel „En passant“!',
   en: 'Game situation: Black just pushed a pawn two squares from d7 to d5 to slip past your e5 pawn. Use the special “en passant” capture right away!',
   pd: 'Spölsituatschoon: Swatt hett geraad eenen Dubbelschritt mit den Buern vun d7 na d5 maakt, üm an dienen e5-Buern vörbitokamen. Bruuk foorts de Sünnerregel „En passant“!'
  },
  hint: {
   de: 'Ziehe deinen weißen Bauern von e5 schräg auf das leere Feld d6 – der schwarze d5-Bauer wird dabei geschlagen.',
   en: 'Move your white pawn from e5 diagonally to the empty square d6 — Black’s d5 pawn is captured in passing.',
   pd: 'Teeh dienen witten Buern vun e5 schraag up dat ledige Feld d6 – de swatte d5-Buer warrt dorbi slahn.'
  },
  success: {
   de: 'Super! En passant ist immer nur im unmittelbar nächsten Zug nach dem gegnerischen Doppelschritt erlaubt.',
   en: 'Great! En passant is only legal on the very next move immediately after the opponent’s two-square pawn advance.',
   pd: 'Super! En passant is ümmer blots in den direkt nächsten Toog na den gegnerschen Dubbelschritt tolaten.'
  }
 },
 {
  id: 'adv-qfork',
  fen: 'r5k1/6pp/8/8/8/8/5PPP/3Q2K1 w - - 0 1',
  showStar: false,
  highlightFrom: 'd1',
  highlightTo: 'd5',
  accept: ['d1d5'],
  title: { de: '6. Doppelangriff mit der Dame', en: '6. Queen Double Attack', pd: '6. Dubbelangreep mit de Dame' },
  desc: {
   de: 'Spielsituation: Der schwarze Turm steht ungedeckt auf a8, der König auf g8 hat eine offene Diagonale. Finde den Doppelangriff mit Schach!',
   en: 'Game situation: Black’s rook sits undefended on a8 while the king on g8 sits on an open diagonal. Find the double attack with check!',
   pd: 'Spölsituatschoon: De swatte Toorn steiht ungedeckt up a8, de König up g8 hett eene apene Diagonale. Finn den Dubbelangreep mit Schach!'
  },
  hint: {
   de: 'Auf welchem Feld der 5. Reihe gibt die Dame Schach auf der Diagonale nach g8 und greift gleichzeitig a8 an?',
   en: 'Which square on the 5th rank checks g8 diagonally while attacking the rook on a8?',
   pd: 'Up welket Feld vun de 5. Reeg gifft de Dame Schach up de Diagonale na g8 un grippt gliektiedig a8 an?'
  },
  success: {
   de: 'Stark gesehen! Dd5+ zwingt den König zum Ausweichen und gewinnt danach den ungedeckten Turm auf a8.',
   en: 'Sharp eye! Qd5+ forces the king to move and wins the undefended rook on a8 next.',
   pd: 'Stark sehn! Dd5+ dwingt den König to’n Utwieken un winnt dorna den ungedeckten Toorn up a8.'
  }
 },
 {
  id: 'adv-smothered',
  fen: '6rk/6pp/8/4N3/8/8/5PPP/6K1 w - - 0 1',
  showStar: false,
  highlightFrom: 'e5',
  highlightTo: 'f7',
  checkMode: 'mate',
  title: { de: '7. Ersticktes Matt', en: '7. Smothered Mate', pd: '7. Ersticktet Matt' },
  desc: {
   de: 'Spielsituation: Der schwarze König auf h8 ist komplett von seinen eigenen Figuren eingemauert. Beende die Partie mit einem einzigen Springerzug!',
   en: 'Game situation: The black king on h8 is completely boxed in by its own pieces. Finish the game with a single knight move!',
   pd: 'Spölsituatschoon: De swatte König up h8 is komplett vun siene egen Figuren inmuert. Maak de Partie mit eenen eenzigen Springertoog toenn!'
  },
  hint: {
   de: 'Von welchem Feld aus gibt der Springer auf e5 dem König auf h8 Schach?',
   en: 'From which square can the knight on e5 give check to the king on h8?',
   pd: 'Vun welket Feld ut gifft de Springer up e5 den König up h8 Schach?'
  },
  success: {
   de: 'Ersticktes Matt (Sf7#)! Weil der Springer über Figuren springt, können die eigenen Steine den König nicht retten – sie blockieren ihn sogar.',
   en: 'Smothered mate (Nf7#)! Because knights jump over pieces, Black’s own pieces trap the king instead of saving it.',
   pd: 'Ersticktet Matt (Sf7#)! Wiel de Springer över Figuren springt, köönt de egen Stenen den König nich redden – se blockeert em sogor.'
  }
 },
 {
  id: 'adv-battery',
  fen: '6k1/5p1p/5Qp1/8/8/2B5/5PPP/6K1 w - - 0 1',
  showStar: false,
  highlightFrom: 'f6',
  highlightTo: 'g7',
  checkMode: 'mate',
  title: { de: '8. Dame + Läufer Batterie', en: '8. Queen & Bishop Battery', pd: '8. Dame + Löper Batterie' },
  desc: {
   de: 'Spielsituation: Dein Läufer auf c3 zielt aus der Ferne auf g7, und deine Dame steht bereit auf f6. Setze Schachmatt in einem Zug!',
   en: 'Game situation: Your bishop on c3 aims at g7 from afar, and your queen is poised on f6. Deliver checkmate in one!',
   pd: 'Spölsituatschoon: Dien Löper up c3 zielt ut de Feern up g7, un diene Dame steiht klaar up f6. Sett Schachmatt in eenen Toog!'
  },
  hint: {
   de: 'Die Dame darf direkt vor den König auf g7 ziehen, weil der Läufer auf c3 sie deckt.',
   en: 'The queen can step right in front of the king on g7 because the bishop on c3 protects her.',
   pd: 'De Dame draff direkt vör den König up g7 teihn, wiel de Löper up c3 ehr deckt.'
  },
  success: {
   de: 'Sauberes Matt (Dg7#)! Das Zusammenspiel von Dame und Läufer auf derselben Diagonale ist eine der gefährlichsten Angriffswaffen.',
   en: 'Clean checkmate (Qg7#)! Pairing queen and bishop along the same diagonal is one of chess’s deadliest attacking weapons.',
   pd: 'Sauberes Matt (Dg7#)! Dat Tosamenspöl vun Dame un Löper up desülvige Diagonale is eene vun de gefährlichsten Angreepswaffen.'
  }
 },
 {
  id: 'adv-promo',
  fen: 'k2r4/2P5/2K5/8/8/8/8/8 w - - 0 1',
  showStar: false,
  highlightFrom: 'c7',
  highlightTo: 'd8',
  accept: ['c7d8q', 'c7d8r'],
  title: { de: '9. Umwandlung mit Schlagen', en: '9. Tactical Promotion', pd: '9. Ümwanneln mit Slahn' },
  desc: {
   de: 'Spielsituation: Dein Bauer steht kurz vor der Umwandlung auf c7, aber der schwarze Turm bewacht die 8. Reihe. Geradeaus ziehen verliert die neue Dame – finde den stärkeren Weg!',
   en: 'Game situation: Your pawn is one step from promotion on c7, but Black’s rook guards the 8th rank. Pushing straight loses the new queen — find the stronger move!',
   pd: 'Spölsituatschoon: Dien Buer steiht kort vör’t Ümwanneln up c7, aber de swatte Toorn bewaakt de 8. Reeg. Liekut teihn verlüst de neeje Dame – finn den stärkeren Weg!'
  },
  hint: {
   de: 'Schlage mit dem c7-Bauern den Turm auf d8 und wandle in eine Dame (oder Turm) um!',
   en: 'Capture the rook on d8 with your c7 pawn and promote to a queen (or rook)!',
   pd: 'Slah mit den c7-Buern den Toorn up d8 un wannel in eene Dame (oder Toorn) üm!'
  },
  success: {
   de: 'Perfekt! cxd8=D+ schlägt den Turm, verwandelt den Bauern und gibt sofort Schach – die Partie ist gewonnen.',
   en: 'Perfect! cxd8=Q+ captures the rook, promotes the pawn, and gives check — game won.',
   pd: 'Perfekt! cxd8=D+ sleiht den Toorn, verwannelt den Buern un gifft foorts Schach – de Partie is wunnen.'
  }
 },
 {
  id: 'adv-opposition',
  fen: '8/4k3/8/8/4K3/4P3/8/8 w - - 0 1',
  showStar: false,
  highlightFrom: 'e4',
  highlightTo: 'e5',
  accept: ['e4e5'],
  title: { de: '10. Endspiel: Die Opposition', en: '10. Endgame: Opposition', pd: '10. Endspöl: De Oppositschoon' },
  desc: {
   de: 'Spielsituation: Im reinen Bauernendspiel zählt jedes Feld. Weicht dein König zur Seite aus, übernimmt Schwarz die Opposition und kann das Endspiel remis halten. Ziehe deinen König gerade nach vorn, um die direkte Opposition zu erobern!',
   en: 'Game situation: In king-and-pawn endgames, every square counts. Stepping sideways lets Black seize the opposition and hold a draw. Advance your king straight ahead to seize the direct opposition!',
   pd: 'Spölsituatschoon: In’t reine Buernendspöl tellt jedes Feld. Wiekt dien König na de Siet ut, övernimmt Swatt de Oppositschoon un kann remis hollen. Teeh dienen König graad na vörn, üm de direkte Oppositschoon to erovern!'
  },
  hint: {
   de: 'Stelle deinen König direkt gegenüber dem schwarzen König auf e5 (mit genau einem Feld Abstand dazwischen).',
   en: 'Place your king directly facing the black king on e5 (with exactly one empty square between them).',
   pd: 'Stell dienen König direkt gegenöver den swatten König up e5 (mit genau een Feld Afstand dortwüschen).'
  },
  success: {
   de: 'Meisterhaft! Mit Ke5 eroberst du die Opposition – der schwarze König muss zur Seite weichen, und dein König bahnt dem Bauern den Weg zur Umwandlung.',
   en: 'Masterful! Ke5 seizes the opposition — Black’s king must step aside, letting your king escort the pawn to promotion.',
   pd: 'Meesterhaft! Mit Ke5 eroverst du de Oppositschoon – de swatte König mutt na de Siet wieken, un dien König maakt den Buern den Weg free.'
  }
 },
 {
  id: 'adv-pawnfork',
  fen: '4k3/ppp2ppp/8/2n1b3/8/3P4/PPP2PPP/3QK3 w - - 0 1',
  showStar: false,
  highlightFrom: 'd3',
  highlightTo: 'd4',
  accept: ['d3d4'],
  title: { de: '11. Die Bauerngabel', en: '11. The Pawn Fork', pd: '11. De Buerngavel' },
  desc: {
   de: 'Spielsituation: Schwarz hat Springer (c5) und Läufer (e5) nebeneinander auf die 5. Reihe gestellt. Greife beide Figuren gleichzeitig mit einem einzigen Bauernzug an!',
   en: 'Game situation: Black placed a knight (c5) and bishop (e5) side by side on the 5th rank. Attack both pieces at once with a single pawn push!',
   pd: 'Spölsituatschoon: Swatt hett Springer (c5) un Löper (e5) blangenanner up de 5. Reeg stellt. Griep beide Figuren gliektiedig mit eenen eenzigen Buerntoog an!'
  },
  hint: {
   de: 'Schiebe deinen Bauern von d3 ein Feld vor auf d4 – er bedroht dann sowohl c5 als auch e5.',
   en: 'Push your pawn from d3 to d4 — it attacks both c5 and e5 at the same time.',
   pd: 'Schuuv dienen Buern vun d3 een Feld vör up d4 – he bedroht denn c5 un e5 gliektiedig.'
  },
  success: {
   de: 'Klassische Bauerngabel! Selbst der kleinste Stein auf dem Brett gewinnt so eine volle Figur.',
   en: 'Classic pawn fork! Even the humblest piece on the board wins a full minor piece.',
   pd: 'Klassische Buerngavel! Sülvst de lüttste Steen up’t Brett winnt so eene vulle Figur.'
  }
 },
 {
  id: 'adv-dblcheck',
  fen: '3rkb2/3p1p2/4N3/8/8/8/5PPP/4R1K1 w - - 0 1',
  showStar: false,
  highlightFrom: 'e6',
  highlightTo: 'c7',
  checkMode: 'mate',
  title: { de: '12. Doppelschach-Matt', en: '12. Double-Check Mate', pd: '12. Dubbelschach-Matt' },
  desc: {
   de: 'Spielsituation: Beim Doppelschach geben zwei Figuren gleichzeitig Schach – der König MUSS ziehen, blocken oder schlagen ist unmöglich. Finde das sofortige Doppelschach-Matt!',
   en: 'Game situation: In a double check, two pieces attack the king at once — blocking or capturing is impossible. Find the immediate double-check mate!',
   pd: 'Spölsituatschoon: Bi’n Dubbelschach geevt twee Figuren gliektiedig Schach – de König MUTT teihn, blocken oder slahn geiht nich. Finn dat foortige Dubbelschach-Matt!'
  },
  hint: {
   de: 'Springe mit dem Springer von e6 nach c7 – er gibt Schach und deckt gleichzeitig den Turm auf e1 auf.',
   en: 'Jump the knight from e6 to c7 — it gives check while uncovering your rook on e1.',
   pd: 'Spring mit den Springer vun e6 na c7 – he gifft Schach un deckt gliektiedig den Toorn up e1 up.'
  },
  success: {
   de: 'Grandios! Sc7# ist Doppelschach und sofortiges Matt, weil der König von seinen eigenen Figuren eingeklemmt ist.',
   en: 'Brilliant! Nc7# is double check and instant checkmate because Black’s own pieces trap the king.',
   pd: 'Grandios! Sc7# is Dubbelschach un foorts Matt, wiel de König vun siene egen Figuren inklemmt is.'
  }
 },
 {
  id: 'adv-defender',
  fen: '4k3/2n2ppp/8/3q4/8/8/3Q1PPP/2R1K3 w - - 0 1',
  showStar: false,
  highlightFrom: 'c1',
  highlightTo: 'c7',
  accept: ['c1c7'],
  title: { de: '13. Verteidiger ausschalten', en: '13. Removing the Defender', pd: '13. Verdeediger utschalten' },
  desc: {
   de: 'Spielsituation: Die schwarze Dame auf d5 wird nur vom Springer auf c7 gedeckt. Schalte den einzigen Verteidiger aus!',
   en: 'Game situation: Black’s queen on d5 is defended only by the knight on c7. Eliminate the sole defender!',
   pd: 'Spölsituatschoon: De swatte Dame up d5 warrt blots vun den Springer up c7 deckt. Schalt den eenzigen Verdeediger ut!'
  },
  hint: {
   de: 'Schlage mit deinem Turm auf c1 den ungedeckten Springer auf c7.',
   en: 'Capture the undefended knight on c7 with your rook on c1.',
   pd: 'Slah mit dienen Toorn up c1 den ungedeckten Springer up c7.'
  },
  success: {
   de: 'Stark! Nach Txc7 verliert Schwarz den Springer – seine Dame steht ungedeckt und muss abgetauscht (Dxd2+ Kxd2) oder weggezogen werden.',
   en: 'Strong! After Rxc7 Black loses the knight — the queen is now undefended and must either trade off (Qxd2+ Kxd2) or retreat.',
   pd: 'Stark! Na Txc7 verlüst Swatt den Springer – siene Dame steiht ungedeckt un mutt aftuuscht (Dxd2+ Kxd2) oder wegtagen warrn.'
  }
 },
 {
  id: 'adv-rook7',
  fen: '6k1/1p3pp1/7p/8/8/8/5PPP/3R2K1 w - - 0 1',
  showStar: false,
  highlightFrom: 'd1',
  highlightTo: 'd7',
  accept: ['d1d7'],
  title: { de: '14. Turm auf der 7. Reihe', en: '14. Rook on the 7th Rank', pd: '14. Toorn up de 7. Reeg' },
  desc: {
   de: 'Spielsituation: Eine goldene Strategieregel lautet: „Türme gehören auf die 7. Reihe!“ Dringe mit deinem Turm ein, um den König abzuschneiden und die Bauernkette anzugreifen.',
   en: 'Game situation: A golden strategy rule says: “Put your rook on the 7th rank!” Invade to cut off the enemy king and attack the pawn chain.',
   pd: 'Spölsituatschoon: Eene gollene Strategieregel seggt: „Toorns höört up de 7. Reeg!“ Dring mit dienen Toorn in, üm den König aftosnieden un de Buern antofallen.'
  },
  hint: {
   de: 'Ziehe deinen Turm auf der offenen d-Linie bis auf d7.',
   en: 'Slide your rook up the open d-file all the way to d7.',
   pd: 'Teeh dienen Toorn up de apene d-Linie bet na d7.'
  },
  success: {
   de: 'Perfekt! Auf d7 greift dein Turm b7 und f7 an und sperrt den schwarzen König dauerhaft auf der Grundreihe ein.',
   en: 'Perfect! On d7 your rook attacks b7 and f7 while trapping Black’s king on the back rank.',
   pd: 'Perfekt! Up d7 grippt dien Toorn b7 un f7 an un sperrt den swatten König duerhaft up de Grundreeg in.'
  }
 },
 {
  id: 'adv-arabian',
  fen: '7k/R7/5N2/8/8/8/8/6K1 w - - 0 1',
  showStar: false,
  highlightFrom: 'a7',
  highlightTo: 'h7',
  checkMode: 'mate',
  title: { de: '15. Arabisches Matt', en: '15. Arabian Mate', pd: '15. Arabisches Matt' },
  desc: {
   de: 'Spielsituation: Dein Springer auf f6 nimmt dem schwarzen König in der Ecke das Fluchtfeld g8 und deckt gleichzeitig h7. Vollende das klassische Arabische Matt!',
   en: 'Game situation: Your knight on f6 takes away g8 from the cornered king and guards h7. Complete the classic Arabian Mate!',
   pd: 'Spölsituatschoon: Dien Springer up f6 nimmt den swatten König in de Eck dat Fluchtfeld g8 un deckt gliektiedig h7. Maak dat klassische Arabische Matt klaar!'
  },
  hint: {
   de: 'Ziehe den Turm von a7 direkt neben den König auf h7.',
   en: 'Slide the rook from a7 right next to the king on h7.',
   pd: 'Teeh den Toorn vun a7 direkt blangen den König up h7.'
  },
  success: {
   de: 'Schachmatt (Th7#)! Turm und Springer bilden in der Ecke eine der ältesten Matt-Kombinationen der Schachgeschichte.',
   en: 'Checkmate (Rh7#)! Rook and knight in the corner form one of the oldest mating patterns in chess history.',
   pd: 'Schachmatt (Th7#)! Toorn un Springer billt in de Eck eene vun de öllsten Matt-Kombinatschoonen in de Schachgeschichte.'
  }
 },
 {
  id: 'adv-ladder',
  fen: '3k4/R7/8/8/8/8/8/1R4K1 w - - 0 1',
  showStar: false,
  highlightFrom: 'b1',
  highlightTo: 'b8',
  checkMode: 'mate',
  title: { de: '16. Das Treppenmatt', en: '16. The Ladder Mate', pd: '16. Dat Treppenmatt' },
  desc: {
   de: 'Spielsituation: Dein Turm auf a7 schneidet dem schwarzen König die komplette 7. Reihe ab. Setze mit dem zweiten Turm das saubere Treppenmatt!',
   en: 'Game situation: Your rook on a7 cuts off the entire 7th rank. Deliver a clean ladder mate with your second rook!',
   pd: 'Spölsituatschoon: Dien Toorn up a7 snitt den swatten König de hele 7. Reeg af. Sett mit den tweeten Toorn dat saubere Treppenmatt!'
  },
  hint: {
   de: 'Ziehe den Turm von b1 ganz nach oben auf b8.',
   en: 'Move the rook from b1 all the way up to b8.',
   pd: 'Teeh den Toorn vun b1 ganz na baven up b8.'
  },
  success: {
   de: 'Sauberes Treppenmatt (Tb8#)! Mit zwei Türmen drängt man den gegnerischen König Reihe für Reihe an den Rand.',
   en: 'Clean ladder mate (Rb8#)! Two rooks push the enemy king rank by rank to the edge.',
   pd: 'Sauberes Treppenmatt (Tb8#)! Mit twee Toorns drängt man den gegnerschen König Reeg för Reeg an den Rand.'
  }
 },
 {
  id: 'adv-boden',
  fen: '2kr4/3p4/8/1B6/5B2/8/8/6K1 w - - 0 1',
  showStar: false,
  highlightFrom: 'b5',
  highlightTo: 'a6',
  checkMode: 'mate',
  title: { de: '17. Boden-Matt (2 Läufer)', en: '17. Boden’s Mate (2 Bishops)', pd: '17. Boden-Matt (2 Löpers)' },
  desc: {
   de: 'Spielsituation: Dein Läufer auf f4 kontrolliert die Fluchtfelder c7 und b8. Setze mit dem zweiten Läufer auf der kreuzenden Diagonale Schachmatt!',
   en: 'Game situation: Your bishop on f4 controls the escape squares c7 and b8. Deliver checkmate with your second bishop on the crisscrossing diagonal!',
   pd: 'Spölsituatschoon: Dien Löper up f4 kontrolleert de Fluchtfeller c7 un b8. Sett mit den tweeten Löper up de krüzende Diagonale Schachmatt!'
  },
  hint: {
   de: 'Ziehe den Läufer von b5 ein Feld schräg nach a6.',
   en: 'Slide the bishop from b5 one square diagonally to a6.',
   pd: 'Teeh den Löper vun b5 een Feld schraag na a6.'
  },
  success: {
   de: 'Wunderschönes Boden-Matt (La6#)! Zwei Läufer auf kreuzenden Diagonalen sind wie eine Schere.',
   en: 'Gorgeous Boden’s Mate (Ba6#)! Two bishops on crisscrossing diagonals slice like scissors.',
   pd: 'Wunnerschönes Boden-Matt (La6#)! Twee Löpers up krüzende Diagonalen sünd as eene Scheer.'
  }
 },
 {
  id: 'adv-bfork',
  fen: 'r3k1r1/8/8/3p4/2B5/7P/5PP1/6K1 w - - 0 1',
  showStar: false,
  highlightFrom: 'c4',
  highlightTo: 'd5',
  accept: ['c4d5'],
  title: { de: '18. Die Läufergabel', en: '18. The Bishop Fork', pd: '18. De Löpergavel' },
  desc: {
   de: 'Spielsituation: Beide schwarzen Türme stehen auf weißen Feldern der 8. Reihe (a8 und g8). Schlage den Bauern auf d5: Dein Läufer greift danach beide Türme gleichzeitig an!',
   en: 'Game situation: Both black rooks sit on light squares on the 8th rank (a8 and g8). Capture the pawn on d5: your bishop then attacks both rooks at once!',
   pd: 'Spölsituatschoon: Beide swatte Toorns staht up witte Feller vun de 8. Reeg (a8 un g8). Slah den Buern up d5: Dien Löper grippt dorna beide Toorns gliektiedig an!'
  },
  hint: {
   de: 'Schlage mit dem Läufer von c4 den Bauern auf d5.',
   en: 'Capture the pawn on d5 with the bishop from c4.',
   pd: 'Slah mit den Löper vun c4 den Buern up d5.'
  },
  success: {
   de: 'Volltreffer! Nach dem Schlag auf d5 greift der Läufer a8 und g8 gleichzeitig an – Schwarz verliert mindestens einen Turm.',
   en: 'Bullseye! After capturing on d5 the bishop attacks a8 and g8 simultaneously — Black loses a rook.',
   pd: 'Vulltreffer! Na dat Slahn up d5 grippt de Löper a8 un g8 gliektiedig an – Swatt verlüst tominnst eenen Toorn.'
  }
 },
 {
  id: 'adv-break',
  fen: '6k1/ppp5/8/PPP5/8/8/8/6K1 w - - 0 1',
  showStar: false,
  highlightFrom: 'b5',
  highlightTo: 'b6',
  accept: ['b5b6'],
  title: { de: '19. Der Bauerndurchbruch', en: '19. Pawn Breakthrough', pd: '19. De Buerndörchbrook' },
  desc: {
   de: 'Spielsituation: Drei weiße Bauern stehen drei schwarzen gegenüber, beide Könige sind weit weg. Opfere den mittleren Bauern, um einen unaufhaltsamen Freibauern zu erzwingen!',
   en: 'Game situation: Three white pawns face three black pawns while both kings are far away. Sacrifice the middle pawn to force an unstoppable passed pawn!',
   pd: 'Spölsituatschoon: Dree witte Buern staht dree swatten gegenöver, beide Könige sünd wiet weg. Opper den middelsten Buern, üm eenen unupholtsamen Friebuern to erzwingen!'
  },
  hint: {
   de: 'Ziehe den mittleren Bauern b5 nach b6 – egal wie Schwarz schlägt, bricht danach der andere Flügelbauer durch!',
   en: 'Push the middle pawn b5 to b6 — whichever way Black captures, the opposite wing pawn breaks through!',
   pd: 'Teeh den middelsten Buern b5 na b6 – egal woans Swatt sleiht, breckt dorna de annere Flögelbuer dörch!'
  },
  success: {
   de: 'Genial! Auf axb6 folgt c6, auf cxb6 folgt a6 – ein Bauer läuft sicher zur Dame durch.',
   en: 'Brilliant! After axb6 comes c6, and after cxb6 comes a6 — a pawn promotes unstoppably.',
   pd: 'Genial! Up axb6 folgt c6, up cxb6 folgt a6 – een Buer löppt seker to de Dame dörch.'
  }
 },
 {
  id: 'adv-square',
  fen: '7k/8/8/8/p7/4K3/8/8 w - - 0 1',
  showStar: false,
  highlightFrom: 'e3',
  highlightTo: 'd3',
  accept: ['e3d3', 'e3d4', 'e3d2'],
  title: { de: '20. Endspiel: Quadratregel', en: '20. Endgame: Rule of the Square', pd: '20. Endspöl: Quadratregel' },
  desc: {
   de: 'Spielsituation: Der schwarze a4-Bauer will zur Dame laufen (3 Schritte bis a1 → das gedachte Quadrat reicht bis zur d-Linie). Ziehe deinen König rechtzeitig ins Quadrat, um ihn einzuholen!',
   en: 'Game situation: Black’s a4 pawn is racing to promote (3 steps to a1 → its imaginary square reaches the d-file). Step your king into the square in time to catch it!',
   pd: 'Spölsituatschoon: De swatte a4-Buer will to de Dame lopen (3 Schritten bet a1 → dat dachte Quadrat reckt bet to de d-Linie). Teeh dienen König rechttiedig in’t Quadrat, üm em intohalen!'
  },
  hint: {
   de: 'Ziehe deinen König auf die d-Linie (z. B. Kd3) – damit stehst du im Quadrat des Bauern und fängst ihn sicher ab.',
   en: 'Step your king onto the d-file (e.g. Kd3) — once inside the pawn’s square, your king catches it.',
   pd: 'Teeh dienen König up de d-Linie (t. B. Kd3) – dormit steihst du in’t Quadrat vun den Buern un fangst em seker af.'
  },
  success: {
   de: 'Meisterhaft! Mit der Quadratregel erkennst du im Endspiel sofort, ob ein König einen Freibauern noch einholen kann. Alle 20 Fortgeschrittenen-Lektionen geschafft!',
   en: 'Masterful! With the Rule of the Square you can instantly tell if a king can catch a passed pawn. All 20 advanced lessons completed!',
   pd: 'Meesterhaft! Mit de Quadratregel kennst du in’t Endspöl foorts, of een König eenen Friebuern noch inhalen kann. All 20 Fortschreden-Lektschoonen schafft!'
  }
 }
];

const STORAGE_KEYS = {
 beginner: 'partygames_chess_tutorial_done',
 advanced: 'partygames_chess_tutorial_adv_done'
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

window.PartygamesChessTutorial = Object.freeze({
 LESSONS,
 BEGINNER_LESSONS: LESSONS,
 ADVANCED_LESSONS,
 loadDone,
 saveDone
});
})();
