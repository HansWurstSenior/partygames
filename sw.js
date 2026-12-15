// Add future releases at the top; keep previous entries for users who skip versions.
const RELEASE_HISTORY=[
  {
    "version": "8.6.11",
    "changes": {
      "de": [
        "Meiern & Perudo: Würfel nutzen beim Würfeln jetzt die dynamische Backgammon-Würfelanimation (bg-die-shake) mit leichtem Versatz; Kniffeln behält seine gewohnte Wackel-Animation."
      ],
      "en": [
        "Mia & Perudo: Dice now use the dynamic Backgammon roll shake animation (bg-die-shake) with a subtle stagger; Yahtzee keeps its familiar wobble animation."
      ],
      "pd": [
        "Meiern & Perudo: Wörpels bruukt bi’t Wörpeln nu de dynamische Backgammon-Wörpelanimatschoon (bg-die-shake) mit lüttjen Versatz; Kniffeln behöllt siene Wackel-Animatschoon."
      ]
    }
  },
  {
    "version": "8.6.10",
    "changes": {
      "de": [
        "Meiern: Würfel wackeln beim Würfeln jetzt exakt mit derselben Wackel-Animation (kn-wobble) wie bei Kniffeln."
      ],
      "en": [
        "Mia: Dice now wobble while rolling using the exact same wobble animation (kn-wobble) as Yahtzee."
      ],
      "pd": [
        "Meiern: Wörpels wackelt bi’t Wörpeln nu akraat mit desülvige Wackel-Animatschoon (kn-wobble) as bi Kniffeln."
      ]
    }
  },
  {
    "version": "8.6.9",
    "changes": {
      "de": [
        "Meiern: Nach „Glauben & neu würfeln“ werden die eigenen Würfel und der Wurf direkt aufgedeckt (bei Blind-Ansage bleibt der Wurf verdeckt und gibt nur „hat höher angesagt“ weiter)."
      ],
      "en": [
        "Mia: After “Believe & reroll”, your dice and roll value are revealed immediately (blind bids keep the roll hidden and pass on only that a higher bid was announced)."
      ],
      "pd": [
        "Meiern: Na „Gloven & nee wörpeln“ warrt de egen Wörpel un de Worp direktemang updeckt (bi’t Blind-Ansagen blifft de Worp verdeckt)."
      ]
    }
  },
  {
    "version": "8.6.8",
    "changes": {
      "de": [
        "Statistik-Tabelle kompakter auf schmalen Displays: Spielernamen werden bei Bedarf mit „…“ gekürzt, damit alle Spalten (inkl. Highscore & Ø Pkt.) sichtbar bleiben, und lassen sich per Tipp vollständig einblenden."
      ],
      "en": [
        "More compact statistics table on narrow screens: long player names truncate with an ellipsis so all columns (including high score & average) remain visible, and expand on tap."
      ],
      "pd": [
        "Statistik-Tabell kompakter op smale Schirmen: Lange Spelernaams warrt bi Bedarf mit „…“ körter wiest, dormit all Spalten (inkl. Highscore & Ø Pkt.) to sehn blievt, un gaht bi’n Tippen heel op."
      ]
    }
  },
  {
    "version": "8.6.7",
    "changes": {
      "de": [
        "Backgammon- & Schach-Tutorials: Nach der letzten Fortgeschrittenen-Lektion führt der Button „Weiter zum Match Coach ▶“ direkt zur Übungspartie mit Coach."
      ],
      "en": [
        "Backgammon & Chess tutorials: after completing the final advanced lesson, the “Continue to Match Coach ▶” button leads directly to the coached practice match."
      ],
      "pd": [
        "Backgammon- & Schach-Tutorials: Na de letzte Fortschreden-Lektschoon föhrt de Knoop „Wieter to’n Match Coach ▶“ direktemang to de Övenspartie mit Coach."
      ]
    }
  },
  {
    "version": "8.6.6",
    "changes": {
      "de": [
        "Backgammon- & Schach-Tutorials: Nach Abschluss der letzten Einsteiger-Lektion wechselt der Button „Weiter: Fortgeschrittene ▶“ jetzt direkt in Lektion 1 des Fortgeschrittenen-Tutorials."
      ],
      "en": [
        "Backgammon & Chess tutorials: after completing the final beginner lesson, the “Next: Advanced ▶” button now jumps straight to Lesson 1 of the advanced tutorial."
      ],
      "pd": [
        "Backgammon- & Schach-Tutorials: Na de letzte Instieger-Lektschoon föhrt de Knoop „Wieter: Fortschreden ▶“ nu direktemang na Lektschoon 1 vun’t Fortschreden-Tutorial."
      ]
    }
  },
  {
    "version": "8.6.5",
    "changes": {
      "de": [
        "Backgammon-Tutorial: Würfel liegen jetzt wie im normalen Spiel auf dem Brett (inkl. Vorderwürfel-Markierung und Würfel-Tausch ⇄)."
      ],
      "en": [
        "Backgammon tutorial: dice are now placed on the board like in regular games, including front-die highlight and dice swap (⇄)."
      ],
      "pd": [
        "Backgammon-Tutorial: Wörpels liggt nu as in’t normale Spöl op’t Brett (inkl. Vörderwörpel-Markeren un Wörpel-Tuusch ⇄)."
      ]
    }
  },
  {
    "version": "8.6.4",
    "changes": {
      "de": [
        "Kniffeln-KI spielt spürbar flüssiger: Wartezeiten vor und nach Würfen sowie beim Halten von Würfeln wurden verkürzt, ohne dass Züge auf dem Smartphone unübersichtlich werden."
      ],
      "en": [
        "Yahtzee AI plays noticeably faster: delays before and after rolls as well as while holding dice were shortened while keeping moves easy to follow on mobile screens."
      ],
      "pd": [
        "Kniffel-KI spöölt düütlich gauer: De Tööv-Tieden vör un na dat Wörpeln as ok bi’t Fasthollen vun Wörpels sünd körter maakt worrn, ahn dat de Töög op’t Smartphone to gau warrt."
      ]
    }
  },
  {
    "version": "8.6.3",
    "changes": {
      "de": [
        "App-Diagnose direkt über das TURN-Status-Badge: Zeigt App-Version, PWA-/Service-Worker-Status, Cache, Speicher, Netzwerkverbindung, Laufzeitfehler und TURN/WebRTC-Status an und exportiert sie als 'Partygames-App-Diagnose-<Version>-<Zeitstempel>.txt'.",
        "Backgammon-Diagnose exportiert jetzt ebenfalls als Datei mit Version und Zeitstempel ('Backgammon-Diagnose-<Version>-<Zeitstempel>.txt')."
      ],
      "en": [
        "App Diagnostics accessible directly via the TURN status badge: shows app version, PWA/Service Worker status, caches, storage, network info, runtime errors, and TURN/WebRTC status, exporting as 'Partygames-App-Diagnose-<version>-<timestamp>.txt'.",
        "Backgammon Diagnostics now also exports as a file with version and timestamp ('Backgammon-Diagnose-<version>-<timestamp>.txt')."
      ],
      "pd": [
        "App-Diagnose direktemang över dat TURN-Status-Badge: Wiest App-Version, PWA-/Service-Worker-Status, Cache, Spieker, Nettwark, Fehler un TURN/WebRTC-Status un spiekert as 'Partygames-App-Diagnose-<Version>-<Tiedstempel>.txt'.",
        "Backgammon-Diagnose spiekert nu ok as Datei mit Version un Tiedstempel ('Backgammon-Diagnose-<Version>-<Tiedstempel>.txt')."
      ]
    }
  },
  {
    "version": "8.6.2",
    "changes": {
      "de": [
        "Backgammon Zug-Übersicht & Brett-Markierung: Zeigt auch online die einzelnen Teilschritte des letzten Zugs (z. B. 8→4, 4→2 inkl. Schlag/Rauswürfeln) und hebt Start- und Zielfelder auf dem Brett hervor.",
        "TURN-Statusanzeige reagiert jetzt sofort auf Sprachwechsel (DE/EN/PD)."
      ],
      "en": [
        "Backgammon move breakdown & board highlights: shows individual sub-steps of the latest turn online (e.g. 8→4, 4→2 including hits/bear-offs) and highlights start/target points on the board.",
        "TURN status badge now updates immediately when switching languages (DE/EN/PD)."
      ],
      "pd": [
        "Backgammon Toog-Översicht & Brett-Markeren: Wiest ok online de enkelten Schreed vun’n lesten Toog (t. B. 8→4, 4→2 mit Slag/Ruutwörpeln) un markeert Start- un Teelfeller op’t Brett.",
        "TURN-Statuswieser reageert nu glieks op Spraakwessel (DE/EN/PD)."
      ]
    }
  },
  {
    "version": "8.6.1",
    "changes": {
      "de": [
        "TURN-Statusanzeige & Route-Erkennung: Auf der Startseite und in Online-Lobbys wird jetzt angezeigt, ob TURN-Relay bereit/aktiv ist oder Direktverbindung (STUN) bzw. Fallback-STUN genutzt wird."
      ],
      "en": [
        "TURN status indicator & route readout: shows on the home screen and online lobbies whether TURN relay is ready/active or direct (STUN) / fallback STUN is used."
      ],
      "pd": [
        "TURN-Statuswieser & Route: Op de Startsteed un in Online-Lobbies is nu to sehn, of TURN-Relay aktiv is oder Direkt (STUN) / Fallback STUN bruukt warrt."
      ]
    }
  },
  {
    "version": "8.6.0",
    "changes": {
      "de": [
        "Online-Spiele – optionaler TURN-Worker-Abruf: In ice-config.js lässt sich jetzt eine Worker-URL (window.PARTYGAMES_TURN_ENDPOINT) für kurzlebige TURN-Zugangsdaten hinterlegen. Die App lädt die Server erst bei Bedarf im Online-Modus mit TTL-Cache und fällt bei Fehlern still auf STUN/statische Einträge zurück."
      ],
      "en": [
        "Online games — optional TURN worker fetch: ice-config.js now supports window.PARTYGAMES_TURN_ENDPOINT for short-lived TURN credentials, fetched on demand when opening online play with TTL caching and silent fallback."
      ],
      "pd": [
        "Online-Spölen – optionalen TURN-Worker-Afroop: In ice-config.js kann nu en Worker-URL (window.PARTYGAMES_TURN_ENDPOINT) för kortlevige TURN-Daten indragen warrn."
      ]
    }
  },
  {
    "version": "8.5.9",
    "changes": {
      "de": [
        "Kniffeln-KI: Fertige Kombinationen (Full House, Straßen, Kniffel) werden nicht mehr in Chance oder Dreierpasch verschenkt; die Stufe „Normal“ verwirft sie nicht mehr zufällig."
      ],
      "en": [
        "Yahtzee AI: made combinations (full house, straights, Yahtzee) are no longer wasted in Chance or three of a kind, and the “normal” level no longer discards them at random."
      ],
      "pd": [
        "Kniffel-KI: Fardige Kombinatschonen warrt nich mehr in Chance oder Dreerpasch verschenkt."
      ]
    }
  },
  {
    "version": "8.5.8",
    "changes": {
      "de": [
        "Netzwerkdiagnose: Der Relay-Hinweis unterscheidet jetzt zwischen völlig fehlgeschlagenen Verbindungen und Netzen, in denen nur manche Direktverbindungen funktionieren."
      ],
      "en": [
        "Network diagnostics: the relay hint now distinguishes between completely failed connections and networks where only some direct connections work."
      ],
      "pd": [
        "Nettwarkdiagnose: De Relay-Henwies unnerscheedt nu twüschen all fehlslagen Verbinnen un Nettwarken, wo blots en poor Direktverbinnen gaht."
      ]
    }
  },
  {
    "version": "8.5.7",
    "changes": {
      "de": [
        "Online-Raumsuche: Wenn Räume gefunden, aber nicht verbindbar sind, erscheint jetzt ein Hinweis auf Netzwerk bzw. TURN-Konfiguration."
      ],
      "en": [
        "Online room scan: when rooms are found but cannot connect, a hint about the network or TURN configuration is shown."
      ],
      "pd": [
        "Online-Ruumsook: Wenn Rüüm funnen man nich to verbinnen sünd, kummt een Henwies up Nettwark oder TURN."
      ]
    }
  },
  {
    "version": "8.5.6",
    "changes": {
      "de": [
        "Online-Spiele: Defekte PeerJS-TURN-Server entfernt (DNS-Fehler 701), optionale Datei ice-config.js für eigene TURN-Server ergänzt, Netzwerkdiagnose zeigt jetzt Hinweise wie „kein TURN konfiguriert“."
      ],
      "en": [
        "Online games: removed the discontinued PeerJS TURN servers (DNS error 701), added optional ice-config.js for your own TURN servers, and extended network diagnostics with hints such as “no TURN configured”."
      ],
      "pd": [
        "Online-Spölen: Kaputte PeerJS-TURN-Servers wegmaakt, optionale ice-config.js för egen TURN-Servers dorto, Nettwarkdiagnose wiest nu Henwiesen."
      ]
    }
  },
  {
    "version": "8.5.5",
    "changes": {
      "de": [
        "Tutorials geprüft: unlösbare oder taktisch fehlerhafte Lektionen in Schach (Fesselung, Dame-Doppelangriff, Bauerngabel, Verteidiger ablenken, Turm auf der 7., Läuferangriff, Abzugsschach, Läufer-Lektion) und Backgammon (Zugzwang, Endspurt, Absicherung) korrigiert; Test für Tutorial-Inhalte ergänzt."
      ],
      "en": [
        "Tutorials verified: fixed unsolvable or tactically flawed lessons in chess (pin, queen fork, pawn fork, removing the defender, rook on the 7th, bishop attack, discovered check, bishop lesson) and backgammon (forced die, final race, covering); added a tutorial content test."
      ],
      "pd": [
        "Tutorials prööft: unlösbore oder taktisch verkehrte Lektschoonen in Schach un Backgammon verbetert; Test för Tutorial-Inhalt dorto."
      ]
    }
  },
  {
    "version": "8.5.4",
    "changes": {
      "de": [
        "Kniffeln: verwaiste Schüttel-Handler entfernt; neue Regel-, UI- und Release-Regressionstests."
      ],
      "en": [
        "Yahtzee: removed orphaned shake handlers; added rule, UI and release regression tests."
      ],
      "pd": [
        "Kniffeln: övrig Schüddel-Handler wegmaakt; nee Regel-, UI- un Release-Testen."
      ]
    }
  },
  {
    "version": "8.5.3",
    "changes": {
      "de": [
        "Backgammon-Lernmenü: Schriftkontrast im Dunkelmodus korrigiert."
      ],
      "en": [
        "Backgammon learning menu: fixed text contrast in dark mode."
      ],
      "pd": [
        "Backgammon-Lehrmenü: Schrift in’n düüsteren Modus beter leesbor maakt."
      ]
    }
  },
  {
    "version": "8.5.2",
    "changes": {
      "de": [
        "Backgammon: Bar-Einstieg und Würfelpflicht korrigiert, regulären Eröffnungswurf und Crawford-Regel ergänzt."
      ],
      "en": [
        "Backgammon: Fixed bar entry and compulsory dice, and added the standard opening roll and Crawford rule."
      ],
      "pd": [
        "Backgammon: Bar-Instieg un Wörpelplicht verbetert, eersten Worp un Crawford-Regel inboot."
      ]
    }
  },
  {
    "version": "8.5.1",
    "changes": {
      "de": [
        "Backgammon – Teilzug-Prüfung über maxLen−1 & Höherer-Würfel-Regel: Ein Teilzug (von, Würfel) ist jetzt legal, wenn er für sich möglich ist und danach noch maxLen−1 Würfel gespielt werden können (nicht nur anhand des ersten Zugs zusammengefasster Zugfolgen). Bei Nicht-Pasch mit nur einem spielbaren Würfel muss der höhere gespielt werden, falls möglich."
      ],
      "en": [
        "Backgammon — Partial-step check via maxLen−1 & higher-die rule: A partial step (from, die) is now valid when playable on its own and followed by at least maxLen−1 remaining dice, plus enforcing the higher die when only one die can be played on a non-double."
      ],
      "pd": [
        "Backgammon – Deeltoog-Prööv över maxLen−1 & högeren Wörpel: En Deeltoog is verlöövt, wenn he geiht un dorna noch maxLen−1 Wörpels spöölt warrn köönt."
      ]
    }
  },
  {
    "version": "8.5.0",
    "changes": {
      "de": [
        "Backgammon – konkreter Grund direkt im Hinweisbanner: Wenn ein Klick nicht zieht, zeigt die Hinweisleiste jetzt direkt den genauen Grund (Bar zuerst einspielen, Zielfeld blockiert/außerhalb, kein eigener Stein oder Zugpflicht/maximale Würfelzahl)."
      ],
      "en": [
        "Backgammon — Concrete reason shown in notice banner: Tapping a non-movable spot now explains why directly (enter from bar first, target blocked/out of range, no own checker, or forced play / max dice)."
      ],
      "pd": [
        "Backgammon – konkreten Grund direktemang in de Henwieslist: Wenn en Toog nich geiht, wiest de Meldung direktemang, worüm."
      ]
    }
  },
  {
    "version": "8.4.9",
    "changes": {
      "de": [
        "Backgammon – Brett-Snapshot bei blockierten Klicks & klarer Hinweis: „🩺 BG-Diagnose“ protokolliert jetzt bei jedem blockierten Klick auch den exakten Brett-Stand zum Nachstellen, und ein Tipp auf ein aktuell nicht erlaubtes Feld zeigt einen kurzen Hinweis (u. a. wegen Pflicht zur maximalen Würfelzahl)."
      ],
      "en": [
        "Backgammon — Board snapshot on blocked taps & clear hint: “🩺 BG Diagnostics” now includes the exact board snapshot on blocked clicks, and tapping a non-movable point shows a concise hint (such as the maximum-dice rule)."
      ],
      "pd": [
        "Backgammon – Brett-Stand bi blockeerte Klicks & klaren Henwies: „🩺 BG-Diagnose“ schrifft nu ok den Brett-Stand mit un wiest bi en sperrt Feld kort Bescheed."
      ]
    }
  },
  {
    "version": "8.4.8",
    "changes": {
      "de": [
        "Backgammon – alle Bar-Einstiegsoptionen sofort markieren: Bei einem Stein auf der Bar werden jetzt alle gültigen Eintrittsfelder für beide Würfel (unabhängig von der Reihenfolge der Würfel) direkt hervorgehoben und anspielbar."
      ],
      "en": [
        "Backgammon — Highlight all Bar entry options upfront: When a checker is on the bar, valid entry points for both dice are now highlighted and clickable right away regardless of die order."
      ],
      "pd": [
        "Backgammon – all Bar-Instigsfeller direktemang markeren: Wenn een Steen up de Bar liggt, warrt nu all mööglichen Instigsfeller för beide Wörpels sofort gröön markeert."
      ]
    }
  },
  {
    "version": "8.4.7",
    "changes": {
      "de": [
        "Backgammon-Statistik auf Stufe 7 erweitert: Erfasst, exportiert, importiert und zeigt Partien gegen KI Stufe 7 (Großmeister) in der Statistik-Tabelle und CSV-Historie mit an."
      ],
      "en": [
        "Backgammon statistics extended to Level 7: Tracks, exports, imports, and displays matches against AI Level 7 (Grandmaster) in the stats breakdown and CSV."
      ],
      "pd": [
        "Backgammon-Statistik up Stufe 7 utboot: Tellt, sekert, laadt un wiest Spölen gegen KI Stufe 7 (Grootmeester) in de Statistik mit."
      ]
    }
  },
  {
    "version": "8.4.6",
    "changes": {
      "de": [
        "Plattdeutsche Texte in der Oberfläche und im Versionsverlauf korrigiert."
      ],
      "en": [
        "Corrected Low German texts in the interface and release history."
      ],
      "pd": [
        "Plattdüütsche Texten in’t Menü un in de Versionsgeschicht verbetert."
      ]
    }
  },
  {
    "version": "8.4.5",
    "changes": {
      "de": [
        "Backgammon: Stufe 7 erhält bis zu 300 ms für die Endspielanalyse."
      ],
      "en": [
        "Backgammon: Level 7 gets up to 300 ms for endgame analysis."
      ],
      "pd": [
        "Backgammon: Stufe 7 kriggt bet to 300 ms för de Endspööl-Analyse."
      ]
    }
  },
  {
    "version": "8.4.4",
    "changes": {
      "de": [
        "Backgammon: Stufe 7 berücksichtigt Gammons in kontaktlosen Auswürfelrennen."
      ],
      "en": [
        "Backgammon: Level 7 considers gammons in contact-free bear-off races."
      ],
      "pd": [
        "Backgammon: Stufe 7 reekt Gammons in kontaktlose Utwörpelrennen mit."
      ]
    }
  },
  {
    "version": "8.4.3",
    "changes": {
      "de": [
        "Backgammon: Stufe 6 heißt Experte; Stufe 7 (Großmeister) berechnet kleine Auswürfel-Endspiele exakt. Meiern und Perudo lassen sich wieder öffnen."
      ],
      "en": [
        "Backgammon: Level 6 is Expert; level 7 (Grandmaster) solves small bear-off endgames exactly. Mia and Perudo open again."
      ],
      "pd": [
        "Backgammon: Stufe 6 heet Expert; Stufe 7 (Grootmeester) reekt lütte Utwörpel-Endspölen exakt ut. Meiern un Perudo gaht wedder op."
      ]
    }
  },
  {
    "version": "8.4.2",
    "changes": {
      "de": [
        "Bugfix für Würfelspiele (Meiern, Kniffeln, Perudo): Fehlerhafte Klammerung beim Entfernen von „Schütteln zum Würfeln“ behoben, sodass alle Würfelspiele wieder sauber initialisieren.",
        "Zusammenfassung 8.0.0–8.4.2: Lokale Match-Statistik (inkl. PR/Elo & CSV/JSON-Sicherung), einheitliche Setup-Köpfe („Auf einem Gerät spielen“) + Statistik-Modale, einheitliche Gewinnanimation mit Krone, geschärfte Backgammon-KI (Stufe 5 & 6), „🩺 BG-Diagnose“, hervorgehobene Bar-Einstiegsfelder, dezentere Symbole (▤ / ↻ / ⤓) und globale Fehlerdiagnose.",
        "Globale Fehlerdiagnose (window.PartygamesGlobalDiag + Modal) ergänzt, um JS- und Promise-Fehler mit Version, Screen und Stacktrace schnell zu erfassen."
      ],
      "en": [
        "Dice games fix (Mia, Yahtzee, Perudo): Fixed parenthesis balance after removing shake-to-roll so all dice games initialize cleanly.",
        "Summary 8.0.0–8.4.2: Local match statistics (with PR/Elo & CSV/JSON backup), unified “Play on one device” setup headers & stats modals, unified crown celebration, tuned Backgammon AI (levels 5 & 6), “🩺 BG Diagnostics”, highlighted bar entry points, subtler icons (▤ / ↻ / ⤓), and global error diagnostics.",
        "Added global error diagnostics (window.PartygamesGlobalDiag + modal) to capture JS and promise errors with version, screen, and stack trace."
      ],
      "pd": [
        "Bugfix för Wörpelspölen (Meiern, Kniffeln, Perudo): Klammern bi’t Utboon vun’t Schüddeln wedder in Ordnung brocht.",
        "Tosamenfaten 8.0.0–8.4.2: Statistik, eenheitliche Setup-Köpfe, Winner-Kroon, betere Backgammon-KI, BG-Diagnose, Bar-Instigsfeller, dezentere Symbole (▤ / ↻ / ⤓) un globale Fehlerdiagnose.",
        "Globale Fehlerdiagnose inboot, dormit een JS- un Promise-Fehler gau finnen kann."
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
