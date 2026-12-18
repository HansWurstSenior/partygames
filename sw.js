// Add future releases at the top; keep previous entries for users who skip versions.
const RELEASE_HISTORY=[
  {
    "version": "10.0.8",
    "changes": {
      "de": [
        "Kniffeln: Bisheriges „Kniffel Extreme“ (6× W6) in „Kniffel Pro“ umbenannt und neue Variante „Kniffel Extreme“ (5× W6 + 1× W10 mit Augen 0–9, inkl. 0/7/8/9-Punkte-Rendering, erweiterten Straßen/Highway 0–9 und eigenem Statistik-Tab) eingebaut.",
        "Kniffeln Setup: Hinweistext unter den Dropdowns („Mehrere Kniffel: …“) passt sich jetzt dynamisch an Kniffel Pro / Kniffel Extreme (+75 Pkt. / 2× 6er: +150 Pkt.) an."
      ],
      "en": [
        "Yahtzee: Renamed previous “Kniffel Extreme” (6× d6) to “Kniffel Pro” and added the new “Kniffel Extreme” mode (5× d6 + 1× d10 [0–9] with 0/7/8/9 pip rendering, expanded 0–9 straights/Highway, and separate stats tab).",
        "Yahtzee setup: Fixed the helper note below the dropdowns (“Extra Yahtzees: …”) to dynamically reflect Kniffel Pro / Extreme (+75 pts / 2× 6-of-a-kind: +150 pts)."
      ],
      "pd": [
        "Kniffeln: Dat bitherige „Kniffel Extreme“ (6× W6) heet nu „Kniffel Pro“, un de niege Variante „Kniffel Extreme“ (5× W6 + 1× W10 [0–9], 0/7/8/9-Punkten, Straaten/Highway 0–9 un egen Statistik-Tab) is inboot.",
        "Kniffeln Setup: Henwiestext ünner de Dropdowns („Mehrere Kniffel: …“) passt sik nu an Pro / Extreme (+75 Pkt. / 2× 6er: +150 Pkt.) an."
      ]
    }
  },
  {
    "version": "10.0.7",
    "changes": {
      "de": [
        "Kniffel Extreme vollständig gehärtet: 6. Würfel jetzt haltbar (`knHold` & dynamische `g.held`-Resets), Online-Sync (`KN_LOBBY`/`KN_ROLLING`/`KN_ACT`) für 6 Würfel & Variante, 6-Würfel-KI (`AI_FACT` bis 6!, `AI_AVG` für alle Extreme-Kategorien), Rundenanzahl & CSV-Export/-Import sauber nach Variante (13 vs. 18), 2× Kniffel Extrem (+150 Pkt.) sowie eigene Statistik (`kniffeln_extreme`) inkl. Umschalter im Statistik-Modal."
      ],
      "en": [
        "Kniffel Extreme full hardening: 6th die can now be held (`knHold` & dynamic `g.held` resets), online sync (`KN_LOBBY`/`KN_ROLLING`/`KN_ACT`) for 6 dice & variant, 6-dice AI (`AI_FACT` up to 6!, `AI_AVG` for all Extreme categories), variant-aware round count & CSV export/import (13 vs. 18), 2× Kniffel Extreme (+150 pts) bonus, and dedicated `kniffeln_extreme` stats with a modal switcher."
      ],
      "pd": [
        "Kniffel Extreme kumplett fixt: 6. Wörpel lett sik nu holen, Online-Sync & KI för 6 Wörpels, Runden & CSV för 13/18 Felder, 2× Extrem (+150 Pkt.) un egen Statistik (`kniffeln_extreme`) mit Ümschalter."
      ]
    }
  },
  {
    "version": "10.0.6",
    "changes": {
      "de": [
        "Kniffel Extreme: `validDice()` für 5 und 6 Würfel geöffnet, `isFiveOfAKind()` auf 5+ gleiche Augen erweitert und `jokerActive()` bei `scratch-100` korrigiert, damit Kategorien nicht fälschlich als „Jokerregel“ gesperrt werden."
      ],
      "en": [
        "Kniffel Extreme: Updated `validDice()` for 5 and 6 dice, extended `isFiveOfAKind()` to 5+ matching dice, and fixed `jokerActive()` for `scratch-100` so categories are no longer wrongly blocked with “Joker rule”."
      ],
      "pd": [
        "Kniffel Extreme: `validDice()` för 5 un 6 Wörpels freegeven un `jokerActive()` bi `scratch-100` korrigeert."
      ]
    }
  },
  {
    "version": "10.0.5",
    "changes": {
      "de": [
        "Kniffel Extreme: Klasse `kn-dice-extreme` beim Rendern ergänzt, damit alle 6 Würfel in einer Reihe sitzen; Abstand (`4px`), Button-Padding und Würfelgröße (`38px`) kompakt angepasst."
      ],
      "en": [
        "Kniffel Extreme: Applied `kn-dice-extreme` when rendering so all 6 dice stay on a single row; tightened gap (`4px`), button padding, and die size (`38px`)."
      ],
      "pd": [
        "Kniffel Extreme: Klass `kn-dice-extreme` bi’t Teken toföögt, dat all 6 Wörpels in een Reeg blievt; Abstand (`4px`) un Grött (`38px`) kompakt maakt."
      ]
    }
  },
  {
    "version": "10.0.4",
    "changes": {
      "de": [
        "App-Diagnose (Debug-Modus): Opt-in-Erfassung für `net-status`, `online`/`offline` und `sw-controllerchange`, `debugMeta`-Kontext (Puffergröße, `knVariant`, aktiver Screen) sowie Button „Debug-Log leeren“ im Modal ergänzt."
      ],
      "en": [
        "App diagnostics (debug mode): Added opt-in logging for `net-status`, `online`/`offline`, and `sw-controllerchange`, a `debugMeta` context snapshot (buffer size, `knVariant`, active screen), and a “Clear debug log” button in the modal."
      ],
      "pd": [
        "App-Diagnose (Debug-Modus): Opt-in-Logs för `net-status`, `online`/`offline` un `sw-controllerchange`, `debugMeta`-Kontext un den Knopp „Debug-Log leeren“ in’t Modal inboot."
      ]
    }
  },
  {
    "version": "10.0.3",
    "changes": {
      "de": [
        "Kniffel Extreme: Folge-Kniffel-Bonus auf 75 Pkt. (statt 100 Pkt.) angepasst und in den Setup-Dropdowns (online & offline) kontextabhängig inklusive Hinweis auf 2× Kniffel Extrem (+150 Pkt.) ausgewiesen."
      ],
      "en": [
        "Kniffel Extreme: Adjusted extra Yahtzee bonus to 75 pts (down from 100 pts) and updated the online/offline setup dropdown labels with the 2× Kniffel Extreme (+150 pts) note."
      ],
      "pd": [
        "Kniffel Extreme: Folge-Kniffel-Bonus up 75 Pkt. (statt 100 Pkt.) sett un in de Dropdowns (online & offline) mit Henwies up 2× Extrem (+150 Pkt.) wiest."
      ]
    }
  },
  {
    "version": "10.0.2",
    "changes": {
      "de": [
        "Kniffel Extreme: 6 Würfel mit engerem Raster, angepasstem Bonus (ab 73 Pkt. +45), zusätzlichen Kategorien (Zwei Paare, Drei Paare, Großes Full House, Highway, Kniffel Extrem), angepasstem CSV-Dateinamen und eigener Statistik (`kniffeln_extreme`)."
      ],
      "en": [
        "Kniffel Extreme: 6 dice with tighter spacing, adjusted bonus (+45 at 73 pts), extra categories (Two Pairs, Three Pairs, Big Full House, Highway, Kniffel Extreme), updated CSV filename, and separate stats (`kniffeln_extreme`)."
      ],
      "pd": [
        "Kniffel Extreme: 6 Wörpels dichter tosamen, Bonus (73 Pkt. / +45), extra Kategorien, niegen CSV-Naam un egen Statistik (`kniffeln_extreme`)."
      ]
    }
  },
  {
    "version": "10.0.1",
    "changes": {
      "de": [
        "Kniffeln: „Kleine Straße mit Schlagloch“ vollständig entfernt und online wie offline durch die Varianten-Auswahl „Kniffel Extreme“ (Standard: „Kniffel“) ersetzt."
      ],
      "en": [
        "Yahtzee: Removed “Pothole Small Straight” completely and replaced it online and offline with the “Kniffel Extreme” variant selector (default: “Kniffel”)."
      ],
      "pd": [
        "Kniffeln: „Lütte Straße mit Schlagloch“ ganz rutnahmen un online as offline dörch „Kniffel Extreme“ (Standard: „Kniffel“) uttuuscht."
      ]
    }
  },
  {
    "version": "10.0.0",
    "changes": {
      "de": [
        "Kniffeln Online-Setup: Dropdown-Auswahl „Variante“ (Standard: „Kniffel“, Option: „Kniffel Extreme“) ergänzt und persistent gespeichert."
      ],
      "en": [
        "Yahtzee online setup: Added a “Variant” dropdown (default: “Kniffel”, option: “Kniffel Extreme”) with persistent storage."
      ],
      "pd": [
        "Kniffeln Online-Setup: Dropdown „Variante“ (Standard: „Kniffel“, Option: „Kniffel Extreme“) toföögt un spiekert."
      ]
    }
  },
  {
    "version": "9.2.1",
    "changes": {
      "de": [
        "Online-Lobbys (Kniffeln, Pokern, Schach, Backgammon, Schwimmen): TURN-Worker-Badge und „Netzwerkdiagnose“-Button einheitlich außerhalb der Lobby-Box darunter platziert."
      ],
      "en": [
        "Online lobbies (Yahtzee, Poker, Chess, Backgammon, Schwimmen): Placed the TURN worker badge and “Network diagnostics” button outside below each lobby box just like Schwimmen."
      ],
      "pd": [
        "Online-Lobbys (Kniffeln, Pokern, Schach, Backgammon, Schwimmen): TURN-Worker-Badge un „Nettwarkdiagnose“-Knopp eenheitlich buten ünner de Lobby-Box sett."
      ]
    }
  },
  {
    "version": "9.2.0",
    "changes": {
      "de": [
        "Online-Lobbys (Schwimmen, Kniffeln, Pokern, Schach, Backgammon): „Netzwerkdiagnose“-Button einheitlich nach unten rechts neben den TURN-Worker-Badge in eine gemeinsame Abschlusszeile verschoben."
      ],
      "en": [
        "Online lobbies (Schwimmen, Yahtzee, Poker, Chess, Backgammon): Moved the “Network diagnostics” button into a unified bottom footer row right next to the TURN worker badge."
      ],
      "pd": [
        "Online-Lobbys (Schwimmen, Kniffeln, Pokern, Schach, Backgammon): „Nettwarkdiagnose“-Knopp eenheitlich na ünnen rechts blangen den TURN-Worker-Badge schaven."
      ]
    }
  },
  {
    "version": "9.1.9",
    "changes": {
      "de": [
        "Online-Lobbys (Kniffeln, Pokern, Schach, Backgammon, Schwimmen): MutationObserver in `mountLobbyBadges()` ergänzt, damit das TURN-Worker-Badge nach jedem Neuzeichnen der Lobby zuverlässig am unteren Ende erscheint."
      ],
      "en": [
        "Online lobbies (Yahtzee, Poker, Chess, Backgammon, Schwimmen): Added a MutationObserver in `mountLobbyBadges()` so the TURN worker badge reliably stays at the bottom after lobby re-renders."
      ],
      "pd": [
        "Online-Lobbys (Kniffeln, Pokern, Schach, Backgammon, Schwimmen): MutationObserver in `mountLobbyBadges()` inboot, so dat de TURN-Worker-Badge ok na’t Niegteken ünnen blifft."
      ]
    }
  },
  {
    "version": "9.1.8",
    "changes": {
      "de": [
        "Online-Lobbys (Schwimmen, Kniffeln, Pokern, Schach, Backgammon): TURN-Worker-Badge an das Ende der jeweiligen Lobby-Maske verschoben, damit es beim Beitritt/Ausklappen sauber nach unten rutscht."
      ],
      "en": [
        "Online lobbies (Schwimmen, Yahtzee, Poker, Chess, Backgammon): Moved the TURN worker badge to the bottom of each lobby card so it flows naturally below expanded room lists."
      ],
      "pd": [
        "Online-Lobbys (Schwimmen, Kniffeln, Pokern, Schach, Backgammon): TURN-Worker-Badge an’t Enn vun de Lobby-Maske schaven."
      ]
    }
  },
  {
    "version": "9.1.7",
    "changes": {
      "de": [
        "Online-Spiele (Kniffeln, Pokern, Schach, Backgammon): TURN-Worker-Badge in den Online-Lobbys ergänzt und beim Klick auf „Zum Menü“ in aktiven Online-Räumen/Partien den Bestätigungsdialog (`pgConfirm`) wie bei Schwimmen eingebaut."
      ],
      "en": [
        "Online games (Yahtzee, Poker, Chess, Backgammon): Mounted the TURN worker status badge in online lobbies and added the `pgConfirm` leave modal on “Main menu” in active online rooms/matches just like Schwimmen."
      ],
      "pd": [
        "Online-Spölen (Kniffeln, Pokern, Schach, Backgammon): TURN-Worker-Badge in de Online-Lobbys toföögt un bi „To’n Menü“ in aktive Online-Rüüm/Partien den Bestätigungsdialog (`pgConfirm`) as bi Schwimmen inboot."
      ]
    }
  },
  {
    "version": "9.1.6",
    "changes": {
      "de": [
        "App-Diagnose: Umschaltbares Log-Level (`Log: Error` als Standard, per Klick auf `Log: Debug`) im Diagnose-Modal ergänzt; im Debug-Modus werden zusätzliche Laufzeit-Events (`debugLogs`) im Bericht erfasst."
      ],
      "en": [
        "App diagnostics: Added a switchable log level (`Log: Error` by default, toggleable to `Log: Debug`) in the diagnostics modal, capturing extra runtime events (`debugLogs`) in debug mode."
      ],
      "pd": [
        "App-Diagnose: Ümschaltbor Log-Level (`Log: Error` as Standard, per Klick up `Log: Debug`) in’t Diagnose-Modal inboot."
      ]
    }
  },
  {
    "version": "9.1.5",
    "changes": {
      "de": [
        "Code-Review (02:05 Uhr): Beim Wischen aus der Backgammon-Regeleinführung oder beim Zurückwischen von Lektion 1 dorthin werden Hinweis- und Feedback-Zustand sauber zurückgesetzt; Versions- und Paket-Integrität geprüft."
      ],
      "en": [
        "Code review (02:05): Cleared tutorial hint and feedback state cleanly when swiping into or back to the Backgammon rules intro; verified version and package integrity."
      ],
      "pd": [
        "Code-Review (02:05 Uhr): Bi’t Wieken in de Backgammon-Regelinföhrung oder trügg vun Lektschoon 1 warrt Tipp- un Feedback-Status sauber trüggsett; Versions-Integrität prövt."
      ]
    }
  },
  {
    "version": "9.1.4",
    "changes": {
      "de": [
        "Code-Review & Feinschliff: Swipe-Klammern (`‹` / `›`) auf schmalen Displays (320–400 px) noch dezenter ausgerichtet sowie Versions- und Release-Integrität geprüft."
      ],
      "en": [
        "Code review & polish: Made swipe brackets (`‹` / `›`) even more subtle on narrow screens (320–400 px) and verified version and release integrity."
      ],
      "pd": [
        "Code-Review & Fienarbeit: Swipe-Klammern (`‹` / `›`) up smalle Schärme (320–400 px) noch feiner maakt un Versions-Integrität prövt."
      ]
    }
  },
  {
    "version": "9.1.3",
    "changes": {
      "de": [
        "Schach- & Backgammon-Tutorials: Wischgesten zusätzlich auf den oberen Tutorial-Bereich (außerhalb von Buttons und Spielbrett) ausgeweitet und dezente linke/rechte Swipe-Klammern (`‹` / `›`) als visuelle Orientierung ergänzt."
      ],
      "en": [
        "Chess & Backgammon tutorials: Extended swipe gestures to the upper tutorial area (outside buttons and boards) and added subtle left/right swipe brackets (`‹` / `›`) as visual cues."
      ],
      "pd": [
        "Schach- & Backgammon-Tutorials: Wieken nu ok in den baven Tutorial-Ruum (buten Knööp un Brett) mööglich maakt un lütte, feine Klammern (`‹` / `›`) links un rechts toföögt."
      ]
    }
  },
  {
    "version": "9.1.2",
    "changes": {
      "de": [
        "PWA-Manifest: `launch_handler` mit `client_mode: \"navigate-existing\"` ergänzt, damit unterstützte Browser (z. B. Chrome auf Android/Desktop) beim Öffnen eines Links ein bereits laufendes App-Fenster nutzen statt eine zweite Instanz zu öffnen."
      ],
      "en": [
        "PWA manifest: Added `launch_handler` with `client_mode: \"navigate-existing\"` so supported browsers (e.g. Chrome on Android/desktop) reuse an existing app window instead of opening a duplicate instance."
      ],
      "pd": [
        "PWA-Manifest: `launch_handler` mit `client_mode: \"navigate-existing\"` toföögt, so dat ünnerstütt Browser (t. B. Chrome) een al lopen App-Fenster bruukt statt een tweetet aptomaken."
      ]
    }
  },
  {
    "version": "9.1.1",
    "changes": {
      "de": [
        "Schach- & Backgammon-Tutorials: Einführungsseiten und Lektionen lassen sich neben den Zurück-/Weiter-Buttons jetzt auch per horizontaler Wischgeste (außerhalb des Bretts) durchblättern."
      ],
      "en": [
        "Chess & Backgammon tutorials: Added horizontal swipe navigation (outside the board) alongside the Prev/Next buttons to browse intro pages and lessons."
      ],
      "pd": [
        "Schach- & Backgammon-Tutorials: Inföhrsieden un Lektschoonen laat sik blangen de Trügg-/Wieter-Knööp nu ok dörch Wieken (buten dat Brett) dörchbläddern."
      ]
    }
  },
  {
    "version": "9.1.0",
    "changes": {
      "de": [
        "Backgammon: Einheitliche Würfelposition auf dem Brett (vertikal mittig; links bei Schwarz, rechts bei Weiß) in regulären Partien, Coach-Matches und Tutorial-Lektionen sichergestellt."
      ],
      "en": [
        "Backgammon: Ensured consistent dice placement on the board (vertically centered; left for Black, right for White) across regular matches, coached practice games, and tutorial lessons."
      ],
      "pd": [
        "Backgammon: Eenheitliche Wörpelpositschoon up’t Brett (in de Hööch in de Midd; links bi Swatt, rechts bi Witt) in reguläre Partien, Coach-Spölen un Tutorial-Lektschoonen sekert."
      ]
    }
  },
  {
    "version": "9.0.9",
    "changes": {
      "de": [
        "Backgammon: Würfel-Positionierung korrigiert – `.bg-board-dice` von der `position:relative`-Regel für `.bg-board-stage`-Kinder ausgenommen, sodass die Würfel wieder mittig auf dem Brett (links für Schwarz, rechts für Weiß) liegen."
      ],
      "en": [
        "Backgammon: Fixed dice positioning by excluding `.bg-board-dice` from the `position:relative` rule on `.bg-board-stage` children, restoring centered dice placement (left for Black, right for White)."
      ],
      "pd": [
        "Backgammon: Wörpel-Positschoon in Ordnung brocht – `.bg-board-dice` vun `position:relative` för `.bg-board-stage`-Kinners utnahmen, so dat de Wörpels wedder in de Midd up’t Brett liggt (links för Swatt, rechts för Witt)."
      ]
    }
  },
  {
    "version": "9.0.8",
    "changes": {
      "de": [
        "Schach Einsteiger-Tutorial (Seite 2 „Die Figuren“): Bauern auf dem Brett ergänzt, Figuren-Karten und weiße Figuren interaktiv gemacht (zeigen per Klick die möglichen Zielfelder mit Punkten/Ringen ohne die Figur zu versetzen) sowie den Hinweistext „Klick auf die Figuren, um Dir die möglichen Züge anzeigen zu lassen“ ergänzt."
      ],
      "en": [
        "Chess Beginner Tutorial (Page 2 “The Pieces”): Added a pawn to the board, made piece cards and white pieces clickable to preview legal target dots/rings without moving the piece, and added the prompt to tap pieces for possible moves."
      ],
      "pd": [
        "Schach Instieger-Tutorial (Sied 2 „De Figuren“): Buern up’t Brett toföögt, Figuren-Korten un witte Figuren klickbor maakt (wiest möögliche Teelfeller ahn Versetten) un den Henwies to’n Anticken anhangt."
      ]
    }
  },
  {
    "version": "9.0.7",
    "changes": {
      "de": [
        "Backgammon Dark Mode & Tutorial-Pfeile: Spielfeld-Elemente (.bg-board-shell / .bg-board-stage) von der globalen Dark-Mode-Übersteuerung ausgenommen und die Richtungspfeile etwas kräftiger, mit kleineren Spitzen und leicht abgerundeten Ecken gestaltet."
      ],
      "en": [
        "Backgammon Dark Mode & tutorial arrows: Excluded board elements (.bg-board-shell / .bg-board-stage) from the global dark-mode override and refined the direction arrows with slightly thicker lines, smaller tips, and subtly rounded corners."
      ],
      "pd": [
        "Backgammon Dark Mode & Tutorial-Pielen: Spölbrett (.bg-board-shell / .bg-board-stage) vun de globale Dark-Mode-Överschrieven utnahmen un de Toogpielen wat kräftiger, mit lüttere Spitzen un licht afrunnte Ecken maakt."
      ]
    }
  },
  {
    "version": "9.0.6",
    "changes": {
      "de": [
        "Backgammon Einsteiger-Tutorial: Sichtbarkeit des Spielbretts unter der Zugrichtungs-Grafik sichergestellt und die SVG-Pfeile mit vector-effect=\"non-scaling-stroke\" scharf ausgerichtet."
      ],
      "en": [
        "Backgammon Beginner Tutorial: Ensured the board remains visible beneath the direction overlay and refined the SVG arrows with non-scaling strokes."
      ],
      "pd": [
        "Backgammon Instieger-Tutorial: Sekert, dat dat Spölbrett ünner de Toogrichtungspielen to sehn is, un de SVG-Pielen sauber utricht."
      ]
    }
  },
  {
    "version": "9.0.5",
    "changes": {
      "de": [
        "Backgammon Einsteiger-Tutorial: Zugrichtungspfeile auf dem Startbrett durch dünnere, begradigte Pfeile im rechten Winkel ersetzt (Weiß außen mit schwarzer Kontur: 24 → 1, Schwarz innen mit weißer Kontur: 1 → 24)."
      ],
      "en": [
        "Backgammon Beginner Tutorial: Replaced the direction arrows on the starting board with thinner, crisp right-angle arrows (White outer with black outline: 24 → 1, Black inner with white outline: 1 → 24)."
      ],
      "pd": [
        "Backgammon Instieger-Tutorial: Toogrichtungspielen op’t Startbrett dör dünnere, graad Pielen in rechten Winkel uttuscht (Witt buten mit swatte Kontur: 24 → 1, Swatt binnen mit witte Kontur: 1 → 24)."
      ]
    }
  },
  {
    "version": "9.0.4",
    "changes": {
      "de": [
        "Changelog-Bereinigung: Alle Einträge von v8.0.0 bis v8.9.9 zu einem übersichtlichen Sammel-Eintrag zusammengefasst, um sw.js deutlich schlanker zu halten."
      ],
      "en": [
        "Changelog cleanup: Consolidated all v8.0.0–v8.9.9 entries into a single concise summary entry to keep sw.js slim."
      ],
      "pd": [
        "Changelog-Uprumen: All Indrääg vun v8.0.0 bet v8.9.9 in eenen översichtlichen Sammel-Indrag tosamenfaat, üm sw.js wedder slanker to maken."
      ]
    }
  },
  {
    "version": "9.0.3",
    "changes": {
      "de": [
        "Schach Einsteiger-Tutorial: 3-seitige Regeleinführung vor Lektion 1 eingebaut (1. Ziel & Grundstellung, 2. Alle 6 Figuren mit SVG-Symbolen, 3. Sonderregeln wie Rochade, En passant, Umwandlung sowie Schach/Matt/Patt) – mit passendem Brettbeispiel und jederzeit über den „i“-Punkt erreichbar."
      ],
      "en": [
        "Chess Beginner Tutorial: Added a 3-page rules introduction before lesson 1 (1. Goal & starting setup, 2. All 6 pieces with SVG icons, 3. Special rules including castling, en passant, promotion, check/mate/stalemate) with live board diagrams and an “i” button."
      ],
      "pd": [
        "Schach Instieger-Tutorial: 3-siedige Regelinföhrung vör Lektschoon 1 inboot (1. Teel & Grundstellung, 2. All 6 Figuren mit SVG-Bildern, 3. Sünnerregeln as Rochade, En passant, Ümwanneln un Schach/Matt/Patt) mit Brettbispeel un „i“-Knopp."
      ]
    }
  },
  {
    "version": "9.0.2",
    "changes": {
      "de": [
        "Backgammon Einsteiger-Tutorial: Vor Lektion 1 eine Regeleinführung mit Startaufstellung, Erklärung von Spielziel & Grundregeln sowie klaren SVG-Pfeilen für die Zugrichtung von Weiß (24 → 1) und Schwarz (1 → 24) eingebaut; über den „i“-Punkt jederzeit wieder aufrufbar."
      ],
      "en": [
        "Backgammon Beginner Tutorial: Added a rules introduction before lesson 1 showing the starting position, core rules, and clear SVG direction arrows for White (24 → 1) and Black (1 → 24), always accessible via the “i” dot."
      ],
      "pd": [
        "Backgammon Instieger-Tutorial: Vör Lektschoon 1 eene Regelinföhrung mit Startstellung, Grundregeln un düütliche SVG-Pielen för de Toogrichtung vun Witt (24 → 1) un Swatt (1 → 24) inboot; över den „i“-Punkt jümmers wedder up to ropen."
      ]
    }
  },
  {
    "version": "9.0.1",
    "changes": {
      "de": [
        "Einheitlicher „Partie verlassen?“-Dialog: Alle Spiele (Schwimmen, Hochstapler, Werwolf, Secret Hitler, Meiern, Kniffeln, Perudo, Pokern) nutzen beim Klick auf „Zum Menü“ bzw. Verlassen nun denselben App-Dialog (`pgConfirm`) wie Backgammon und Schach statt des Browser-Popups."
      ],
      "en": [
        "Unified “Leave match?” dialog: All games (Schwimmen, Impostor, Werewolf, Secret Hitler, Mia, Yahtzee, Perudo, Poker) now use the same styled in-app dialog (`pgConfirm`) as Backgammon and Chess instead of the native browser confirm popup."
      ],
      "pd": [
        "Eenheitlichen „Partie verlaten?“-Dialog: All Spölen (Swimmen, Hochstapler, Werwolf, Secret Hitler, Meiern, Kniffeln, Perudo, Pokern) bruukt nu densülven App-Dialog (`pgConfirm`) as Backgammon un Schach."
      ]
    }
  },
  {
    "version": "9.0.0",
    "changes": {
      "de": [
        "Meilenstein-Release v9.0.0 nach zweitem Gesamt-Audit: Fehlende plattdeutsche (PD) Übersetzungen in Meiern, Kniffeln, Perudo und Texas Hold'em Poker ergänzt sowie alle zehn Spiele, KI-Engines und Farbschemata abschließend geprüft."
      ],
      "en": [
        "Milestone release v9.0.0 following second full audit: Completed missing Low German (PD) strings in Mia, Yahtzee, Perudo, and Texas Hold'em Poker, and verified all ten games, AI engines, and themes."
      ],
      "pd": [
        "Mielensteen-Release v9.0.0 na tweeten Gesamt-Audit: Fehlende plattdüütsche (PD) Översetten in Meiern, Kniffeln, Perudo un Texas Hold'em Poker vervullstännigt un all teihn Spölen, KI-Engines un Farvschemas afsluten pröövt."
      ]
    }
  },
  {
    "version": "8.9.9",
    "changes": {
      "de": [
        "Zusammenfassung v8.0.0–v8.9.9: Neues Spiel Backgammon (7-Stufen-KI, Web Worker, Match Coach, Einsteiger- & Fortgeschrittenen-Tutorial), Cloudflare-Realtime-TURN-Anbindung für stabiles Online-Multiplayer, integrierte App-/Netzwerk-/Backgammon-Diagnose, globale Fehlerdiagnose, einheitliche Statistik-Modals mit Einzel-/Gesamt-Reset sowie UI-/Dark-Mode- und DE/EN/PD-Feinschliff.",
        "Backgammon-Details: Würfel in Steinfarbe (Schwarz links, Weiß rechts, vertikal zentriert), kompakte Bar-Buttons (✓ / ↩), Option „Letzter Zug markieren“ (Ein, Aus, Nur Gegner) lokal & online, KI-Bilanz (1–7) sowie Trennung von Coach-Übungspartien und Rangliste."
      ],
      "en": [
        "Summary v8.0.0–v8.9.9: Added Backgammon (7-level AI, Web Worker, Match Coach, beginner & advanced tutorials), Cloudflare Realtime TURN integration for reliable online multiplayer, integrated app/network/Backgammon diagnostics, global error log, unified stats modals with single/all reset, plus UI/dark-mode and DE/EN/PD polish.",
        "Backgammon highlights: Checker-colored dice (Black left, White right, vertically centered), compact bar buttons (✓ / ↩), “Highlight last move” option (On, Off, Opponent only) locally & online, AI stats (1–7), and separation of coached practice matches from ranked stats."
      ],
      "pd": [
        "Tosamenfaten v8.0.0–v8.9.9: Nieg Spöl Backgammon (7-Stufen-KI, Web Worker, Match Coach, Instieger- & Fortschreden-Tutorial), Cloudflare-Realtime-TURN för stabiel Online-Spölen, App-/Nettwark-/Backgammon-Diagnose, globale Fehlerdiagnose, eenheitliche Statistik-Modals mit Eenkel-/All-Trüggsetten un UI-/Dark-Mode-/PD-Fienarbeit.",
        "Backgammon-Details: Wörpels in Steenfarv (Swatt links, Witt rechts, in de Hööch zentreert), lütte Bar-Knööp (✓ / ↩), „Letzten Toog markeeren“ (An, Ut, Bloots Gegner) lokal & online, KI-Bilanz (1–7) un Övenspartien mit Coach ahn Ranglist."
      ]
    }
  },
  {
    "version": "7.9.0",
    "changes": {
      "de": [
        "Zusammenfassung 7.0.0–7.9.x: Sammlung auf 10 Spiele im 5×2-Raster ausgebaut – neu hinzugekommen sind Pokern (Texas Hold’em, Offline-KI & Online), Schach (Offline/Online, 10-Stufen-KI-Schieberegler, 10 Einsteiger- & 20 Fortgeschrittenen-Lektionen, Coach-Übungspartie, CSV) und Backgammon (Offline/Online, 5-Stufen-KI, Match/Dopplerwürfel, Einsteiger-/Fortgeschrittenen-Tutorial, Coach-Übungspartie, CSV, manueller Querformat-Umschalter). Dazu kamen Plattdeutsch (Emsland) als 3. Sprache, der zentrale Online-Stack (PartygamesNet) inkl. Netzwerkdiagnose, Dark-Mode-Feinschliff und aktualisierte Dokumentation."
      ],
      "en": [
        "Summary 7.0.0–7.9.x: Expanded the collection to 10 games in a 5×2 grid — added Texas Hold’em Poker (offline AI & online), Chess (offline/online, 10-level AI slider, 10 beginner & 20 advanced lessons, coached practice match, CSV), and Backgammon (offline/online, 5-level AI, match/doubling cube, beginner/advanced tutorials, coached practice match, CSV, manual landscape toggle). Also added Low German (Emsland) as a 3rd language, the unified PartygamesNet online stack with diagnostics, dark-mode polish, and updated docs."
      ],
      "pd": [
        "Tosamenfaten 7.0.0–7.9.x: Sammlung up 10 Spölen in’t 5×2-Raster utboot – nee dortokamen sünd Pokern (Texas Hold’em, Offline-KI & Online), Schach (Offline/Online, 10-Stufen-KI-Schuuvregler, 10 Instieger- & 20 Fortschreden-Lektschoonen, Coach-Övenspartie, CSV) un Backgammon (Offline/Online, 5-Stufen-KI, Match/Verdubbel-Wörpel, Tutorials, Coach-Övenspartie, CSV, manuellen Dweerformat-Ümschalter). Dorto kemen Plattdüütsch (Emsland) as 3. Spraak, de zentrale Online-Stack (PartygamesNet) inkl. Nettwarkdiagnose, Dark-Mode-Fiensliep un aktualiseerte Dokumentatschoon."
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
        "Tosamenfaten 6.0.0–6.9.x: Perudo as nee Spöl dorto, Kniffeln mit KI/Optschonen/CSV-Export & Online-Lobby utboot, een eenheitlich Hööftmenü un Dark-Mode-Kontraste maakt."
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
        "Tosamenfaten 2.0.0–2.9.x: Grundspöl Swemmen för Pass-and-Play un Ruumcode-Multiplayer, Blitz-/Knack-Wertung, Levensöversicht, 7–8–9-Mitt un mobile Verbeterungen."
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
    './index.html', './update.html', './impressum.html', './manifest.webmanifest',
    './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png'
,
    './assets/sh-fascist.webp', './assets/sh-liberal.webp', './assets/sh-roles.webp'
,
    './i18n/en.json', './i18n/pd.json',
    './js/chess-ai.js', './js/chess-tutorial.js',
    './js/backgammon-ai.js', './js/backgammon-tutorial.js',
    './ice-config.js'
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
    let url;
    try { url = new URL(request.url); } catch (_) { return; }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
    if (request.method !== 'GET' || !belongsToApp(url)) return;
    if (request.mode === 'navigate' && (url.pathname === BASE.pathname || url.pathname === ENTRY_PATH)) {
        event.respondWith(applicationNavigation(request, url.searchParams.has('_collection_reload')));
    } else if (url.pathname === TERMS_PATH) {
        event.respondWith(termsResponse());
    } else if (ASSET_URLS.has(url.href)) {
        event.respondWith(cachedAsset(request));
    }
});
