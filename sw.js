// Add future releases at the top; keep previous entries for users who skip versions.
const RELEASE_HISTORY=[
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
        "Code-Review (v8.9.8 → v8.9.9): KI-Aktionsprotokoll beim Schwimmen in DE/EN/PD lokalisiert und die Option „Letzter Zug“ auch in der Backgammon-Online-Lobby ergänzt."
      ],
      "en": [
        "Code review (v8.9.8 → v8.9.9): Localized Schwimmen AI action log messages across DE/EN/PD and added the “Last move” highlight option to the Backgammon online lobby as well."
      ],
      "pd": [
        "Code-Review (v8.9.8 → v8.9.9): KI-Akschoonen bi’t Swimmen op DE/EN/PD översett un „Letzten Toog“ ok in de Backgammon-Online-Lobby inboot."
      ]
    }
  },
  {
    "version": "8.9.8",
    "changes": {
      "de": [
        "Backgammon: Neue Option „Letzter Zug markieren“ mit den Stufen „Ein“, „Aus“ und „Nur Gegner markieren“ ergänzt und dauerhaft gespeichert."
      ],
      "en": [
        "Backgammon: Added a persistent “Highlight last move” option with “On”, “Off”, and “Opponent only” modes."
      ],
      "pd": [
        "Backgammon: Niege Instellung „Letzten Toog markeeren“ mit „An“, „Ut“ un „Bloots Gegner markeeren“ inboot un spiekert."
      ]
    }
  },
  {
    "version": "8.9.7",
    "changes": {
      "de": [
        "Backgammon-Statistik: Überschrift „Bilanz nach KI-Stufe (1–6)“ auf „(1–7)“ korrigiert."
      ],
      "en": [
        "Backgammon stats: Updated the “Record by AI Level (1–6)” heading to “(1–7)”."
      ],
      "pd": [
        "Backgammon-Statistik: Överschrift „Bilanz na KI-Stufe (1–6)“ op „(1–7)“ ännert."
      ]
    }
  },
  {
    "version": "8.9.6",
    "changes": {
      "de": [
        "Backgammon: Abstand zwischen den beiden Bar-Buttons („✓“ leicht nach oben, „↩“ leicht nach unten) vergrößert und die Buttons dezent auf 36 × 36 px angehoben."
      ],
      "en": [
        "Backgammon: Increased spacing between the two bar buttons (“✓” nudged slightly up, “↩” slightly down) and made them slightly larger at 36 × 36 px."
      ],
      "pd": [
        "Backgammon: Afstand twüschen de beiden Bar-Knööp („✓“ een lütt beten na baven, „↩“ na ünnen) grötter maakt un de Knööp sacht op 36 × 36 px anhaben."
      ]
    }
  },
  {
    "version": "8.9.5",
    "changes": {
      "de": [
        "Backgammon: Haken und Pfeil auf den Bar-Buttons kräftiger dargestellt und den Dark-Mode-Rahmen/Hintergrund der Buttons sauber bereinigt."
      ],
      "en": [
        "Backgammon: Made the checkmark and undo arrow on the bar buttons bolder and cleaned up their dark-mode styling."
      ],
      "pd": [
        "Backgammon: Haken un Piel op de Bar-Knööp düütliker wiest un de Dark-Mode-Darstellung sauber putzt."
      ]
    }
  },
  {
    "version": "8.9.4",
    "changes": {
      "de": [
        "Backgammon: Würfel wieder vertikal zentriert (Schwarz links, Weiß rechts), und „Zug beenden“ (✓) sowie „Zug zurück“ (↩) sitzen als zwei kompakte Buttons zentriert über der Bar."
      ],
      "en": [
        "Backgammon: Dice are vertically centered again (Black left, White right), and “Confirm turn” (✓) plus “Undo move” (↩) sit as two compact buttons centered on the bar."
      ],
      "pd": [
        "Backgammon: Wörpels wedder in de Hööch zentreert (Swatt links, Witt rechts), un „Toog beennen“ (✓) samt „Toog trügg“ (↩) sitt as twee lütte Knööp zentreert op de Bar."
      ]
    }
  },
  {
    "version": "8.9.3",
    "changes": {
      "de": [
        "Backgammon: Schwarze Würfel und „Zug beenden“ erscheinen immer auf der linken Brettseite, weiße Würfel und „Zug beenden“ immer auf der rechten Seite; die Würfel sind bis an die oberen Zungenspitzen hochgezogen und „Zug beenden“ sitzt mit minimalem Abstand direkt darunter."
      ],
      "en": [
        "Backgammon: Black dice and “Confirm turn” always appear on the left half of the board, while white dice and “Confirm turn” always appear on the right; dice sit just under the upper point tips with “Confirm turn” tucked tightly underneath."
      ],
      "pd": [
        "Backgammon: Swatte Wörpels un „Toog beennen“ staht jümmers op de linke Brettsiet, witte Wörpels un „Toog beennen“ jümmers rechts; de Wörpels sünd bet an de böveren Tungenspitzen hoochschaven un „Toog beennen“ sitt mit lütten Afstand direkt dorünner."
      ]
    }
  },
  {
    "version": "8.9.2",
    "changes": {
      "de": [
        "Backgammon: Würfel wieder links platziert und „Zug beenden“ darunter ausgerichtet, während die Würfelfarbe weiterhin passend zur Steinfarbe wechselt."
      ],
      "en": [
        "Backgammon: Placed dice back on the left and positioned “Confirm turn” underneath, while keeping dice colors matched to checker color."
      ],
      "pd": [
        "Backgammon: Wörpels wedder links leggt un „Toog beennen“ dorünner sett, wiel de Wörpelfarv wieder an de Steenfarv anpasst blifft."
      ]
    }
  },
  {
    "version": "8.9.1",
    "changes": {
      "de": [
        "Backgammon: Würfel nach rechts auf dem Brett verschoben und „Zug beenden“ entsprechend nach links getauscht; außerdem passen sich die Würfelfarben nun an die Steinfarbe an (schwarze Würfel mit weißen Punkten für Schwarz)."
      ],
      "en": [
        "Backgammon: Moved dice to the right side of the board and swapped “Confirm turn” to the left; dice colors now also match checker color (black dice with white pips when playing Black)."
      ],
      "pd": [
        "Backgammon: Wörpels op dat Brett na rechts schaven un „Toog beennen“ na links tuscht; dorto passt sik de Wörpelfarv nu an de Steenfarv an (swatte Wörpels mit witte Punkten för Swatt)."
      ]
    }
  },
  {
    "version": "8.9.0",
    "changes": {
      "de": [
        "Backgammon-Statistik: Buttons „Backgammon zurücksetzen“ und „Alle zurücksetzen“ ergänzt, passend zu den übrigen Spielen."
      ],
      "en": [
        "Backgammon stats: Added “Reset Backgammon” and “Reset all” buttons to match the other games."
      ],
      "pd": [
        "Backgammon-Statistik: Knööp „Backgammon trüggsetten“ un „All trüggsetten“ toföögt, passend to de anner Spölen."
      ]
    }
  },
  {
    "version": "8.8.9",
    "changes": {
      "de": [
        "Statistik (Backgammon & Schach): Übungspartien mit Coach (`mode === 'practice'`) fließen nicht mehr in Siege, Quoten, Serien, Elo oder Partienhistorie ein, damit nur reguläre Matches die Statistik prägen."
      ],
      "en": [
        "Stats (Backgammon & Chess): Coached practice matches (`mode === 'practice'`) are no longer recorded in wins, win rates, streaks, Elo, or match history so statistics reflect unassisted games."
      ],
      "pd": [
        "Statistik (Backgammon & Schach): Övenspartien mit Coach (`mode === 'practice'`) tellt nich mehr för Wunnen, Quote, Reeg oder Elo, dormit blots reguläre Spölen in de Statistik staht."
      ]
    }
  },
  {
    "version": "8.8.8",
    "changes": {
      "de": [
        "Backgammon: Bei Aufgabe der KI wegen rechnerisch fehlender Gewinnchance wird für „Du“ nun grammatikalisch korrekt „– Du gewinnst!“ angezeigt."
      ],
      "en": [
        "Backgammon: Resignation messages when the human player wins are cleanly formatted."
      ],
      "pd": [
        "Backgammon: Bi’t Upgeven vun de KI warrt de Meldung för „Du“ passend utgeven."
      ]
    }
  },
  {
    "version": "8.8.7",
    "changes": {
      "de": [
        "Backgammon: Initialisierungsfehler bei „coachHintUsed“ vor `let`-Deklaration behoben, sodass alle Backgammon-Menüpunkte wieder öffnen."
      ],
      "en": [
        "Backgammon: Fixed “Cannot access 'coachHintUsed' before initialization” before its `let` declaration so all Backgammon menu items open again."
      ],
      "pd": [
        "Backgammon: Initialisierungsfehler bi „coachHintUsed“ behoben, dormit all Backgammon-Menüpunkten wedder upgaat."
      ]
    }
  },
  {
    "version": "8.8.6",
    "changes": {
      "de": [
        "Backgammon Coach: Wenn der per „Tipp vorab“ vorgeschlagene Zug exakt gespielt wird, bewertet der Coach den Zug nicht mehr fälschlicherweise als „Grober Patzer!“."
      ],
      "en": [
        "Backgammon Coach: Playing the exact move suggested by “Pre-move hint” is no longer misclassified as a “Blunder!”."
      ],
      "pd": [
        "Backgammon Coach: Wenn de vörslagen „Tipp vöraf“-Toog exakt spölt warrt, bewertet de Coach em nich mehr as „Groven Patzer!“."
      ]
    }
  },
  {
    "version": "8.8.5",
    "changes": {
      "de": [
        "Backgammon & Schach (Coach): Der Slider für die KI-Spielstärke in der Übungspartie reagiert jetzt sofort beim Ziehen (`input`-Event), aktualisiert die Anzeige live und übernimmt die gewählte Stufe direkt beim Start."
      ],
      "en": [
        "Backgammon & Chess (Coach): The AI strength slider in Coached Practice now updates live while dragging (`input` event) and applies the selected level immediately on start."
      ],
      "pd": [
        "Backgammon & Schach (Coach): De Slider för de KI-Spölstärk in de Övenspartie reageert nu direkt bi’t Trecken (`input`-Event), wiest de Stufe live an un övernimmt se glieks bi’n Start."
      ]
    }
  },
  {
    "version": "8.8.4",
    "changes": {
      "de": [
        "Plattdeutsch (PD): Im Trinkmodus von Meiern „trinken“/„Trinken“ konsequent als „drinken“/„Drinken“ übersetzt (z. B. „mutt eenen drinken.“, „Drinken (18+)“, „Annehmen · drinken“)."
      ],
      "en": [
        "Low German (PD): Translated “trinken”/“Trinken” consistently as “drinken”/“Drinken” across Mia's drinking mode (e.g. “mutt eenen drinken.”, “Drinken (18+)”, “Annehmen · drinken”)."
      ],
      "pd": [
        "Plattdüütsch (PD): In’n Drink-Modus vun Meiern „trinken“/„Trinken“ dörgahns mit „drinken“/„Drinken“ översett (t. B. „mutt eenen drinken.“, „Drinken (18+)“, „Annehmen · drinken“)."
      ]
    }
  },
  {
    "version": "8.8.3",
    "changes": {
      "de": [
        "Code-Review & Feinschliff: Rundenverlauf in Meiern zeigt jetzt auch blinde „höher“-Ketten sowie plattdeutsche Beschriftungen, die Trinkmodus-Regeln sind an die Statistik-Erfassung angepasst, und der Statistik-JSON-Import normalisiert ältere Backups sauber."
      ],
      "en": [
        "Code review & polish: Mia round history now includes blind “higher” chains and Low German labels, drinking-mode rules match statistics recording, and JSON stats import normalizes older backups."
      ],
      "pd": [
        "Code-Review & Fiensliep: Runnenverloop in Meiern wiest nu ok blinne „hööger“-Keden un plattdüütsche Texten, de Drinkmodus-Regeln passt to de Statistik un de JSON-Import bringt öllere Backups sauber in Form."
      ]
    }
  },
  {
    "version": "8.8.2",
    "changes": {
      "de": [
        "Statistik: Einzelne Spiele (z. B. „Meiern zurücksetzen“) lassen sich jetzt gezielt zurücksetzen, während alle anderen Spiele erhalten bleiben; zusätzlich bleibt „Alle zurücksetzen“ erhalten."
      ],
      "en": [
        "Stats: Individual games (e.g. “Reset Mia”) can now be reset on their own while keeping all other games intact, alongside “Reset all”."
      ],
      "pd": [
        "Statistik: Enkelt Spölen (t. B. „Meiern trüggsetten“) laat sik nu för sik trüggsetten, wiel all anner Spölen blievt as se sünd."
      ]
    }
  },
  {
    "version": "8.8.1",
    "changes": {
      "de": [
        "Meiern (Trinken 18+): „Spiel beenden“ schließt die Trinkrunde jetzt mit Trinkbilanz pro Person ab und erfasst die Partie samt Getränkezähler in der Meiern-Statistik (inkl. Spalte „Getränke“ in der Rangliste)."
      ],
      "en": [
        "Mia (Drinking 18+): “End game” now finishes the session with a per-player drinking tally and records the match with drink counts in Mia statistics (including a “Drinks” column in the leaderboard)."
      ],
      "pd": [
        "Meiern (Drinken 18+): „Spöl beenden“ slutt de Drinkrunn nu mit Drinkbilanz pro Speler af un spiekert de Partie samt Drink-Tähler in de Meiern-Statistik."
      ]
    }
  },
  {
    "version": "8.8.0",
    "changes": {
      "de": [
        "Meiern: Beim blinden Höhersagen wird jetzt frei ohne künstliches Anheben gewürfelt; jede „höher“-Ansage erhöht den erforderlichen Mindestwert um einen Rang, und beim Aufdecken wird die Kette aus Basiswert, „höher“-Schritten und Mindestwert klar angezeigt."
      ],
      "en": [
        "Mia: Blind higher rolls are now truly random without artificial floor boosting; each “higher” bid raises the required threshold by one rank, and revealing shows the base bid, “higher” count, and minimum needed roll."
      ],
      "pd": [
        "Meiern: Bi’t blinne Höögersggen warrt nu free ahn Anheven wörpelt; elke „hööger“ höögt den nödig Mindestwert üm een Rang, un bi’t Updecken warrt Basis, „hööger“-Schreed un Mindestwert wiest."
      ]
    }
  },
  {
    "version": "8.7.9",
    "changes": {
      "de": [
        "Meiern: Beim blinden Höhersagen („Blind höher sagen – würfeln und weitern“) bleiben Würfel & Ergebnis für den würfelnden Spieler verdeckt, und der nächste Spieler sieht nur „höher“ statt des blinden Wurf-Ergebnisses."
      ],
      "en": [
        "Mia: When choosing “Bid blind higher – roll and pass”, dice and roll result stay hidden from the rolling player, and the next player only sees “higher” instead of the blind roll result."
      ],
      "pd": [
        "Meiern: Bi „Blind hööger seggen – wörpeln un wiedergeven“ blievt Wörpels & Worp för den Speler verdeckt, un de nächste Speler süht blots „hööger“."
      ]
    }
  },
  {
    "version": "8.7.8",
    "changes": {
      "de": [
        "Meiern: Fehler „Cannot roll“ beim Würfeln abgesichert und Roll-Handler gegen Zustandsabweichungen gekapselt, damit der Zug des nächsten Spielers zuverlässig weiterläuft."
      ],
      "en": [
        "Mia: Hardened roll guard against state transitions and wrapped roll handlers so the next player's turn continues reliably."
      ],
      "pd": [
        "Meiern: Fehler „Cannot roll“ bi’t Wörpeln sekert, dormit de Toog vun’n nächsten Speler seker wiedergeiht."
      ]
    }
  },
  {
    "version": "8.7.7",
    "changes": {
      "de": [
        "Meiern: Syntaxfehler in #mia-ui (unescaped 'meiern' im Statistik-Button) behoben, sodass Meiern wieder sauber initialisiert und über das Menü geöffnet werden kann."
      ],
      "en": [
        "Mia: Fixed syntax error in #mia-ui (unescaped 'meiern' inside stats button) so Mia initializes cleanly and opens from the menu again."
      ],
      "pd": [
        "Meiern: Syntaxfehler in #mia-ui behoben, dormit Meiern wedder sauber start un över dat Menü upmaakt warrn kann."
      ]
    }
  },
  {
    "version": "8.7.6",
    "changes": {
      "de": [
        "Code-Review & Feinschliff (2/2): Benutzerdefinierte Button-Texte in pgConfirm() bleiben bei Sprachwechsel erhalten; Service-Worker-Fetch-Handler sichert URL-Parsing und HTTP(S)-Schema ab."
      ],
      "en": [
        "Code review & polish (2/2): Custom button labels in pgConfirm() stay preserved on language changes; service worker fetch handler guards URL parsing and HTTP(S) schemes."
      ],
      "pd": [
        "Code-Review & Fiensliep (2/2): Egen Knoop-Texten in pgConfirm() blievt bi Spraakwessel bewohrt; Service-Worker-Fetch sekert URL-Parsing un HTTP(S)-Schema af."
      ]
    }
  },
  {
    "version": "8.7.5",
    "changes": {
      "de": [
        "Code-Review & Feinschliff (1/2): Standard-Buttons im Bestätigungsdialog (#pg-confirm-dialog) bei Sprachwechsel (DE/EN/PD) mitsynchronisiert und Guard in Meiern-cover() ergänzt."
      ],
      "en": [
        "Code review & polish (1/2): Synced default confirmation dialog buttons (#pg-confirm-dialog) on language switches (DE/EN/PD) and added a null guard in Mia's cover()."
      ],
      "pd": [
        "Code-Review & Fiensliep (1/2): Standard-Knööp in’t Bestätigen-Finster bi Spraakwessel mit anpasst un Guard in Meiern-cover() inboot."
      ]
    }
  },
  {
    "version": "8.7.4",
    "changes": {
      "de": [
        "Meiern: Zustandslogik für den Zugwechsel nach „Weiter“ bereinigt, damit alle drei Aktionsbuttons („Glauben & neu würfeln“, „Blind höher sagen – würfeln und weitern“, „Anzweifeln & aufdecken“) beim nächsten Spieler zuverlässig reagieren."
      ],
      "en": [
        "Mia: Cleaned up turn state flow after tapping “Continue” so all three action buttons (“Believe & reroll”, “Bid blind higher – roll and pass”, “Challenge & reveal”) reliably trigger on the next player's turn."
      ],
      "pd": [
        "Meiern: Toog-Logik na „Wieter“ opruumt, dormit all dree Aktschoonsknööp bi’n nächsten Speler seker reageert."
      ]
    }
  },
  {
    "version": "8.7.3",
    "changes": {
      "de": [
        "Meiern: Nach „Weiter“ auf dem Übergabe-Screen erscheint bei laufendem Gebot wieder sauber die Entscheidungsmaske mit den drei Aktionsbuttons ohne Werteraster."
      ],
      "en": [
        "Mia: After tapping “Continue” on the handoff screen during an active bid, the decision screen with the three action buttons (and no value grid) is shown cleanly again."
      ],
      "pd": [
        "Meiern: Na „Wieter“ bi’t Övergeven kummt bi en lopen Gebott wedder sauber de Utwahl mit de dree Aktschoonsknööp ahn Tahlenraster."
      ]
    }
  },
  {
    "version": "8.7.2",
    "changes": {
      "de": [
        "Meiern: Bugfix für den Zug des nächsten Spielers nach „Weiter“ – alle drei Aktionsbuttons („Glauben & neu würfeln“, „Blind höher sagen – würfeln und weitern“, „Anzweifeln & aufdecken“) sind wieder sauber nutzbar."
      ],
      "en": [
        "Mia: Fixed next player's turn after tapping “Continue” so all three action buttons (“Believe & reroll”, “Bid blind higher – roll and pass”, “Challenge & reveal”) work again."
      ],
      "pd": [
        "Meiern: Bugfix för den Toog vun’n nächsten Speler na „Wieter“ – all dree Aktschoonsknööp gaht nu wedder."
      ]
    }
  },
  {
    "version": "8.7.1",
    "changes": {
      "de": [
        "Meiern: Vor dem Würfeln gibt es „Blind höher sagen – würfeln und weitern“ ohne Wertauswahl-Raster (mindestens einen Rang höher als zuvor); beim nächsten Spieler steht nur „Spieler xy hat „höher“ angesagt.“; Würfelanimation beim Würfeln auf Slot & Würfel verstärkt."
      ],
      "en": [
        "Mia: Before rolling, “Bid blind higher – roll and pass” replaces the value grid (at least one rank higher than before); next player sees only “Player xy called “higher”.”; roll animation applied to both slot and die."
      ],
      "pd": [
        "Meiern: Vör dat Wörpeln gifft dat „Blind hööger seggen – wörpeln un wiedergeven“ ahn Wertutwahl-Raster (minstens een Rang hööger as vörher); bi’n nächsten Speler steiht blots „Speler xy hett „hööger“ anseggt.“; Wörpel-Animatschoon op Slot un Wörpel starker maakt."
      ]
    }
  },
  {
    "version": "8.7.0",
    "changes": {
      "de": [
        "Meiern: Würfelanimation beim Würfeln abgesichert; vor dem Würfeln steht „Blind höher ansagen“ samt Wertauswahl an zweiter Stelle vor „Anzweifeln & aufdecken“; nach dem Würfeln bleibt nur der Ansage-Button."
      ],
      "en": [
        "Mia: Ensured dice roll animation plays reliably; before rolling, “Bid blind higher” with value selection sits in second spot ahead of “Challenge & reveal”; after rolling, only the announce button remains."
      ],
      "pd": [
        "Meiern: Wörpel-Animatschoon bi’t Wörpeln sekert; vör dat Wörpeln steiht „Blind hööger ansagen“ mit Wertutwahl up tweeten Platz vör „Anzwiefeln & updecken“; na dat Wörpeln blifft blots de Ansage-Knoop."
      ]
    }
  },
  {
    "version": "8.6.11",
    "changes": {
      "de": [
        "Zusammenfassung 8.4.0–8.6.11: Flotttere Kniffeln-KI, Backgammon-Würfel auf dem Brett im Tutorial, direkter Übergang von Einsteiger- zu Fortgeschrittenen-Tutorials und zum Match Coach (Backgammon & Schach), kompaktere Statistik-Tabellen mit Tipp zum Ausklappen, direktes Aufdecken beim Würfeln in Meiern sowie einheitliche Würfelanimationen (bg-die-shake) für Meiern & Perudo."
      ],
      "en": [
        "Summary 8.4.0–8.6.11: Faster Yahtzee AI, board dice in Backgammon tutorials, direct flow from beginner to advanced tutorials and Match Coach (Backgammon & Chess), more compact stats tables with tap-to-expand names, immediate roll reveal in Mia, and unified roll shake animation (bg-die-shake) for Mia & Perudo."
      ],
      "pd": [
        "Tosamenfaten 8.4.0–8.6.11: Gauere Kniffel-KI, Wörpels op’t Brett bi’t Backgammon-Tutorial, direkten Wessel vun Instieger- na Fortschreden-Tutorials un Match Coach (Backgammon & Schach), kompaktere Statistik-Tabellen mit Tippen to’n Upklappen, glieks Updecken bi’t Wörpeln in Meiern un eenheitliche Wörpelanimatschoon (bg-die-shake) för Meiern & Perudo."
      ]
    }
  },
  {
    "version": "8.3.9",
    "changes": {
      "de": [
        "Zusammenfassung 8.0.0–8.3.9: Lokale Match-Statistik (inkl. PR/Elo & CSV/JSON-Sicherung) für alle 7 kompetitiven Spiele, einheitliche Setup-Köpfe („Auf einem Gerät spielen“) + Statistik-Modale, einheitliche Gewinnanimation mit goldener Krone & Lichtstrahlen, geschärfte Backgammon-KI (Stufe 5 & 6) mit Pasch-/Endspiel-Feintuning, „🩺 BG-Diagnose“ (Pasch-Quote & KI-Check) sowie hervorgehobene Bar-Einstiegsfelder."
      ],
      "en": [
        "Summary 8.0.0–8.3.9: Local match statistics (with PR/Elo & CSV/JSON backup) across all 7 competitive games, unified “Play on one device” setup headers & stats modals, unified crown & rays victory celebration, tuned Backgammon AI (levels 5 & 6) for doubles & endgame, “🩺 BG Diagnostics”, and highlighted bar entry points."
      ],
      "pd": [
        "Tosamenfaten 8.0.0–8.3.9: Lokale Statistik för all 7 Spölen, eenheitliche Setup-Köpfe un Statistik-Finster, Winner-Kroon, betere Backgammon-KI (Stufe 5 & 6), BG-Diagnose un markeerte Bar-Instigsfeller."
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
