// Add future releases at the top; keep previous entries for users who skip versions.
const RELEASE_HISTORY=[
  {
    "version": "7.8.3",
    "changes": {
      "de": [
        "Backgammon – Brett-Optik & Lesbarkeit: Deutlich höhere Brettfelder, sodass 5er-Stapel ohne Abschneiden in der Mitte passen; Punktzahlen (1–24) sitzen jetzt kontrastreich in eigenen Holz-Randleisten oben und unten.",
        "Backgammon – Würfel & Querformat: Größere 46-px-Würfel mit Zitter-Wurfanimation sowie automatisches 2-Spalten-Querformat-Layout beim Drehen des Smartphones.",
        "Backgammon lernen – Neues Untermenü mit 3 Lernmodi: Einsteiger-Tutorial (6 Übungen), neues Fortgeschrittenen-Tutorial (10 taktische Spielsituationen mit Einordnung & Tipps) sowie neue Übungspartie mit Coach (Vorab-Tipp & automatische Zugbewertung nach jedem Zug)."
      ],
      "en": [
        "Backgammon — Board polish & readability: Taller board points so 5-checker stacks never clip in the middle; point numbers (1–24) now sit in high-contrast wood border strips at the top and bottom.",
        "Backgammon — Dice & landscape mode: Larger 46px dice with shake-roll animation plus automatic 2-column landscape layout when rotating your phone.",
        "Learn Backgammon — New submenu with 3 modes: Beginner Tutorial (6 lessons), new Advanced Tutorial (10 tactical situations with context & hints), and Coached Practice Match (pre-move hints & automatic turn rating)."
      ],
      "pd": [
        "Backgammon – Brett-Optik & Lesborkeit: Düütlich högere Brettfeller, so dat 5er-Stapels ohn Afsnieden in de Midd passt; Punkttallen (1–24) sitt nu kontrastriek in egen Holt-Randliesten baven un ünnen.",
        "Backgammon – Wörpels & Dweerformat: Grötere 46-px-Wörpels mit Zitter-Worpanimatschoon un automatisches 2-Spalten-Dweerformat bi’n Dreihn vun’t Handy.",
        "Backgammon lehren – Neejet Ünnermenü mit 3 Lehrmodi: Instieger-Tutorial (6 Öven), nieget Fortschreden-Tutorial (10 taktische Spölsituatschoonen mit Tipps) un neeje Övenspartie mit Coach (Tipp vöraf & automatische Toogbewerten)."
      ]
    }
  },
  {
    "version": "7.8.2",
    "changes": {
      "de": [
        "Dokumentation aktualisiert: README.md um Schach, Backgammon, den Online-Modus von Kniffeln sowie die neuen CSV- und Lernfunktionen erweitert; Update-Anleitung.txt auf zehn Spiele und die neuen Modulordner (js/, i18n/, assets/) angepasst."
      ],
      "en": [
        "Documentation updated: Expanded README.md with Chess, Backgammon, Yahtzee Online, and CSV/learning features; updated Update-Anleitung.txt for ten games and the js/, i18n/, and assets/ directories."
      ],
      "pd": [
        "Dokumentatschoon aktualiseert: README.md üm Schach, Backgammon, den Online-Modus vun Kniffeln un de neejen CSV- un Lehrfunktschoonen utwiet; Update-Anleitung.txt up teihn Spölen un de neejen Modulordners (js/, i18n/, assets/) anpasst."
      ]
    }
  },
  {
    "version": "7.8.1",
    "changes": {
      "de": [
        "Backgammon – Würfelanzeige behoben: Würfel werden jetzt in beiden Farbvarianten kontrastreich und klar sichtbar dargestellt.",
        "Backgammon – Dark Mode: Brett, Spitzen und weiße/schwarze Spielsteine behalten jetzt auch im Dark Mode ihre klassischen Farbakzente und vollen Kontrast.",
        "Backgammon lernen – Kopfzeile: Überschrift skaliert auf schmalen Displays sauber, sodass „Spielregeln“ und „Zum Menü“ komplett auf den Bildschirm passen."
      ],
      "en": [
        "Backgammon — Fixed dice rendering: Dice are now clearly visible with high contrast in both themes.",
        "Backgammon — Dark Mode: The board, points, and white/black checkers now keep their classic color accents and crisp contrast in Dark Mode.",
        "Learn Backgammon — Header layout: Title scales cleanly on narrow screens so “Rules” and “Main menu” always fit."
      ],
      "pd": [
        "Backgammon – Wörpelanwiesung fixt: Wörpels warrt nu in beide Farvvarianten klaar un kontrastriek wiest.",
        "Backgammon – Dark Mode: Brett, Spitzen un witte/swatte Spölstenen behollt nu ok in’n Dark Mode ehre klassischen Farvakzenten un vullen Kontrast.",
        "Backgammon lehren – Koppzeil: Överschrift skaleert up smale Displays sauber, so dat „Spölregeln“ un „To’n Menü“ komplett up den Bildschirm passt."
      ]
    }
  },
  {
    "version": "7.8.0",
    "changes": {
      "de": [
        "Neues 10. Spiel – Backgammon (komplettiert das 5×2-Hauptmenü): Vollständig spielbare Backgammon-Engine mit exakter Zugpflicht (Bar-Vorrang, maximale Würfelzahl, höhere Zahl bei Teilzug, korrektes Abtragen), Teilzug-Undo, Pip-Count, Gammon (×2), Backgammon (×3), Match-Modus (1 / 3 / 5 Punkte) und optionalem Dopplerwürfel.",
        "Backgammon Offline & KI: Spielbar zu zweit an einem Gerät oder gegen die ausgelagerte 5-Stufen-KI (./js/backgammon-ai.js) mit Schieberegler.",
        "Backgammon Online & CSV: Nutzt den zentralen PartygamesNet-Stack (Räume 1–4, Code teilen, Reconnect, Netzwerkdiagnose) inklusive CSV-Export & -Import zum Zwischenspeichern und Fortsetzen.",
        "Backgammon lernen (Tutorial): 6 interaktive Einsteiger-Übungen (./js/backgammon-tutorial.js) zu Grundbewegung, Schlagen, Bar-Wiedereinstieg, Blockade, Pasch und Abtragen."
      ],
      "en": [
        "New 10th game — Backgammon (completing the 5×2 main grid): Full Backgammon engine with strict legal-move enforcement (bar priority, max dice, higher-die rule, exact bear-off), partial-move undo, pip counts, Gammon (×2), Backgammon (×3), match mode (1 / 3 / 5 pts), and optional Doubling Cube.",
        "Backgammon Offline & AI: Play 2-player locally or against the modular 5-level AI (./js/backgammon-ai.js) via slider.",
        "Backgammon Online & CSV: Powered by PartygamesNet (rooms 1–4, invite share, reconnect, diagnostics) plus CSV save/resume.",
        "Learn Backgammon (Tutorial): 6 interactive beginner lessons (./js/backgammon-tutorial.js) covering movement, hitting, bar entry, safe points, doubles, and bearing off."
      ],
      "pd": [
        "Nieget 10. Spöl – Backgammon (maakt dat 5×2-Hööftmenü vull): Vullstännige Backgammon-Engine mit exakte Toogpflicht (Bar-Vörrang, maximale Wörpeltall, högere Tall, korrektes Afdragen), Deeltoog-Undo, Pip-Count, Gammon (×2), Backgammon (×3), Match-Modus (1 / 3 / 5 Punkte) un optionalem Verdubbel-Wörpel.",
        "Backgammon Offline & KI: Spölbor to tweet an een Gerät oder gegen de utlagerte 5-Stufen-KI (./js/backgammon-ai.js) mit Schuuvregler.",
        "Backgammon Online & CSV: Bruukt PartygamesNet (Rüüm 1–4, Code delen, Reconnect, Nettwarkdiagnose) inkl. CSV-Export & -Import.",
        "Backgammon lehren (Tutorial): 6 interaktive Instieger-Öven (./js/backgammon-tutorial.js) to Grundbewegung, Slahn, Bar-Instieg, Blockade, Pasch un Afdragen."
      ]
    }
  },
  {
    "version": "7.7.10",
    "changes": {
      "de": [
        "Schach lernen – Fortgeschrittenen-Tutorial auf 20 Lektionen verdoppelt: 10 neue taktische & strategische Spielsituationen ergänzt (Bauerngabel, Doppelschach-Matt, Verteidiger ausschalten, Turm auf der 7. Reihe, Arabisches Matt, Treppenmatt, Boden-Matt, Läufergabel, Bauerndurchbruch und Endspiel-Quadratregel)."
      ],
      "en": [
        "Learn Chess — Advanced Tutorial doubled to 20 lessons: Added 10 new tactical & strategic situations (pawn fork, double-check mate, removing the defender, rook on the 7th rank, Arabian mate, ladder mate, Boden’s mate, bishop fork, pawn breakthrough, and endgame rule of the square)."
      ],
      "pd": [
        "Schach lehren – Fortschreden-Tutorial up 20 Lektschoonen verdubbelt: 10 neeje taktische & strategische Spölsituatschoonen ergänzt (Buerngavel, Dubbelschach-Matt, Verdeediger utschalten, Toorn up de 7. Reeg, Arabisches Matt, Treppenmatt, Boden-Matt, Löpergavel, Buerndörchbrook un Endspöl-Quadratregel)."
      ]
    }
  },
  {
    "version": "7.7.9",
    "changes": {
      "de": [
        "Schach lernen – Neues Untermenü mit drei Lernmodi:",
        "• Einsteiger-Tutorial: Die 10 Grundlagen-Übungen mit Zielstern und Fortschrittsanzeige.",
        "• Fortgeschrittenen-Tutorial (neu): 10 realistische Spielsituationen & Taktiken (Springergabel, Fesselung, Spieß, Abzugsschach, En passant, Doppelangriff, Ersticktes Matt, Dame+Läufer-Matt, Umwandlungstaktik, Endspiel-Opposition) mit Einordnung, ohne Zielstern und mit Tipp-Funktion.",
        "• Übungspartie mit Coach (neu): Komplette Partie gegen die 10-Stufen-KI mit „Tipp vorab“ (markiert den empfohlenen Zug) und automatischer Zugbewertung nach jedem eigenen Zug inkl. Hinweis auf bessere Alternativen."
      ],
      "en": [
        "Learn Chess — New submenu with three learning modes:",
        "• Beginner Tutorial: The 10 foundational exercises with target star and progress tracker.",
        "• Advanced Tutorial (new): 10 realistic tactical & endgame situations (knight fork, pin, skewer, discovered check, en passant, queen fork, smothered mate, battery mate, tactical promotion, endgame opposition) with context, no target star, and optional hints.",
        "• Coached Practice Match (new): Full game against the 10-level AI with pre-move hints and automatic post-move evaluation highlighting stronger alternatives."
      ],
      "pd": [
        "Schach lehren – Neejet Ünnermenü mit dree Lehrmodi:",
        "• Instieger-Tutorial: De 10 Grundlagen-Öven mit Teelstern un Fortschrittsanwiesung.",
        "• Fortschreden-Tutorial (nieg): 10 realistische Spölsituatschoonen & Taktiken (Springergavel, Fesseln, Speet, Aftoogschach, En passant, Dubbelangreep, Ersticktet Matt, Dame+Löper-Matt, Ümwanneln-Taktik, Endspöl-Oppositschoon) mit Inordnung, ohn Teelstern un mit Tipp-Funktschoon.",
        "• Övenspartie mit Coach (nieg): Komplette Partie gegen de 10-Stufen-KI mit „Tipp vöraf“ un automatische Toogbewerten na jeden egen Toog inkl. Henwies up betere Alternativen."
      ]
    }
  },
  {
    "version": "7.7.8",
    "changes": {
      "de": [
        "Schach – Interaktives Anfänger-Tutorial: Neuer Menüpunkt „Schach lernen (Tutorial)“ mit 10 interaktiven Übungen (Turm, Läufer, Dame, Springer, Bauernumwandlung, König, Schach abwehren, Rochade, Grundreihen-Matt, Damen-Matt) inkl. Tipp-Funktion, Zielmarkierung und lokal gespeichertem Fortschritt (./js/chess-tutorial.js).",
        "Schach-Hauptmenü: Untertitel von „Auf einem Gerät“ auf „An einem Gerät oder gegen Computer“ angepasst."
      ],
      "en": [
        "Chess — Interactive beginner tutorial: New “Learn Chess (Tutorial)” menu button with 10 interactive exercises (Rook, Bishop, Queen, Knight, Pawn Promotion, King, Escaping Check, Castling, Back-Rank Mate, Queen Checkmate) including hints, target markers, and saved progress (./js/chess-tutorial.js).",
        "Chess main menu: Updated the “On one device” subtitle to “On one device or against the computer”."
      ],
      "pd": [
        "Schach – Interaktivet Anfänger-Tutorial: Neejen Menüpunkt „Schach lehren (Tutorial)“ mit 10 interaktive Öven (Toorn, Löper, Dame, Springer, Buernümwanneln, König, Schach afwehren, Rochade, Grundregen-Matt, Damen-Matt) inkl. Tipp-Funktschoon, Teelmarkeren un lokal spiekerten Fortschritt (./js/chess-tutorial.js).",
        "Schach-Hööftmenü: Ünnertitel vun „Up een Gerät“ up „An een Gerät oder gegen Computer“ anpasst."
      ]
    }
  },
  {
    "version": "7.7.7",
    "changes": {
      "de": [
        "Schach (Offline) – 10-Stufen-KI-Schieberegler: Die Schach-KI in ./js/chess-ai.js ist jetzt modular in 10 fein abgestuften Spielstärken (Stufe 1 Anfänger ~450 Elo bis Stufe 10 Meister ~1.750+ Elo) über einen Live-Schieberegler einstellbar. Alte gespeicherte Stufen werden automatisch übernommen."
      ],
      "en": [
        "Chess (Offline) — 10-level AI slider: Modularized the chess engine in ./js/chess-ai.js into 10 finely graded levels (Level 1 Beginner ~450 Elo up to Level 10 Master ~1,750+ Elo) controlled via a live range slider. Previously saved settings migrate automatically."
      ],
      "pd": [
        "Schach (Offline) – 10-Stufen-KI-Schuuvregler: De Schach-KI in ./js/chess-ai.js is nu modular in 10 fien afstufte Spölstärken (Stufe 1 Anfänger ~450 Elo bet Stufe 10 Meester ~1.750+ Elo) över eenen Live-Schuuvregler instellbor. Ole spiekert Stufen warrt automatisch övernahmen."
      ]
    }
  },
  {
    "version": "7.7.6",
    "changes": {
      "de": [
        "Schach (Offline) – Neue 4. KI-Stufe „Meister“ (~1.550–1.800 Elo): Erweiterte Schach-Engine in ./js/chess-ai.js mit kompaktem Eröffnungsbuch, Zobrist-Transpositionstabelle, Killer-Move-Sortierung, tieferer Suche + Ruhesuche, Freibauern-/Königssicherheits-Bewertung und Web-Worker-Unterstützung für flüssige Bedienung ohne Ruckeln."
      ],
      "en": [
        "Chess (Offline) — New 4th AI level “Master” (~1,550–1,800 Elo): Upgraded chess engine in ./js/chess-ai.js with compact opening book, Zobrist transposition table, killer-move ordering, deeper search + quiescence, passed-pawn & king-safety evaluation, and Web Worker execution for smooth UI responsiveness."
      ],
      "pd": [
        "Schach (Offline) – Neeje 4. KI-Stufe „Meester“ (~1.550–1.800 Elo): Utboote Schach-Engine in ./js/chess-ai.js mit kompaktem Eröffnungsbook, Zobrist-Transpositionstabelle, Killer-Move-Sorteren, deeper Söök + Rohsöök, Friebuern-/Königssekerheits-Bewerten un Web-Worker för flüssige Bedienung ohn Ruckeln."
      ]
    }
  },
  {
    "version": "7.7.5",
    "changes": {
      "de": [
        "Schach – Gewinnanimation: Bei Schachmatt und Aufgabe startet jetzt die Partygames-Gewinnanimation (Konfetti mit Schach-Symbolen & Siegermelodie) sowohl offline als auch online auf beiden Geräten.",
        "Schach – KI-Auswahl: Zeigt nun die geschätzten Elo-Bereiche direkt im Auswahlmenü an (Leicht ~500–750 Elo, Mittel ~850–1.100 Elo, Stark ~1.200–1.450 Elo)."
      ],
      "en": [
        "Chess — Victory celebration: Checkmate and resignation now trigger the Partygames celebration (chess-themed confetti & victory melody) both offline and online on both devices.",
        "Chess — AI difficulty selector: Now displays estimated Elo ratings directly in the dropdown (Easy ~500–750 Elo, Medium ~850–1,100 Elo, Hard ~1,200–1,450 Elo)."
      ],
      "pd": [
        "Schach – Gewinnanimatschoon: Bi Schachmatt un Upgaav start nu de Partygames-Gewinnanimatschoon (Konfetti mit Schach-Symbolen & Siegermelodie) offline un online up beide Geräte.",
        "Schach – KI-Utwahl: Wiest nu de schätzten Elo-Weerten direkt in dat Utwahlmenü an (Licht ~500–750 Elo, Middel ~850–1.100 Elo, Stark ~1.200–1.450 Elo)."
      ]
    }
  },
  {
    "version": "7.7.4",
    "changes": {
      "de": [
        "Schach (Offline) – KI-Gegner in 3 Spielstärken (Leicht, Mittel, Stark): Ausgelagert in ./js/chess-ai.js (Alpha-Beta-Suche, Ruhesuche & Positionsbewertung, komplett offline im Browser spielbar, wahlweise als Weiß oder Schwarz inkl. automatischer Brettausrichtung und 2-Zug-Undo).",
        "Schach – Namensfelder: Eingabefelder für Weiß, Schwarz und Online-Namen werden beim Antippen jetzt vollständig markiert."
      ],
      "en": [
        "Chess (Offline) — 3-level AI opponent (Easy, Medium, Hard): Extracted into ./js/chess-ai.js (alpha-beta search, quiescence search & piece-square evaluation, 100% offline, playable as White or Black with automatic board orientation and 2-ply undo).",
        "Chess — Name inputs: White, Black, and online player name fields now auto-select all text on focus."
      ],
      "pd": [
        "Schach (Offline) – KI-Gegner in 3 Spölstärken (Licht, Middel, Stark): Utlagert in ./js/chess-ai.js (Alpha-Beta-Söök, Rohsöök & Positionsbewerten, komplett offline in’n Browser spölbor, as Witt oder Swatt inkl. automatische Brettutrichtung un 2-Toog-Undo).",
        "Schach – Naamfeller: Ingaavfeller för Witt, Swatt un Online-Naam warrt bi’n Antippen nu komplett markeert."
      ]
    }
  },
  {
    "version": "7.7.3",
    "changes": {
      "de": [
        "Schach – Figuren & Standard-Ansicht: Klassische Staunton-Figuren aus 7.7.1 wiederhergestellt und „Klassisch (Brett fest, alle Figuren aufrecht)“ als Standard-Einstellung für Offline-Partien gesetzt."
      ],
      "en": [
        "Chess — Pieces & default view: Restored the classic Staunton pieces from 7.7.1 and set “Classic (fixed board, all pieces upright)” as the default offline board view."
      ],
      "pd": [
        "Schach – Figuren & Standard-Ansicht: Klassische Staunton-Figuren ut 7.7.1 wedderherstellt un „Klassisch (Brett fast, all Figuren uprecht)“ as Standard-Instellung för Offline-Partien sett."
      ]
    }
  },
  {
    "version": "7.7.1",
    "changes": {
      "de": [
        "Schach – Übersetzungen & Dark-Mode-Feinschliff: Plattdeutsche Spielregeln ergänzt, Dark-Mode-Kontraste für Hinweistexte, Zugliste, Umwandlungs-Buttons und Zielpunkte auf dunklen Feldern optimiert.",
        "Startseite: Einladungstext von „Freunde einladen“ um Schach ergänzt."
      ],
      "en": [
        "Chess — Localization & Dark Mode polish: Added Low German (PD) rules and refined Dark Mode contrast for notes, move list, promotion buttons, and legal-move dots on dark squares.",
        "Home screen: Updated the “Invite friends” share text to include Chess."
      ],
      "pd": [
        "Schach – Översetten & Dark-Mode-Fiensliep: Plattdüütsche Spölregeln ergänzt, Dark-Mode-Kontrasten för Henwiestexten, Tooglist, Ümwanneln-Knöpp un Teelpunkte up dunkle Feller optimiert.",
        "Startsiet: Inladungstext vun „Frünnen inladen“ üm Schach ergänzt."
      ]
    }
  },
  {
    "version": "7.7.0",
    "changes": {
      "de": [
        "Neues 9. Spiel – Schach (Online & Offline): Vollständig spielbare Schach-Engine mit allen Regeln (Rochade, En passant, Bauernumwandlung, Schach/Schachmatt, Patt, 50-Züge-Regel, 3× Stellungswiederholung, Remis-Angebot, Aufgabe, Zugliste & geschlagene Figuren).",
        "Schach Online-Modus: Nutzt den zentralen PartygamesNet-Stack (Räume 1–4, 4-stelliger Code, Teilen-Link, Reconnect-Watchdog, Netzwerkdiagnose) inklusive Farbwahl (Zufällig/Weiß/Schwarz) und automatischer Brettausrichtung.",
        "Schach CSV-Export & -Import: Laufende Partien können als CSV gespeichert und später offline oder direkt als Online-Host (inkl. automatischer Namens- & Farbzuordnung) fortgesetzt werden.",
        "Offline Tisch-Modus („Gegenüber am Tisch“): Das Handy liegt flach zwischen beiden Spielern – schwarze Figuren und die obere Spielerleiste sind 180° gedreht, sodass beide dauerhaft richtig herum aufs Brett schauen.",
        "Hauptmenü auf kompaktes 5×2-Raster umgestellt (oben 5 Lokal-Spiele inkl. Perudo, unten die Online-Spiele inkl. Schach)."
      ],
      "en": [
        "New 9th game — Chess (Online & Offline): Full chess rules engine (castling, en passant, pawn promotion, check/checkmate, stalemate, 50-move rule, threefold repetition, draw offers, resign, move list & captured pieces).",
        "Chess Online mode: Powered by PartygamesNet (rooms 1–4, 4-digit code, invite share link, reconnect watchdog, network diagnostics) with host color selection and automatic board orientation.",
        "Chess CSV export & import: Save ongoing games to CSV and resume them later offline or directly as the online host (with automatic name & color matching).",
        "Offline Tabletop mode (Face-to-face): Place the phone flat between both players — Black's pieces and top status bar rotate 180° so both players view the board upright continuously.",
        "Upgraded home screen grid to a compact 5×2 layout (5 local games on top, online games including Chess on the bottom row)."
      ],
      "pd": [
        "Nieget 9. Spöl – Schach (Online & Offline): Vullstännig spölbore Schach-Engine mit all Regeln (Rochade, En passant, Buernümwanneln, Schach/Schachmatt, Patt, 50-Töög-Regel, 3× Stellungswedderhalen, Remis-Anbott, Upgaav, Tooglist & slagene Figuren).",
        "Schach Online-Modus: Bruukt den zentralen PartygamesNet-Stack (Rüüm 1–4, 4-stelligen Code, Delen-Link, Reconnect-Watchdog, Nettwarkdiagnose) inkl. Farvwahl un automatische Brettutrichtung.",
        "Schach CSV-Export & -Import: Lopen Partien köönt as CSV spiekert un later offline oder direkt as Online-Host (inkl. automatische Naam- & Farvtoordnung) wieterspölt warrn.",
        "Offline Disch-Modus („Gegenöver an’n Disch“): Dat Handy liggt flach twüschen beide Spelers – swatte Figuren un de bövere Spelerliest sünd 180° dreiht, dormit beide duerhaft richtig rüm up’t Brett kiekt.",
        "Hööftmenü up kompaktes 5×2-Raster ümstellt (baven 5 Lokal-Spölen inkl. Perudo, ünnen de Online-Spölen inkl. Schach)."
      ]
    }
  },
  {
    "version": "7.6.10",
    "changes": {
      "de": [
        "Kniffeln (Online CSV-Import): Fehlertolerante Namenszuordnung erweitert – Klammerzusätze wie „Mieke (KI, stark)“ werden beim Abgleich mit „Mieke“ automatisch erkannt (dreistufig: exakt → Basisname ohne Klammerzusatz → Wortanfang)."
      ],
      "en": [
        "Yahtzee (Online CSV import): Enhanced tolerant player name matching — parenthetical suffixes like “Mieke (AI, hard)” automatically match “Mieke” (three-tier matching: exact → base name without parentheses → word prefix)."
      ],
      "pd": [
        "Kniffeln (Online CSV-Import): Fehlertolerante Naamtoordnung utboot – Klammertoosätz as „Mieke (KI, stark)“ warrt bi’n Afgliek mit „Mieke“ automatisch erkennt (dreestufig: exakt → Basisnaam ohn Klammern → Woortanfang)."
      ]
    }
  },
  {
    "version": "7.6.9",
    "changes": {
      "de": [
        "Kniffeln (Online CSV-Import): Spieler werden beim Fortsetzen einer Online-Partie jetzt anhand ihres Namens zugeordnet. Ist derselbe Host aktiv, werden die verbundenen Gäste automatisch in die exakte Reihenfolge der CSV umsortiert (inkl. automatischer Index-Synchronisation per KN_STATE), sodass jeder Spieler mit seinen eigenen Werten und in der ursprünglichen Zugreihenfolge weiterspielt."
      ],
      "en": [
        "Yahtzee (Online CSV import): Players are now matched by name when resuming an online match. When the same host is active, connected guests are automatically reordered to match the exact CSV turn order (with automatic index sync via KN_STATE) so everyone continues with their own scores."
      ],
      "pd": [
        "Kniffeln (Online CSV-Import): Spelers warrt bi’t Wieterspölen vun eene Online-Partie nu an’n Naam toordnet. Is desülvige Host aktiv, warrt de verbunnen Gäste automatisch in de exakte Reeg vun de CSV ümsorteert (inkl. automatische Index-Synchronisatschoon över KN_STATE), dormit jeder Speler mit siene egen Weerten un in de oorsprüngliche Toogreeg wieterspölt."
      ]
    }
  },
  {
    "version": "7.6.8",
    "changes": {
      "de": [
        "Online-Lobbys (Schwimmen, Kniffeln & Pokern): Überlauf des „Aktualisieren“-Buttons in der Zeile „Räume (1–4)“ auf schmalen Displays behoben (kompaktere Button-Abstände und sauberer Umbruch innerhalb des Rahmens)."
      ],
      "en": [
        "Online lobbies (Thirty-One, Yahtzee & Poker): Fixed the “Refresh” button overflowing the “Rooms (1–4)” header box on narrow screens (more compact spacing and clean wrapping inside the card)."
      ],
      "pd": [
        "Online-Lobbys (Swemmen, Kniffeln & Pokern): Överloop vun den „Aktualisieren“-Knopp in de Reeg „Rüüm (1–4)“ up smale Displays utbessert (kompaktere Knopp-Afstänn un saubern Ümbruch binnen den Rahmen)."
      ]
    }
  },
  {
    "version": "7.6.7",
    "changes": {
      "de": [
        "Kniffeln (Online): Absturz nach vielen Zügen / Folge-Kniffel behoben – der lokale Undo-Verlauf (history) wird bei KN_STATE-Updates nicht mehr über WebRTC mitgesendet, sodass kein RangeError mehr entsteht.",
        "Kniffeln (CSV-Import): Der Host kann eine gesicherte CSV nun direkt in einer aktiven Online-Partie laden und sofort an alle Gäste synchronisieren; außerhalb einer Online-Sitzung wechselt der Import sicher in den lokalen Modus (keine gesperrte Eingabe mehr).",
        "Netzwerkdiagnose verbessert: Loggt bei Sendefehlern nun Nachrichtentyp und Byte-Größe, zeigt für Kniffeln/Pokern-Hosts die echte Raumnummer an und drosselt wiederholte Hintergrund-Netzwerkfehler."
      ],
      "en": [
        "Yahtzee (Online): Fixed crash after many turns / bonus Yahtzee — local undo history is no longer included in KN_STATE broadcasts over WebRTC, preventing RangeError send failures.",
        "Yahtzee (CSV import): The host can now load a saved CSV directly into an active online match and broadcast it immediately to all guests; outside an active online session, import safely uses local mode instead of locking input.",
        "Improved network diagnostics: send failures now log message type and byte size, Yahtzee/Poker host rooms report their actual room slot, and rapid background network-error bursts are throttled."
      ],
      "pd": [
        "Kniffeln (Online): Afstört na vele Töög / Följe-Kniffel utbessert – de lokale Undo-Verlöp (history) warrt bi KN_STATE-Updates nich mehr över WebRTC mitschickt, dormit keen RangeError mehr kummt.",
        "Kniffeln (CSV-Import): De Host kann eene spiekert CSV nu direkt in eene aktive Online-Partie laden un foorts an all Gäste synchroniseren; buten eene Online-Sitzung wesselt de Import seker in den lokalen Modus (keen sperrte Ingaav mehr).",
        "Nettwarkdiagnose verbetert: Schrifft bi Sendefehlern nu Nahrichtentyp un Byte-Grött mit, wiest för Kniffeln/Pokern-Hosts de echte Ruumnummer un drosselt wedderholte Achtergrund-Nettwarkfehler."
      ]
    }
  },
  {
    "version": "7.6.6",
    "changes": {
      "de": [
        "CSS-Hygiene: Verwaiste Alt-Regeln (.menu-info-row, .hs-menu-guide, .round-mini-352) entfernt und doppelte Selektoren (.collection-panel[hidden], .collection-footer, #screen-setup-internet input) sauber zusammengeführt.",
        "Release-Historie gestrafft: Einträge von 7.0.0 bis 7.6.0 auf die wichtigsten Meilensteine verdichtet; Details ab 7.6.1 bleiben vollständig erhalten."
      ],
      "en": [
        "CSS hygiene: removed orphaned legacy rules (.menu-info-row, .hs-menu-guide, .round-mini-352) and consolidated duplicate selectors (.collection-panel[hidden], .collection-footer, #screen-setup-internet input).",
        "Streamlined release history: condensed versions 7.0.0 through 7.6.0 into a milestone summary while keeping full details from 7.6.1 onward."
      ],
      "pd": [
        "CSS-Hygiene: Ole nich mehr bruukte Regeln (.menu-info-row, .hs-menu-guide, .round-mini-352) wegmaakt un dubbelte Selektoren (.collection-panel[hidden], .collection-footer, #screen-setup-internet input) sauber tohoopföhrt.",
        "Release-Historie slanker maakt: Indrääg vun 7.0.0 bet 7.6.0 up de wichtigsten Mielensteene verdicht; Details vun 7.6.1 an blievt vullstännig erholden."
      ]
    }
  },
  {
    "version": "7.6.5",
    "changes": {
      "de": [
        "Wörterbücher bereinigt: Verwaiste Alt-Einträge aus i18n/en.json und i18n/pd.json entfernt (~140 KB kleiner im Offline-Cache).",
        "SVG-Sprite aufgeräumt: Teilen-Symbol zentral als #fa-share eingebunden (statt 7× inline) und 8 ungenutzte Alt-Symbole entfernt."
      ],
      "en": [
        "Cleaned up localization dictionaries: removed orphaned legacy entries from i18n/en.json and i18n/pd.json (~140 KB smaller offline cache).",
        "Cleaned up SVG sprite: centralized the share icon as #fa-share (instead of 7 inline copies) and removed 8 unused legacy symbols."
      ],
      "pd": [
        "Wöörböker upröömt: Ole nich mehr bruukte Indrääg ut i18n/en.json un i18n/pd.json wegmaakt (~140 KB lütter in’n Offline-Cache).",
        "SVG-Sprite upröömt: Delen-Symbol zentral as #fa-share inbunnen (statt 7× inline) un 8 unbruukte Alt-Symbole wegmaakt."
      ]
    }
  },
  {
    "version": "7.6.4",
    "changes": {
      "de": [
        "Startseite für kompaktere Smartphone-Displays optimiert: Versteckte Spiel-Panels reservieren keine unsichtbare Höhe mehr, und bei geringerer Bildschirmhöhe (≤ 760 px) werden Abstände und Button-Höhen automatisch kompakter, sodass das Hauptmenü ohne Scrollen vollständig sichtbar bleibt."
      ],
      "en": [
        "Optimized the home screen for shorter smartphone displays: hidden game panels no longer reserve invisible height, and spacing/button heights adapt automatically on compact screens (≤ 760 px) so the menu fits without scrolling."
      ],
      "pd": [
        "Startsiet för lüttere Smartphone-Displays optimiert: Versteckte Spöl-Panels reserveert keen unsichtbore Höögd mehr, un bi lüttere Bildschirmhöögd (≤ 760 px) warrt Afstänn un Knopp-Höögd automatisch kompakter, dormit dat Hööftmenü ohn Scrollen kumplett to sehn blifft."
      ]
    }
  },
  {
    "version": "7.6.3",
    "changes": {
      "de": [
        "Online-Lobbys (Schwimmen, Kniffeln & Pokern): Einladungs-Buttons einheitlich in „Code teilen & einladen“ umbenannt und mit dem Teilen-Symbol vor dem Text versehen."
      ],
      "en": [
        "Online lobbies (Thirty-One, Yahtzee & Poker): Renamed share buttons consistently to “Share code & invite” with the share icon placed before the label."
      ],
      "pd": [
        "Online-Lobbys (Swemmen, Kniffeln & Pokern): Inladungs-Knöpp eenheitlich in „Code delen & inladen“ ümbenöömt un mit dat Delen-Symbol vör den Text versehn."
      ]
    }
  },
  {
    "version": "7.6.2",
    "changes": {
      "de": [
        "Online-Lobbys (Schwimmen, Kniffeln & Pokern): Beim Teilen/Kopieren des Zugangscodes wird auf unterstützten Geräten jetzt direkt das native Teilen-Menü (navigator.share) geöffnet; ohne Teilen-API bleibt der automatische Zwischenablage-Fallback aktiv."
      ],
      "en": [
        "Online lobbies (Thirty-One, Yahtzee & Poker): Sharing the access code now opens the native share sheet (navigator.share) on supported devices, with automatic clipboard fallback where unavailable."
      ],
      "pd": [
        "Online-Lobbys (Swemmen, Kniffeln & Pokern): Bi’t Delen/Kopeeren vun den Togangscode warrt up ünnerstütt Geräte nu direkt dat native Delen-Menü (navigator.share) apenmaakt; ohn Delen-API blifft de automatische Twüschenaflaag-Fallback aktiv."
      ]
    }
  },
  {
    "version": "7.6.1",
    "changes": {
      "de": [
        "Startseite: Neuer Button „Freunde einladen“ mit Teilen-Symbol oben rechts neben „Partygames“ (nutzt das Teilen-Menü oder kopiert den Einladungstext mit https://t1p.de/partygames).",
        "Online-Lobbys (Schwimmen, Kniffeln & Pokern): Der Teilen-/Kopiertext für den Zugangscode enthält nun ebenfalls direkt den Link https://t1p.de/partygames."
      ],
      "en": [
        "Home screen: Added an “Invite friends” button with share icon next to “Partygames” (uses the native share sheet or copies the invitation text with https://t1p.de/partygames).",
        "Online lobbies (Thirty-One, Yahtzee & Poker): Copying the access code / lobby invitation now also includes the link https://t1p.de/partygames."
      ],
      "pd": [
        "Startsiet: Neejen Knopp „Frünnen inladen“ mit Delen-Symbol baven rechts blangen „Partygames“ (bruukt dat Delen-Menü oder kopeert den Inladungstext mit https://t1p.de/partygames).",
        "Online-Lobbys (Swemmen, Kniffeln & Pokern): De Delen-/Kopeertext för den Togangscode hett nu ok direkt den Link https://t1p.de/partygames dorbi."
      ]
    }
  },
  {
    "version": "7.6.0",
    "changes": {
      "de": [
        "Zusammenfassung 7.0.0–7.6.0: Pokern (Texas Hold’em No-Limit) als achtes Spiel ergänzt (Online & Offline gegen KI mit 3 Stärken, Showdown-Zoom, Tisch-Journal und Siegesanimation).",
        "Plattdeutsch (Emsland / PD) als dritte Sprache eingeführt, Wörterbücher nach ./i18n/ und Secret-Hitler-Vorlagen als WebP nach ./assets/ ausgelagert.",
        "Architektur modernisiert: Schwimmen in strict-mode-IIFE gekapselt, zentrales PartygamesNet (PeerJS, ICE, Room-Scanner, Watchdog, Diagnose), PartygamesUI, #partygames-core, einheitlicher Dark Mode mit gelben Akzenten und erweitertes release_check.py."
      ],
      "en": [
        "Summary 7.0.0–7.6.0: Added Poker (Texas Hold’em No-Limit) as the 8th game (online & offline vs. AI with 3 levels, showdown zoom, table log, and victory celebration).",
        "Introduced Low German (Emsland / PD) as a third language, externalized dictionaries to ./i18n/ and Secret Hitler boards as WebP to ./assets/.",
        "Modernized architecture: encapsulated Thirty-One in a strict-mode IIFE, added shared PartygamesNet (PeerJS, ICE, room scanner, watchdog, diagnostics), PartygamesUI, #partygames-core, unified Dark Mode with amber accents, and expanded release_check.py."
      ],
      "pd": [
        "Tosamenfaten 7.0.0–7.6.0: Pokern (Texas Hold’em No-Limit) as achtes Spöl dorto (Online & Offline gegen KI mit 3 Stärken, Showdown-Zoom, Disch-Journal un Siegesanimatschoon).",
        "Plattdüütsch (Emsland / PD) as drüdde Spraak inföhrt, Wöörböker na ./i18n/ un Secret-Hitler-Vörlagen as WebP na ./assets/ utlagert.",
        "Architektur moderniseert: Swemmen in strict-mode-IIFE kapselt, zentralet PartygamesNet (PeerJS, ICE, Room-Scanner, Watchdog, Diagnose), PartygamesUI, #partygames-core, eenheitlichen Dark Mode mit geele Akzenten un utboot release_check.py."
      ]
    }
  },
  {
    "version": "6.9.5",
    "changes": {
      "de": [
        "Zusammenfassung 6.0.0–6.9.x: Perudo als neues Spiel ergänzt, Kniffeln mit KI/Optionen/CSV-Export & Online-Lobby ausgebaut, einheitliches Hauptmenü und Dark-Mode-Kontraste umgesetzt."
      ],
      "en": [
        "Summary 6.0.0–6.9.x: Added Perudo, expanded Yahtzee with AI/options/CSV export & online lobby, unified the main menu, and improved dark-mode contrast."
      ],
      "pd": [
        "Tosamenfaten 6.0.0–6.9.x: Perudo as nee Spöl dorto, Kniffeln mit KI/Optschonen/CSV-Export & Online-Lobby utboot, eenheitlich Hööftmenü un Dark-Mode-Kontraste maakt."
      ]
    }
  },
  {
    "version": "5.9.9",
    "changes": {
      "de": [
        "Zusammenfassung 5.0.0–5.9.x: Sammlung auf „Partygames“ erweitert, Hochstapler, Werwolf, Secret Hitler, Meiern und Kniffeln ergänzt sowie Update-Glocke, Themes und Desktop-Layout aufgebaut."
      ],
      "en": [
        "Summary 5.0.0–5.9.x: Expanded the collection to “Partygames”, added Impostor, Werewolf, Secret Hitler, Mia, and Yahtzee, and introduced the update bell, themes, and desktop layout."
      ],
      "pd": [
        "Tosamenfaten 5.0.0–5.9.x: Sammlung up „Partygames“ utboot, Hochstapler, Werwulv, Secret Hitler, Meiern un Kniffeln dorto un Update-Glocke, Themes un Desktop-Layout inricht."
      ]
    }
  },
  {
    "version": "4.9.9",
    "changes": {
      "de": [
        "Zusammenfassung 4.0.0–4.9.x: Schwimmen mit privaten Kartenansichten, Geberentscheidung, 7–8–9-Regel, Wischauswahl, eingebetteten SVG-Karten, Match-Statistik, Netzwerkdiagnose und Reload-Schutz ausgebaut."
      ],
      "en": [
        "Summary 4.0.0–4.9.x: Expanded Thirty-One with private card views, dealer choice, 7–8–9 rule, swipe selection, embedded SVG cards, match stats, network diagnostics, and reload protection."
      ],
      "pd": [
        "Tosamenfaten 4.0.0–4.9.x: Swemmen mit private Kortenansichten, Geverentscheedung, 7–8–9-Regel, Wischutwahl, inbouede SVG-Korten, Match-Statistik, Nettwarkdiagnose un Reload-Schutz utboot."
      ]
    }
  },
  {
    "version": "3.9.9",
    "changes": {
      "de": [
        "Zusammenfassung 3.0.0–3.9.x: Lobby-Erstellung mit Rückmeldung bei belegten Raumcodes, angepasste Versionsanzeige und Spielbezeichnung."
      ],
      "en": [
        "Summary 3.0.0–3.9.x: Lobby creation with feedback on occupied room codes, revised version display, and game naming."
      ],
      "pd": [
        "Tosamenfaten 3.0.0–3.9.x: Lobby-Maken mit Antwoort bi besette Ruumcodes, anpasste Versionswiesung un Spölnaam."
      ]
    }
  },
  {
    "version": "2.9.9",
    "changes": {
      "de": [
        "Zusammenfassung 2.0.0–2.9.x: Grundspiel Schwimmen für Pass-and-Play und Raumcode-Multiplayer, Blitz-/Knack-Wertung, Lebensübersicht, 7–8–9-Mitte und mobile Verbesserungen."
      ],
      "en": [
        "Summary 2.0.0–2.9.x: Core Thirty-One game for pass-and-play and room-code multiplayer, Blitz/Knack scoring, lives overview, 7–8–9 center rule, and mobile improvements."
      ],
      "pd": [
        "Tosamenfaten 2.0.0–2.9.x: Grundspöl Swemmen för Pass-and-Play un Ruumcode-Multiplayer, Blitz-/Knack-Wertung, Levenöversicht, 7–8–9-Mitt un mobile Verbeterungen."
      ]
    }
  }
];
const RELEASE={
 version:RELEASE_HISTORY[0].version,
 history:RELEASE_HISTORY,
 // Compatibility summary for update dialogs predating version-history support.
 changes:Object.fromEntries(['de','en','pd'].map(language=>[language,
  RELEASE_HISTORY.filter(entry=>entry.version!=='5.4.14').flatMap(entry=>
   entry.changes[language].map(note=>'Version '+entry.version+': '+note)
  )
 ]))
};
const BASE = new URL(self.registration.scope);
const CACHE_PREFIX = 'partygames-shell-' + encodeURIComponent(BASE.pathname) + '-';
const CACHE = CACHE_PREFIX + RELEASE.version;
const SHELL = [
    './index.html', './update.html', './manifest.webmanifest',
    './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png'
,
    './assets/sh-fascist.webp', './assets/sh-liberal.webp', './assets/sh-roles.webp'
,
    './i18n/en.json', './i18n/pd.json',
    './js/chess-ai.js', './js/chess-tutorial.js',
    './js/backgammon-ai.js', './js/backgammon-tutorial.js'
];
const TERMS_URL = new URL('./hochstapler-begriffe.json', BASE).href;
const TERMS_PATH = new URL(TERMS_URL).pathname;
const DATA_CACHE = 'partygames-data-' + encodeURIComponent(BASE.pathname);
const ENTRY = new URL('./index.html', BASE).href;
const ENTRY_PATH = new URL(ENTRY).pathname;
const ASSET_URLS = new Set(SHELL.slice(1).map(path => new URL(path, BASE).href));
const INSTALL_ATTEMPTS = 3;
const RETRY_DELAY_MS = 1500;

function belongsToApp(url) {
    return url.origin === BASE.origin && url.pathname.startsWith(BASE.pathname);
}

function applicationVersion(html) {
    const tags = html.match(/<meta\b[^>]*>/gi) || [];
    const versionTag = tags.find(tag => /\bname\s*=\s*["']application-version["']/i.test(tag));
    return versionTag?.match(/\bcontent\s*=\s*["']([^"']+)["']/i)?.[1] || '';
}

async function releaseFetch(path, timeout) {
    const url = new URL(path, BASE);
    url.searchParams.set('pg-release', RELEASE.version);
    url.searchParams.set('pg-request', Date.now().toString(36) + '-' + Math.random().toString(36).slice(2));
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
        const response = await fetch(url, { cache: 'no-store', signal: controller.signal });
        if (!response.ok) throw new Error('HTTP_' + response.status);
        const body = await response.arrayBuffer();
        const headers = new Headers(response.headers);
        headers.delete('content-encoding');
        headers.delete('content-length');
        return new Response(body, { status: response.status, statusText: response.statusText, headers });
    } finally {
        clearTimeout(timer);
    }
}

async function fetchMatchingEntry() {
    let lastError;
    for (let attempt = 0; attempt < INSTALL_ATTEMPTS; attempt++) {
        try {
            const response = await releaseFetch('./index.html', 20000);
            if (applicationVersion(await response.clone().text()) !== RELEASE.version) {
                throw new Error('RELEASE_MISMATCH');
            }
            return response;
        } catch (error) {
            lastError = error;
            if (attempt + 1 < INSTALL_ATTEMPTS) {
                await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS));
            }
        }
    }
    throw lastError;
}

async function notifyInstallationError(error) {
    const code = error?.message === 'RELEASE_MISMATCH' ? 'RELEASE_MISMATCH' : 'INSTALL_FAILED';
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of clients) {
        try {
            if (belongsToApp(new URL(client.url))) {
                client.postMessage({ type: 'PARTYGAMES_INSTALL_ERROR', version: RELEASE.version, code });
            }
        } catch (notificationError) {
            console.warn('Unable to notify an app window:', notificationError);
        }
    }
}

async function installRelease() {
    try {
        const response = await fetchMatchingEntry();
        const cache = await caches.open(CACHE);
        await cache.put(ENTRY, response);
        // Optional assets must not prevent installing the validated application shell.
        const optionalAssets = SHELL.slice(1).map(async path => {
            const asset = await releaseFetch(path, 5000);
            await cache.put(new URL(path, BASE).href, asset);
        });
        await Promise.allSettled([...optionalAssets, refreshTerms(5000)]);
    } catch (error) {
        try { await notifyInstallationError(error); } catch (notificationError) {
            console.warn('Installation error notification failed:', notificationError);
        }
        throw error;
    }
}

// Optional content file: network first so edits appear quickly, saved copy when offline. It is not part of the versioned shell.
// Keep this parser aligned with the app; the release check compares both copies.
const EXTRA_MAX_CHARS=200000,EXTRA_MAX_CATS=30,EXTRA_MAX_TERMS=2000,EXTRA_TERM_MAX=40;
const BAD_KEYS=new Set(['__proto__','constructor','prototype','Alle Kategorien']);
function cleanTerm(value) {
 if(typeof value!=='string'||/[\u0000-\u001f\u007f<>|]/.test(value))return '';
 const trimmed=value.trim();
 return trimmed.length>0&&trimmed.length<=EXTRA_TERM_MAX?trimmed.replace(/\s+/g,' '):'';
}
function parseExtra(text){
 if(typeof text!=='string'||text.length>EXTRA_MAX_CHARS)throw new Error('size');
 let data;try{data=JSON.parse(text)}catch(_){throw new Error('json')}
 if(!data||typeof data!=='object'||Array.isArray(data)||data.format!==1||!data.kategorien||typeof data.kategorien!=='object'||Array.isArray(data.kategorien))throw new Error('format');
 const cats=new Map();let count=0,skipped=0;const names=Object.keys(data.kategorien);
 if(names.length>EXTRA_MAX_CATS)throw new Error('format');
 for(const name of names){
  const label=typeof name==='string'?name.trim():'';
  if(!label||label.length>40||BAD_KEYS.has(label)||/[\u0000-\u001f\u007f<>|]/.test(label)){skipped++;continue}
  const list=data.kategorien[name];if(!Array.isArray(list)||list.length>EXTRA_MAX_TERMS)throw new Error('format');
  const entry=cats.get(label)||{de:[],en:[]},seenDe=new Set(entry.de.map(w=>w.toLocaleLowerCase('de'))),seenEn=new Set(entry.en.map(w=>w.toLocaleLowerCase('en')));
  for(const item of list){
   const de=cleanTerm(typeof item==='string'?item:item?.de),en=cleanTerm(typeof item==='string'?item:(item?.en??item?.de));
   if(!de||!en){skipped++;continue}
   const kd=de.toLocaleLowerCase('de'),ke=en.toLocaleLowerCase('en');
   if(seenDe.has(kd)||seenEn.has(ke)){skipped++;continue}
   seenDe.add(kd);seenEn.add(ke);entry.de.push(de);entry.en.push(en);count++
  }
  if(entry.de.length)cats.set(label,entry)
 }
 if(!count)throw new Error('empty');
 return {cats,count,stand:typeof data.stand==='string'&&/^[0-9A-Za-z .:\-]{1,30}$/.test(data.stand)?data.stand:'',skipped};
}

async function refreshTerms(timeout) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
        const response = await fetch(new Request(TERMS_URL, { cache: 'no-store' }), { signal: controller.signal });
        if (!response.ok) return response;
        const text = await response.text();
        try { parseExtra(text); }
        catch (_) { return new Response('Invalid terms', { status: 502 }); }
        const valid = new Response(text, { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
        try {
            const cache = await caches.open(DATA_CACHE);
            await cache.put(TERMS_URL, valid.clone());
        } catch (error) { console.warn('Terms could not be cached:', error); }
        return valid;
    } finally {
        clearTimeout(timer);
    }
}

async function termsResponse() {
    let failure;
    try {
        const response = await refreshTerms(8000);
        if (response.ok) return response;
        failure = response;
    } catch (_) {
        failure = new Response('{}', { status: 504, statusText: 'Terms unavailable' });
    }
    try {
        const cache = await caches.open(DATA_CACHE);
        const saved = await cache.match(TERMS_URL);
        if (saved?.ok) {
            const text = await saved.text();
            parseExtra(text);
            return new Response(text, { headers: {
                'Content-Type': 'application/json; charset=utf-8',
                'X-Partygames-Terms': 'saved'
            } });
        }
    } catch (_) { /* Ignore unavailable cache or invalid entries from an earlier release. */ }
    return failure;
}

async function activateRelease() {
    await self.clients.claim();
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const appWindows = clients.filter(client => {
        try { return belongsToApp(new URL(client.url)); } catch (_) { return false; }
    });
    // Other open windows may still need their old release cache.
    if (appWindows.length > 1) return;
    const keys = await caches.keys();
    await Promise.all(keys
        .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE)
        .map(key => caches.delete(key)));
}

async function readShellCache(key) {
    let cache;
    try {
        cache = await caches.open(CACHE);
        return { cache, saved: await cache.match(key) };
    } catch (error) {
        console.warn('Shell cache could not be read:', error);
        return { cache, saved: undefined };
    }
}

async function storeShellResponse(cache, key, response) {
    if (!cache || !response.ok) return;
    try { await cache.put(key, response.clone()); }
    catch (error) { console.warn('Shell response could not be cached:', error); }
}

async function cachedAsset(request) {
    const { cache, saved } = await readShellCache(request);
    if (saved) return saved;
    const response = await fetch(request);
    await storeShellResponse(cache, request, response);
    return response;
}

async function applicationNavigation(request, forceRefresh) {
    const { cache, saved } = await readShellCache(ENTRY);
    if (saved && !forceRefresh) return saved;
    try {
        const response = forceRefresh
            ? await releaseFetch('./index.html', 20000)
            : await fetch(request);
        if (!response.ok) return saved || response;
        const sameRelease = applicationVersion(await response.clone().text()) === RELEASE.version;
        // Never replace the cached shell with HTML from another release.
        if (!sameRelease) return saved || response;
        await storeShellResponse(cache, ENTRY, response);
        return response;
    } catch (error) {
        if (saved) return saved;
        throw error;
    }
}

self.addEventListener('install', event => event.waitUntil(installRelease()));
self.addEventListener('activate', event => event.waitUntil(activateRelease()));
self.addEventListener('message', event => {
    if (event.data?.type === 'GET_RELEASE') event.ports?.[0]?.postMessage(RELEASE);
    if (event.data?.type === 'SKIP_WAITING' && (!event.data.version || event.data.version === RELEASE.version)) {
        event.waitUntil(self.skipWaiting());
    }
});
self.addEventListener('fetch', event => {
    const request = event.request;
    const url = new URL(request.url);
    if (request.method !== 'GET' || !belongsToApp(url)) return;
    if (request.mode === 'navigate' && (url.pathname === BASE.pathname || url.pathname === ENTRY_PATH)) {
        event.respondWith(applicationNavigation(request, url.searchParams.has('_collection_reload')));
    } else if (url.pathname === TERMS_PATH) {
        event.respondWith(termsResponse());
    } else if (ASSET_URLS.has(url.href)) {
        event.respondWith(cachedAsset(request));
    }
});
