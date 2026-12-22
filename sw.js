// Add future releases at the top; keep previous entries for users who skip versions.
const RELEASE_HISTORY=[
  {
    "version": "10.0.52",
    "changes": {
      "de": [
        "Pokern (Status-Banner & Sende-Feedback): Kompaktes Status-Banner (.pk-conn-banner) im laufenden Online-Spiel für Trennung, Reconnect, Verlassen und kurzzeitige Wiederverbindung (4 s); schlägt eine Gast-Aktion fehl, gibt es sofort Warnmeldung, Vibration und automatischen Reconnect-Versuch.",
        "Pokern (PK_RESUME & Diagnose-Log): PK_RESUME wird vom Host jetzt auch akzeptiert, bevor seat.resumeUntil gesetzt ist (alte Verbindung wird sauber per intentionalClose geschlossen); PartygamesNet protokolliert nun auch PK_RESUME, PK_RESUMED, PK_ACT, PK_STATE und PK_LEFT."
      ],
      "en": [
        "Poker (In-game status banner & send feedback): Added a compact .pk-conn-banner during active online matches for disconnects, reconnect retries, leave notices, and brief reconnect confirmation (4 s); failed guest sends now trigger an immediate warning, haptic feedback, and automatic reconnect.",
        "Poker (PK_RESUME & diagnostics): Host now accepts PK_RESUME even before seat.resumeUntil is set (closing stale connections cleanly with intentionalClose); PartygamesNet now also logs PK_RESUME, PK_RESUMED, PK_ACT, PK_STATE, and PK_LEFT."
      ],
      "pd": [
        "Pokern (Status-Banner & Sende-Henwies): Kompaktes Status-Banner (.pk-conn-banner) bi’t lopen Online-Spöl för Trennen, Reconnect, Verlaten un korte Wedderverbinnen (4 s); klappt een Gast-Akschoon nich, gifft dat foorts Warnmellen, Vibrieren un automatischen Reconnect.",
        "Pokern (PK_RESUME & Diagnose-Log): De Host nimmt PK_RESUME nu ok an, ehrder seat.resumeUntil sett is (ole Verbinnen warrt sauber mit intentionalClose dichtmaakt); PartygamesNet schrifft nu ok PK_RESUME, PK_RESUMED, PK_ACT, PK_STATE un PK_LEFT mit."
      ]
    }
  },
  {
    "version": "10.0.51",
    "changes": {
      "de": [
        "Schach (Status-Banner & Sende-Feedback): Kompaktes Status-Banner (.ch-conn-banner) im laufenden Online-Spiel für Trennung, Wiederverbindung, CH_LEFT und kurzzeitige Rückkehr (4 s); schlägt ein Gast-Versand (Zug, Remis-Angebot/Antwort, Aufgabe, Revanche) fehl, gibt es sofort Warnmeldung, Vibration und automatischen Reconnect-Versuch.",
        "Schach (Diagnose-Log & Guards): PartygamesNet protokolliert jetzt auch CH_DISCOVER, CH_ROOM_INFO, CH_JOIN, CH_LOBBY, CH_REJECT, CH_RESUME, CH_ACT, CH_STATE und CH_LEFT; drop() ignoriert intentionalClose."
      ],
      "en": [
        "Chess (In-game status banner & send feedback): Added a compact .ch-conn-banner during active online games for disconnects, reconnect retries, CH_LEFT notices, and brief reconnect confirmation (4 s); failed guest sends (move, draw offer/response, resign, rematch) now trigger an immediate warning, haptic feedback, and automatic reconnect.",
        "Chess (Diagnostics & guards): PartygamesNet now also logs CH_DISCOVER, CH_ROOM_INFO, CH_JOIN, CH_LOBBY, CH_REJECT, CH_RESUME, CH_ACT, CH_STATE, and CH_LEFT; drop() ignores intentionalClose."
      ],
      "pd": [
        "Schach (Status-Banner & Sende-Henwies): Kompaktes Status-Banner (.ch-conn-banner) bi’t lopen Online-Spöl för Trennen, Reconnect, CH_LEFT un korte Wedderverbinnen (4 s); klappt een Gast-Akschoon nich, gifft dat foorts Warnmellen, Vibrieren un automatischen Reconnect.",
        "Schach (Diagnose-Log & Guards): PartygamesNet schrifft nu ok CH_DISCOVER, CH_ROOM_INFO, CH_JOIN, CH_LOBBY, CH_REJECT, CH_RESUME, CH_ACT, CH_STATE un CH_LEFT mit; drop() ignoreert intentionalClose."
      ]
    }
  },
  {
    "version": "10.0.50",
    "changes": {
      "de": [
        "Backgammon (Online-Stabilität): Begrenztes Wiederverbindungsfenster (BG_RETRY_WINDOW, 45 s) für Gast und Host, sauberes Schließen alter Verbindungen bei BG_RESUME, BG_LEFT-Benachrichtigung beim Verlassen, beidseitiger Heartbeat (BG_PING/BG_PONG) und klare Meldung bei abgelaufener Sitzung.",
        "Backgammon (Status-Banner & Sende-Feedback): Kompaktes Status-Banner (.bg-conn-banner) im laufenden Online-Spiel für Trennung, Reconnect, Verlassen und kurzzeitige Wiederverbindung; schlägt ein Gast-Versand (Wurf, Zug, Doppler, Antwort, Nächstes Spiel, Aufgabe) fehl, gibt es sofort Warnmeldung, Vibration und automatischen Reconnect-Versuch.",
        "Backgammon (Diagnose-Log): PartygamesNet protokolliert jetzt auch BG_DISCOVER, BG_ROOM_INFO, BG_JOIN, BG_LOBBY, BG_REJECT, BG_RESUME, BG_ACT, BG_STATE und BG_LEFT."
      ],
      "en": [
        "Backgammon (Online stability): Added a 45 s reconnect window (BG_RETRY_WINDOW) for guest and host, closed stale connections cleanly on BG_RESUME, sent BG_LEFT notices on leave, enabled bidirectional heartbeat (BG_PING/BG_PONG), and added a clear expired-session rejection message.",
        "Backgammon (In-game status banner & send feedback): Added a compact .bg-conn-banner during active online matches for disconnects, retries, leave notices, and brief reconnect confirmation; failed guest sends (roll, move, double, response, next game, resign) now trigger an immediate warning, haptic feedback, and automatic reconnect.",
        "Backgammon (Diagnostics): PartygamesNet now also logs BG_DISCOVER, BG_ROOM_INFO, BG_JOIN, BG_LOBBY, BG_REJECT, BG_RESUME, BG_ACT, BG_STATE, and BG_LEFT."
      ],
      "pd": [
        "Backgammon (Online-Stabilität): Wedderverbinnen-Finster (BG_RETRY_WINDOW, 45 s) för Gast un Host, ole Verbinnen bi BG_RESUME sauber dichtmaakt, BG_LEFT-Mellen bi’t Verlaten, Heartbeat in beide Richtungen (BG_PING/BG_PONG) un klare Mellen bi aflopen Sitzung.",
        "Backgammon (Status-Banner & Sende-Henwies): Kompaktes Status-Banner (.bg-conn-banner) bi’t lopen Online-Spöl för Trennen, Reconnect, Verlaten un korte Wedderverbinnen; klappt een Gast-Akschoon nich, gifft dat foorts Warnmellen, Vibrieren un automatischen Reconnect.",
        "Backgammon (Diagnose-Log): PartygamesNet schrifft nu ok BG_DISCOVER, BG_ROOM_INFO, BG_JOIN, BG_LOBBY, BG_REJECT, BG_RESUME, BG_ACT, BG_STATE un BG_LEFT mit."
      ]
    }
  },
  {
    "version": "10.0.49",
    "changes": {
      "de": [
        "Sprachwechsel (Schach, Backgammon & Hochformat-Hinweis): Falschen Event-Namen „collection-language-change“ an den tatsächlich ausgelösten Event „collection-languagechange“ angeglichen, sodass laufende Ansichten und Regeln beim Umschalten zwischen DE/EN/PD sofort neu gerendert werden."
      ],
      "en": [
        "Language switching (Chess, Backgammon & portrait guard): Fixed the listener event name from “collection-language-change” to “collection-languagechange” so active views and rules re-render immediately when switching between DE/EN/PD."
      ],
      "pd": [
        "Spraakwessel (Schach, Backgammon & Hoochformaat-Henwies): Verkehrten Event-Naam „collection-language-change“ an „collection-languagechange“ anpasst, dat lopen Ansichten un Regeln bi’t Ümschalten twüschen DE/EN/PD foorts nieg rendert warrt."
      ]
    }
  },
  {
    "version": "10.0.48",
    "changes": {
      "de": [
        "Perudo (Dudo, Statistik & Sicherheit): Falsche Sieger-/Verlierer-Überschrift bei „Dudo!“ mit Joker-Einsen behoben (challengerWon statt String-Prüfung auf bidHeld), Zählung von „Dudo! gewonnen“ und „Calza! exakt“ in der Statistik repariert, fehlendes Escaping im Palifico-Hinweis (XSS) ergänzt sowie falsches „+1 Würfel“ im Rundenverlauf bei Calza mit 5 Würfeln korrigiert.",
        "Perudo (Standardregeln): Startspieler in Runde 1 wird zufällig ausgelost; Calza! folgt den klassischen Standardregeln (ab 3 aktiven Spielern und nicht in Palifico-Runden); ohne Joker-Einsen ist die Eröffnung mit 1 erlaubt (inkl. klarer Statusanzeige, ob 1er Joker sind).",
        "Perudo (UI, Privatsphäre & Validierung): Doppelte Spielernamen werden über #pr-error abgewiesen, unmögliche Augenzahlen/Stepper-Werte sauber gesperrt, CSS-Reihenfolge für 2-/3-Spalten-Layouts und 320-px-Würfelzeile korrigiert, Konfetti/Melodie stoppen beim Verlassen/Neustart, concealPrivateDice() greift gezielt nur bei offenen Würfeln oder laufendem Wurf, stabile Namen im Spiel, Plattdeutsch-Texte bereinigt und rollReadyAt entfernt."
      ],
      "en": [
        "Perudo (Dudo, stats & security): Fixed wrong winner/loser headline on Dudo! when wild ones were enabled (challengerWon boolean instead of testing the wild-note string), fixed Dudo/Calza stat counters, escaped player name in Palifico notice (XSS fix), and fixed misleading “+1 die” history entry when calling Calza with 5 dice.",
        "Perudo (Standard rules): Round 1 now picks a random starting player; Calza! follows classic standard rules (3+ active players only and disabled during Palifico); opening on 1 is allowed when wild ones are disabled, with an active status badge showing whether 1s are wild.",
        "Perudo (UI, privacy & validation): Rejected duplicate player names via #pr-error, disabled unreachable faces and stepper positions, fixed CSS media-query ordering and 320 px dice row fit, stopped celebration audio/confetti on leave/rematch, refined concealPrivateDice() to trigger only on revealed dice or active rolls, kept player names stable mid-game, cleaned up Low German strings, and removed unused rollReadyAt."
      ],
      "pd": [
        "Perudo (Dudo, Statistik & Sekerheit): Verkehrte Winner-/Verlerer-Överschrift bi „Dudo!“ mit Joker-Eenen behaben (challengerWon statt String-Prööv), Statistik för Dudo/Calza repareert, fehlend Escaping in’n Palifico-Henwies (XSS) ergänzt un „+1 Wörpel“ bi Calza mit 5 Wörpels korrigeert.",
        "Perudo (Standardregeln): Startspeler för Runn 1 warrt nu tofällig utloost; Calza! na klassischen Standardregeln (bloots af 3 aktive Spelers un nich bi Palifico); ahn Joker-Eenen is ok 1 as eerst Gebot verlöövt (inkl. Joker-Status in de Anzeige).",
        "Perudo (UI, Privatheit & Validierung): Dubbelte Naams warrt över #pr-error aflehnt, unmögliche Ogentallen/Stepper-Stappen sperrt, CSS-Reeg för breede un 320-px-Displays korrigeert, Konfetti/Melodie stoppt bi’t Verlaten/Neustart, concealPrivateDice() deckt bloots apene Wörpels oder lopen Worp af, faste Naams in’t Spöl, Plattdüütsch-Texten upraamt un rollReadyAt rutmakt."
      ]
    }
  },
  {
    "version": "10.0.47",
    "changes": {
      "de": [
        "Kniffeln (Online-Status im Spiel): Verbindungsabbrüche, Wiederverbindungsversuche, Verlassen-Meldungen und kurzzeitiges „Wieder verbunden“-Feedback werden jetzt als kompaktes Status-Banner auch während einer laufenden Partie angezeigt.",
        "Kniffeln (Sende-Feedback): Schlägt der Versand von Wurf, Kategorie-Eintrag oder Extra-Wurf auf Gast-Seite fehl, zeigt die App sofort eine klare Warnmeldung, vibriert kurz und stößt bei vorhandenem Sitzungs-Token die Wiederverbindung an.",
        "Kniffeln (KN_RESUME & Diagnose): KN_RESUME wird vom Host jetzt auch akzeptiert, bevor seat.offline gesetzt ist (alte Verbindung wird sauber per intentionalClose geschlossen), laufende Gast-Wackelanimationen werden bei KN_RESUMED beendet und PartygamesNet protokolliert nun auch KN_RESUME, KN_RESUMED, KN_ACT, KN_STATE, KN_ROLLING und KN_LEFT."
      ],
      "en": [
        "Yahtzee (In-game online status): Disconnects, reconnect retries, leave notices, and brief “Reconnected” feedback now appear as a compact status banner during active games.",
        "Yahtzee (Send feedback): If a guest’s roll, score pick, or extra-roll request fails to send, the app now shows an immediate warning banner, gives brief haptic feedback, and triggers reconnection when a resume token exists.",
        "Yahtzee (KN_RESUME & diagnostics): Host now accepts KN_RESUME even before seat.offline is flagged (closing the old connection cleanly with intentionalClose), clears stale guest wobble timers on KN_RESUMED, and PartygamesNet now logs KN_RESUME, KN_RESUMED, KN_ACT, KN_STATE, KN_ROLLING, and KN_LEFT."
      ],
      "pd": [
        "Kniffeln (Online-Status in’t Spöl): Verbinnens-Afbrök, Wedderverbinnen-Versök, Verlaten-Mellen un kortet „Wieder verbunden“-Banner warrt nu ok bi’t lopen Spöl anwiest.",
        "Kniffeln (Sende-Henwies): Klappt dat Schicken vun Worp, Indrag oder Extra-Wörp bi’n Gast nich, gifft dat foorts een düütlich Warnmellen, korte Vibrieren un – wenn een Token dor is – de Wedderverbinnen.",
        "Kniffeln (KN_RESUME & Diagnose): De Host nimmt KN_RESUME nu ok an, ehrder seat.offline sett is (ole Verbinnen warrt sauber mit intentionalClose dichtmaakt), KN_RESUMED stoppt lopende Wackel-Animatschoon un PartygamesNet schrifft nu ok KN_RESUME, KN_RESUMED, KN_ACT, KN_STATE, KN_ROLLING un KN_LEFT mit."
      ]
    }
  },
  {
    "version": "10.0.46",
    "changes": {
      "de": [
        "Meiern („Blind höher“ auf 66): Nach „Blind höher“ auf 66 bleibt die Anzeige neutral („höher“ mit allen drei normalen Buttons) statt Mäxchen vorab zu verraten. Würfelt jemand unaufmerksam weiter, merkt sich das Spiel das ungeschlagene Mäxchen (unbeatenMia) – zweifelt die nächste Person an, verliert die vorherige Person (1 Leben bzw. 1 Drink); wird die neue niedrigere Ansage hingegen ebenfalls angenommen, läuft die Runde normal weiter.",
        "Meiern (Privatsphäre & Wurf-Abbruch): cover() beendet einen unterbrochenen „Blind höher“-Wurf jetzt sauber in die Übergabe (kein Hängenbleiben mehr) und verdeckt offene oder gerade gewürfelte eigene Würfel beim App-Wechsel/Blur hinter einem „Würfel wieder aufdecken“-Button.",
        "Meiern (UI, Statistik & Texte): Konfetti/Melodie stoppen beim Verlassen/Neustart, Trinkrunden-Statistik zeigt (X×) statt (0–X×), .mx-action-row wechselt ab 520 px wieder auf 2 Spalten, feste Namen während laufender Partie, Tippfehler „weitergeben“ und Plattdeutsch-Texte bereinigt sowie toten Code entfernt."
      ],
      "en": [
        "Mia (blind higher on 66): Calling “blind higher” on 66 now stays neutral (“higher” with all three normal buttons) instead of revealing Mia early. If the next player rolls on carelessly, unbeatenMia is tracked — if challenged, the previous player loses (1 life / 1 drink); if the lower bid is accepted too, play continues normally.",
        "Mia (Privacy & interrupted rolls): cover() now cleanly completes an interrupted “blind higher” roll straight into handoff (no stuck state) and hides open or freshly rolled dice behind a “Show dice again” button on blur/app switch.",
        "Mia (UI, stats & copy): Stopped celebration confetti/audio on leave/rematch, fixed drinking tally label (X× instead of 0–X×), restored 2-column .mx-action-row at ≥520 px, kept player names consistent mid-game, fixed typo and Low German strings, and removed dead code."
      ],
      "pd": [
        "Meiern („Blind hööger“ op 66): Na „Blind hööger“ op 66 blifft de Anzeige nu neutral („hööger“ mit all dree normalen Buttons). Wörpelt een ahn Upachten wieder, markeert dat Spöl dat unslagen Mäxchen (unbeatenMia) – twiefelt de nächste Minsch an, verleert de vörherige Speler (1 Leven bzw. 1 Drink); nimmt de nächste Speler de neeje Ansage ok an, löppt de Runn normal wieder.",
        "Meiern (Privatheit & Worp-Afbrök): cover() maakt eenen ünnerbrakenen „Blind hööger“-Worp nu sauber to de Övergaav to Enn un deckt apene Wörpel bi App-Wessel/Blur achter eenen „Wörpel wedder updecken“-Button af.",
        "Meiern (UI, Statistik & Texten): Konfetti/Melodie stoppt bi’t Verlaten/Neustart, Drink-Statistik wiest (X×) statt (0–X×), .mx-action-row geiht af 520 px wedder op 2 Spalten, faste Naams in’t Spöl, Tippfehler un Plattdüütsch-Texten upraamt un doden Code rutmakt."
      ]
    }
  },
  {
    "version": "10.0.45",
    "changes": {
      "de": [
        "Schwimmen (Solo gegen KI): Wenn nur noch ein menschlicher Spieler gegen KI-Gegner spielt, entfällt der Bestätigungs-Button („Karten gesehen & weitergeben“ / „Zug beenden & weitergeben“) – die eigenen Karten bleiben dauerhaft sichtbar und die KI übernimmt direkt.",
        "Schwimmen (KI-Protokoll): Das Feld „Letzte KI-Aktionen“ bleibt ausgeblendet, solange noch keine KI-Aktion erfolgt ist (kein leeres „Details“-Feld mehr vor dem ersten KI-Zug)."
      ],
      "en": [
        "Schwimmen (Solo vs. AI): When only one human player remains against AI opponents, the handover confirmation button (“Cards seen & pass” / “End turn & pass”) is skipped — your cards stay visible and the AI moves immediately.",
        "Schwimmen (AI log): The “Recent AI actions” panel stays hidden until the AI makes its first move (no empty “Details” box beforehand)."
      ],
      "pd": [
        "Schwimmen (Solo gegen KI): Wenn bloots noch een Minsch gegen KI-Gegners spölt, fallt de Bestätigungs-Button („Korten sehn & wiedergeven“ / „Toog beennen & wiedergeven“) weg – de egen Korten blievt duerhaft sichtbaar un de KI maakt direkt wieder.",
        "Schwimmen (KI-Protokoll): Dat Feld „Leste KI-Akschoonen“ blifft versteken, bet de KI ehr eersten Toog maakt hett (keen leedig „Details“-Feld mehr vörher)."
      ]
    }
  },
  {
    "version": "10.0.44",
    "changes": {
      "de": [
        "Kniffeln (Tooltips & Regeln): Beschreibungen für Zwei Paare, Drei Paare, Zwei Dreier, Großes Full House und Kniffel Extrem an die strikte Spiellogik angepasst (4 Gleiche / 4+2 / 6 Gleiche zählen dort nicht); Regeltext und Setup-Hinweis in Extreme aktualisiert.",
        "Kniffeln (Extra-Wurf, Bonus & Statistik): Beim Zurücknehmen des 4. Wurfs bleibt der Chip abgezogen, solange erneut gewürfelt wird – wird ohne 4. Wurf eingetragen (oder die Chip-Aktivierung selbst zurückgenommen), wird der Chip automatisch erstattet. Joker-Logik in Pro/Extreme vereinheitlicht, gespeicherte Bonusregel bleibt beim Öffnen erhalten, Undo nach Spielende setzt statsRecorded/celebrated zurück, und der Statistik-Button öffnet den passenden Varianten-Tab.",
        "Kniffeln (Online, Block & Bedienung): Doppelte Namen in KN_JOIN abgefangen, KN_LEFT-Meldung & Timeout-Hinweis im laufenden Spiel, KN_STATE beendet laufende Wackel-Animation auf Gästen, KN_RESUMED ohne History-Ballast, Regel-Sync in KN_LOBBY, CSV-Import nur für Host, Fokus-Schutz im Beitritts-Modal repariert, manueller 6er-Extrem-Bonus und variantengerechte Summenbereiche ergänzt sowie Tastatursteuerung für Kategorie-Tooltips."
      ],
      "en": [
        "Yahtzee (Tooltips & rules): Aligned descriptions for Two Pairs, Three Pairs, Two Triples, Big Full House, and Yahtzee Extreme with the strict scoring rules (4 of a kind / 4+2 / 6 of a kind do not count there); updated rule text and Extreme setup note.",
        "Yahtzee (Extra-roll chip, bonuses & stats): Undoing the 4th roll keeps the chip spent if rolled again, and automatically refunds it if the player scores without taking the 4th roll (or undoes the chip activation itself). Unified Pro/Extreme joker logic, preserved saved bonus rule on reopen, reset statsRecorded/celebrated on undo after game over, and opened the matching variant stats tab.",
        "Yahtzee (Online, sheet & accessibility): Rejected duplicate names in KN_JOIN, added KN_LEFT notices & in-game disconnect timeout status, cleared guest wobble timer on KN_STATE, stripped history from KN_RESUMED, synced rules in KN_LOBBY, restricted CSV import to host, fixed join-modal focus guard IDs, added manual 6-of-a-kind bonus and variant-specific sum ranges, plus keyboard support for category tooltips."
      ],
      "pd": [
        "Kniffeln (Tooltips & Regeln): Beschrieven för Twee Paare, Dree Paare, Twee Dreier, Groot Full House un Kniffel Extrem an de strikte Logik anpasst; Regeltext un Extreme-Henwies aktualiseert.",
        "Kniffeln (Extra-Wörp, Bonus & Statistik): Bi’t Trüggnehmen vun’n 4. Worp blifft de Chip aftrucken, wenn wedder wörpelt warrt – warrt ahn 4. Worp indragen (oder de Chip-Aktiveren trüggnahmen), kriggt man den Chip automatisch trügg. Joker-Logik, spiekert Bonusregel, Statistik-Reset bi Undo un Varianten-Tab repareert.",
        "Kniffeln (Online, Block & Bedienung): Dubbelte Naams in KN_JOIN aflehnt, KN_LEFT un Timeout-Henwies, KN_STATE stoppt Wackel-Animatschoon, KN_RESUMED ahn History, Regel-Sync in KN_LOBBY, CSV-Import bloots för Host, Fokus-Schutz, manuellen 6er-Bonus, passende Summenreegen un Tastatuur-Tooltips toföögt."
      ]
    }
  },
  {
    "version": "10.0.43",
    "changes": {
      "de": [
        "Schwimmen (Online): Verlässt ein Spieler nach Spielende die Runde, bleibt der Hinweis jetzt sichtbar, die Lobby pausiert nicht mehr dauerhaft und eine Revanche klappt mit den verbleibenden Spielern (inkl. korrekter Index-Synchronisation).",
        "Schwimmen (Statistik & Namen): Doppelte Spielernamen werden lokal und online abgelehnt; doppelte Statistikzählung nach Reload/Reconnect in gameOver sowie fehlerhafte Siegzählung bei Unentschieden verhindert; optionale Validierung für GAME_OVER_EVENT ergänzt.",
        "Schwimmen (Spiellogik & Cleanup): Banner-Animation und turnId/Auswahl-Reset bei lokalem 7-8-9-Tausch ergänzt, Kartenauswahl nach Tausch/Schieben/Klopfen geleert, Sofortsieg-Reihenfolge ab Startspieler im Uhrzeigersinn geprüft sowie toten Code und doppelten recordMatchRound-Aufruf bereinigt."
      ],
      "en": [
        "Schwimmen (Online): When a guest leaves after game over, the leave notice stays visible, the lobby no longer stays permanently paused, and rematch works cleanly with the remaining players (including player index resync).",
        "Schwimmen (Stats & names): Rejected duplicate player names locally and online; prevented double stat recording after reload/reconnect on gameOver and false win credit on draws; added optional GAME_OVER_EVENT schema validation.",
        "Schwimmen (Gameplay & cleanup): Added banner animation and turnId/selection reset for local 7-8-9 center swap, cleared card selections after swap-all/pass/knock, ordered instant 31/33 checks clockwise from the round starter, and removed unreachable code and duplicate recordMatchRound call."
      ],
      "pd": [
        "Schwimmen (Online): Geiht een Gast na’t Spölenenn rut, blifft de Mellen nu sichtbaar, de Lobby blifft nich mehr op Duur pauseert un een Revanche klappt mit de övrigen Spelers (inkl. Index-Afgliek).",
        "Schwimmen (Statistik & Naams): Dubbelte Spelernaams warrt lokal un online aflehnt; dubbelt Tellen na Reload/Reconnect in gameOver un verkehrte Winner-Werten bi Unentscheden hinnert; GAME_OVER_EVENT-Prööv utbreidt.",
        "Schwimmen (Spöl & Cleanup): Banner-Animatschoon un turnId/Utwahl-Reset bi lokalem 7-8-9-Tuusch, Kortenutwahl na Tuusch/Schuven/Knullen löscht, Sofortsieg-Reeg af Startspeler in’n Klockensinn pröövt un doden Code rutmakt."
      ]
    }
  },
  {
    "version": "10.0.42",
    "changes": {
      "de": [
        "Schach (Regeln & Feier-Banner): Remis-Angebot gegen die KI deaktiviert (keine Selbst-Annahme mehr); Aufgabe und Remis/Patt zeigen jetzt jeweils den passenden Feier-Banner auf beiden Geräten.",
        "Schach (Statistik & CSV): KI-Elo-Berechnung an die Anzeige (~450 bis ~1.750+) angeglichen, doppelte Zählung beim Laden bereits beendeter CSV-Dateien verhindert, Stellungswiederholungs-Zähler (POS_COUNT) in CSV gesichert und turnId bei Undo erhöht.",
        "Schach (Online & UI): Begrenzter Reconnect (45 s), sauberes Schließen alter Verbindungen bei CH_RESUME, CH_LEFT-Benachrichtigung, beidseitiger Heartbeat, klare Meldung bei abgelaufener Sitzung, Remis-Anti-Spam (ein Angebot pro Halbzug), Revanche-Bestätigung sowie doppelten change-Handler entfernt."
      ],
      "en": [
        "Chess (Rules & celebration banner): Disabled draw offers against the AI (no more self-accepting); resignations and draws/stalemates now display the matching celebration banner on both devices.",
        "Chess (Stats & CSV): Aligned AI Elo calculation with displayed ratings (~450 to ~1,750+), prevented double-counting when importing already-finished CSVs, persisted threefold-repetition counts (POS_COUNT) in CSV, and bumped turnId on undo.",
        "Chess (Online & UI): Added a 45 s reconnect cap, closed stale connections cleanly on CH_RESUME, added CH_LEFT leave notices, bidirectional heartbeat, clear expired-session rejection message, draw-offer cooldown (once per ply), rematch confirmation, and removed duplicate change handler."
      ],
      "pd": [
        "Schach (Regeln & Fier-Banner): Remis-Anbott gegen de KI afschalt; Upgaav un Remis/Patt wiest nu jeweils dat passende Banner op beide Geräte.",
        "Schach (Statistik & CSV): KI-Elo-Berechnung an de Anzeige (~450 bet ~1.750+) anpasst, dubbelt Tellen bi al afslaten CSV-Dateien hinnert, POS_COUNT för 3× Wedderhalen in CSV spiekert un turnId bi Trügg erhöht.",
        "Schach (Online & UI): Reconnect op 45 s begrenzt, ole Verbinnen bi CH_RESUME sauber dichtmaakt, CH_LEFT-Mellen, Heartbeat in beide Richtungen, klare Mellen bi aflopen Sitzung, Remis-Kühlzeit, Revanche-Bestätigung un dubbelten change-Handler rutnahmen."
      ]
    }
  },
  {
    "version": "10.0.41",
    "changes": {
      "de": [
        "Backgammon (Online-Lobby): Match-Regeln für beide Spieler und lokale Komfort-Einstellungen (Steuerung, Auto-Würfeln, Brett-Design, Letzter Zug) beim Host sauber getrennt; Gäste sehen und ändern ihre eigenen lokalen Einstellungen jetzt direkt in der Lobby und im Warteraum.",
        "Backgammon: Wenn nach einem Wurf kein Zug möglich ist, bleiben die Würfel jetzt mit rotem Rahmen stehen und warten bei menschlichen Spielern auf den gelben Bestätigungshaken (mit ausgegrautem Zurück-Button), auch bei aktivem Auto-Würfeln oder 1-Klick (Turbo); die KI pausiert kurz zur besseren Lesbarkeit.",
        "Backgammon: Doppelte Abfrage im Change-Handler behoben, sodass sich die KI-Stufen-Anzeige beim Üben wieder direkt aktualisiert."
      ],
      "en": [
        "Backgammon (Online lobby): Separated shared match rules from device-local settings (controls, auto-roll, board theme, last move) for hosts; guests can now view and change their own local settings right inside the lobby and waiting room.",
        "Backgammon: When a roll has no legal move, the dice now stay visible with a red outline and wait for human players to confirm via the yellow checkmark (with a disabled undo button), even with auto-roll or 1-Click (Turbo) enabled; the AI pauses briefly for readability.",
        "Backgammon: Removed a duplicate check in the change handler so the practice AI level readout updates properly."
      ],
      "pd": [
        "Backgammon (Online-Lobby): Match-Regeln för beide Spelers un egen lokale Instelln (Stüern, Auto-Wörpeln, Brett-Design, Letzten Toog) bi’n Host düütlich trennt; Gäste köönt ehr egen Instelln nu direkt in de Lobby un in’n Wartruum ankieken un ännern.",
        "Backgammon: Wenn na eenen Worp keen Toog mööglich is, blievt de Wörpels nu mit roden Rahmen stahn un töövt bi minschliche Spelers op den gelen Bestätigungshaken (mit utgrauten Trügg-Button), ok bi Auto-Wörpeln oder 1-Klick (Turbo); de KI höllt kort an.",
        "Backgammon: Dubbelte Afraag in’n Change-Handler behaben, dat sik de KI-Stufen-Anzeige bi’t Öven wedder direkt aktualiseert."
      ]
    }
  },
  {
    "version": "10.0.40",
    "changes": {
      "de": [
        "Kniffeln: Bug bei der Folge-Kniffel-Regel „+100 Pkt. & Feld streichen (0)“ behoben – ein weiterer Kniffel erzwingt jetzt wieder zuverlässig das Streichen eines freien Felds (0) statt doppelte Punkte einzutragen.",
        "Kniffeln Pro & Extreme: Folge-Kniffel-Hinweise, Joker-Logik und Setup-Beschreibungen für alle Varianten präzisiert (in Extreme greifen Streichen/Höchstpunktzahl nur beim 2. 6er-Kniffel, da der 5er-Kniffel keinen Bonus gibt)."
      ],
      "en": [
        "Yahtzee: Fixed a bug in the “+100 pts & scratch box (0)” extra-Yahtzee rule — rolling another Yahtzee now properly requires scratching an open box for 0 instead of scoring points twice.",
        "Yahtzee Pro & Extreme: Refined extra-Yahtzee hints, joker logic, and setup descriptions across all variants (in Extreme, scratch/max-score rules only apply on a 2nd 6-of-a-kind since 5-of-a-kind has no bonus)."
      ],
      "pd": [
        "Kniffeln: Bug bi de Folge-Kniffel-Regel „+100 Pkt. & Feld strieken (0)“ behaben – een wiederer Kniffel dwingt nu wedder to’t Strieken vun eenem freen Feld (0) statt dubbelt to tellen.",
        "Kniffeln Pro & Extreme: Folge-Kniffel-Henwies, Joker-Logik un Setup-Beschrieven för all Varianten präziseert."
      ]
    }
  },
  {
    "version": "10.0.39",
    "changes": {
      "de": [
        "Kniffeln: Geöffnete Kategorie-Tooltips schließen sich jetzt automatisch auch bei Zugwechseln (Online/KI) oder beim Verlassen der Ansicht."
      ],
      "en": [
        "Yahtzee: Open category tooltips now also close automatically on turn changes (online/AI) or when leaving the view."
      ],
      "pd": [
        "Kniffeln: Apene Kategorie-Tooltips gaat nu ok bi Toogwessels (Online/KI) oder bi’t Verlaten vun de Ansicht automatisch to."
      ]
    }
  },
  {
    "version": "10.0.38",
    "changes": {
      "de": [
        "Kniffeln: Kategorie-Tooltips beim Antippen im Punkteblock korrigiert und Schriftgröße der Kurzbeschreibungen etwas besser lesbar vergrößert."
      ],
      "en": [
        "Yahtzee: Fixed tap-to-open category tooltips in the score sheet and slightly increased the short hint font size for better readability."
      ],
      "pd": [
        "Kniffeln: Kategorie-Tooltips bi’t Anticken in’n Punkteblock repareert un de Schriftgrött vun de Kortbeschrieven een Stück grötter maakt."
      ]
    }
  },
  {
    "version": "10.0.37",
    "changes": {
      "de": [
        "Kniffeln: Ein Tipp auf eine Kategorie im Punkteblock (oder Hover am Desktop) zeigt jetzt einen kompakten Tooltip mit der vollständigen Kategoriebeschreibung."
      ],
      "en": [
        "Yahtzee: Tapping any category in the score sheet (or hovering on desktop) now opens a compact tooltip with the full category description."
      ],
      "pd": [
        "Kniffeln: Een Tipp op eene Kategorie in’n Punkteblock (oder Hover an’n Desktop) wiest nu eenen kompakten Tooltip mit de vullstännige Beschrieven."
      ]
    }
  },
  {
    "version": "10.0.36",
    "changes": {
      "de": [
        "Kniffeln: Zeilen im Punkteblock deutlich kompakter gestaltet (einzeilige Kurz-Hinweise und reduziertes Zell-Padding), sodass besonders bei den 22 Kategorien in Kniffel Extreme deutlich weniger gescrollt werden muss."
      ],
      "en": [
        "Yahtzee: Made score sheet rows noticeably more compact (single-line short hints and tighter cell padding) to reduce scrolling across all 22 categories in Yahtzee Extreme."
      ],
      "pd": [
        "Kniffeln: Riegen in’n Punkteblock düütlich kompakter maakt (eenriegige Kort-Henwies un lütter Zellen-Afstand), dat man sünners bi de 22 Kategorien in Kniffel Extreme veel weniger scrollen mutt."
      ]
    }
  },
  {
    "version": "10.0.35",
    "changes": {
      "de": [
        "Kniffeln (Online): Die eigene Spielerspalte steht jetzt auf jedem Gerät automatisch ganz links direkt neben den Kategorien.",
        "Kniffeln: Die Würfelreihe bleibt beim Herunterscrollen der Kategorien kompakt oben eingeblendet (sticky).",
        "Kniffeln: Neuer Button „Wurf rückgängig“ neben „Eintrag rückgängig“ (im Online-Modus exklusiv für den Host)."
      ],
      "en": [
        "Yahtzee (Online): Your own player column now automatically appears first right next to the categories on every device.",
        "Yahtzee: The compact dice row now stays pinned at the top while scrolling down the score sheet.",
        "Yahtzee: Added an “Undo roll” button next to “Undo entry” (host-only in online matches)."
      ],
      "pd": [
        "Kniffeln (Online): De egen Spelerspalte steiht nu op elk Gerät automatisch ganz links direkt neven de Kategorien.",
        "Kniffeln: De Wörpelreeg blifft bi’t Daalscrollen vun de Kategorien kompakt baven inblendt.",
        "Kniffeln: Neer Button „Worp trüggnehmen“ neven „Indrag trüggnehmen“ (online bloots för den Host)."
      ]
    }
  },
  {
    "version": "10.0.34",
    "changes": {
      "de": [
        "Kniffel Extreme (Online): Fehler behoben, durch den Gäste (Spieler 2+) ihre Extra-Wurf-Chips nicht auslösen konnten."
      ],
      "en": [
        "Yahtzee Extreme (Online): Fixed a bug where guest players (Player 2+) could not activate their Extra-roll chips."
      ],
      "pd": [
        "Kniffel Extreme (Online): Fehler behaben, dör den Gäste (Speler 2+) ehr Extra-Wörp-Chips nich utlösen kunnen."
      ]
    }
  },
  {
    "version": "10.0.33",
    "changes": {
      "de": [
        "Hauptmenü: Die Statistik-Buttons aller Spiele mit Statistik stehen jetzt direkt hinter dem Spielnamen auf der Startseite (statt in den einzelnen Setup-Menüs).",
        "Statistik-Modal: Das Statistik-Fenster ist bei allen Spielen jetzt fest oben ausgerichtet, damit es beim Wechsel zwischen Kniffeln, Pro und Extreme nicht mehr hüpft."
      ],
      "en": [
        "Main menu: Statistics buttons for all tracked games now sit right next to the game title on the start screen (instead of inside individual setup menus).",
        "Statistics modal: The stats dialog is now top-aligned across all games so it no longer jumps vertically when switching between Yahtzee, Pro, and Extreme."
      ],
      "pd": [
        "Hööftmenü: De Statistik-Buttons vun all Spölen mit Statistik staht nu direkt achter den Spölnaam op de Startsied (statt in de enkelten Setup-Menüs).",
        "Statistik-Modal: Dat Statistik-Finster is bi all Spölen nu fast baven utricht, dat dat bi’n Wessel twüschen Kniffeln, Pro un Extreme nich mehr hüppt."
      ]
    }
  },
  {
    "version": "10.0.32",
    "changes": {
      "de": [
        "Kniffel Extreme: Die verbleibenden Extra-Wurf-Chips werden jetzt direkt in der jeweiligen Spielerspalte angezeigt, sodass man jederzeit sieht, wer noch wie viele Chips hat."
      ],
      "en": [
        "Yahtzee Extreme: Remaining Extra-roll chips are now displayed directly in each player's column header for an instant overview."
      ],
      "pd": [
        "Kniffel Extreme: De överigen Extra-Wörp-Chips warrt nu direkt in jede Spelerspalte wiest, dat man jümmer süht, wecker noch wo veel Chips hett."
      ]
    }
  },
  {
    "version": "10.0.31",
    "changes": {
      "de": [
        "Kniffeln: Beim Rückgängig-Machen (Undo) wird jetzt auch die Anzeige des letzten Zugs sauber zurückgesetzt.",
        "Kniffel Extreme: Nach dem Einlösen eines Extra-Wurf-Chips zeigt der Wurf-Button klar „4. Wurf ausführen (Extra-Wurf)“ an."
      ],
      "en": [
        "Yahtzee: Undoing a turn now also restores the previous “Last move” banner cleanly.",
        "Yahtzee Extreme: After activating an Extra-roll chip, the roll button now clearly reads “Roll 4th time (Extra roll)”."
      ],
      "pd": [
        "Kniffeln: Bi’t Trüggnehmen (Undo) warrt nu ok de Anzeige vun’n letzten Toog sauber trüggsett.",
        "Kniffel Extreme: Na’t Inlösen vun eenen Extra-Wörp-Chip wiest de Worp-Button klar „4. Worp ausführen (Extra-Wörp)“ an."
      ]
    }
  },
  {
    "version": "10.0.30",
    "changes": {
      "de": [
        "Kniffel Extreme-KI: Bei 5 gleichen Würfeln und noch offenen Versuchen hält die KI jetzt die 5 Gleichen und nutzt den freien Wurf auf den 6. Würfel für die Chance auf Kniffel Extrem."
      ],
      "en": [
        "Yahtzee Extreme AI: With 5 of a kind and rolls left, the AI now holds all 5 and takes the risk-free roll on the 6th die for a shot at Yahtzee Extreme."
      ],
      "pd": [
        "Kniffel Extreme-KI: Bi 5 glieke Wörpels un noch apene Wörp hollt de KI nu de 5 Glieken un wörpelt den 6. Wörpel risikofree op Kniffel Extrem."
      ]
    }
  },
  {
    "version": "10.0.29",
    "changes": {
      "de": [
        "Kniffeln: Der letzte Zug (Kategorie, Punkte, Bonus und Anzahl Würfe) wird jetzt auch bei menschlichen Spielern angezeigt – offline und im Online-Duell."
      ],
      "en": [
        "Yahtzee: The last move banner (category, points, bonus, and roll count) is now also shown for human players — both offline and in online matches."
      ],
      "pd": [
        "Kniffeln: De letzte Toog (Kategorie, Punkten, Bonus un Antall Wörp) warrt nu ok bi minschliche Spelers wiest – offline un in’t Online-Duell."
      ]
    }
  },
  {
    "version": "10.0.28",
    "changes": {
      "de": [
        "Kniffeln-KI: Beim letzten KI-Zug wird jetzt auch die Anzahl der genutzten Würfe angezeigt (z. B. „Vierer: 12 (3 Würfe)“).",
        "Kniffel Extreme-KI: Extra-Wurf-Chips werden jetzt auch bei schwachen Zwischenergebnissen zuverlässig eingesetzt."
      ],
      "en": [
        "Yahtzee AI: The last AI move banner now also shows how many rolls were used (e.g. “Fours: 12 (3 rolls)”).",
        "Yahtzee Extreme AI: Extra-roll chips are now reliably used on weak intermediate rolls as well."
      ],
      "pd": [
        "Kniffeln-KI: Bi’n letzten KI-Toog warrt nu ok de Antall vun de Wörp wiest (t. B. „Veerers: 12 (3 Wörp)“).",
        "Kniffel Extreme-KI: Extra-Wörp-Chips warrt nu ok bi swacke Twüschenergevnissen toverlässig insett."
      ]
    }
  },
  {
    "version": "10.0.27",
    "changes": {
      "de": [
        "Kniffel Extreme-KI: Trägt Super Chance nicht mehr voreilig im ersten Wurf ein, sondern würfelt niedrige Würfel weiter und hebt sich die Super Chance für hohe Würfe oder spätere Runden auf."
      ],
      "en": [
        "Yahtzee Extreme AI: No longer locks in Super Chance prematurely on the first roll; rerolls low dice and saves Super Chance for high totals or later turns."
      ],
      "pd": [
        "Kniffel Extreme-KI: Schrifft Super Chance nich mehr to fröh na’n eersten Worp in, man wörpelt lütte Wörpels wieder un hollt sik de Super Chance för hoge Wörp op."
      ]
    }
  },
  {
    "version": "10.0.26",
    "changes": {
      "de": [
        "Kniffel Extreme: Folge-Bonus für normale 5er-Kniffel gestrichen und Bonus für weitere Kniffel Extrem (6 Gleiche) auf +100 Punkte angepasst. Kniffel und Kniffel Pro bleiben unverändert."
      ],
      "en": [
        "Yahtzee Extreme: Removed the extra bonus for 5-of-a-kind Yahtzees and adjusted the bonus for additional Yahtzee Extremes (6 of a kind) to +100 points. Classic and Pro remain unchanged."
      ],
      "pd": [
        "Kniffel Extreme: Folge-Bonus för normale 5er-Kniffel streeken un Bonus för wiedere Kniffel Extrem (6 Glieke) op +100 Punkten anpasst. Kniffel un Kniffel Pro blievt unverännert."
      ]
    }
  },
  {
    "version": "10.0.25",
    "changes": {
      "de": [
        "Kniffel Extreme: 3 Extra-Wurf-Chips pro Spieler eingebaut – nach dem 3. Wurf per Tipp auf „Extra-Wurf“ für einen 4. Wurf einsetzbar (max. 1 Chip pro Runde, inkl. KI-, Online- und CSV-Unterstützung).",
        "Kniffeln: Doppeltes „(KI …)“-Kürzel bei KI-Spielernamen behoben."
      ],
      "en": [
        "Yahtzee Extreme: Added 3 Extra-roll chips per player — tap “Extra roll” after the 3rd roll to unlock a 4th roll (max 1 chip per turn, including AI, online, and CSV support).",
        "Yahtzee: Fixed duplicate “(KI …)” suffix on AI player names."
      ],
      "pd": [
        "Kniffel Extreme: 3 Extra-Wörp-Chips pro Speler inboot – na den 3. Worp op „Extra-Wörp“ tippen för eenen 4. Worp (max. 1 Chip pro Runn, inkl. KI, Online un CSV).",
        "Kniffeln: Dubbelt „(KI …)“ bi KI-Spelernamen behaben."
      ]
    }
  },
  {
    "version": "10.0.24",
    "changes": {
      "de": [
        "Kniffel Pro & Extreme: Jeder weitere 5er-Kniffel bringt jetzt +50 Punkte Bonus; zusätzliche Kniffel Extrem (6 Gleiche) bleiben bei +100 Punkten in Pro und +150 Punkten in Extreme."
      ],
      "en": [
        "Yahtzee Pro & Extreme: Each additional 5-of-a-kind Yahtzee now awards a +50 point bonus; extra Yahtzee Extremes (6 of a kind) stay at +100 in Pro and +150 in Extreme."
      ],
      "pd": [
        "Kniffel Pro & Extreme: Jeede wiedere 5er-Kniffel gifft nu +50 Punkten Bonus; wiedere Kniffel Extrem (6 Glieke) blievt bi +100 in Pro un +150 in Extreme."
      ]
    }
  },
  {
    "version": "10.0.23",
    "changes": {
      "de": [
        "Kniffel Pro & Extreme: Folge-Bonus für normale 5er-Kniffel entfernt; jeder zusätzliche Kniffel Extrem (6 Gleiche) bringt jetzt +100 Punkte in Pro und +150 Punkte in Extreme."
      ],
      "en": [
        "Yahtzee Pro & Extreme: Removed the extra bonus for 5-of-a-kind Yahtzees; each additional Yahtzee Extreme (6 of a kind) now awards +100 points in Pro and +150 points in Extreme."
      ],
      "pd": [
        "Kniffel Pro & Extreme: Folge-Bonus för normale 5er-Kniffel wegfallen; jeede wiedere Kniffel Extrem (6 Glieke) gifft nu +100 Punkten in Pro un +150 Punkten in Extreme."
      ]
    }
  },
  {
    "version": "10.0.22",
    "changes": {
      "de": [
        "Kniffeln-KI: Tempo feinjustiert – Würfelanimation wieder flott, mit moderaten Pausen nach dem Halten und zwischen den Würfen."
      ],
      "en": [
        "Yahtzee AI: Fine-tuned pacing — crisp dice roll animation with moderate pauses after holding and between rolls."
      ],
      "pd": [
        "Kniffeln-KI: Tempo fienjusteert – Wörpelanimation wedder flott, mit moderate Pausen na’t Holen un twüschen de Wörp."
      ]
    }
  },
  {
    "version": "10.0.21",
    "changes": {
      "de": [
        "Kniffeln-KI: Tempo zwischen den Würfen und beim Halten etwas verlangsamt, damit die Züge der KI besser mitverfolgt werden können."
      ],
      "en": [
        "Yahtzee AI: Slightly slowed down the pacing between rolls and holds so AI turns are easier to follow."
      ],
      "pd": [
        "Kniffeln-KI: Tempo twüschen de Wörp un bi’t Holen wat langsamer maakt, dat man de Töög beter mitverfolgen kann."
      ]
    }
  },
  {
    "version": "10.0.20",
    "changes": {
      "de": [
        "App-Updates: Sicherheitsabfrage vor „Jetzt aktualisieren“ nutzt jetzt ebenfalls den einheitlichen App-Dialog statt der Browser-Meldung."
      ],
      "en": [
        "App updates: The confirmation before “Update now” now uses the unified app dialog instead of the native browser prompt."
      ],
      "pd": [
        "App-Updates: De Sekerheitsfraag vör „Nu aktualiseeren“ bruukt nu ok den eenheitlichen App-Dialog statt de Browser-Meldung."
      ]
    }
  },
  {
    "version": "10.0.19",
    "changes": {
      "de": [
        "Kniffeln-Statistik: Bei Pro und Extreme werden 5er-Kniffel, 6er-Kniffel Extrem und Highways jetzt getrennt gezählt und angezeigt.",
        "CSV-Import: Bereits beendete Partien lassen sich wiederholt zum Anschauen laden, ohne die Statistik erneut hochzuzählen."
      ],
      "en": [
        "Yahtzee stats: Pro and Extreme now track and display 5-of-a-kind Yahtzees, 6-of-a-kind Extremes, and Highways separately.",
        "CSV import: Reloading a completed game to review it no longer increments stats a second time."
      ],
      "pd": [
        "Kniffeln-Statistik: Bi Pro un Extreme warrt 5er-Kniffel, 6er-Kniffel Extrem un Highways nu trennt tellt un wiest.",
        "CSV-Import: Al beendete Partien köönt to’n Ankieken nochmaal laadt warrn, ahn dat de Statistik dubbelt tellt."
      ]
    }
  },
  {
    "version": "10.0.18",
    "changes": {
      "de": [
        "Kniffel Pro & Extreme vereinheitlicht: Großes Full House zählt jetzt in beiden Varianten als 4+2 Gleiche (45 Pkt.), normales Full House erkennt auch 4+2, und Kniffel steht in Pro wie in Extreme einheitlich vor Kniffel Extrem."
      ],
      "en": [
        "Yahtzee Pro & Extreme unified: Big Full House now counts as 4+2 of a kind (45 pts) in both modes, regular Full House also accepts 4+2, and Yahtzee consistently appears before Yahtzee Extreme."
      ],
      "pd": [
        "Kniffel Pro & Extreme eenheitlich maakt: Groot Full House tellt nu in beide Varianten as 4+2 Glieke (45 Pkt.), normaal Full House nimmt ok 4+2 un Kniffel steiht nu jümmer vör Kniffel Extrem."
      ]
    }
  },
  {
    "version": "10.0.17",
    "changes": {
      "de": [
        "Kniffel Extreme: Original-Block mit 22 Kategorien eingebaut – neu sind Zwei Dreier (45), Großes Full House als 4+2 (45), 10 oder weniger (40), 33 oder mehr (40) und Super Chance (Augen × 2). Kniffel und Kniffel Pro bleiben unverändert."
      ],
      "en": [
        "Yahtzee Extreme: Expanded to the full 22-category sheet — added Two Triples (45), Big Full House as 4+2 (45), 10 or Less (40), 33 or More (40), and Super Chance (sum × 2). Classic and Pro remain unchanged."
      ],
      "pd": [
        "Kniffel Extreme: Original-Block mit 22 Kategorien inboot – nieg sünd Twee Dreiers (45), Groot Full House as 4+2 (45), 10 oder weniger (40), 33 oder mehr (40) un Super Chance (Ogen × 2). Kniffel un Pro blievt unverännert."
      ]
    }
  },
  {
    "version": "10.0.16",
    "changes": {
      "de": [
        "Kniffeln Feinschliff: Online-Wartelobby zeigt Gästen direkt die gewählte Variante an, CSV-Import prüft jetzt auch den 2×-Extrem-Bonus sauber, und Statistik-Details sind vollständig auf DE/EN/PD übersetzt."
      ],
      "en": [
        "Yahtzee polish: Online waiting lobby now displays the selected variant to guests, CSV import validates the 2× Extreme bonus, and stats details are fully localized in DE/EN/PD."
      ],
      "pd": [
        "Kniffeln Fienarbeit: De Online-Wartelobby wiest Gäst nu direkt de Variante, CSV-Import pröövt ok den 2×-Extrem-Bonus un Statistik-Details sünd op DE/EN/PD översett."
      ]
    }
  },
  {
    "version": "10.0.15",
    "changes": {
      "de": [
        "Kniffeln Online: Doppeltes Varianten-Dropdown entfernt und die gewählte Variante (Kniffeln, Kniffel Pro oder Kniffel Extreme) direkt in den Einladungstext beim Teilen aufgenommen."
      ],
      "en": [
        "Yahtzee Online: Removed the duplicate variant dropdown and included the selected variant (Yahtzee, Yahtzee Pro, or Yahtzee Extreme) directly in the share/invite text."
      ],
      "pd": [
        "Kniffeln Online: Dat dubbelte Varianten-Dropdown rutnahmen un de wählte Variante (Kniffeln, Kniffel Pro oder Kniffel Extreme) direkt in den Inladungstext bi’t Delen opnahmen."
      ]
    }
  },
  {
    "version": "10.0.14",
    "changes": {
      "de": [
        "Kniffeln (Englisch): Varianten-Dropdown, Hinweistexte, Statistik und Spielregeln einheitlich auf „Yahtzee“, „Yahtzee Pro“ und „Yahtzee Extreme“ umgestellt."
      ],
      "en": [
        "Yahtzee (English): Updated variant dropdowns, setup notes, stats, and rules consistently to “Yahtzee”, “Yahtzee Pro”, and “Yahtzee Extreme”."
      ],
      "pd": [
        "Kniffeln (Engelsch): Varianten-Dropdown, Henwies, Statistik un Spölregeln up „Yahtzee“, „Yahtzee Pro“ un „Yahtzee Extreme“ anpasst."
      ]
    }
  },
  {
    "version": "10.0.13",
    "changes": {
      "de": [
        "Kniffeln: Variantenname wird jetzt farbig in der Kopfzeile angezeigt („Pro“ in Gelb, „Extreme“ im Grünton des 10er-Würfels)."
      ],
      "en": [
        "Yahtzee: The active variant name is now shown in color in the header (“Pro” in yellow, “Extreme” in the green of the d10)."
      ],
      "pd": [
        "Kniffeln: De Variantennaam steiht nu farvig in de Koppzeil („Pro“ in Geel, „Extreme“ in’t Gröön vun’n 10er-Wörpel)."
      ]
    }
  },
  {
    "version": "10.0.12",
    "changes": {
      "de": [
        "Kniffel Extreme: Rahmen des grünen 10er-Würfels wieder dunkel wie bei den anderen Würfeln (damit „gehalten“ klar erkennbar bleibt) und die 8 Punkte symmetrisch (3-2-3) zentriert."
      ],
      "en": [
        "Kniffel Extreme: Restored the standard dark border on the green d10 (so held state stays unmistakable) and centered the 8 pips symmetrically (3-2-3)."
      ],
      "pd": [
        "Kniffel Extreme: Rahmen vun’n grönen 10er-Wörpel wedder düster (so blifft „gehalten“ düütlich) un de 8 Punkten symmetrisch (3-2-3) zentreert."
      ]
    }
  },
  {
    "version": "10.0.11",
    "changes": {
      "de": [
        "Kniffeln: Spielregeln um Kniffel Pro und Kniffel Extreme ergänzt, 2×-Extrem-Bonus (+150 Pkt.) im Block und CSV-Export sichtbar gemacht und Statistik-Zählung vervollständigt.",
        "Changelog aufgeräumt: v9.0.0–v9.2.1 kompakt zusammengefasst und aktuelle Einträge übersichtlicher formuliert."
      ],
      "en": [
        "Yahtzee: Added Kniffel Pro and Kniffel Extreme to the rules dialog, displayed the 2× Extreme bonus (+150 pts) in the score sheet and CSV export, and completed stats counting.",
        "Cleaned up the changelog: compacted v9.0.0–v9.2.1 and shortened recent entries for readability."
      ],
      "pd": [
        "Kniffeln: Spölregeln för Kniffel Pro un Kniffel Extreme toföögt, 2×-Extrem-Bonus (+150 Pkt.) in Block/CSV wiest un Statistik kumplett maakt.",
        "Changelog opgrümt: v9.0.0–v9.2.1 kompakt tosamenfaat un niege Indrääg körter maakt."
      ]
    }
  },
  {
    "version": "10.0.10",
    "changes": {
      "de": [
        "Kniffeln: Wertungsdetails bei 6 Würfeln und W10 verfeinert (u. a. zählt 3+3 nun auch als Full House, Joker-Regel und CSV-Import für alle neuen Felder korrigiert)."
      ],
      "en": [
        "Yahtzee: Refined scoring edge cases for 6 dice and the d10 (3+3 now also counts as Full House, plus Joker rule and CSV import fixes for all new categories)."
      ],
      "pd": [
        "Kniffeln: Weerten för 6 Wörpels un W10 fienjusteert (3+3 tellt nu ok as Full House, Joker-Regel un CSV-Import korrigeert)."
      ]
    }
  },
  {
    "version": "10.0.9",
    "changes": {
      "de": [
        "Kniffel Extreme: Der 6. Würfel (W10, 0–9) ist jetzt im hellen und dunklen Design klar grün hervorgehoben."
      ],
      "en": [
        "Kniffel Extreme: The 6th die (d10, 0–9) is now clearly highlighted in green in both light and dark themes."
      ],
      "pd": [
        "Kniffel Extreme: De 6. Wörpel (W10, 0–9) is nu in’t helle un düstere Design düütlich gröön."
      ]
    }
  },
  {
    "version": "10.0.8",
    "changes": {
      "de": [
        "Kniffeln: Drei Spielvarianten verfügbar – klassisches Kniffel (5× W6), Kniffel Pro (6× W6) und neu Kniffel Extreme (5× W6 + 10-seitiger Würfel von 0–9 mit mehr Straßen- und Highway-Kombinationen).",
        "Kniffeln-Setup: Hinweistext zu den Kniffel-Boni passt sich automatisch an die gewählte Variante an."
      ],
      "en": [
        "Yahtzee: Three variants now available — Classic (5× d6), Kniffel Pro (6× d6), and the new Kniffel Extreme (5× d6 + 10-sided die from 0–9 with extra straight and Highway combinations).",
        "Yahtzee setup: Bonus summary note now updates automatically for the selected variant."
      ],
      "pd": [
        "Kniffeln: Dree Varianten klaar – klassisch Kniffel (5× W6), Kniffel Pro (6× W6) un nieg Kniffel Extreme (5× W6 + 10-sietigen Wörpel 0–9 mit mehr Straaten un Highway).",
        "Kniffeln-Setup: Henwies to de Kniffel-Boni passt sik nu automaatsch an de Variante an."
      ]
    }
  },
  {
    "version": "10.0.7",
    "changes": {
      "de": [
        "Kniffeln (6 Würfel): 6. Würfel lässt sich jetzt halten, KI-Gegner und Online-Sync unterstützen 6 Würfel, 2× Kniffel Extrem bringt +150 Punkte, und jede Variante hat eine eigene Statistik."
      ],
      "en": [
        "Yahtzee (6 dice): The 6th die can now be held, AI and online sync support 6 dice, a second Kniffel Extreme awards +150 points, and each variant tracks separate stats."
      ],
      "pd": [
        "Kniffeln (6 Wörpels): De 6. Wörpel lett sik nu holen, KI un Online-Sync lopen mit 6 Wörpels, 2× Extrem gifft +150 Pkt. un jede Variante hett sien egen Statistik."
      ]
    }
  },
  {
    "version": "10.0.6",
    "changes": {
      "de": [
        "Kniffeln (6 Würfel): Fehler behoben, durch den Felder im Block fälschlich als „Jokerregel“ gesperrt wurden."
      ],
      "en": [
        "Yahtzee (6 dice): Fixed an issue that wrongly locked score boxes with “Joker rule”."
      ],
      "pd": [
        "Kniffeln (6 Wörpels): Fehler behoben, bi den Felder fälschlich mit „Jokerregel“ sperrt weern."
      ]
    }
  },
  {
    "version": "10.0.5",
    "changes": {
      "de": [
        "Kniffeln (6 Würfel): Alle 6 Würfel sitzen jetzt kompakt nebeneinander in einer Reihe."
      ],
      "en": [
        "Yahtzee (6 dice): All 6 dice now fit cleanly on a single row."
      ],
      "pd": [
        "Kniffeln (6 Wörpels): All 6 Wörpels sitt nu kompakt in een Reeg."
      ]
    }
  },
  {
    "version": "10.0.4",
    "changes": {
      "de": [
        "App-Diagnose: Erweiterter Debug-Modus mit Netzwerk-/Update-Ereignissen und Button zum Leeren des Debug-Logs."
      ],
      "en": [
        "App Diagnostics: Enhanced debug mode with network/update events and a button to clear the debug log."
      ],
      "pd": [
        "App-Diagnose: Debug-Modus mit Nettwark-/Update-Logs un Knopp to’n Leeren verbetert."
      ]
    }
  },
  {
    "version": "10.0.3",
    "changes": {
      "de": [
        "Kniffeln (6 Würfel): Folge-Kniffel-Bonus auf +75 Punkte angepasst (2× 6er: +150 Punkte)."
      ],
      "en": [
        "Yahtzee (6 dice): Adjusted extra Yahtzee bonus to +75 points (2× 6-of-a-kind: +150 points)."
      ],
      "pd": [
        "Kniffeln (6 Wörpels): Folge-Kniffel-Bonus up +75 Pkt. anpasst (2× 6er: +150 Pkt.)."
      ]
    }
  },
  {
    "version": "10.0.2",
    "changes": {
      "de": [
        "Kniffeln (6 Würfel): Neue Kategorien (Zwei Paare, Drei Paare, Großes Full House, Highway, Kniffel Extrem), Bonus ab 73 Punkten (+45) und eigener CSV-Dateiname ergänzt."
      ],
      "en": [
        "Yahtzee (6 dice): Added extra categories (Two Pairs, Three Pairs, Big Full House, Highway, Kniffel Extreme), upper bonus at 73 points (+45), and dedicated CSV filenames."
      ],
      "pd": [
        "Kniffeln (6 Wörpels): Niege Kategorien (Twee Paare, Dree Paare, Groot Full House, Highway, Kniffel Extrem), Bonus af 73 Pkt. (+45) un egen CSV-Naam toföögt."
      ]
    }
  },
  {
    "version": "10.0.1",
    "changes": {
      "de": [
        "Kniffeln: Option „Kleine Straße mit Schlagloch“ entfernt und durch die Varianten-Auswahl (online & offline) ersetzt."
      ],
      "en": [
        "Yahtzee: Removed “Pothole Small Straight” and replaced it with the variant selector (online & offline)."
      ],
      "pd": [
        "Kniffeln: „Lütte Straße mit Schlagloch“ rutnahmen un dörch de Varianten-Utwahl (online & offline) uttuuscht."
      ]
    }
  },
  {
    "version": "10.0.0",
    "changes": {
      "de": [
        "Kniffeln: Varianten-Auswahl im Setup eingeführt (Standard bleibt klassisches Kniffel)."
      ],
      "en": [
        "Yahtzee: Introduced the variant selector in setup (Classic remains the default)."
      ],
      "pd": [
        "Kniffeln: Varianten-Utwahl in’t Setup inföhrt (Standard blifft klassisch Kniffel)."
      ]
    }
  },
  {
    "version": "9.2.1",
    "changes": {
      "de": [
        "Zusammenfassung v9.0.0–v9.2.1: Schach- und Backgammon-Tutorials mit Regeleinführung und Wischgesten ausgebaut, Backgammon-Brett im Dark Mode und Würfelposition verbessert, einheitlicher „Partie verlassen?“-Dialog für alle Spiele, überarbeitete Online-Lobbys mit übersichtlicher Status- und Diagnosezeile sowie umschaltbarem Log-Level in der App-Diagnose."
      ],
      "en": [
        "Summary v9.0.0–v9.2.1: Expanded Chess and Backgammon tutorials with rule intros and swipe navigation, improved Backgammon dark mode and dice placement, unified “Leave game?” confirmation across all games, cleaner online lobbies with a consistent status/diagnostics footer, and toggleable logging in App Diagnostics."
      ],
      "pd": [
        "Tosamenfaten v9.0.0–v9.2.1: Schach- un Backgammon-Tutorials mit Regelinleiden un Wischgesten utboot, Backgammon-Brett in’n Dark Mode un Wörpelplatz verbetert, eenheitliche „Partie verlaten?“-Fraag för all Spölen, opgrümte Online-Lobbys mit Status-/Diagnosezeil un ümschaltbaar Log-Level in de App-Diagnose."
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
