// Add future releases at the top; keep previous entries for users who skip versions.
const RELEASE_HISTORY=[{"version":"10.1.12","changes":{"de":["Backgammon (KI-Zugprotokoll): Reguläre KI-Züge werden in bgScheduleAiTurn() jetzt sauber in pendingSteps erfasst, sodass sie korrekt in „Letzte Züge“, in der „Letzter Zug“-Markierung auf dem Brett (inkl. „Nur Gegner“) und im .mat-Export erscheinen."],"en":["Backgammon (AI move logging): Regular AI moves are now recorded into pendingSteps inside bgScheduleAiTurn(), so they properly appear in Recent Moves, the board last-move highlight (including Opponent only), and the .mat export."],"pd":["Backgammon (KI-Toogprotokoll): Reguläre KI-Töög warrt in bgScheduleAiTurn() nu sauber in pendingSteps schreven, so dat se korrekt in „Leste Töög“, in de „Letzten Toog“-Markeeren op’t Brett (inkl. „Bloots Gegner“) un in’n .mat-Export opduukt."]}},{"version":"10.1.11","changes":{"de":["Backgammon (Audio & Animationen): Synthetisierte Web-Audio-Effekte für Würfeln, Stein-Klick, Schlag, Abtragen und Dopplerwürfel (gekoppelt an den globalen Ton-Schalter) sowie dezente Lande-Animation für gesetzte Steine (respektiert prefers-reduced-motion).","Backgammon (Turnier-Optionen): Match-Längen auf 1 / 3 / 5 / 7 / 9 / 11 Punkte erweitert (inkl. CSV-Import und Elo-K-Faktor ab 9 Punkten); optionale Jacoby-Regel (Einzelspiel mit Würfel: kein Gammon/Backgammon vor ×2) und Beaver-Regel (Rück-Doppler auf ×4 mit Behalten des Würfels, inkl. KI- und Online-Support) ergänzt.","Backgammon (Spiegel-Brett & Aufgabe-Angebot): Optionales Heimfeld links (gespiegelt inkl. Würfelseiten und Rückschau-Brett) in Setup, Lobby und In-Game-Optionen; „Aufgeben“ bietet jetzt Einfach (×1), Gammon (×2) oder Backgammon (×3) an, das der Gegner (bzw. die KI) annehmen oder ablehnen kann."],"en":["Backgammon (Audio & animations): Added synthesized Web Audio SFX for rolling, checker moves, hits, bear-offs, and doubling (linked to the global mute toggle), plus subtle checker landing animations (respecting prefers-reduced-motion).","Backgammon (Tournament options): Expanded match lengths to 1 / 3 / 5 / 7 / 9 / 11 points (incl. CSV import and Elo K-factor at 9+); added optional Jacoby rule (single games with cube: no gammon/backgammon before ×2) and Beaver rule (redouble to ×4 while keeping the cube, incl. AI and online sync).","Backgammon (Mirror board & resignation offers): Added optional left-side home board (mirroring points, dice sides, and Review preview) in setup, lobby, and in-game Options; “Resign” now offers Single (×1), Gammon (×2), or Backgammon (×3) for the opponent (or AI) to accept or play on."],"pd":["Backgammon (Ton & Animatschoon): Web-Audio-Effekten för Wörpeln, Steen-Klick, Slag, Afdragen un Verdubbeln (an’n globalen Ton-Knopp) plus korte Lande-Animatschoon (achtet op prefers-reduced-motion).","Backgammon (Turnier-Opschonen): Match-Längten op 1 / 3 / 5 / 7 / 9 / 11 Punkte utwiet (inkl. CSV & Elo-K-Faktor); optionale Jacoby-Regel (Enkelspöl: keen Gammon vör ×2) un Beaver-Regel (Trügg-Verdubbeln op ×4 un Wörpel behollen, inkl. KI & Online).","Backgammon (Spegel-Brett & Upgaav-Anbott): Optional Heemfeld links (spegelt inkl. Wörpelsieden un Trüggkiek); „Upgeven“ bütt nu Enkel (×1), Gammon (×2) oder Backgammon (×3) an, dat de Gegner oder KI annehmen oder aflehnen kann."]}},{"version":"10.1.10","changes":{"de":["Backgammon (Würfelglück / Luck, v3.4): Asynchrone 1-Ply-Luck-Berechnung im Web Worker (inkl. Eröffnungswurf über die 15 Nicht-Pasche, Terminalkappung gegen Endspiel-Ausreißer und paralleler pendingMap-Warteschlange); zeigt Gesamtluck pro Spieler plus die größten Joker- und Pechwürfe samt Brettvorschau in der Rückschau und im End-Banner.","Backgammon (Match-Rückschau & Top-Fehler): Neues Dialogfeld „📊 Analyse / Rückschau“ mit anklickbaren Fehlern (Loss ≥ 4,0 für beide Seiten, ohne die eigene PR-Statistik zu verfälschen), direktem Brett-Vergleich („Gespielt“ vs. „Bester Zug“), Vor-/Zurück-Navigation und Online-Sync per BG_REVIEW_SYNC bzw. reviewBundle am Spielende.","Backgammon (.mat-Export): Vollständiger JellyFish-.mat-Export für GNU Backgammon, eXtreme Gammon & Co. (einzelne Spiele & Multi-Game-Matches inkl. Eröffnungswurf, Doppler/Takes/Drops, Treffer *, Bar/Off und Aufgabe-Kommentar) zum Teilen/Speichern oder Kopieren aus Rückschau und BG-Diagnose."],"en":["Backgammon (Dice Luck, v3.4): Added async 1-ply roll luck calculation in the Web Worker (using the 15 non-double rolls on openings, clamped terminal scores against endgame spikes, and a concurrent pendingMap queue); displays total luck per player plus top lucky/unlucky rolls with board preview in Match Review and the end-of-game banner.","Backgammon (Match Review & Top Mistakes): Added the “📊 Review” dialog listing notable mistakes (loss ≥ 4.0 for both sides without skewing personal PR stats), side-by-side board highlight toggle (“Played” vs. “Best move”), prev/next navigation, and online sync via reviewBundle / BG_REVIEW_SYNC at game end.","Backgammon (.mat Export): Added full JellyFish .mat export for GNU Backgammon, eXtreme Gammon, etc. (single games & multi-game matches including opening rolls, doubles/takes/drops, hits *, bar/off, and resign comments) to save/share or copy from Review and BG Diagnostics."],"pd":["Backgammon (Wörpelglück / Luck, v3.4): Asynchrone 1-Ply-Luck-Bereken in’n Web Worker (inkl. Anfangsworp över de 15 Nich-Pasche un parallel pendingMap); wiest Gesamt-Luck pro Speler plus de gröttsten Glücks- un Pechwörp mit Brett-Vörschau in’n Trüggkiek un Enn-Banner.","Backgammon (Match-Trüggkiek & Top-Fehler): Neeget Fenster „📊 Analyse / Trüggkiek“ mit anklickbare Fehler (Loss ≥ 4,0 för beide Sieden, ahn egene PR to verfälschen), Brett-Vergliek („Spölt“ vs. „Besten Toog“) un Online-Sync per reviewBundle / BG_REVIEW_SYNC.","Backgammon (.mat-Export): Vullstännigen JellyFish-.mat-Export för GNU Backgammon, XG & Co. (inkl. Anfangsworp, Doppler/Takes/Drops, Slag *, Bar/Off un Upgaav) to’n Spiekern/Delen oder Koperen."]}},{"version":"10.1.9","changes":{"de":["Backgammon (In-Game-Optionen & Layout): Neues Einstellungs-Dialogfeld („⚙️ Optionen“) während laufender Partien zum Live-Umschalten von Steuerung, Auto-Würfeln (Aus / An / An + Skip), Brett-Design, Letztem Zug und Punktnummern; Design-Label auf „Blau / Rot“ gekürzt (kein Abschneiden mehr) und sekundäre Aktionsleiste sauber umgebrochen.","Backgammon (Pip-Differenz & eigene Punktnummerierung): Die Bar zeigt unter jedem Pip-Count jetzt kompakt die Differenz (−/+ in Grün/Rot, ±0 bei Gleichstand); Punktnummern am Brettrand lassen sich zwischen „Eigene Sicht“ (Heimfeld 1–6 auch für Schwarz, Standard) und „Weiß-Sicht“ umschalten (Tutorials bleiben fest bei Weiß-Sicht)."],"en":["Backgammon (In-game settings & layout): Added an in-game “⚙️ Options” dialog to toggle Controls, Auto-roll (Off / On / On + Skip), Board theme, Last move, and Point numbers live during a match; shortened theme label to “Blue / Red” (no more truncation) and wrapped secondary action buttons cleanly.","Backgammon (Pip difference & own point numbers): Added a compact pip difference below each bar pip count (−/+ in green/red, ±0 when tied); board point numbers now switch between “Own view” (home 1–6 for Black as well, default) and “White view” (tutorials stay fixed to White view)."],"pd":["Backgammon (Instelln in’t Spöl & Layout): Neeget Fenster „⚙️ Opschonen“ bi lopen Partien för Stüern, Auto-Wörpeln (Ut / An / An + Skip), Brett-Design, Letzten Toog un Punktnummern; Design-Text op „Blau / Root“ kört (nich mehr afsneden) un Knööpreeg sauber umbraken.","Backgammon (Pip-Differenz & egen Punktnummern): De Bar wiest ünner elkeen Pip-Count nu kort de Differenz (−/+ in Gröön/Root, ±0 bi Gliekstand); Punktnummern laat sik twüschen „Egen Sicht“ (Heemfeld 1–6 ok för Swatt, Standard) un „Witt-Sicht“ ümschalten (Tutorials blievt op Witt-Sicht)."]}},{"version":"10.1.8","changes":{"de":["Backgammon (Auto-Würfeln): Dritte Option „An + Skip“ ergänzt (neben „Aus“ und „An“). Sie würfelt automatisch und überspringt Würfe ohne legalen Zug nach kurzer Anzeige (ca. 0,9 s) selbstständig – lokal, als Online-Host und als Online-Gast (nur für die eigene Seite, inkl. kurzem Hinweis unter den Einstellungen)."],"en":["Backgammon (Auto-roll): Added a third option “On + Skip” alongside “Off” and “On”. It auto-rolls and automatically skips rolls with no legal move after a brief pause (~0.9 s) — locally, as online host, and as online guest (per-device setting with a concise helper note)."],"pd":["Backgammon (Auto-Wörpeln): Dritte Option „An + Skip“ toföögt (neven „Ut“ un „An“). Wörpelt automatisch un överspringt Wörp ahn legalen Toog na korte Anzeige (ca. 0,9 s) sülvstännig – lokal, as Online-Host un as Online-Gast."]}},{"version":"10.1.7","changes":{"de":["Backgammon (KI-Stufen & Elo): Stufe 5–7 realistisch und aufsteigend benannt (Turnier → Experte → Meister statt Meister → Experte → Großmeister); Elo-Werte laufen jetzt über eine kalibrierte Tabelle (1.100 / 1.250 / 1.400 / 1.550 / 1.750 / 1.850 / 1.900) inklusive Anzeige am Schieberegler und korrigierter Diagnose-Bezeichnung.","Schach (Elo-Kalibrierung): Anzeige und Elo-Berechnung nutzen nun dieselbe Tabelle (450 / 600 / 750 / 900 / 1.050 / 1.250 / 1.425 / 1.600 / 1.775 / 1.900) mit kompaktem Hinweis auf die Online-Rapid-Skala (FIDE startet seit 2024 bei 1.400)."],"en":["Backgammon (AI levels & Elo): Renamed levels 5–7 to an honest ascending progression (Tournament → Expert → Master instead of Master → Expert → Grandmaster); Elo now uses a calibrated lookup table (1,100 / 1,250 / 1,400 / 1,550 / 1,750 / 1,850 / 1,900) shown next to the slider readout, plus updated diagnostic wording.","Chess (Elo calibration): Display labels and Elo calculations now share one lookup table (450 / 600 / 750 / 900 / 1,050 / 1,250 / 1,425 / 1,600 / 1,775 / 1,900) with a brief note explaining the Online Rapid scale (FIDE floor is 1,400 since 2024)."],"pd":["Backgammon (KI-Stufen & Elo): Stufen 5–7 realistisch un opstiegend nöömt (Turnier → Expert → Meester statt Meester → Expert → Grootmeester); Elo löppt nu över een kalibreerte Tabell (1.100 / 1.250 / 1.400 / 1.550 / 1.750 / 1.850 / 1.900) inkl. Anzeige bi’n Schuuvregler.","Schach (Elo-Kalibreeren): Anzeige un Elo-Bereken bruukt nu desülve Tabell (450 / 600 / 750 / 900 / 1.050 / 1.250 / 1.425 / 1.600 / 1.775 / 1.900) mit korten Henwies op de Online-Rapid-Skala (FIDE fangt siet 2024 bi 1.400 an)."]}},{"version":"10.1.6","changes":{"de":["Schach-KI (Hotfix, v3.3.1): Abgeschnittene Funktion seeCapture() vollständig aus v10.1.4 wiederhergestellt (behob fatalen Ladefehler des Web Workers), alle neuen Eröffnungsbuch-Einträge aus echten Zugfolgen legal neu erzeugt (127 geprüfte Stellungen ohne Duplikate), Tapered-Eval-Ergebnis per Math.round() sauber auf ganze Centipawns gerundet, ttGen-Ersetzungslogik (älter/geringere Tiefe) aktiviert und ungenutztes PASSED_BONUS entfernt.","Backgammon-KI (Hotfix, v3.3.1): Echte Ausgangsstellung (beforeSt / beforeAiSt) an allen 3 evaluateTurn()-Aufrufen in index.html übergeben und unzuverlässiges inferPreTurnState() entfernt; shouldOfferDouble()/shouldAcceptDouble() nutzen jetzt durchgängig dieselbe Pip-Skala (beide EPC-6 oder beide Keith), getrennte Race-/Kontakt-Schwellen sowie schärfere Match-Point-Logik (inkl. cubeOwner-Prüfung)."],"en":["Chess AI (Hotfix, v3.3.1): Restored truncated seeCapture() verbatim from v10.1.4 (fixing fatal Web Worker load error), regenerated all new opening-book entries from legal move sequences (127 verified positions, no duplicates), rounded tapered eval to integer centipawns via Math.round(), enabled ttGen replacement policy (age or depth), and removed unused PASSED_BONUS.","Backgammon AI (Hotfix, v3.3.1): Passed the true pre-turn state (beforeSt / beforeAiSt) at all 3 evaluateTurn() call sites in index.html and removed unreliable inferPreTurnState(); unified pure-race pip scaling (both EPC-6 or both Keith) in shouldOfferDouble()/shouldAcceptDouble(), separated race vs. contact thresholds, and tightened match-point cube logic (including cubeOwner check)."],"pd":["Schach-KI (Hotfix, v3.3.1): Afkappte Funktion seeCapture() ut v10.1.4 wedderherstellt (Web-Worker-Laadfehler behaben), all neeje Apenbook-Indrääg ut echte legale Toogfolgen nee opbaut (127 prööfte Stellungen ahn Duplikaten), Tapered-Eval op ganze Centipawns rundet (Math.round()), ttGen-Ut-Tuusch-Logik aktiveert un PASSED_BONUS rutnahmen.","Backgammon-KI (Hotfix, v3.3.1): Echte Utgangsstellung (beforeSt / beforeAiSt) an all 3 evaluateTurn()-Oprööp in index.html övergeven un inferPreTurnState() rutnahmen; eenheitliche Pip-Skala (beide EPC-6 oder beide Keith) in shouldOfferDouble()/shouldAcceptDouble(), trennte Race-/Kontakt-Grenzweerte un schärpere Match-Point-Logik (inkl. cubeOwner-Prööv)."]}},{"version":"10.1.5","changes":{"de":["Schach-KI (Prio 3, v3.3): Tapered Eval (MG/EG-Interpolation), Figuren-Mobilität, erweiterte Freibauern- und Bauernstrukturwertung (gedeckt, verbunden, Turm hinter Freibauer, Königsnähe), größeres Eröffnungsbuch (6–8 Halbzüge in gängigen Hauptvarianten) sowie TT-Erhalt zwischen Zügen über Generationszähler (128K Einträge).","Backgammon-KI (Prio 3, v3.3): Match-Score-, Crawford- und Cube-Wert-/Besitz-abhängige Entscheidungen in shouldOfferDouble() und shouldAcceptDouble() (inkl. Caller in index.html) sowie Wiederherstellung der Ausgangsstellung in evaluateTurn() für Coach-Eröffnungstipps."],"en":["Chess AI (Priority 3, v3.3): Added tapered MG/EG evaluation, piece mobility, richer passed-pawn evaluation (protected, connected, rook behind passer, king proximity), expanded opening book (6–8 half-moves in major lines), and generation-aged transposition table reuse across moves (128K entries).","Backgammon AI (Priority 3, v3.3): Added match-score, Crawford, and cube-value/ownership awareness to shouldOfferDouble() and shouldAcceptDouble() (wired from index.html), and fixed evaluateTurn() to pass the pre-turn state for opening Coach hints."],"pd":["Schach-KI (Prio 3, v3.3): Tapered Eval (MG/EG), Figuren-Mobilität, betere Freebuurn-Weert (deckt, verbunnen, Toorn achter Freebuur, Königsnähe), grötter Apenbook (6–8 Halftöög) un TT-Behollen twüschen Töög per Generatschoonsteller (128K Indrääg).","Backgammon-KI (Prio 3, v3.3): Match-Score-, Crawford- un Cube-Weert-/Besitt-Logik in shouldOfferDouble() un shouldAcceptDouble() (inkl. Caller in index.html) un Wedderherstellen vun de Startstellung in evaluateTurn() för Coach-Tipps."]}},{"version":"10.1.4","changes":{"de":["Schach-KI (Prio 2, v3.2): Principal Variation Search (PVS) inkl. Aspiration Windows an der Wurzel, Null-Move Pruning (NMP, ohne Bauernendspiele), Late Move Reductions (LMR), SEE- & Delta-Pruning in Quiescence sowie Wiederholungserkennung über den Suchpfad und die aus g.posCounts übergebene Spielhistorie.","Backgammon-KI (Prio 2, v3.2): Exakte Prime-/Containment-Segmentprüfung (Steine müssen tatsächlich hinter dem jeweiligen Prime sitzen, inkl. Mittelfeld 13–18), verzögert aufgebaute 1-seitige Bear-off-EPC-/PDF-Tabelle bis 6 Steine (924 Stellungen, Stufen 5–7) sowie konsistente Sieg-/Gammon-/Backgammon-Wertung (5000/6200/7200) in expectiminimax2Ply()."],"en":["Chess AI (Priority 2, v3.2): Added Principal Variation Search (PVS) with root aspiration windows, Null-Move Pruning (NMP, guarded against pawn endgames), Late Move Reductions (LMR), SEE and delta pruning in quiescence, and repetition detection across the search path plus game history passed from g.posCounts.","Backgammon AI (Priority 2, v3.2): Upgraded prime/containment evaluation to check contiguous prime segments (counting only checkers truly trapped behind them, including outfield points 13–18), added a lazy 1-sided 6-checker bear-off EPC/PDF table (924 states, levels 5–7), and replaced the flat 7500 terminal score in expectiminimax2Ply() with shared plain/gammon/backgammon scoring (5000/6200/7200)."],"pd":["Schach-KI (Prio 2, v3.2): Principal Variation Search (PVS) mit Aspiration Windows an de Wörtel, Null-Move Pruning (NMP, ahn Buurn-Ennspölen), Late Move Reductions (LMR), SEE- & Delta-Pruning in Quiescence un Wedderhalen-Erkennen över den Söökweg un de Spölhistorie ut g.posCounts.","Backgammon-KI (Prio 2, v3.2): Genaue Prime-/Containment-Prööv (Steen mööt würklich achter den Prime sitten, inkl. Middelfeld 13–18), 1-siedige Bear-off-EPC-/PDF-Tabell bet 6 Steen (924 Stellungen, Stufen 5–7) un eenheitliche Winner-/Gammon-/Backgammon-Weert (5000/6200/7200) in expectiminimax2Ply()."]}},{"version":"10.1.3","changes":{"de":["Schach-KI (Prio 1, v3.1): Inkrementelles Zobrist-Hashing in makeMove() (ohne Hash-Updates bei der Legalitätsprüfung), Blatt-Abkürzung vor generateLegalMoves(), Check-Ausweichzüge in Quiescence, ply-bereinigte Matt-Scores in der Transposition Table, ausgelagerte Konstanten/TypedArrays sowie höhere Tiefenlimits auf den Stufen 8–10 (4 / 6 / 8 bei unverändertem Zeitbudget).","Backgammon-KI (Prio 1, v3.1): exactHitProb() berücksichtigt jetzt auch Brett-Treffer nach dem Bar-Wiedereinstieg (oppBar = 1) sowie Pasch-Treffer über 12 Pips hinaus (bis 24 Pips, Bitmaske über 21 Würfe); bestReplyScore1Ply() setzt die Pflicht zum höheren Würfel um, dedupliziert identische Stellungen per fastStateSig() und sortiert Pasch-Züge positionell statt nach konstanter Schrittweite."],"en":["Chess AI (Priority 1, v3.1): Incremental Zobrist hashing in makeMove() (skipped during legality checks), depth <= 0 cutoff before generateLegalMoves(), check evasions inside quiescence, ply-adjusted mate scores in the transposition table, hoisted direction tables/reusable typed arrays, and higher maxDepth caps on levels 8–10 (4 / 6 / 8 within existing time budgets).","Backgammon AI (Priority 1, v3.1): exactHitProb() now counts board hits after bar re-entry (oppBar = 1) and double hits beyond 12 pips (up to 24 pips via 21-roll bitmask); bestReplyScore1Ply() enforces the higher-die rule, deduplicates transposed states with fastStateSig(), and orders double replies positionally instead of by constant step distance."],"pd":["Schach-KI (Prio 1, v3.1): Inkrementelles Zobrist-Hashing in makeMove() (ahn Hash-Update bi de Legalitätsprööv), Blatt-Afstott vör generateLegalMoves(), Schach-Utweektöög in Quiescence, ply-bereinigte Matt-Scores in de Transposition Table, utlagerte Konstanten/TypedArrays un högere Deep-Limits op Stufe 8–10 (4 / 6 / 8 bi sülvet Tietbudget).","Backgammon-KI (Prio 1, v3.1): exactHitProb() tellt nu ok Brett-Drepers na’t Bar-Rinkamen (oppBar = 1) un Pasch-Drepers över 12 Pips (bet 24 Pips, Bitmaske över 21 Wörp); bestReplyScore1Ply() höllt de Plicht to’n högeren Wörpel in, dedupliceert glieke Stellungen per fastStateSig() un sorteert Pasch-Töög na Position."]}},{"version":"10.1.2","changes":{"de":["Werwolf (Jäger-Schuss): Stirbt der Jäger im Standardmodus (am Tagesanbruch, nach Verbannung oder manuell auf der Übersicht), erscheint jetzt direkt eine Zielauswahl für alle lebenden Spieler (inkl. „Schuss überspringen“ und automatischer Liebespaar-Kaskade). Die Siegprüfung läuft erst danach, damit der Schuss das Spielende noch drehen kann.","Werwolf (Randfälle & Grammatik): Unentschieden bei 0 Überlebenden sauber abgefangen, Rückgängig-Machen (Undo) reaktiviert den Jäger-Schuss beim Wiederbeleben des Jägers, „hat/haben“ am Tagesanbruch bei mehreren Opfern korrigiert und EN/PD-Texte ergänzt."],"en":["Werewolf (Hunter’s shot): When the Hunter dies in standard mode (at dawn, after exile, or manually from the overview), a target picker for all living players now appears immediately (including “Skip shot” and automatic lover cascade). Victory is checked only afterward so the shot can still turn the game.","Werewolf (Edge cases & grammar): Handled draws with 0 survivors cleanly, reset Hunter shot state when Undo revives the Hunter, fixed German singular/plural verb agreement at dawn, and added EN/PD strings."],"pd":["Werwulf (Jäger-Schööt): Starvt de Jäger in’n Standardmodus (to’n Morgen, na Verbannung oder vun Hand op de Översicht), kummt nu direkt een Teel-Utwahl för all leven Spelers (inkl. „Schööt överspringen“ un automatische Verleevten-Kaskade). De Winner-Prööv löppt eerst darna.","Werwulf (Randfäll & Grammatik): Unentscheeden bi 0 Överlevende sauber opfungen, Undo stellt den Jäger-Schööt wedder her, „hat/haben“ to’n Morgen korrigeert un EN/PD-Texten ergänzt."]}},{"version":"10.1.1","changes":{"de":["Service Worker (sw.js) verschlankt: Die 54 Einzeleinträge von v10.0.0–v10.0.53 wurden kompakt in zwei Sammeleinträge (v10.0.40 und v10.0.53) gebündelt, RELEASE_HISTORY minifiziert und die flach geklopfte Kompatibilitätskopie RELEASE.changes (inkl. altem 5.4.14-Filter) durch den aktuellen Eintrag ersetzt."],"en":["Slimmed down service worker (sw.js): Consolidated the 54 individual entries from v10.0.0–v10.0.53 into two summary entries (v10.0.40 and v10.0.53), minified RELEASE_HISTORY, and replaced the flattened compatibility copy RELEASE.changes (including the obsolete 5.4.14 filter) with the latest entry."],"pd":["Service Worker (sw.js) lütter maakt: De 54 Eenkelindrääg vun v10.0.0–v10.0.53 in twee Sammelindrääg (v10.0.40 un v10.0.53) bünnelt, RELEASE_HISTORY minifizeert un de dubvelte Kompatibilitätskopie RELEASE.changes (inkl. olen 5.4.14-Filter) dörch den aktuellen Indrag uttuuscht."]}},{"version":"10.1.0","changes":{"de":["Secret Hitler (Revanche, Sicherheit & Fallback): Kritischen Bug behoben, bei dem „Revanche · gleiche Spieler“ nach Spielende nicht reagierte; Fallback ergänzt, falls bei Untersuchung kein untersuchbarer Spieler mehr übrig ist; window.blur-Sichtschutz und Celebration-Stopp ergänzt.","Hochstapler (In-App-Abstimmung & Cleanup): Optionale geheime Abstimmung & Auswertung direkt aus der Diskussionsrunde erreichbar gemacht („In der App abstimmen & auswerten“), Doppelklick-Schutz bei Stimmen ergänzt, Celebration-Stopp ergänzt, EXTRA_TEXT um Plattdeutsch erweitert und Sprachwechsel auf collection-languagechange umgestellt.","Statistik für alle 10 Spiele (PartygamesStats): Hochstapler (Hochstapler- vs. Gruppen-Siege), Werwolf (Dorf- vs. Werwolf-Siege) und Secret Hitler (Liberale vs. Faschistische Siege) sind jetzt inkl. Menü-Button, Endbildschirm-Button und Rangliste angebunden.","Übersetzungen & Gesamt-Polish: Fehlende EN/PD-Texte für Hochstapler, Secret Hitler und die geführte Werwolf-Moderation in i18n/en.json und i18n/pd.json ergänzt (inkl. dynamischer Muster für Tag/Nacht/Abstimmung) sowie veralteten „7.5.5“-Fallback in openChangelog() entfernt."],"en":["Secret Hitler (Rematch, privacy & fallback): Fixed critical bug where “Rematch · same players” did nothing after game end; added fallback when no players remain eligible to investigate; added window.blur privacy cover and celebration stop.","Impostor (In-app voting & cleanup): Made the existing secret voting and tally flow reachable directly from discussion (“Vote & resolve in the app”), added double-tap guard on votes, stopped celebrations properly, added Low German to EXTRA_TEXT, and switched language updates to collection-languagechange.","Stats for all 10 games (PartygamesStats): Wired Impostor (Impostor vs. Group wins), Werewolf (Village vs. Werewolf wins), and Secret Hitler (Liberal vs. Fascist wins) with menu buttons, end-screen buttons, and leaderboards.","Translations & polish: Added missing EN/PD strings for Impostor, Secret Hitler, and guided Werewolf moderation to i18n/en.json and i18n/pd.json (plus dynamic Day/Night/Vote patterns), and removed the stale “7.5.5” fallback in openChangelog()."],"pd":["Secret Hitler (Revanche, Sichtschutz & Fallback): Kritischen Bug behaben, bi den „Revanche · gleiche Spieler“ na’t Spölenenn nich funkschoneert hett; Fallback toföögt, wenn keen Speler mehr to’t Ünnersöken över is; window.blur-Sichtschutz un Celebration-Stopp ergänzt.","Hochstapler (App-Afstimmung & Cleanup): Geheime Afstimmung & Utwertung nu direkt ut de Diskussion uprupbar („In de App afstimmen & utwerten“), Dubbelklick-Schutz bi Stimmen, Celebration-Stopp, Plattdüütsch in EXTRA_TEXT un Spraakwessel över collection-languagechange.","Statistik för all 10 Spölen (PartygamesStats): Hochstapler, Werwulf un Secret Hitler sünd nu inkl. Menü-Button, Enn-Button un Ranglist anbunnen.","Översetten & Gesamt-Polish: Fehlende EN/PD-Texten för Hochstapler, Secret Hitler un de föhrte Werwulf-Moderation in i18n/en.json un i18n/pd.json toföögt (inkl. dynamische Mustern) un olen „7.5.5“-Fallback in openChangelog() rutnahmen."]}},{"version":"10.0.53","changes":{"de":["Zusammenfassung v10.0.41–v10.0.53 (Bugfix- & Online-Stabilisierung): Backgammon (getrennte Lobby-Einstellungen, Bestätigungshaken bei „kein Zug möglich“, 45-s-Reconnect, BG_LEFT, beidseitiger Heartbeat, Status-Banner, Sende-Feedback, Diagnose-Logs), Schach (KI-Remis deaktiviert, Feier-Banner, Elo-Abgleich, POS_COUNT-CSV, Remis-Anti-Spam, Revanche-Bestätigung, 45-s-Reconnect, CH_LEFT, Status-Banner, Sende-Feedback, Diagnose-Logs), Schwimmen (Online-Verlassen & Rematch-Resync, eindeutige Namen, Reload-Dedupe, 7-8-9-Banner, Solo-KI ohne Weitergeben-Button), Kniffeln (strikte Tooltips, Extra-Wurf-Chip-Erstattung, Joker-Logik, manueller 6er-Bonus, Undo-Statistik-Reset, Varianten-Tab, Tastatur-Tooltips, KN_JOIN-Prüfung, Status-Banner, Sende-Feedback, KN_RESUME-Fix, Diagnose-Logs).","Weitere Module (v10.0.46–v10.0.53): Meiern (neutrales „Blind höher“ auf 66 mit unbeatenMia, cover()-Sichtschutz, Trinkbilanz-Fix, 2-Spalten-Layout, Plattdeutsch), Perudo (Dudo-/Statistik-Fix, Palifico-XSS, zufälliger Startspieler, klassisches Calza!, Eröffnung mit 1 ohne Joker, 320-px-Würfelzeile, gezieltes concealPrivateDice()), Pokern (Status-Banner, Sende-Feedback, PK_RESUME-Fix, Diagnose-Logs), Hochstapler (window.blur-Sichtschutz, sprachgetrennte Begriffe), Werwolf (data-ww-count-Cleanup) sowie app-weites collection-languagechange."],"en":["Summary v10.0.41–v10.0.53 (Bugfix & online stabilization): Backgammon (split lobby settings, no-moves confirmation check, 45 s reconnect, BG_LEFT, bidirectional heartbeat, status banner, send feedback, diagnostic logs), Chess (disabled AI draw offers, celebration banners, Elo alignment, POS_COUNT CSV, draw cooldown, rematch confirm, 45 s reconnect, CH_LEFT, status banner, send feedback, diagnostic logs), Schwimmen (game-over leave & rematch resync, unique names, reload dedupe, 7-8-9 banner, solo AI without pass confirm), Yahtzee (strict tooltips, extra-roll chip refund, joker unification, manual 6-of-a-kind bonus, undo stats reset, variant tab, keyboard tooltips, KN_JOIN check, status banner, send feedback, KN_RESUME fix, diagnostic logs).","Additional modules (v10.0.46–v10.0.53): Mia (neutral “blind higher” on 66 with unbeatenMia, cover() privacy, drinking tally fix, 2-column layout, Low German), Perudo (Dudo/stats fix, Palifico XSS, random starter, classic Calza!, open on 1 without wilds, 320 px dice row, targeted concealPrivateDice()), Poker (status banner, send feedback, PK_RESUME fix, diagnostic logs), Impostor (window.blur privacy, per-language used words), Werewolf (data-ww-count cleanup), and app-wide collection-languagechange fix."],"pd":["Tosamenfaten v10.0.41–v10.0.53 (Bugfix- & Online-Stabiliseren): Backgammon (trennte Lobby-Instelln, Haken bi „keen Toog mööglich“, 45-s-Reconnect, BG_LEFT, Heartbeat, Status-Banner, Sende-Henwies, Diagnose-Logs), Schach (KI-Remis ut, Fier-Banner, Elo-Afgliek, POS_COUNT-CSV, Remis-Kühlzeit, Revanche-Bestätigung, 45-s-Reconnect, CH_LEFT, Status-Banner, Sende-Henwies, Diagnose-Logs), Swemmen (Verlaten & Rematch-Resync, eendüdige Naams, Reload-Dedupe, 7-8-9-Banner, Solo-KI ahn Wiedergeven-Button), Kniffeln (strikte Tooltips, Extra-Wörp-Chip trügg, Joker-Logik, manuellen 6er-Bonus, Undo-Statistik-Reset, Varianten-Tab, Tastatuur-Tooltips, KN_JOIN-Prööv, Status-Banner, Sende-Henwies, KN_RESUME-Fix, Diagnose-Logs).","Wiedere Module (v10.0.46–v10.0.53): Meiern (neutral „Blind hööger“ op 66 mit unbeatenMia, cover()-Sichtschutz, Drink-Bilanz, 2-Spalten-Layout, Plattdüütsch), Perudo (Dudo-/Statistik-Fix, Palifico-XSS, tofälligen Startspeler, klassisch Calza!, 1 ahn Joker, 320-px-Wörpelreeg, concealPrivateDice()), Pokern (Status-Banner, Sende-Henwies, PK_RESUME-Fix, Diagnose-Logs), Hochstapler (window.blur-Sichtschutz, Spraak-Pool), Werwulf (data-ww-count rut) un app-wiet collection-languagechange."]}},{"version":"10.0.40","changes":{"de":["Zusammenfassung v10.0.0–v10.0.40 (Kniffeln-Varianten, KI & Ergonomie): Einführung von Kniffel Pro (6× W6, 18 Kategorien, Bonus ab 73/+45, 5er-Folge +50 / 6er +100) und Kniffel Extreme (5× W6 + grüner W10 0–9, 22 Kategorien inkl. Zwei Dreier, Großes Full House 4+2, 10 oder weniger, 33 oder mehr & Super Chance, 3 Extra-Wurf-Chips pro Spieler, kein 5er-Bonus / 6er +100), inkl. Online-/KI-/CSV-Unterstützung, getrennter Varianten-Statistik und einheitlicher EN-Namen (Yahtzee / Pro / Extreme).","Weitere Verbesserungen (v10.0.0–v10.0.40): Erweiterter App-Diagnose-Debug-Modus (v10.0.4), aufgeräumtes v9.x-Changelog, einheitlicher Update-Dialog, Statistik-Buttons direkt im Hauptmenü & oben fixiertes Statistik-Modal, eigene Online-Spalte links, sticky Würfelreihe, Host-„Wurf rückgängig“, kompaktere Blockzeilen mit tippbaren Kategorie-Tooltips (Auto-Close), Anzeige des letzten Zugs (KI & Mensch) sowie Bugfix für „+100 Pkt. & Feld streichen (0)“."],"en":["Summary v10.0.0–v10.0.40 (Yahtzee variants, AI & ergonomics): Introduced Yahtzee Pro (6× d6, 18 categories, upper bonus at 73/+45, 5× +50 / 6× +100) and Yahtzee Extreme (5× d6 + green d10 0–9, 22 categories incl. Two Triples, Big Full House 4+2, 10 or Less, 33 or More & Super Chance, 3 extra-roll chips per player, no 5× bonus / 6× +100), with online/AI/CSV support, separate variant stats, and consistent English naming.","Other improvements (v10.0.0–v10.0.40): Enhanced App Diagnostics debug mode (v10.0.4), compacted v9.x changelog, unified update dialog, stats buttons in the main menu & top-anchored stats modal, own online column on the left, sticky dice row, host “Undo roll”, compact score sheet rows with tappable category tooltips (auto-close), last-move display (AI & human), and fix for “+100 pts & scratch box (0)”."],"pd":["Tosamenfaten v10.0.0–v10.0.40 (Kniffeln-Varianten, KI & Ergonomie): Kniffel Pro (6× W6, 18 Kategorien, Bonus af 73/+45, 5er +50 / 6er +100) un Kniffel Extreme (5× W6 + grönen W10 0–9, 22 Kategorien inkl. Twee Dreier, Groot Full House 4+2, 10 oder weniger, 33 oder mehr & Super Chance, 3 Extra-Wörp-Chips, keen 5er-Bonus / 6er +100), inkl. Online-/KI-/CSV-Stütt, egene Statistik un EN-Naams.","Wiedere Verbetern (v10.0.0–v10.0.40): Debug-Modus in de App-Diagnose, opgrümten v9.x-Changelog, eenheitlichen Update-Dialog, Statistik-Knööp in’t Hauptmenü, egen Online-Spalte links, sticky Wörpelreeg, Host-„Worp trüggnehmen“, kompaktere Reegen mit Kategorie-Tooltips (Auto-Close), letzten Toog wiesen un Fix för „+100 Pkt. & Feld strieken (0)“."]}},{"version":"9.2.1","changes":{"de":["Zusammenfassung v9.0.0–v9.2.1: Schach- und Backgammon-Tutorials mit Regeleinführung und Wischgesten ausgebaut, Backgammon-Brett im Dark Mode und Würfelposition verbessert, einheitlicher „Partie verlassen?“-Dialog für alle Spiele, überarbeitete Online-Lobbys mit übersichtlicher Status- und Diagnosezeile sowie umschaltbarem Log-Level in der App-Diagnose."],"en":["Summary v9.0.0–v9.2.1: Expanded Chess and Backgammon tutorials with rule intros and swipe navigation, improved Backgammon dark mode and dice placement, unified “Leave game?” confirmation across all games, cleaner online lobbies with a consistent status/diagnostics footer, and toggleable logging in App Diagnostics."],"pd":["Tosamenfaten v9.0.0–v9.2.1: Schach- un Backgammon-Tutorials mit Regelinleiden un Wischgesten utboot, Backgammon-Brett in’n Dark Mode un Wörpelplatz verbetert, eenheitliche „Partie verlaten?“-Fraag för all Spölen, opgrümte Online-Lobbys mit Status-/Diagnosezeil un ümschaltbaar Log-Level in de App-Diagnose."]}},{"version":"8.9.9","changes":{"de":["Zusammenfassung v8.0.0–v8.9.9: Neues Spiel Backgammon (7-Stufen-KI, Web Worker, Match Coach, Einsteiger- & Fortgeschrittenen-Tutorial), Cloudflare-Realtime-TURN-Anbindung für stabiles Online-Multiplayer, integrierte App-/Netzwerk-/Backgammon-Diagnose, globale Fehlerdiagnose, einheitliche Statistik-Modals mit Einzel-/Gesamt-Reset sowie UI-/Dark-Mode- und DE/EN/PD-Feinschliff.","Backgammon-Details: Würfel in Steinfarbe (Schwarz links, Weiß rechts, vertikal zentriert), kompakte Bar-Buttons (✓ / ↩), Option „Letzter Zug markieren“ (Ein, Aus, Nur Gegner) lokal & online, KI-Bilanz (1–7) sowie Trennung von Coach-Übungspartien und Rangliste."],"en":["Summary v8.0.0–v8.9.9: Added Backgammon (7-level AI, Web Worker, Match Coach, beginner & advanced tutorials), Cloudflare Realtime TURN integration for reliable online multiplayer, integrated app/network/Backgammon diagnostics, global error log, unified stats modals with single/all reset, plus UI/dark-mode and DE/EN/PD polish.","Backgammon highlights: Checker-colored dice (Black left, White right, vertically centered), compact bar buttons (✓ / ↩), “Highlight last move” option (On, Off, Opponent only) locally & online, AI stats (1–7), and separation of coached practice matches from ranked stats."],"pd":["Tosamenfaten v8.0.0–v8.9.9: Nieg Spöl Backgammon (7-Stufen-KI, Web Worker, Match Coach, Instieger- & Fortschreden-Tutorial), Cloudflare-Realtime-TURN för stabiel Online-Spölen, App-/Nettwark-/Backgammon-Diagnose, globale Fehlerdiagnose, eenheitliche Statistik-Modals mit Eenkel-/All-Trüggsetten un UI-/Dark-Mode-/PD-Fienarbeit.","Backgammon-Details: Wörpels in Steenfarv (Swatt links, Witt rechts, in de Hööch zentreert), lütte Bar-Knööp (✓ / ↩), „Letzten Toog markeeren“ (An, Ut, Bloots Gegner) lokal & online, KI-Bilanz (1–7) un Övenspartien mit Coach ahn Ranglist."]}},{"version":"7.9.0","changes":{"de":["Zusammenfassung 7.0.0–7.9.x: Sammlung auf 10 Spiele im 5×2-Raster ausgebaut – neu hinzugekommen sind Pokern (Texas Hold’em, Offline-KI & Online), Schach (Offline/Online, 10-Stufen-KI-Schieberegler, 10 Einsteiger- & 20 Fortgeschrittenen-Lektionen, Coach-Übungspartie, CSV) und Backgammon (Offline/Online, 5-Stufen-KI, Match/Dopplerwürfel, Einsteiger-/Fortgeschrittenen-Tutorial, Coach-Übungspartie, CSV, manueller Querformat-Umschalter). Dazu kamen Plattdeutsch (Emsland) als 3. Sprache, der zentrale Online-Stack (PartygamesNet) inkl. Netzwerkdiagnose, Dark-Mode-Feinschliff und aktualisierte Dokumentation."],"en":["Summary 7.0.0–7.9.x: Expanded the collection to 10 games in a 5×2 grid — added Texas Hold’em Poker (offline AI & online), Chess (offline/online, 10-level AI slider, 10 beginner & 20 advanced lessons, coached practice match, CSV), and Backgammon (offline/online, 5-level AI, match/doubling cube, beginner/advanced tutorials, coached practice match, CSV, manual landscape toggle). Also added Low German (Emsland) as a 3rd language, the unified PartygamesNet online stack with diagnostics, dark-mode polish, and updated docs."],"pd":["Tosamenfaten 7.0.0–7.9.x: Sammlung up 10 Spölen in’t 5×2-Raster utboot – nee dortokamen sünd Pokern (Texas Hold’em, Offline-KI & Online), Schach (Offline/Online, 10-Stufen-KI-Schuuvregler, 10 Instieger- & 20 Fortschreden-Lektschoonen, Coach-Övenspartie, CSV) un Backgammon (Offline/Online, 5-Stufen-KI, Match/Verdubbel-Wörpel, Tutorials, Coach-Övenspartie, CSV, manuellen Dweerformat-Ümschalter). Dorto kemen Plattdüütsch (Emsland) as 3. Spraak, de zentrale Online-Stack (PartygamesNet) inkl. Nettwarkdiagnose, Dark-Mode-Fiensliep un aktualiseerte Dokumentatschoon."]}},{"version":"6.9.5","changes":{"de":["Zusammenfassung 6.0.0–6.9.x: Perudo als neues Spiel ergänzt, Kniffeln mit KI/Optionen/CSV-Export & Online-Lobby ausgebaut, einheitliches Hauptmenü und Dark-Mode-Kontraste umgesetzt."],"en":["Summary 6.0.0–6.9.x: Added Perudo, expanded Yahtzee with AI/options/CSV export & online lobby, unified the main menu, and improved dark-mode contrast."],"pd":["Tosamenfaten 6.0.0–6.9.x: Perudo as nee Spöl dorto, Kniffeln mit KI/Optschonen/CSV-Export & Online-Lobby utboot, een eenheitlich Hööftmenü un Dark-Mode-Kontraste maakt."]}},{"version":"5.9.9","changes":{"de":["Zusammenfassung 5.0.0–5.9.x: Sammlung auf „Partygames“ erweitert, Hochstapler, Werwolf, Secret Hitler, Meiern und Kniffeln ergänzt sowie Update-Glocke, Themes und Desktop-Layout aufgebaut."],"en":["Summary 5.0.0–5.9.x: Expanded the collection to “Partygames”, added Impostor, Werewolf, Secret Hitler, Mia, and Yahtzee, and introduced the update bell, themes, and desktop layout."],"pd":["Tosamenfaten 5.0.0–5.9.x: Sammlung up „Partygames“ utboot, Hochstapler, Werwulv, Secret Hitler, Meiern un Kniffeln dorto un Update-Glocke, Themes un Desktop-Layout inricht."]}},{"version":"4.9.9","changes":{"de":["Zusammenfassung 4.0.0–4.9.x: Schwimmen mit privaten Kartenansichten, Geberentscheidung, 7–8–9-Regel, Wischauswahl, eingebetteten SVG-Karten, Match-Statistik, Netzwerkdiagnose und Reload-Schutz ausgebaut."],"en":["Summary 4.0.0–4.9.x: Expanded Thirty-One with private card views, dealer choice, 7–8–9 rule, swipe selection, embedded SVG cards, match stats, network diagnostics, and reload protection."],"pd":["Tosamenfaten 4.0.0–4.9.x: Swemmen mit private Kortenansichten, Geverentscheedung, 7–8–9-Regel, Wischutwahl, inbouede SVG-Korten, Match-Statistik, Nettwarkdiagnose un Reload-Schutz utboot."]}},{"version":"3.9.9","changes":{"de":["Zusammenfassung 3.0.0–3.9.x: Lobby-Erstellung mit Rückmeldung bei belegten Raumcodes, angepasste Versionsanzeige und Spielbezeichnung."],"en":["Summary 3.0.0–3.9.x: Lobby creation with feedback on occupied room codes, revised version display, and game naming."],"pd":["Tosamenfaten 3.0.0–3.9.x: Lobby-Maken mit Antwoort bi besette Ruumcodes, anpasste Versionswiesung un Spölnaam."]}},{"version":"2.9.9","changes":{"de":["Zusammenfassung 2.0.0–2.9.x: Grundspiel Schwimmen für Pass-and-Play und Raumcode-Multiplayer, Blitz-/Knack-Wertung, Lebensübersicht, 7–8–9-Mitte und mobile Verbesserungen."],"en":["Summary 2.0.0–2.9.x: Core Thirty-One game for pass-and-play and room-code multiplayer, Blitz/Knack scoring, lives overview, 7–8–9 center rule, and mobile improvements."],"pd":["Tosamenfaten 2.0.0–2.9.x: Grundspöl Swemmen för Pass-and-Play un Ruumcode-Multiplayer, Blitz-/Knack-Wertung, Levensöversicht, 7–8–9-Mitt un mobile Verbeterungen."]}}];
const RELEASE={
 version:RELEASE_HISTORY[0].version,
 history:RELEASE_HISTORY,
 // Keep latest release notes under `changes` for clients checking `d.changes` on GET_RELEASE.
 changes:RELEASE_HISTORY[0].changes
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
