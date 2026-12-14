// Add future releases at the top; keep previous entries for users who skip versions.
const RELEASE_HISTORY=[
  {
    "version": "8.4.1",
    "changes": {
      "de": [
        "Bugfix für Würfelspiele (Meiern, Kniffeln, Perudo): Fehlerhafte Klammerung beim Entfernen von „Schütteln zum Würfeln“ behoben, sodass alle Würfelspiele wieder sauber initialisieren.",
        "Zusammenfassung 8.0.0–8.4.1: Lokale Match-Statistik (inkl. PR/Elo & CSV/JSON-Sicherung), einheitliche Setup-Köpfe („Auf einem Gerät spielen“) + Statistik-Modale, einheitliche Gewinnanimation mit Krone, geschärfte Backgammon-KI (Stufe 5 & 6), „🩺 BG-Diagnose“, hervorgehobene Bar-Einstiegsfelder, dezentere Symbole (▤ / ↻ / ⤓) und globale Fehlerdiagnose."
      ],
      "en": [
        "Dice games fix (Mia, Yahtzee, Perudo): Fixed parenthesis balance after removing shake-to-roll so all dice games initialize cleanly.",
        "Summary 8.0.0–8.4.1: Local match statistics (with PR/Elo & CSV/JSON backup), unified “Play on one device” setup headers & stats modals, unified crown celebration, tuned Backgammon AI (levels 5 & 6), “🩺 BG Diagnostics”, highlighted bar entry points, subtler icons (▤ / ↻ / ⤓), and global error diagnostics."
      ],
      "pd": [
        "Bugfix för Wörpelspölen (Meiern, Kniffeln, Perudo): Klammern bi’t Utboon vun’t Schüddeln wedder in Ordnung brocht.",
        "Tosamenfaten 8.0.0–8.4.1: Statistik, eenheitliche Setup-Köpfe, Winner-Kroon, betere Backgammon-KI, BG-Diagnose, Bar-Instigsfeller, dezentere Symbole (▤ / ↻ / ⤓) un globale Fehlerdiagnose."
      ]
    }
  },
  {
    "version": "8.3.9",
    "changes": {
      "de": [
        "Backgammon – Bar-Einstiegsfelder hervorheben & direkt anspielbar: Liegt ein eigener Stein auf der Bar, werden die erlaubten Eintrittsfelder auf dem Brett (und die Bar selbst) sofort grün markiert – und ein Tipp direkt auf ein markiertes Eintrittsfeld spielt den Stein auf der Bar sofort ein."
      ],
      "en": [
        "Backgammon — Highlight & directly tap Bar entry points: Whenever you have a checker on the bar, valid entry points on the board (and the bar slot) highlight automatically, and tapping a highlighted entry point enters the bar checker directly."
      ],
      "pd": [
        "Backgammon – Bar-Instigsfeller markeren & direktemang anspölen: Wenn een Steen up de Bar liggt, lüücht de mööglichen Instigsfeller sofort gröön un laat sik direktemang anticken."
      ]
    }
  },
  {
    "version": "8.3.8",
    "changes": {
      "de": [
        "Backgammon-KI (Stufe 5 & 6) geschärft (js/backgammon-ai.js): Erweitertes 2-Ply-Suchfenster für Pasch-Züge (topN 12 / 450 ms auf Stufe 5) und stärkere Bewertung zusammenhängender Blockaden/Primes auf Basis echter Partie-Analysen.",
        "Klarer Hinweis bei Stein auf der Bar & Klick-Log in BG-Diagnose: Wenn noch ein Stein auf der Bar liegt und ein anderes Feld angetippt wird, erscheint jetzt sofort ein deutlicher Hinweis; außerdem protokolliert „🩺 BG-Diagnose“ blockierte Klickversuche mit."
      ],
      "en": [
        "Backgammon AI (Levels 5 & 6) tuned (js/backgammon-ai.js): Expanded 2-ply candidate window on doubles (topN 12 / 450ms on Level 5) and stronger contiguous blockade/prime scoring derived from real match logs.",
        "Clear Bar-entry prompt & tap log in BG Diagnostics: Tapping another point while a checker is still on the bar now shows an immediate reminder, and “🩺 BG Diagnostics” also logs blocked taps."
      ],
      "pd": [
        "Backgammon-KI (Stufe 5 & 6) schärpt (js/backgammon-ai.js): Grötteret 2-Ply-Söökfinster bi Pasch un betere Blockaden-Bewertung ut echte Partien.",
        "Klaren Henwies bi Steen up de Bar & Klick-Log in BG-Diagnose: Wenn noch een Steen up de Bar liggt, warrt dat nu direktemang anwiest."
      ]
    }
  },
  {
    "version": "8.3.7",
    "changes": {
      "de": [
        "Backgammon-Diagnose („🩺 BG-Diagnose“) jetzt direkt in der Spielleiste: Öffnet das Diagnose-Modal mit getrennter Pasch-Quote für Weiß und Schwarz (inkl. Vergleich zum Erwartungswert von 16,7 %), chronologischem Würfel-Protokoll und KI-Zuganalyse (Abweichung zur Großmeister-Bewertung + Brett-Code zum Kopieren oder Teilen)."
      ],
      "en": [
        "Backgammon Diagnostics (“🩺 BG Diagnostics”) now live in the in-game action bar: Opens a dedicated modal with separate White/Black doubles rates vs. the 16.7% baseline, full chronological roll log, and AI move analysis (loss vs. Grandmaster evaluation + board snapshot ready to copy or share)."
      ],
      "pd": [
        "Backgammon-Diagnose („🩺 BG-Diagnose“) nu direktemang in de Spölliist: Wiest Pasch-Quote för Witt un Swart, elkeen Worp un KI-Tooganalyse mit Brett-Stand to’n Koperen oder Delen."
      ]
    }
  },
  {
    "version": "8.3.6",
    "changes": {
      "de": [
        "Neue Backgammon-Diagnose („🩺 BG-Diagnose“): Protokolliert während der Partie jeden einzelnen Würfelwurf (inkl. getrennter Pasch-Quote für Weiß und Schwarz im Vergleich zum Erwartungswert von 16,7 %) sowie jeden KI-Zug mit Abweichung (Loss) zur Großmeister-Bewertung und exaktem Brett-Snapshot zum Kopieren oder Teilen."
      ],
      "en": [
        "New Backgammon Diagnostics (“🩺 BG Diagnostics”): Logs every dice roll in the match (with separate doubles rates for White and Black vs. the 16.7% baseline) plus every AI move with loss relative to Grandmaster evaluation and board snapshot for copying or sharing."
      ],
      "pd": [
        "Nieje Backgammon-Diagnose („🩺 BG-Diagnose“): Schrifft elkeen Worp (inkl. Pasch-Quote) un elkeen KI-Toog mit Brett-Stand op – direkt to’n Koperen oder Delen."
      ]
    }
  },
  {
    "version": "8.3.5",
    "changes": {
      "de": [
        "Backgammon-KI – Stärkere Pasch- & Endspiel-Züge (js/backgammon-ai.js): Bei Pasch-Würfen werden Kandidaten-Teilzüge jetzt vor der Begrenzung nach Abtragen, Treffern und Raumgewinn sortiert (höheres Suchlimit auf Stufe 5 & 6), statt willkürlich abzuschneiden.",
        "Backgammon-KI – Saubereres Endspiel (Bear-off): Die Endspielbewertung gewichtet Lücken im Heimfeld und Nachzügler auf oberen Feldern genauer, damit die KI im Endspiel weniger Züge verschenkt."
      ],
      "en": [
        "Backgammon AI — Smarter doubles & endgame play (js/backgammon-ai.js): On doubles, candidate sub-moves are ranked by bearing off, hits, and forward progress before pruning (higher search cap on levels 5 & 6) instead of arbitrary truncation.",
        "Backgammon AI — Cleaner bear-off / endgame: Refined home-board gap and high-point straggler penalties so the AI wastes fewer rolls late in the game."
      ],
      "pd": [
        "Backgammon-KI – Betere Pasch- un Endspöltöög (js/backgammon-ai.js): Bi Pasch warrt de besten Töög vörher sorteert, statt eeenfach afsneden to warrn.",
        "Backgammon-KI – Betern Afdrag/Endspöl: Weniger verschenkte Wörpels an’t Enn vun de Partie."
      ]
    }
  },
  {
    "version": "8.3.4",
    "changes": {
      "de": [
        "Einheitliche Setup-Überschrift & Statistik-Button oben rechts: In allen Spielen mit Setup-Karte (Backgammon, Schach, Kniffeln, Meiern, Perudo, Texas Hold’em Poker und Schwimmen) lautet die Überschrift jetzt einheitlich „Auf einem Gerät spielen“ mit dem „📊 Statistik“-Button direkt rechts daneben.",
        "Sauberes Statistik-Modal in allen Spielen: Das gemeinsame Statistik-Modal (#pg-stats-modal) wurde mit sauberem Dialog-Layout, Top-Layer-Darstellung, 2-spaltigem KPI-Raster auf dem Handy und Default-/Dark-Mode-Styling angeglichen."
      ],
      "en": [
        "Unified setup heading & top-right Stats button: All competitive game setup cards (Backgammon, Chess, Yahtzee, Mia, Perudo, Texas Hold’em Poker, and Thirty-One) now consistently display “Play on one device” with the “📊 Stats” button right beside it.",
        "Polished shared Statistics modal: Styled #pg-stats-modal with clean dialog framing, top-layer z-index, responsive 2-column mobile KPI grid, and Default/Dark mode parity."
      ],
      "pd": [
        "Eenheitliche Setup-Överschrift & Statistik-Knoop baven rechts: In all Spölen heet dat nu eenheitlich „Up een Gerät spölen“ mit den „📊 Statistik“-Knoop direktemang rechts dorblangen.",
        "Sauberes Statistik-Finster in all Spölen: #pg-stats-modal hett nu een klares Layout mit 2-Spalten-Kacheln un Dark-Mode-Anpassung."
      ]
    }
  },
  {
    "version": "8.3.3",
    "changes": {
      "de": [
        "Erweiterte Release-Prüfungen (release_check.py): Prüft jetzt zusätzlich auf Regressions-Variablen (isTurn, precomputed), Statistik-Modale, verdrahtete Button-Aktionen (data-*) und Service-Worker-Dateibezüge.",
        "Neue automatisierte Browser-/UI-Testsuite (ui_test.py): Deckt mit Playwright Theme-/Sprachwechsel, alle 10 Spielkarten, Backgammon-Ablauf & Brett-Layout (inkl. Kollisionsprüfung Würfelfeld/Overlay und Dark-Mode-Abrundung) sowie die Statistik-Buttons aller kompetitiven Spiele ab und fängt console.error / pageerror zuverlässig ab."
      ],
      "en": [
        "Expanded release checks (release_check.py): Now also checks regression guards (isTurn, precomputed), statistics modals, button data-* action wiring, and Service Worker asset references.",
        "New automated browser/UI test suite (ui_test.py): Uses Playwright to test theme/language toggles, all 10 game panels, Backgammon flow & board layout (dice vs. quick-confirm overlap and dark-mode border radius), and top-right stats triggers while failing on any console.error or pageerror."
      ],
      "pd": [
        "Utbaute Release-Pröven (release_check.py): Pröövt nu ok up ole Fehler-Variablen, Statistik-Finster, Knöpp un Service-Worker-Dateien.",
        "Nieje Browser-/UI-Testsuite (ui_test.py): Pröövt mit Playwright Theme, Spraak, all 10 Spölen, Backgammon-Layout un Statistik-Knöpp un mellt elkeen Skriptfehler."
      ]
    }
  },
  {
    "version": "8.3.2",
    "changes": {
      "de": [
        "Einheitliche Gewinnanimation mit goldener Krone & Lichtstrahlen in allen Spielen: Neben dem Konfetti-Regen erscheint jetzt auch bei Schach, Backgammon, Kniffeln, Meiern, Perudo, Hochstapler, Werwolf und Secret Hitler automatisch die schwebende Sieger-Krone mit rotierenden Lichtstrahlen und Sieger-Banner (analog zu Schwimmen und Poker).",
        "Direkter „📊 Statistik“-Button nach Spielende: Auf den Abschlussbildschirmen direkt neben „Revanche“ (Schach, Backgammon, Kniffeln, Meiern, Perudo, Texas Hold’em Poker und Schwimmen) lässt sich die Match-Statistik jetzt ebenfalls mit einem Tipp öffnen."
      ],
      "en": [
        "Unified victory celebration with golden crown & rays across all games: Alongside confetti, an animated floating winner crown with rotating light rays and winner card now appears in Chess, Backgammon, Yahtzee, Mia, Perudo, Impostor, Werewolf, and Secret Hitler (matching Thirty-One and Poker).",
        "Direct “📊 Stats” button on post-game screens: Placed right alongside “Rematch” at the end of matches in Chess, Backgammon, Yahtzee, Mia, Perudo, Texas Hold’em Poker, and Thirty-One."
      ],
      "pd": [
        "Eenheitliche Winner-Animatschoon mit gollene Kroon & Lichtstrahlen in all Spölen: Blangen den Konfetti-Regen wiest sik nu ok bi Schach, Backgammon, Kniffeln, Meiern, Perudo, Hochstapler, Werwulf un Secret Hitler de swevend Winner-Kroon mit Lichtstrahlen.",
        "Direkten „📊 Statistik“-Knoop na Spölenn: Direkt blangen „Revanche“ bi Schach, Backgammon, Kniffeln, Meiern, Perudo, Poker un Swemmen."
      ]
    }
  },
  {
    "version": "8.3.1",
    "changes": {
      "de": [
        "Backgammon – Hotfix für „✓ Zug beenden“: Ein interner Variablenfehler (precomputed) bei der Zugauswertung wurde behoben – sowohl der schwebende Schnell-Button auf dem Brett als auch der „✓ Zug beenden“-Button in der Aktionsleiste schließen den Zug jetzt wieder zuverlässig ab.",
        "Durchgängige Match-Statistik in allen 7 kompetitiven Spielen: Das gemeinsame Statistik-Modal sowie alle 12 „📊 Statistik“-Buttons oben rechts in den Setup-Karten (Backgammon, Schach, Kniffeln, Meiern, Perudo, Texas Hold’em Poker und Schwimmen, jeweils Offline & Online) sind jetzt vollständig aktiv."
      ],
      "en": [
        "Backgammon — Hotfix for “✓ Confirm turn”: Fixed a variable reference error (precomputed) during turn evaluation so both the floating board button and the action bar “✓ Confirm turn” button reliably complete turns again.",
        "Complete Match Statistics across all 7 competitive games: Wired the shared statistics modal and all 12 top-right “📊 Stats” buttons in setup cards (Backgammon, Chess, Yahtzee, Mia, Perudo, Texas Hold’em Poker, and Thirty-One, offline & online)."
      ],
      "pd": [
        "Backgammon – Hotfix för „✓ Toog beennen“: Een Variablenfehler (precomputed) bi’t Utweerten wöör behaven – beide „✓ Toog beennen“-Knöpp (up’t Brett un ünnen in de Liest) maakt den Toog nu wedder toverlässig dicht.",
        "Dörgahn Match-Statistik in all 7 Spölen: Dat gemeensame Statistik-Finster un all 12 „📊 Statistik“-Knöpp baven rechts (Backgammon, Schach, Kniffeln, Meiern, Perudo, Poker un Swemmen) sünd nu komplett aktiv."
      ]
    }
  },
  {
    "version": "8.3.0",
    "changes": {
      "de": [
        "Match-Statistik oben rechts & in allen 7 kompetitiven Spielen: Der Button „📊 Statistik“ sitzt jetzt einheitlich oben rechts in den Setup-Karten (Offline & Online) von Backgammon, Schach, Kniffeln, Meiern, Perudo, Texas Hold’em Poker und Schwimmen.",
        "Dauerhafte lokale Statistiken & Backups: Schach erfasst jetzt eigenes Elo-Rating (Start 1500), KI-Stufen-Bilanz (1–10) und Freunde-Duelle; Kniffeln, Meiern, Perudo, Poker und Schwimmen speichern Highscores, Spezialereignisse (Kniffel, Mäxchen, Dudo/Calza, Pots) und Spieler-Ranglisten dauerhaft im Browser inklusive JSON-Export/-Import."
      ],
      "en": [
        "Match Statistics top-right & across all 7 competitive games: The “📊 Stats” button is now placed cleanly in the top-right corner of the setup cards (offline & online) for Backgammon, Chess, Yahtzee, Mia, Perudo, Texas Hold’em Poker, and Thirty-One.",
        "Persistent local stats & backups: Chess now tracks its own Elo rating (1500 base), AI level record (1–10), and head-to-head results; Yahtzee, Mia, Perudo, Poker, and Thirty-One permanently store high scores, special events, and player leaderboards locally with JSON export/import."
      ],
      "pd": [
        "Match-Statistik baven rechts & in all 7 Spölen: De Knoop „📊 Statistik“ sitt nu eenheitlich baven rechts in de Setup-Karten (Offline & Online) vun Backgammon, Schach, Kniffeln, Meiern, Perudo, Poker un Swemmen.",
        "Duerhafte lokale Statistiken & Backups: Schach tellt nu Elo-Rating, KI-Stufen (1–10) un Frünnen-Bilanz; Kniffeln, Meiern, Perudo, Poker un Swemmen spiekert Highscores un Speler-Ranglisten duerhaft in’n Browser inklusiv Backup."
      ]
    }
  },
  {
    "version": "8.2.1",
    "changes": {
      "de": [
        "Backgammon – Größere Checker im Hochformat: Die mittlere Bar ist im Hochformat etwas schmaler (0.54fr statt 0.72fr) und die Innenabstände an Brett und Spitzen wurden optimiert, sodass die Steine die volle Spaltenbreite (98 %, bis 38 px) nutzen und sich im Stapel ohne Lücke berühren – bei angepasster Spitzenhöhe (176–220 px), damit auch 5er-Stapel und die geschlagenen Steine auf der Bar ohne Abschneiden passen."
      ],
      "en": [
        "Backgammon — Larger portrait checkers: Narrowed the center bar slightly (0.54fr vs. 0.72fr) and tightened horizontal board/point padding so checkers fill 98% of each column (up to 38 px) with zero stack gap, paired with taller portrait points (176–220 px) and scaled bar checkers so 5-stacks never clip."
      ],
      "pd": [
        "Backgammon – Grötere Checker in’t Hoochformat: De middelste Bar is in’t Hoochformat wat smaller un de Stenen nutzt nu 98 % vun de Spaltenbreed (bet 38 px) ohn Lück in’n Stapel – mit passende Spitzenhöögd (176–220 px), so dat nix afsneden warrt."
      ]
    }
  },
  {
    "version": "8.2.0",
    "changes": {
      "de": [
        "Backgammon – Lokale Match-Statistik & Performance Rating (PR): Jede abgeschlossene Partie und jedes Match (gegen KI, online & lokal) wird jetzt lokal gespeichert – inklusive Galaxy-ähnlicher Fehlerquote (PR) pro Partie und im Gesamtschnitt, lokalem Elo-Rating (Start 1500), Gammon- & Backgammon-Zählern sowie aktueller/längster Siegesserie.",
        "Backgammon – Detaillierte Auswertungen & CSV-Backup: Im neuen Statistik-Dialog (erreichbar im Setup, in der Online-Lobby und direkt nach Spielende) siehst du deine Bilanz getrennt nach KI-Stufe (1–6), deinen Head-to-Head-Vergleich gegen Freunde, die letzten 40 Partien sowie CSV-Export/-Import."
      ],
      "en": [
        "Backgammon — Local Match Statistics & Performance Rating (PR): Every completed game and match (vs. AI, online & local) is now tracked locally — including a Galaxy-style Error Rate / PR per game and overall, local Elo rating (1500 base), Gammon & Backgammon counters, and win streaks.",
        "Backgammon — Detailed breakdowns & CSV backup: The new Statistics modal (accessible from setup, online lobby, and post-game banner) displays your record by AI level (1–6), Head-to-Head vs. friends, last 40 games, plus CSV export/import."
      ],
      "pd": [
        "Backgammon – Lokale Match-Statistik & Performance Rating (PR): Jede afslaten Partie un jedes Match (gegen KI, online & lokal) warrt nu lokal spiekert – inklusiv Fehlerquote (PR), lokalem Elo-Rating (Start 1500), Gammon- & Backgammon-Tellern un Win-Reeg.",
        "Backgammon – Utweerten & CSV-Backup: In’n neejen Statistik-Dialog sühst du diene Bilanz na KI-Stufe (1–6), Head-to-Head gegen Frünnen, de letzten 40 Partien un CSV-Export/-Import."
      ]
    }
  },
  {
    "version": "8.1.12",
    "changes": {
      "de": [
        "Backgammon – Würfelfeld im Dark Mode & goldener Rahmen: Das eckige Rechteck im Dark Mode wurde entfernt; das Würfelfeld ist jetzt sauber abgerundet und trägt einen goldenen Rahmen, solange noch Würfel offen sind (gedämpft, sobald alle Würfel gespielt wurden).",
        "Backgammon – Kompaktes Button-Layout (Variante B): Die halbleere Zwischenleiste unter dem Brett entfällt; „🏳️ Aufgeben“ sitzt jetzt kompakt in der unteren Nebenleiste neben „CSV speichern“ und „CSV laden“.",
        "Backgammon – Weitere optische Details: Besserer Kontrast für geschlagene schwarze Steine auf der dunklen Turnier-Bar, ausgegrautes „+0s“-Badge nach Ablauf der 10s-Bonuszeit und mehr Abstand zwischen Bar und „✓ Zug beenden“-Overlay."
      ],
      "en": [
        "Backgammon — Rounded Dark Mode dice tray & gold border: Removed the sharp box in Dark Mode; the board dice pill is cleanly rounded with a gold border while dice remain unplayed (dimmed once all dice are used).",
        "Backgammon — Compact action layout (Variant B): Removed the half-empty middle strip below the board and placed “🏳️ Resign” neatly in the bottom secondary row alongside Save/Load CSV.",
        "Backgammon — Extra visual polish: Stronger contrast for hit black checkers on the dark Tournament bar, dimmed “+0s” badge once the 10s delay expires, and cleaner spacing around the “✓ Confirm turn” pill."
      ],
      "pd": [
        "Backgammon – Afrundet Wörpelfeld in’n Dark Mode & gollen Rahmen: Dat eckige Feld in’n Dark Mode is weg; dat Wörpelfeld is nu sauber afrundt un hett een gollen Rahmen, solange noch Wörpels apen sünd.",
        "Backgammon – Kompakt Knoop-Layout (Variante B): De halvleere Twüschenliest fallt weg; „🏳️ Upgeven“ sitt nu kompakt ünnen blangen CSV spiekern & laden.",
        "Backgammon – Mehr Feinsliep: Betern Kontrast för slagene swatte Stenen up de Bar, utgrautes „+0s“ na Afloop vun de Bonus-Tiet un mehr Luft bi’n „✓ Toog beennen“-Knoop."
      ]
    }
  },
  {
    "version": "8.1.11",
    "changes": {
      "de": [
        "Backgammon – Würfel direkt auf dem Brett: Die gewürfelten Würfel liegen jetzt in der Mitte der linken Bretthälfte (wie bei Turnier-Apps) und bleiben direkt per Tipp tauschbar. Das schwebende „✓ Zug beenden“-Overlay sitzt sauber getrennt auf der rechten Bretthälfte.",
        "Backgammon – Querformat-Proportionen repariert: Spitzenhöhe und Checker-Größe im Querformat wurden so abgestimmt, dass 5er-Stapel und die untere Nummernzeile (12–1) wieder komplett und ohne Überlappung ins Bild passen."
      ],
      "en": [
        "Backgammon — Dice on the board: Rolled dice now sit centered on the left half of the board (tap to swap) while the floating “✓ Confirm turn” pill sits cleanly separated on the right half.",
        "Backgammon — Fixed landscape proportions: Tuned point height and checker size in landscape so 5-checker stacks and the bottom point numbers (12–1) fit completely without clipping."
      ],
      "pd": [
        "Backgammon – Wörpels direkt up’t Brett: De Wörpels liggt nu in de Midd vun de linke Bretthälft (antippen to’n Tuschen), un dat „✓ Toog beennen“-Overlay sitt sauber trennt up de rechte Bretthälft.",
        "Backgammon – Dweerformat-Proportschoonen fixt: Spitzenhöögd un Checker-Grött in’t Dweerformat passt nu wedder sauber ohn Överlappen."
      ]
    }
  },
  {
    "version": "8.1.10",
    "changes": {
      "de": [
        "Backgammon – Hotfix beim Spielstart mit Zeitlimit: Ein Variablenfehler (isTurn statt active) in der Delay-Uhr-Anzeige wurde behoben, durch den sich Partien mit aktivem Zeitlimit nicht starten ließen."
      ],
      "en": [
        "Backgammon — Hotfix for starting timed matches: Fixed a variable typo (isTurn instead of active) in the 10-second delay clock badge that prevented timed games from starting."
      ],
      "pd": [
        "Backgammon – Hotfix bi’n Spölstart mit Tietlimit: Een Variablenfehler (isTurn statt active) in de Delay-Klock-Anwiesung wöör behaven, so dat Partien mit Tietlimit wedder normal start."
      ]
    }
  },
  {
    "version": "8.1.9",
    "changes": {
      "de": [
        "Backgammon – 10-Sekunden-Zugbonus (Delay-Uhr): Vor jedem Zug laufen jetzt erst 10 Sekunden Bonuszeit (+10s) herunter; erst danach zählt die Hauptuhr des Spielers weiter (wie bei Turnier-Uhren / Backgammon Galaxy).",
        "Backgammon – Pip Count auf der Bar: Der Pip Count beider Spieler steht jetzt übersichtlich direkt auf der Bar (oben/unten passend zur Bretthälfte) und macht die Spielerleisten noch aufgeräumter.",
        "Backgammon – Größere Steine im Querformat: Die Checker sind im Querformat jetzt deutlich größer und nutzen die volle Spitzenhöhe aus."
      ],
      "en": [
        "Backgammon — 10-second per-turn delay clock: Each turn now starts with a 10-second move bonus (+10s) before the player’s main clock begins counting down.",
        "Backgammon — Pip Count on the Bar: Both players’ pip counts are now displayed directly on the center bar (top/bottom matching each side) for cleaner player bars.",
        "Backgammon — Larger checkers in landscape: Checkers are now noticeably larger in landscape mode while staying unclipped."
      ],
      "pd": [
        "Backgammon – 10-Sekunnen-Toogbonus (Delay-Klock): Vör jeden Toog loopt nu toeerst 10 Sekunnen Bonus (+10s) af; eerst dorna tellt de Hööftklock wieder.",
        "Backgammon – Pip Count up de Bar: De Pip Count vun beide Spelers steiht nu direkt up de Bar (baven/ünnen).",
        "Backgammon – Grötere Stenen in’t Dweerformat: De Checker sünd in’t Dweerformat nu düütlich gröter."
      ]
    }
  },
  {
    "version": "8.1.8",
    "changes": {
      "de": [
        "Backgammon – Ergonomisches Button-Layout & Schnell-Bestätigung: „🏳️ Aufgeben“ sitzt jetzt kompakt rechts neben den Würfeln; Reihe 1 enthält die wichtigen Spielbuttons (bei aktivem Auto-Würfeln rutscht „Würfeln“ nach rechts und „✓ Zug beenden“ nach links), während CSV-Buttons & Nebenaktionen kleiner und optisch abgesetzt darunter liegen.",
        "Backgammon – Schwebende Schnell-Bestätigung: Sobald der Zug vollständig ist (im Modus mit Bestätigung), erscheint ein kompaktes „✓ Zug beenden“-Overlay (inkl. ↩️) direkt in der Brettmitte für blitzschnelles Bestätigen mit dem Daumen."
      ],
      "en": [
        "Backgammon — Ergonomic button layout & Quick-Confirm overlay: Moved “🏳️ Resign” next to the dice; Row 1 holds the primary turn buttons (with Auto-roll enabled, “Roll” moves to the right and “✓ Confirm turn” to the left), while CSV & secondary buttons sit smaller and visually separated below.",
        "Backgammon — Floating Quick-Confirm: Once your turn is complete (in confirm mode), a compact “✓ Confirm turn” pill (with ↩️) appears right in the center of the board for instant thumb confirmation."
      ],
      "pd": [
        "Backgammon – Ergonomisch Knoop-Layout & Schnell-Bestätigen: „🏳️ Upgeven“ sitt nu kompakt rechts blangen de Wörpels; Reeg 1 hett de wichtigsten Spölknöpp (bi Auto-Wörpeln rutscht „Wörpeln“ na rechts), wiel CSV-Knöpp lütter un afsett dorünner liggt.",
        "Backgammon – Swevend Schnell-Bestätigen: Sobald de Toog komplett is, wiest sik een kompaktes „✓ Toog beennen“-Overlay (inkl. ↩️) direkt in de Brettmidd."
      ]
    }
  },
  {
    "version": "8.1.7",
    "changes": {
      "de": [
        "Backgammon – Neue Steuerungsoption „1-Klick (Turbo / Auto-Ende)“: Unter „Steuerung“ kann jetzt optional das manuelle „✓ Zug beenden“ übersprungen werden. Sobald alle Würfel bzw. legalen Züge gespielt sind, wird der Zug automatisch abgeschlossen (offline, Coach-Modus & online)."
      ],
      "en": [
        "Backgammon — New “1-Click (Turbo / Auto-end)” control option: Under “Controls”, you can now skip manually tapping “✓ Confirm turn”. Once all dice or legal moves are played, the turn automatically completes (offline, Coach mode & online)."
      ],
      "pd": [
        "Backgammon – Neeje Stüer-Optschon „1-Klick (Turbo / Auto-Enn)“: Ünner „Stüern“ kann nu dat manuelle „✓ Toog beennen“ översprungen warrn. Sobald all Wörpels spölt sünd, warrt de Toog automatisch afslaten."
      ]
    }
  },
  {
    "version": "8.1.6",
    "changes": {
      "de": [
        "Backgammon – Feste Button-Plätze ohne Springen: Alle Spiel- und Partie-Buttons (Würfeln, Zug zurück, Zug beenden, Aufgeben, CSV speichern, CSV laden sowie ggf. Verdoppeln / Abtragen) bleiben jetzt dauerhaft im festen 3er-Raster an ihrem Platz und werden einfach ausgegraut, wenn sie gerade nicht aktiv sind."
      ],
      "en": [
        "Backgammon — Fixed button slots without jumping: All game and match buttons (Roll, Undo, Confirm turn, Resign, Save CSV, Load CSV, plus Double / Bear off when active) now stay in fixed 3-column grid positions and simply appear disabled when not applicable."
      ],
      "pd": [
        "Backgammon – Faste Knoop-Plätz ohn Springen: All Spöl- un Partie-Knöpp (Wörpeln, Toog trügg, Toog beennen, Upgeven, CSV spiekern, CSV laden) blievt nu fast an ehren Platz in’t 3er-Raster un warrt eenfach utgraut, wenn se geraad nich aktiv sünd."
      ]
    }
  },
  {
    "version": "8.1.5",
    "changes": {
      "de": [
        "Backgammon – Aufgeben-Button: Neuer „🏳️ Aufgeben“-Button (offline, Coach-Modus & online) mit eigenem Bestätigungsdialog.",
        "Backgammon – Automatisches Aufgeben der KI: Wenn die KI im reinen Laufspiel rechnerisch 0 % Gewinnchance mehr hat (selbst bei lauter 6–6 gegen lauter 2–1), gibt sie automatisch auf und beendet die Partie sofort.",
        "Backgammon – Größere Steine (Checker): Die Spielsteine sind im Hoch- und Querformat spürbar größer und füllen die Spitzen deutlich satter aus – ohne Abschneiden bei 5er-Stapeln."
      ],
      "en": [
        "Backgammon — Resign button: New “🏳️ Resign” button (offline, Coach mode & online) with themed in-app confirmation dialog.",
        "Backgammon — Automatic AI resignation: When the AI has mathematically 0% chance to win in a pure race (even rolling 6–6 every turn vs. 2–1), it automatically resigns and ends the game.",
        "Backgammon — Larger checkers: Checkers are noticeably larger in both portrait and landscape modes while keeping 5-checker stacks completely unclipped."
      ],
      "pd": [
        "Backgammon – Upgeven-Knoop: Neejen „🏳️ Upgeven“-Knoop (offline, Coach & online) mit egen Bestätigungsdialog.",
        "Backgammon – Automatisch Upgeven vun de KI: Wenn de KI in’t Loopspöl rechnerisch keene Chance mehr hett, gifft se automatisch up un beennt de Partie foorts.",
        "Backgammon – Grötere Stenen (Checker): De Spölstenen sünd in’t Hooch- un Dweerformat düütlich gröter, ohn Afsnieden bi 5er-Stapels."
      ]
    }
  },
  {
    "version": "8.1.4",
    "changes": {
      "de": [
        "Backgammon – Dark-Mode-Anzeige behoben: Schwarze Rechtecke hinter den Steinstapeln (.bg-stack) im Dark Mode entfernt, Kontrast der schwarzen Steine im Turnier-Design verbessert und abgeblendete Würfel bei Pasch / einzelnem Restwürfel (.bg-dice-btn:disabled) behoben."
      ],
      "en": [
        "Backgammon — Fixed Dark Mode visuals: Removed black boxes behind checker stacks (.bg-stack) in Dark Mode, improved black checker edge contrast on the Tournament board, and fixed dimmed dice on doubles or single remaining die."
      ],
      "pd": [
        "Backgammon – Dark-Mode-Anwiesung fixt: Swatte Kasten achter de Steenstapels (.bg-stack) in’n Dark Mode wegmaakt, Kontrast vun de swatten Stenen in’t Turnier-Design verbetert un de afdunkelten Wörpels bi Pasch fixt."
      ]
    }
  },
  {
    "version": "8.1.3",
    "changes": {
      "de": [
        "Backgammon – Neues Brett-Design „Turnier (Blau / Rot)“: Im Offline-Setup und in der Online-Lobby lässt sich jetzt zwischen „Klassisch (Holz/Grün)“ und „Turnier (Blau / Rot)“ (schwarzer Rahmen, hellgrauer Filz, blaue & rote Spitzen, kontrastreiche weiße & schwarze Steine) umschalten. Die Auswahl wird lokal gespeichert und gilt auch im Dark Mode, Coach-Modus und Tutorial."
      ],
      "en": [
        "Backgammon — New “Tournament (Blue / Red)” board theme: Choose between “Classic (Wood/Green)” and “Tournament (Blue / Red)” (black frame, light grey felt, vibrant blue & red points, high-contrast white & black checkers) in local setup and online lobby. Saved locally and supported across Dark Mode, Coach mode, and tutorials."
      ],
      "pd": [
        "Backgammon – Neejet Brett-Design „Turnier (Blau / Root)“: In’t Offline-Setup un in de Online-Lobby lett sik nu twüschen „Klassisch (Holt/Gröön)“ un „Turnier (Blau / Root)“ (swatten Rahmen, hellgrauen Filz, blaue & rode Spitzen) ümschalten."
      ]
    }
  },
  {
    "version": "8.1.2",
    "changes": {
      "de": [
        "Backgammon – Automatisches Abtragen (Bear-Off): Wenn alle eigenen Steine im Heimfeld stehen und es nur noch eine einzige legale Zugfolge gibt, bei der ausschließlich abgetragen wird, führt das Spiel den Zug nach kurzem Moment automatisch aus und beendet ihn – für maximal flüssiges Endspiel mit minimalen Klicks."
      ],
      "en": [
        "Backgammon — Automatic forced Bear-Off: When all your checkers are in your home board and there is only a single legal bear-off sequence available, the game automatically plays and confirms it after a brief beat for a smoother endgame."
      ],
      "pd": [
        "Backgammon – Automatisch Afdragen (Bear-Off): Wenn all egen Stenen in’t Heimfeld staht un dat blots noch eene eenzige legale Afdrag-Folge gifft, föhrt dat Spöl den Toog automatisch ut un beennt em."
      ]
    }
  },
  {
    "version": "8.1.1",
    "changes": {
      "de": [
        "Backgammon – Neue KI-Stufe 6 „Großmeister“ (./js/backgammon-ai.js): Vollständiges Turnier-Eröffnungsbuch (alle 15 Nicht-Pasch-Eröffnungen), Keith-Count für reine Laufspiele & Dopplerwürfel-Entscheidungen, Builder-/Containment-/Blitz- & Holding-Game-Bewertung sowie tiefe 2-Ply-Expectiminimax-Suche über bis zu 14 Zugkandidaten und alle 21 möglichen Gegnerwürfe (750 ms Rechenzeit).",
        "Backgammon – Web Worker für flüssige Oberfläche: Die KI-Berechnung läuft jetzt wie bei Schach im Hintergrund-Worker, sodass selbst Stufe 6 ohne Ruckeln rechnet; auch der Backgammon-Coach bewertet jetzt auf Großmeister-Niveau."
      ],
      "en": [
        "Backgammon — New AI Level 6 “Grandmaster” (./js/backgammon-ai.js): Tournament opening book (all 15 non-double opening rolls), Keith Count for pure races & cube decisions, builder/containment/blitz & holding-game evaluation, plus deep 2-ply Expectiminimax over up to 14 candidate plays and all 21 opponent rolls (750 ms budget).",
        "Backgammon — Web Worker offloading: AI search now runs in a background Web Worker just like Chess so Level 6 never blocks the UI; the Backgammon Coach also uses Grandmaster evaluation."
      ],
      "pd": [
        "Backgammon – Neeje KI-Stufe 6 „Grootmeester“ (./js/backgammon-ai.js): Vullstänniget Turnier-Eröffnungsbook, Keith-Count för Loopspölen & Verdubbel-Wörpel, Builder-/Containment-/Blitz-Bewerten un deepe 2-Ply-Expectiminimax-Söök över bet to 14 Kandidaten un all 21 Gegnerwörp (750 ms Rekntiet).",
        "Backgammon – Web Worker: De KI rekent nu as bi Schach in’n Achtergrund-Worker, so dat sülvst Stufe 6 ohn Ruckeln löppt; ok de Backgammon-Coach bewertet nu up Grootmeester-Niveau."
      ]
    }
  },
  {
    "version": "8.1.0",
    "changes": {
      "de": [
        "Backgammon – 1-Klick-Steuerung & Würfel-Reihenfolge tauschen: Ein Klick auf die gewürfelten Würfel tauscht die Reihenfolge (vorderer Würfel ist golden markiert). Im neuen 1-Klick-Modus (Standard, umschaltbar auf 2-Klick) zieht jeder angetippte Stein sofort um die vordere Augenzahl.",
        "Backgammon – Automatisches Würfeln & Zeitlimit: Neue Einstellungen für automatisches Würfeln (pausiert automatisch bei aktivem Dopplerwürfel) sowie optionales Zeitlimit pro Spieler (1 / 3 / 5 Minuten) mit laufender Uhr in der Spielerleiste (offline, online & CSV).",
        "Backgammon – Bar-Mitte & stärkere KI (./js/backgammon-ai.js): Geschlagene Steine liegen jetzt übersichtlich in der Mitte der Bar. Die KI nutzt jetzt exakte 36-Kombinationen-Trefferwahrscheinlichkeiten, optimierte Abtrag-Bewertung und auf Stufe 5 (Meister) eine 2-Ply-Expectiminimax-Vorausschau über alle 21 möglichen Gegnerwürfe."
      ],
      "en": [
        "Backgammon — 1-Click play & tap-to-swap dice: Tapping the dice swaps their order (front die highlighted in gold). In the new 1-Click mode (default, switchable to 2-Click), tapping any checker immediately moves it by the front die.",
        "Backgammon — Auto-roll & Time limit: Added optional Auto-roll (automatically pauses when a doubling decision is available) and per-player chess-clock time limits (1 / 3 / 5 minutes) across offline, online, and CSV saves.",
        "Backgammon — Centered Bar & stronger AI (./js/backgammon-ai.js): Hit checkers now sit cleanly in the center of the bar. The AI now computes exact 36-roll hit probabilities, refined bear-off evaluation, and 2-ply Expectiminimax lookahead across all 21 opponent rolls on Level 5 (Master)."
      ],
      "pd": [
        "Backgammon – 1-Klick-Stüern & Wörpel-Reegfolg tuschen: Een Klick up de Wörpels tuscht de Reegfolg (vörderste Wörpel is gollen markeert). In’n neejen 1-Klick-Modus tüht jeder antippte Steen foorts üm de vörderste Tall.",
        "Backgammon – Automatisch wörpeln & Tietlimit: Neeje Instellungen för automatisch wörpeln (wart bi’n Verdubbel-Wörpel) un optionalet Tietlimit pro Speler (1 / 3 / 5 Minuten) mit lopen Klock in de Spelerliest.",
        "Backgammon – Bar-Midd & stärkere KI (./js/backgammon-ai.js): Slagene Stenen liggt nu in de Midd vun de Bar. De KI bruukt nu exakte 36-Worp-Trefferwohrschienlichkeiten un up Stufe 5 (Meester) eene 2-Ply-Expectiminimax-Vörutschau."
      ]
    }
  },
  {
    "version": "8.0.5",
    "changes": {
      "de": [
        "Eigener Bestätigungsdialog statt Browser-Popup (Schach & Backgammon): Beim Verlassen einer laufenden Partie oder Übungspartie erscheint jetzt ein sauberer, eigener App-Dialog ohne GitHub-URL („Partie verlassen?“ mit „Abbrechen“ / „Verlassen“, passend zum Default- und Dark-Mode).",
        "Coach-Modus – Sicherheitsabfrage beim „← Lernen“-Button: Sowohl in der Backgammon- als auch in der Schach-Übungspartie fragt der „Lernen“-Button vor dem Verlassen einer laufenden Partie jetzt nach."
      ],
      "en": [
        "Custom in-app confirmation dialog (Chess & Backgammon): Leaving an active match or practice game now shows a clean themed in-app dialog without the browser’s GitHub URL header.",
        "Coach mode — Confirmation on “← Learn” button: Both Backgammon and Chess practice matches now ask for confirmation before leaving an active game via the Learn button."
      ],
      "pd": [
        "Egen Bestätigungsdialog statt Browser-Popup (Schach & Backgammon): Bi’t Verlaten vun eene lopen Partie oder Övenspartie wiest sik nu een sauberer App-Dialog ohn GitHub-URL.",
        "Coach-Modus – Sekerheitsafraag bi’n „← Lehren“-Knoop: In de Backgammon- un Schach-Övenspartie fraagt de „Lehren“-Knoop nu vör’t Verlaten na."
      ]
    }
  },
  {
    "version": "8.0.4",
    "changes": {
      "de": [
        "Online-Lobbys pixelgenau an Pokern angeglichen (Schwimmen, Kniffeln, Pokern, Schach & Backgammon): Einheitliche „Lobby Erstellen“- und „Lobby beitreten“-Buttons mit Inline-Icons (inkl. sichtbarem „+“-Icon auf dem gelben Button in Schwimmen), identische Schriftgrößen (14 px / 11 px), einheitliche Abstände & Karten-Paddings (14 px) sowie kompakte zentrierte 4-Ziffern-Codebox in Schach und Backgammon."
      ],
      "en": [
        "Online Lobbies pixel-aligned to Poker (Thirty-One, Yahtzee, Poker, Chess & Backgammon): Identical “Create lobby” and “Join lobby” buttons with inline icons (fixing the hidden “+” icon on Thirty-One’s yellow button), uniform font sizes (14px / 11px), consistent card paddings & spacing (14px), and the compact centered 4-digit PIN box in Chess and Backgammon."
      ],
      "pd": [
        "Online-Lobbys pixelgenau an Pokern anpasst (Swemmen, Kniffeln, Pokern, Schach & Backgammon): Identische „Lobby Erstellen“- un „Lobby bitreden“-Knöpp mit Inline-Icons (inkl. sichtboret „+“-Icon up den gelen Knoop in Swemmen), eenheitliche Schriftgrötten (14 px / 11 px), glieke Afstänn & Korten-Paddings (14 px) un de kompakte zentreerte 4-Ziffern-Codebox in Schach un Backgammon."
      ]
    }
  },
  {
    "version": "8.0.3",
    "changes": {
      "de": [
        "Online-Lobbys Feinschliff: Alle Verlassen-/Schließen-Buttons in Kniffeln, Pokern, Schach und Backgammon einheitlich auf „Raum verlassen“ umgestellt, das „Lobby beitreten“-Symbol aus Schwimmen (#fa-right-to-bracket) in alle Online-Modi übernommen und Überschriften-, Hinweis-, Code- und Button-Schriftgrößen angeglichen."
      ],
      "en": [
        "Online Lobbies polish: Unified all leave/close room buttons across Yahtzee, Poker, Chess, and Backgammon to “Leave room”, adopted Thirty-One’s “Join lobby” icon (#fa-right-to-bracket) across all online modes, and harmonized heading, note, code, and button font sizes."
      ],
      "pd": [
        "Online-Lobbys Fiensliep: All Verlaten-/Tomaken-Knöpp in Kniffeln, Pokern, Schach un Backgammon eenheitlich up „Ruum verlaten“ ümstellt, dat „Lobby bitreden“-Symbol ut Swemmen (#fa-right-to-bracket) in all Online-Modi övernahmen un Schriftgrötten eenheitlich maakt."
      ]
    }
  },
  {
    "version": "8.0.2",
    "changes": {
      "de": [
        "Versionsverlauf aufgeräumt: Alle Entwicklungsstände der 7er-Reihe (7.0.0–7.9.x) wurden zu einer kompakten Übersicht zusammengefasst."
      ],
      "en": [
        "Changelog cleaned up: Compacted all 7.x releases (7.0.0–7.9.x) into a single concise summary."
      ],
      "pd": [
        "Versionsverloop uprüümt: All Stänn ut de 7er-Reeg (7.0.0–7.9.x) wöörn to eene kompakte Översicht tosamenfaat."
      ]
    }
  },
  {
    "version": "8.0.1",
    "changes": {
      "de": [
        "Online-Lobbys vereinheitlicht (Schwimmen, Kniffeln, Pokern, Schach & Backgammon): Einheitlicher, klarer Statushinweis oben direkt unter „Online mit Freunden“ („Raum bereit. Code an Freunde weitergeben. Seite geöffnet lassen.“), doppelte Statuszeile bei Kniffeln entfernt, Untertitel bei Schach & Backgammon ergänzt und das „+“-Symbol am „Lobby Erstellen“-Button in alle fünf Online-Spiele übernommen."
      ],
      "en": [
        "Unified Online Lobbies (Thirty-One, Yahtzee, Poker, Chess & Backgammon): Consistent, clear status banner directly under “Online with friends” (“Room ready. Share code with friends. Keep page open.”), removed duplicate bottom status in Yahtzee, added subtitles to Chess & Backgammon, and added the “+” icon to the “Create Lobby” button across all five online games."
      ],
      "pd": [
        "Online-Lobbys eenheitlich maakt (Swemmen, Kniffeln, Pokern, Schach & Backgammon): Eenheitlichen, klaaren Statushenwies baven direkt ünner „Online mit Frünnen“ („Ruum bereit. Code an Frünnen wietergeven. Siet apen laten.“), dubbelte Statuszeil bi Kniffeln wegmaakt, Ünnertitel bi Schach & Backgammon ergänzt un dat „+“-Symbol bi’n „Lobby Erstellen“-Knoop in all fief Online-Spölen övernahmen."
      ]
    }
  },
  {
    "version": "8.0.0",
    "changes": {
      "de": [
        "Major-Release 8.0.0 – Vollständige 10-Spiele-Sammlung: Abschließende Code- & Strukturprüfung durchgeführt.",
        "Impressum integriert: Neue Seite impressum.html (§ 5 DDG) mit Spam-geschützter Canvas-Darstellung, automatischer Theme-/Sprachübernahme und direktem Link im Hauptmenü-Footer (offlinefähig im Cache).",
        "Konsequentes Hochformat: Globale Ausrichtungssperre (manifest portrait-primary + aktiver JS-Orientation-Lock + Hochformat-Schutz bei ungewolltem Kippen) – Querformat ist ausschließlich gezielt über den „📱 Quer“-Umschalter in Backgammon aktiv.",
        "Backgammon Querformat – Kamera-Ausschnitt: Großzügiger Seitenrand (min. 42 px bzw. safe-area-inset) auf beiden Seiten im Querformat, sodass Frontkamera-Punchholes das Brett nicht mehr verdecken.",
        "Code-Pflege: Veraltete Sprachschlüssel in en.json/pd.json bereinigt und Hintergrund-Ping-Guard (app.hidden) in Schach und Backgammon ergänzt."
      ],
      "en": [
        "Major Release 8.0.0 — Complete 10-game suite: Final full audit and polish completed.",
        "Legal Notice added: New impressum.html with spam-protected canvas rendering, automatic theme/language sync, and direct link in the main menu footer (cached offline).",
        "Strict portrait mode: Global portrait lock (manifest portrait-primary + active JS orientation lock + portrait guard overlay on unintended tilt) — landscape activates exclusively via Backgammon’s “📱 Land.” toggle.",
        "Backgammon landscape safe margin: Added generous left/right horizontal safe padding (min 42px / safe-area-inset) so front-camera punch-holes never cover the board.",
        "Maintenance: Removed stale translation keys in en.json/pd.json and added app.hidden heartbeat guards in Chess and Backgammon."
      ],
      "pd": [
        "Major-Release 8.0.0 – Vullstännige 10-Spölen-Sammlung: Afsluten Code- & Strukturpröven dörchföhrt.",
        "Impressum inboot: Neeje Siet impressum.html (§ 5 DDG) mit Spam-schützte Canvas-Anwiesung, automatische Theme-/Spraakövernahm un direkten Link in’n Hööftmenü-Footer (ok offline in’n Cache).",
        "Konsequentet Hoochformat: Globale Utrichtungssperr (manifest portrait-primary + aktive JS-Sperr + Hoochformat-Schuul bi ungewolltet Kippen) – Dweerformat geiht blots gezielt över den „📱 Dweer“-Ümschalter in Backgammon an.",
        "Backgammon Dweerformat – Kamera-Rand: Grootzügigen Siedenrand (min. 42 px bzw. safe-area-inset) up beide Sieden in’t Dweerformat, so dat Frontkamera-Punchholes dat Brett nich mehr verdeckt.",
        "Code-Pleeg: Ole Spraakschlötels in en.json/pd.json uprüümt un Achtergrund-Ping-Guard (app.hidden) in Schach un Backgammon ergänzt."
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
        "Tosamenfaten 7.0.0–7.9.x: Sammlung up 10 Spölen in’t 5×2-Raster utboot – nieg dortokamen sünd Pokern (Texas Hold’em, Offline-KI & Online), Schach (Offline/Online, 10-Stufen-KI-Schuuvregler, 10 Instieger- & 20 Fortschreden-Lektschoonen, Coach-Övenspartie, CSV) un Backgammon (Offline/Online, 5-Stufen-KI, Match/Verdubbel-Wörpel, Tutorials, Coach-Övenspartie, CSV, manuellen Dweerformat-Ümschalter). Dorto kemen Plattdüütsch (Emsland) as 3. Spraak, de zentrale Online-Stack (PartygamesNet) inkl. Nettwarkdiagnose, Dark-Mode-Fiensliep un aktualiseerte Dokumentatschoon."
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
    './index.html', './update.html', './impressum.html', './manifest.webmanifest',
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
