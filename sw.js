// Add future releases at the top; keep previous entries for users who skip versions.
const RELEASE_HISTORY=[
  {
    "version": "7.5.3",
    "changes": {
      "de": [
        "Schritt 1 der Bereinigung: Statischen Alt-Changelog-Ballast aus index.html entfernt und verbliebene Englisch-Einträge in i18n/en.json ausgelagert.",
        "index.html weiter verschlankt und auf Version 7.5.3 für den Test-Release angehoben."
      ],
      "en": [
        "Cleanup step 1: removed legacy static changelog markup from index.html and moved remaining English dictionary entries into i18n/en.json.",
        "Slimmed index.html further and bumped version to 7.5.3 for testing."
      ],
      "pd": [
        "Tritt 1 vun’t Uprömen: Olen statischen Changelog-Ballast ut index.html rutnahmen un restliche engelsche Indrääg in i18n/en.json utlagert.",
        "index.html wieder slanker maakt un up Version 7.5.3 för den Test-Release sett."
      ]
    }
  },
  {
    "version": "7.5.2",
    "changes": {
      "de": [
        "Sprachumschaltung (EN / PD) korrigiert: Wörterbücher werden vor dem Lokalisieren sauber nachgeladen, während index.html schlank bleibt.",
        "Versionsnummer auf 7.5.2 erhöht, damit der Updater das Update zuverlässig erkennt."
      ],
      "en": [
        "Fixed language switching (EN / PD): dictionaries load before localization runs while keeping index.html slim.",
        "Bumped version to 7.5.2 so the updater detects the new release."
      ],
      "pd": [
        "Spraakwessel (EN / PD) utbessert: Wöörböker warrt vör dat Lokalisieren sauber naalaadt, wiel index.html slank blifft.",
        "Versionsnummer up 7.5.2 sett, dormit de Updater dat Update säker erkennt."
      ]
    }
  },
  {
    "version": "7.5.0",
    "changes": {
      "de": [
        "Stufe 1: Secret-Hitler-Spielbretter als externe Bilddateien unter ./assets/ ausgelagert (-370 KB in index.html) und in den Service-Worker-Shell-Cache aufgenommen.",
        "Stufe 2: Doppelte Changelog-Log-Templates aus index.html entfernt (-85 KB) und „Was ist neu?“ zentral aus dem Release-Verlauf aufgebaut."
      ],
      "en": [
        "Stage 1: Externalized Secret Hitler board artwork to ./assets/ (-370 KB in index.html) and included assets in the service worker shell cache.",
        "Stage 2: Removed duplicate changelog templates from index.html (-85 KB) and rendered “What's new?” centrally from release history."
      ],
      "pd": [
        "Stufe 1: Secret-Hitler-Spölbretter as externe Bilddateien ünnen ./assets/ utlagert (-370 KB in index.html) un in den Service-Worker-Shell-Cache upnahmen.",
        "Stufe 2: Dubbelte Changelog-Log-Templates ut index.html rutnahmen (-85 KB) un „Wat is nee?“ zentral ut den Release-Verloop upbuut."
      ]
    }
  },
  {
    "version": "7.4.3",
    "changes": {
      "de": [
        "Release 7.4.3 bereitgestellt: Sprachumschaltung (DE / EN / PD) mit intakten Wörterbüchern und window.setLanguage gesichert.",
        "Wörtliche </script>-Sequenzen in Wörterbuch-Strings maskiert, Tag-Gleichgewicht (30/30) hergestellt und Zeitstempel auf lokale Zeit (2026-12-06 10:59 CET) gesetzt."
      ],
      "en": [
        "Published release 7.4.3: secured language switching (DE / EN / PD) with intact dictionaries and window.setLanguage.",
        "Escaped literal </script> sequences in dictionary strings, restored 30/30 tag balance, and set archive timestamps to local time (2026-12-06 10:59 CET)."
      ],
      "pd": [
        "Release 7.4.3 klor maakt: Spraakwessel (DE / EN / PD) mit heile Wöörböker un window.setLanguage sekert.",
        "Wöörtliche </script>-Sequenzen in Wöörbook-Strings maskiert, 30/30-Gliekgewicht wedderherstellt un Tietstempel up lokale Tied (2026-12-06 10:59 CET) sett."
      ]
    }
  },
  {
    "version": "7.3.5",
    "changes": {
      "de": [
        "Manifest, README und Update-Hilfsseite (update.html) auf acht Partyspiele inklusive Pokern und Plattdeutsch-Unterstützung aktualisiert.",
        "DOM-Rendering in Schwimmen optimiert, CSS-Patch-Blöcke und Kommentare bereinigt sowie release_check.py erweitert."
      ],
      "en": [
        "Updated manifest, README, and update repair page (update.html) to cover all eight party games including Poker and Low German language support.",
        "Optimized DOM rendering in Thirty-One, cleaned up CSS patch blocks and comments, and extended release_check.py."
      ],
      "pd": [
        "Manifest, README un Update-Hülpsiet (update.html) up acht Partyspiele inklusive Pokern un Plattdüütsch-Ünnerstütten aktualisiert.",
        "DOM-Rendering in Swemmen optimiert, CSS-Patch-Blöcke un Kommentare bereinigt sowie release_check.py erweitert."
      ]
    }
  },
  {
    "version": "7.3.4",
    "changes": {
      "de": ["Update-Prüfung korrigiert: Ein bereits wartender neuer Service Worker wird erkannt, statt SERVER_WORKER_MISMATCH zu melden."],
      "en": ["Fixed the update check: an already waiting new service worker is detected instead of reporting SERVER_WORKER_MISMATCH."],
      "pd": ["Update-Prööv utbessert: Een al wachtenden nee Service Worker warrt erkennt, statt SERVER_WORKER_MISMATCH to melden."]
    }
  },
  {
    "version": "7.3.3",
    "changes": {
      "de": ["Plattdeutsch (Emsland) für Menüs, Spielregeln, Dialoge und Meldungen flächendeckend ergänzt; wortbasierter Fallback statt Teilstring-Ersetzung."],
      "en": ["Added Low German (Emsland) across menus, game rules, dialogs and messages; word-based fallback replaces substring replacement."],
      "pd": ["Plattdüütsch (Emsland) för Menüs, Spölregeln, Dialoge un Meldungen överall dorto kamen; woortbasierten Fallback statt Deelstring-Ersetten."]
    }
  },
  {
    "version": "7.3.2",
    "changes": {
      "de": [
        "Release-Version 7.3.2 bereitgestellt: breitere Haselünner/Emsländer Platt-Übersetzung in Regeln, Menüs und Changelogs sowie saubere Versionsnummer für das Update-Modul."
      ],
      "en": [
        "Published release version 7.3.2: broader Emsland/Haselünne Low German wording across rules, menus, and changelogs plus clean version numbering for the update module."
      ],
      "pd": [
        "Release-Version 7.3.2 klor maakt: noch mehr Haselünner un Emslänner Platt in Spölregeln, Menüs un Changelogs samt saubere Versionsnummer för dat Update-Modul."
      ]
    }
  },
  {
    "version": "7.3.1",
    "changes": {
      "de": [
        "Saubere Release-Version 7.3.1 für das Update-Modul bereitgestellt (nach 7.3.0-Plattdeutsch-Integration)."
      ],
      "en": [
        "Published clean release version 7.3.1 for the update module (following the 7.3.0 Low German release)."
      ],
      "pd": [
        "Saubere Release-Version 7.3.1 för das Update-Modul bereitgestellt (na 7.3.0-Plattdeutsch-Integration)."
      ]
    }
  },
  {
    "version": "7.3.0",
    "changes": {
      "de": [
        "Neuer Sprachschlüssel „PD“ (Plattdeutsch · Emsland / Haselünne): Menüs, Spielablauf, Spielregeln und Änderungsverlauf komplett auf Plattdeutsch umschaltbar."
      ],
      "en": [
        "New language option “PD” (Low German · Emsland / Haselünne): menus, gameplay, rules, and version history can now be switched to Low German."
      ],
      "pd": [
        "Neuer Sprachschlüssel „PD“ (Plattdeutsch · Emsland / Haselünne): Menüs, Spölafloop, Spölregeln un Änderungsverlauf komplett up Plattdeutsch umschaltbar."
      ]
    }
  },
  {
    "version": "7.2.7",
    "changes": {
      "de": [
        "Doppelten HTML-Block mit Spielregeln, Changelog und Netzwerkdiagnose entfernt.",
        "Unmaskierte </script>-Zeichenfolge im Changelog-Skript maskiert und fehlendes schließendes Skript-Tag ergänzt."
      ],
      "en": [
        "Removed a duplicated HTML block containing game rules, changelog, and network diagnostics.",
        "Escaped an unescaped </script> sequence in the changelog script and restored the missing closing script tag."
      ],
      "pd": [
        "Doppelten HTML-Block mit Spölregeln, Changelog un Nettwarkdiagnose entfernt.",
        "Unmaskierte </script>-Zeichenfolge im Changelog-Skript maskiert un fehlendes schließendes Skript-Dag ergänzt."
      ]
    }
  },
  {
    "version": "7.2.5",
    "changes": {
      "de": [
        "Überschüssige </script>-Tags in index.html entfernt, sodass Öffnungs- und Schließ-Tags exakt ausgeglichen sind."
      ],
      "en": [
        "Removed extra </script> tags in index.html so opening and closing script tags match 1:1."
      ],
      "pd": [
        "Überschüssige </script>-Tags in index.html entfernt, sodass Öffnungs- un Schließ-Tags exakt ausgeglichen sünd."
      ]
    }
  },
  {
    "version": "7.2.4",
    "changes": {
      "de": [
        "Vorzeitiges Schließen des HTML-Parsers durch </script> in Vorlagen-Texten entschärft und release_check.py ergänzt."
      ],
      "en": [
        "Escaped </script> in templates to avoid premature HTML parser closing and added release_check.py."
      ],
      "pd": [
        "Vorzeitiges Tomaken des HTML-Parsers durch </script> in Vorlagen-Texten entschärft un release_check.py ergänzt."
      ]
    }
  },
  {
    "version": "7.2.3",
    "changes": {
      "de": [
        "Versehentlich doppelt angehängte Modul-/Skriptblöcke am Ende von index.html entfernt (~1,09 MB gespart) und alle Skripte geprüft."
      ],
      "en": [
        "Removed accidentally duplicated module/script blocks at the end of index.html (~1.09 MB saved) and verified all scripts."
      ],
      "pd": [
        "Versehentlich doppelt angehängte Modul-/Skriptblöcke am Ende van index.html entfernt (~1,09 MB gespart) un all Skripte geprüft."
      ]
    }
  },
  {
    "version": "7.2.2",
    "changes": {
      "de": [
        "Kniffeln und Pokern: Die doppelte gelbe Infozeile unter „Online mit Freunden“ wurde entfernt."
      ],
      "en": [
        "Yahtzee and Poker: Removed the duplicate yellow status line under “Online with friends”."
      ],
      "pd": [
        "Kniffeln un Pokern: Die doppelte gelbe Infozeile ünnen „Online mit Freunden“ is entfernt."
      ]
    }
  },
  {
    "version": "7.2.1",
    "changes": {
      "de": [
        "Schwimmen, Kniffeln und Pokern: „Räume (1–4)“ und „Code eingeben“ bleiben einzeilig ohne Umbruch.",
        "Schwimmen: Die Infozeile „0 von 4 Räumen aktiv.“ unter „Online mit Freunden“ wird jetzt ebenfalls angezeigt und aktualisiert."
      ],
      "en": [
        "Thirty-One, Yahtzee, and Poker: “Rooms (1–4)” and “Enter code” stay on a single line without wrapping.",
        "Thirty-One: Added and updated the “0 of 4 rooms active.” summary line under “Online with friends”."
      ],
      "pd": [
        "Swemmen, Kniffeln un Pokern: „Rüüm (1–4)“ un „Code eingeben“ bleiben einzeilig ohne Umbruch.",
        "Swemmen: Die Infozeile „0 van 4 Räumen aktiv.“ ünnen „Online mit Freunden“ warrt jetzt ebenfalls angezeigt un aktualisiert."
      ]
    }
  },
  {
    "version": "7.2.0",
    "changes": {
      "de": [
        "Schwimmen: Raumzeilen und Statusmeldungen in der Online-Lobby („Raum 1“, „Kein aktiver Raum gefunden“, „Spieler · Beitreten“) an Kniffeln und Pokern angeglichen.",
        "Pokern (Online): Gemeinsamen PeerJS-/ICE-/Diagnose-Stack sowie Transport-Watchdog (watchTransportFailure) konsolidiert, sodass alle drei Online-Spiele denselben Netzwerkpfad nutzen."
      ],
      "en": [
        "Thirty-One: Aligned room rows and status labels in the online lobby (“Room 1”, “No active room found”, “players · Join”) with Yahtzee and Poker.",
        "Poker (Online): Consolidated shared PeerJS/ICE/diagnostics stack and transport watchdog (watchTransportFailure) so all three online games share the same network path."
      ],
      "pd": [
        "Swemmen: Raumzeilen un Statusmeldungen in der Online-Lobby („Ruum 1“, „Keen aktiver Ruum gefunden“, „Speler · Beitreten“) an Kniffeln un Pokern angeglichen.",
        "Pokern (Online): Gemeinsamen PeerJS-/ICE-/Diagnose-Stack sowie Transport-Watchdog (watchTransportFailure) konsolidiert, sodass all drei Online-Spölen denselben Netzwerkpfad nutzen."
      ]
    }
  },
  {
    "version": "7.1.10",
    "changes": {
      "de": [
        "Pokern (Online): Siegesanimation beim Spielende auch auf dem Host bei Gast-Aktionen ausgelöst und das Tisch-Journal beim Verlassen/Zurücksetzen sauber geleert."
      ],
      "en": [
        "Poker (Online): Triggered game-over celebration on the host after guest actions too and cleared the table log cleanly on reset."
      ],
      "pd": [
        "Pokern (Online): Siegesanimation beim Spielende auch up dem Host bi Gast-Aktionen ausgelöst un das Tisch-Journal beim Verlassen/Zurücksetzen sauber geleert."
      ]
    }
  },
  {
    "version": "7.1.9",
    "changes": {
      "de": [
        "Pokern (KI-Duell): Die Buttons „Revanche“, „Abbrechen“ und „Auto-Mode“ erscheinen erst dann, wenn man komplett ausgeschieden ist und nur noch KI-Gegner im Rennen sind – nicht schon beim einfachen Folden in einer Hand."
      ],
      "en": [
        "Poker (AI duel): Show Rematch, Abort, and Auto-Mode buttons only once the human player is completely eliminated and AI opponents remain in the match — not on a single-hand fold."
      ],
      "pd": [
        "Pokern (KI-Duell): Die Knöpp „Revanche“, „Afbreken“ un „Auto-Mode“ erscheinen erst dorna, wenn man komplett utscheeden is un nur noch KI-Gegner im Rennen sünd – nich al beim einfachen Folden in eene Hand."
      ]
    }
  },
  {
    "version": "7.1.8",
    "changes": {
      "de": [
        "Schwimmen: Im Button „Auf einem Gerät“ wird wieder das Kartensymbol statt des Chip-Stapels angezeigt.",
        "Pokern: Im Button „Auf einem Gerät“ wird nun der Chip-Stapel statt des Kartensymbols angezeigt."
      ],
      "en": [
        "Thirty-One: Restored the playing card icon on the “On one device” button instead of the chip stack.",
        "Poker: Displayed the poker chip stack on the “On one device” button instead of the playing card."
      ],
      "pd": [
        "Swemmen: Im Knopp „Up eenen Gerät“ warrt wieder das Kartensymbol statt des Chip-Stapels angezeigt.",
        "Pokern: Im Knopp „Up eenen Gerät“ warrt nun der Chip-Stapel statt des Kartensymbols angezeigt."
      ]
    }
  },
  {
    "version": "7.1.7",
    "changes": {
      "de": [
        "Pokern: Auch im Menü-Button „Auf einem Gerät“ wird nun der gestapelte Pokerchip statt des alten Kartensymbols angezeigt."
      ],
      "en": [
        "Poker: Also updated the “On one device” menu button icon from a playing card to a stacked poker chip."
      ],
      "pd": [
        "Pokern: Auch im Menü-Knopp „Up eenen Gerät“ warrt nun der gestapelte Pokerchip statt des alten Kartensymbols angezeigt."
      ]
    }
  },
  {
    "version": "7.1.6",
    "changes": {
      "de": [
        "Pokern (KI-Duell): Die Buttons „Revanche“, „Abbrechen“ und „Auto-Mode / Auto: AN“ stehen jetzt fest oberhalb des Kartentisches, damit sie im Auto-Mode nicht mehr durch wechselnde Showdown- oder Aktionshöhen springen."
      ],
      "en": [
        "Poker (AI duel): Placed Rematch, Abort, and Auto-Mode / Auto: ON buttons in a fixed bar above the table felt so they stay stationary during fast Auto-Mode rounds."
      ],
      "pd": [
        "Pokern (KI-Duell): Die Knöpp „Revanche“, „Afbreken“ un „Auto-Mode / Auto: AN“ stehen jetzt fest oberhalb des Kartentisches, damit se im Auto-Mode nich mehr durch wechselnde Showdown- oder Aktionshöhen springen."
      ]
    }
  },
  {
    "version": "7.1.5",
    "changes": {
      "de": [
        "Pokern: Piktogramm im Hauptmenü auf einen Stapel Pokerchips umgestellt.",
        "Pokern (KI-Duell): Revanche, Abbrechen und Auto-Mode (schneller automatischer Durchlauf bis Spielende) ergänzt.",
        "Pokern (KI): Drei KI-Stärken (Normal, Stark, Profi) eingeführt und individuell pro Spielerplatz wählbar gemacht."
      ],
      "en": [
        "Poker: Updated the main menu icon to a stack of poker chips.",
        "Poker (AI duel): Added Rematch, Abort, and Auto-Mode (fast automatic run to match end).",
        "Poker (AI): Added three AI levels (Normal, Strong, Pro) configurable individually per AI seat."
      ],
      "pd": [
        "Pokern: Piktogramm im Hööftmenü up eenen Stapel Pokerchips umgestellt.",
        "Pokern (KI-Duell): Revanche, Afbreken un Auto-Mode (schneller automatischer Durchlauf bis Spielende) ergänzt.",
        "Pokern (KI): Drei KI-Stärken (Normal, Stark, Profi) eingeführt un individuell pro Spielerplatz wählbar gemacht."
      ]
    }
  },
  {
    "version": "7.1.4",
    "changes": {
      "de": [
        "Pokern (Showdown): Aufgedeckte Karten der Mitspieler noch größer in den Spielerfeldern dargestellt.",
        "Pokern (Spielende): Komplette Siegesanimation mit Strahlenkranz, Kartensymbolen, Konfetti und Siegesfanfare aus den übrigen Spielen übernommen."
      ],
      "en": [
        "Poker (Showdown): Displayed revealed opponent hole cards even larger inside seat boxes.",
        "Poker (Game over): Integrated the full victory celebration with rays, suit emblems, confetti, and fanfare from the other games."
      ],
      "pd": [
        "Pokern (Showdown): Aufgedeckte Korten der Mitspieler noch größer in den Spielerfeldern dargestellt.",
        "Pokern (Spielende): Komplette Siegesanimation mit Strahlenkranz, Kartensymbolen, Konfetti un Siegesfanfare ut den übrigen Spölen übernommen."
      ]
    }
  },
  {
    "version": "7.1.3",
    "changes": {
      "de": [
        "Pokern: Spielerfelder zeigen Aktionen verständlich an (z. B. „mitgegangen“, „rausgegangen“, „erhöht auf“).",
        "Aufklappbares Tisch-Journal unterhalb des Tisches ergänzt, um den Ablauf der aktuellen Hand nachzuvollziehen."
      ],
      "en": [
        "Poker: Player boxes display clear action descriptions (e.g. “called”, “folded”, “raised to”).",
        "Added a collapsible table log below the table to follow the current hand."
      ],
      "pd": [
        "Pokern: Spielerfelder zeigen Aktionen verständlich an (z. B. „mitgegangen“, „rausgegangen“, „erhöht up“).",
        "Aufklappbares Tisch-Journal unterhalb des Tisches ergänzt, um den Ablauf der aktuellen Hand nachzuvollziehen."
      ]
    }
  },
  {
    "version": "7.1.2",
    "changes": {
      "de": [
        "Pokern: Verdeckte Gegnerkarten werden während laufender Setzrunden ausgeblendet und die Spielerboxen kompakter dargestellt, damit Gemeinschaftskarten, eigene Hand und Aktionsbuttons näher zusammenrücken.",
        "Pokern (Showdown): Zum Rundenende blenden die Karten der verbliebenen Mitspieler vergrößert mit Zoom-Animation ein und Gewinnerboxen werden hervorgehoben."
      ],
      "en": [
        "Poker: Face-down opponent cards are hidden during active betting rounds and player boxes are more compact so community cards, your hand, and action buttons fit closer together.",
        "Poker (Showdown): At round end, remaining opponents’ cards zoom in at a larger size and winning seats are highlighted."
      ],
      "pd": [
        "Pokern: Verdeckte Gegnerkarten warrt während laufender Setzrunden ausgeblendet un die Spielerboxen kompakter dargestellt, damit Gemeinschaftskarten, eigene Hand un Aktionsbuttons näher zusammenrücken.",
        "Pokern (Showdown): Zum Rundenende blenden die Korten der verbliebenen Mitspieler vergrößert mit Zoom-Animation een un Gewinnerboxen warrt hervorgehoben."
      ]
    }
  },
  {
    "version": "7.1.1",
    "changes": {
      "de": [
        "Pokern: „Nächste Hand geben“ funktioniert nun auch im Offline-Modus („Auf einem Gerät“) zuverlässig inklusive automatischer KI-Züge der neuen Hand.",
        "Pokern (gegen KI): Eigene Namen für KI-Gegner sowie zwei KI-Stärken („KI (normal)“ und „KI (stark)“) wählbar."
      ],
      "en": [
        "Poker: “Deal next hand” now works reliably in offline mode (“On one device”) including automatic AI turns in the next hand.",
        "Poker (vs AI): Custom names for AI opponents and two AI strengths (“AI (normal)” and “AI (strong)”) selectable."
      ],
      "pd": [
        "Pokern: „Nächste Hand geben“ funktioniert nun auch im Offline-Modus („Up eenen Gerät“) zuverlässig inklusive automatischer KI-Töög der neejen Hand.",
        "Pokern (gegen KI): Eigene Namen för KI-Gegner sowie zwei KI-Stärken („KI (normal)“ un „KI (stark)“) wählbar."
      ]
    }
  },
  {
    "version": "7.1.0",
    "changes": {
      "de": [
        "Pokern (Texas Hold’em): Neuer Offline-Modus „Auf einem Gerät“ für 2–8 Spieler – Spieler 1 ist ein Mensch, alle weiteren Plätze stehen automatisch auf KI (ohne Geräteweitergabe).",
        "Spieleranzahl (2–8), Blinds, Startchips und Blind-Erhöhung direkt in der lokalen Poker-Lobby wählbar."
      ],
      "en": [
        "Poker (Texas Hold’em): New offline mode “On one device” for 2–8 players — Player 1 is human, all remaining seats are automatically AI (no device passing).",
        "Player count (2–8), blinds, starting chips, and blind escalation selectable directly in the local Poker lobby."
      ],
      "pd": [
        "Pokern (Texas Hold’em): Neuer Offline-Modus „Up eenen Gerät“ för 2–8 Speler – Speler 1 is een Mensch, all weiteren Plätze stehen automatisch up KI (ohne Geräteweitergabe).",
        "Spieleranzahl (2–8), Blinds, Startchips un Blind-Erhöhung direkt in der lokalen Poker-Lobby wählbar."
      ]
    }
  },
  {
    "version": "7.0.6",
    "changes": {
      "de": [
        "Kniffeln: Gäste nehmen nach einem kurzen Verbindungsabbruch denselben Sitz und Spielstand wieder auf."
      ],
      "en": [
        "Yahtzee: Guests resume the same seat and game state after a short connection loss."
      ],
      "pd": [
        "Kniffeln: Gäste nehmen na eenen kurzen Verbindungsabbruch denselben Sitz un Spielstand wieder up."
      ]
    }
  },
  {
    "version": "7.0.5",
    "changes": {
      "de": [
        "Pokern: Unterbrochene Gastverbindungen können innerhalb von 45 Sekunden denselben Sitz wiederaufnehmen. Enthält die All-in-, PIN- und Pot-Korrekturen."
      ],
      "en": [
        "Poker: Guests can reclaim their seat within 45 seconds after a connection loss. Includes all-in, PIN, and pot fixes."
      ],
      "pd": [
        "Pokern: Unterbrochene Gastverbindungen können innerhalb van 45 Sekunden denselben Sitz wiederaufnehmen. Enthält die All-in-, PIN- un Pot-Korrekturen."
      ]
    }
  },
  {
    "version": "7.0.2",
    "changes": {
      "de": [
        "Pokern (Online): Sitzplatz-Indizes bleiben stabil, wenn ein Gast den Tisch während einer Partie verlässt; laufende Hände und Showdowns werden sauber fortgesetzt.",
        "Pokern: Englische Bildkarten-Indizes (J/Q statt B/D), 8 eindeutige Spielerfarben am Tisch sowie einheitliche Zugangscode-/Netzwerkdiagnose-Zeile wie in Schwimmen und Kniffeln.",
        "Manifest und README auf acht Partyspiele inklusive Pokern (Texas Hold’em) aktualisiert."
      ],
      "en": [
        "Poker (Online): seat indices remain stable when a guest leaves mid-game; active hands and showdowns continue cleanly.",
        "Poker: English court card indices (J/Q instead of B/D), 8 distinct table player colors, and unified access code / network diagnostics row matching Thirty-One and Yahtzee.",
        "Updated manifest and README to eight party games including Poker (Texas Hold’em)."
      ],
      "pd": [
        "Pokern (Online): Sitzplatz-Indizes bleiben stabil, wenn een Gast den Tisch während eene Partie verlässt; laufende Hände un Showdowns warrt sauber fortgesetzt.",
        "Pokern: Englische Bildkarten-Indizes (J/Q statt B/D), 8 eindeutige Spielerfarben an’n Disch sowie einheitliche Togangscode-/Nettwarkdiagnose-Riegel wie in Swemmen un Kniffeln.",
        "Manifest un README up acht Partyspiele inklusive Pokern (Texas Hold’em) aktualisiert."
      ]
    }
  },
  {
    "version": "7.0.1",
    "changes": {
      "de": [
        "Pokern: Handvorschau wiederverwenden, ungültige Setzbeträge abweisen und das Board nach den Blinds bei bereits ausgeglichenem All-in direkt aufdecken."
      ],
      "en": [
        "Poker: Reuse hand previews, reject invalid bet amounts, and run out the board after the blinds when all-in bets are already matched."
      ],
      "pd": [
        "Pokern: Handvorschau wiederverwenden, ungültige Setzbeträge abweisen un das Board na den Blinds bi bereits ausgeglichenem All-in direkt aufdecken."
      ]
    }
  },
  {
    "version": "7.0.0",
    "changes": {
      "de": [
        "Neues achtes Spiel: Pokern (Texas Hold’em No-Limit) im Online-Modus für 2–8 Spieler mit Blinds, Side-Pots, Split-Pot und vollständiger Handbewertung.",
        "Kartengrafik aus Schwimmen auf das vollständige 52er-Blatt (2 bis Ass) erweitert."
      ],
      "en": [
        "New 8th game: Poker (Texas Hold’em No-Limit) in online mode for 2–8 players with blinds, side pots, split pot, and full hand evaluation.",
        "Extended the card graphics from Thirty-One to the full 52-card deck (2 through Ace)."
      ],
      "pd": [
        "Neues achtes Spöl: Pokern (Texas Hold’em No-Limit) im Online-Modus för 2–8 Speler mit Blinds, Side-Pots, Split-Pot un vollständiger Handbewertung.",
        "Kartengrafik ut Swemmen up das vollständige 52er-Blatt (2 bis Aas) erweitert."
      ]
    }
  },
  {
    "version": "6.9.5",
    "changes": {
      "de": [
        "Dark Mode: Schriften in den Spiel- und Aktionsbuttons aller Spiele im Hauptmenü deutlich lesbar gemacht."
      ],
      "en": [
        "Dark mode: made text on game and action buttons across all games in the main menu clearly visible."
      ],
      "pd": [
        "Dark Mode: Schriften in den Spöl- un Aktionsbuttons aller Spölen im Hööftmenü deutlich lesbar gemacht."
      ]
    }
  },
  {
    "version": "6.9.4",
    "changes": {
      "de": [
        "Kniffeln (Online): Hinweis „Bitte zuerst deinen Namen eingeben.“ direkt über dem Namensfeld wie bei Schwimmen platziert."
      ],
      "en": [
        "Yahtzee (Online): placed the “Please enter your name first.” notice directly above the name field like in Thirty-One."
      ],
      "pd": [
        "Kniffeln (Online): Hinweis „Bitte zuerst dienen Namen eingeben.“ direkt över dem Namensfeld wie bi Swemmen platziert."
      ]
    }
  },
  {
    "version": "6.9.3",
    "changes": {
      "de": [
        "Kniffeln (Online): Hinweis „Bitte zuerst deinen Namen eingeben.“ wird nun ebenfalls direkt im Online-Menü angezeigt.",
        "Online-Modi: Beispielname im Namensfeld entfernt."
      ],
      "en": [
        "Yahtzee (Online): now also displays the “Please enter your name first.” notice directly in the online menu.",
        "Online modes: removed example placeholder from the name input."
      ],
      "pd": [
        "Kniffeln (Online): Hinweis „Bitte zuerst dienen Namen eingeben.“ warrt nun ebenfalls direkt im Online-Menü angezeigt.",
        "Online-Modi: Beispielname im Namensfeld entfernt."
      ]
    }
  },
  {
    "version": "6.9.2",
    "changes": {
      "de": [
        "Online-Modi (Schwimmen & Kniffeln): Zugangscode-Feld verkürzt und „Netzwerkdiagnose“ daneben platziert.",
        "Online-Modi (Schwimmen & Kniffeln): Zufallsnamen entfernt, Name als Pflichtfeld gesetzt und gespeicherte Namen beibehalten."
      ],
      "en": [
        "Online modes (Thirty-One & Yahtzee): shortened access code field and placed “Network diagnostics” next to it.",
        "Online modes (Thirty-One & Yahtzee): removed random names, made name required, and kept saved names."
      ],
      "pd": [
        "Online-Modi (Swemmen & Kniffeln): Togangscode-Feld verkürzt un „Nettwarkdiagnose“ daneben platziert.",
        "Online-Modi (Swemmen & Kniffeln): Zufallsnamen entfernt, Name als Pflichtfeld gesetzt un gespeicherte Namen beibehalten."
      ]
    }
  },
  {
    "version": "6.9.1",
    "changes": {
      "de": [
        "Schwimmen: Handy-Piktogramm im Menü durch eine Spielkarte ersetzt."
      ],
      "en": [
        "Thirty-One: replaced the phone menu icon with a playing card."
      ],
      "pd": [
        "Swemmen: Handy-Piktogramm im Menü durch eene Spielkarte ersetzt."
      ]
    }
  },
  {
    "version": "6.9.0",
    "changes": {
      "de": [
        "Hauptmenü auf das Meiern-Design vereinheitlicht: einheitliche Schriftart, Formatierung und einzeilige Spielbeschreibungen für alle sieben Spiele.",
        "Schwimmen & Kniffeln: Online-Buttons auf identische Größe gebracht und redundanten Hinweis „Internet erforderlich“ entfernt."
      ],
      "en": [
        "Unified the main menu to match Mia’s design: consistent typography, layout, and one-line descriptions across all seven games.",
        "Thirty-One & Yahtzee: matched online button sizing and removed the redundant “internet required” note."
      ],
      "pd": [
        "Hööftmenü up das Meiern-Design vereinheitlicht: einheitliche Schriftart, Formatierung un einzeilige Spielbeschreibungen för all sieben Spölen.",
        "Swemmen & Kniffeln: Online-Knöpp up identische Größe gebracht un redundanten Hinweis „Internet erforderlich“ entfernt."
      ]
    }
  },
  {
    "version": "6.8.13",
    "changes": {
      "de": [
        "Service Worker: Optionale Dateien parallel laden und bei Cache-Lesefehlern auf das Netzwerk ausweichen."
      ],
      "en": [
        "Service worker: Load optional files concurrently and fall back to the network when cache reads fail."
      ],
      "pd": [
        "Service Worker: Optionale Dateien parallel laden un bi Cache-Lesefehlern up das Netzwerk ausweichen."
      ]
    }
  },
  {
    "version": "6.8.12",
    "changes": {
      "de": [
        "Kopfzeilen aller Spiele: „Spielregeln“ und „Zum Menü“ bleiben nun bei jedem Spiel rechts neben dem Titel in einer Zeile.",
        "Kompaktere Buttons und Abstände in den Spielmenüs, um das Scrollen nach unten deutlich zu reduzieren."
      ],
      "en": [
        "Game headers: “Rules” and “Main menu” now stay on a single row to the right of the title across all games.",
        "Slightly scaled down buttons and spacing in game menus to reduce downward scrolling."
      ],
      "pd": [
        "Kopfzeilen aller Spölen: „Spölregeln“ un „Zum Menü“ bleiben nun bi jedem Spöl rechts neben dem Titel in eene Riegel.",
        "Kompaktere Knöpp un Abstände in den Spielmenüs, um das Scrollen na ünnen deutlich zu reduzieren."
      ]
    }
  },
  {
    "version": "6.8.11",
    "changes": {
      "de": [
        "Kniffeln (Spiel einrichten): Hinweistexte unter den Optionen auf das Wesentliche gekürzt und den letzten Absatz entfernt (Details stehen weiterhin in den Spielregeln)."
      ],
      "en": [
        "Yahtzee (Setup): condensed the option hints to the essentials and removed the final paragraph (full details remain in the rules)."
      ],
      "pd": [
        "Kniffeln (Spöl einrichten): Hinweistexte ünnen den Optionen up das Wesentliche gekürzt un den letzten Absatz entfernt (Details stehen weiterhin in den Spölregeln)."
      ]
    }
  },
  {
    "version": "6.8.10",
    "changes": {
      "de": [
        "Hauptmenü: Auswahlbuttons bei Schwimmen und Kniffeln vereinheitlicht („Auf einem Gerät“ mit einheitlichem Untertitel sowie „Online mit Freunden“ mit weißem Weltkugel-Piktogramm)."
      ],
      "en": [
        "Main menu: unified mode buttons for Thirty-One and Yahtzee (“On one device” with shared subtitle and “Online with friends” with white globe icon)."
      ],
      "pd": [
        "Hööftmenü: Auswahlbuttons bi Swemmen un Kniffeln vereinheitlicht („Up eenen Gerät“ mit einheitlichem Untertitel sowie „Online mit Freunden“ mit weißem Weltkugel-Piktogramm)."
      ]
    }
  },
  {
    "version": "6.8.9",
    "changes": {
      "de": [
        "Schwimmen: Schriftart, Schriftgrößen und Beschriftungen (Name & Zugangscode) an Kniffeln angeglichen sowie den Hinweistext zwischen Name und Zugangscode im Online-Menü entfernt."
      ],
      "en": [
        "Thirty-One: aligned font family, sizes, and field labels (Name & Access code) with Yahtzee and removed the helper text between Name and Access code in the online menu."
      ],
      "pd": [
        "Swemmen: Schriftart, Schriftgrößen un Beschriftungen (Name & Togangscode) an Kniffeln angeglichen sowie den Hinweistext zwischen Name un Togangscode im Online-Menü entfernt."
      ]
    }
  },
  {
    "version": "6.8.8",
    "changes": {
      "de": [
        "Kniffeln (Online): Button „Zugangscode in Zwischenablage kopieren“ direkt unter das Zugangscode-Feld nach oben verschoben; doppelten mittleren Code-Button entfernt.",
        "Schwimmen (Online): Gelben Button „Code eingeben“ wie bei Kniffeln direkt neben „Aktualisieren“ in der Raumliste platziert.",
        "Schwimmen (Online): Überlagerung/z-Index des Zugangscode-Modals korrigiert, sodass sich das Eingabefenster zuverlässig im Vordergrund öffnet."
      ],
      "en": [
        "Yahtzee (Online): moved “Copy access code to clipboard” directly below the access code field and removed the duplicate middle code button.",
        "Thirty-One (Online): placed the yellow “Enter code” button right next to “Refresh” in the room list, matching Yahtzee.",
        "Thirty-One (Online): fixed z-index layering of the access code modal so the dialog opens reliably in the foreground."
      ],
      "pd": [
        "Kniffeln (Online): Knopp „Togangscode in Zwischenablage kopieren“ direkt ünnen das Togangscode-Feld na baven verschoben; doppelten mittleren Code-Knopp entfernt.",
        "Swemmen (Online): Gelben Knopp „Code eingeben“ wie bi Kniffeln direkt neben „Aktualisieren“ in der Raumliste platziert.",
        "Swemmen (Online): Überlagerung/z-Index des Togangscode-Modals korrigiert, sodass sich das Eingabefenster zuverlässig im Vordergrund öffnet."
      ]
    }
  },
  {
    "version": "6.8.7",
    "changes": {
      "de": [
        "Kniffeln (Online): Namensfeld markiert beim Fokussieren nun den kompletten Namen.",
        "Kniffeln (Online): Button „Zugangscode in Zwischenablage kopieren“ ergänzt.",
        "Kniffeln (Online): „Lobby beitreten“ klappt die Raumliste unterhalb auf (inklusive Pfeil-Icon & Untertitel), ohne „Lobby erstellen“ auszublenden.",
        "Schwimmen & Kniffeln (Online): Zugangscode-Eingabe über ein eigenes Modal deutlich vereinfacht (kein Scrollen nötig)."
      ],
      "en": [
        "Yahtzee (Online): focusing the name input now selects the entire name.",
        "Yahtzee (Online): added “Copy access code to clipboard” button.",
        "Yahtzee (Online): “Join lobby” expands the room list below (with arrow icon & subtitle) while keeping “Create lobby” visible.",
        "Thirty-One & Yahtzee (Online): simplified access code entry via a dedicated modal without scrolling."
      ],
      "pd": [
        "Kniffeln (Online): Namensfeld markiert beim Fokussieren nun den kompletten Namen.",
        "Kniffeln (Online): Knopp „Togangscode in Zwischenablage kopieren“ ergänzt.",
        "Kniffeln (Online): „Lobby beitreten“ klappt die Raumliste unterhalb up (inklusive Pfeil-Icon & Untertitel), ohne „Lobby erstellen“ auszublenden.",
        "Swemmen & Kniffeln (Online): Togangscode-Eingabe över een eigenes Modal deutlich vereinfacht (keen Scrollen nötig)."
      ]
    }
  },
  {
    "version": "6.8.6",
    "changes": {
      "de": [
        "Alle Spielmenüs zeigen oben rechts einheitlich „Spielregeln“ und „Zum Menü“.",
        "Netzwerkdiagnose erscheint nur noch in den beiden Online-Menüs von Kniffeln und Schwimmen.",
        "Schwimmen: Vorbereitungsmenüs (Pass-and-Play und Online) optisch an die übrigen Spiele angeglichen (Spielname, Kurzbeschreibung, Spieleranzahl, Modi und Aktionsbuttons)."
      ],
      "en": [
        "All game menus now consistently show “Rules” and “Main menu” in the top-right header.",
        "Network diagnostics now appears only in the two online menus of Yahtzee and Thirty-One.",
        "Thirty-One: aligned the setup menus (Pass-and-Play and Online) visually with the other games (game title, short description, player count, modes, and action buttons)."
      ],
      "pd": [
        "All Spielmenüs zeigen baven rechts einheitlich „Spölregeln“ un „Zum Menü“.",
        "Nettwarkdiagnose erscheint nur noch in den beiden Online-Menüs van Kniffeln un Swemmen.",
        "Swemmen: Vörbereidensmenüs (Pass-and-Play un Online) optisch an die übrigen Spölen angeglichen (Spielname, Kurzbeschreibung, Spieleranzahl, Modi un Aktionsbuttons)."
      ]
    }
  },
  {
    "version": "6.8.5",
    "changes": {
      "de": [
        "Kniffeln: Überflüssige schließende Klammer im Spielskript (eingeschlichen in 6.8.4) entfernt, sodass Kniffeln wieder fehlerfrei startet. Alle Neuerungen aus 6.8.4 (Würfel-Wackelanimation online & verzögerungsfreies Würfelhalten) sind aktiv."
      ],
      "en": [
        "Yahtzee: removed stray closing brace in the game script introduced in 6.8.4 so Yahtzee initializes cleanly again. All 6.8.4 improvements (online dice wobble animation & instant local die holding) remain active."
      ],
      "pd": [
        "Kniffeln: Überflüssige schließende Klammer im Spielskript (eingeschlichen in 6.8.4) entfernt, sodass Kniffeln wieder fehlerfrei startet. All Neuerungen ut 6.8.4 (Wörpel-Wackelanimation online & verzögerungsfreies Würfelhalten) sünd aktiv."
      ]
    }
  },
  {
    "version": "6.8.4",
    "changes": {
      "de": [
        "Kniffeln (Online mit Freunden): Würfel wackeln jetzt beim Würfeln auf allen verbundenen Geräten (Host und Mitspieler).",
        "Kniffeln (Online mit Freunden): Das Markieren/Halten einzelner Würfel reagiert sofort lokal ohne Verzögerung; die gehaltenen Würfel werden gebündelt beim nächsten Wurf an die Mitspieler übertragen."
      ],
      "en": [
        "Yahtzee (Online with friends): dice now wobble during rolls across all connected devices (host and guests).",
        "Yahtzee (Online with friends): holding/unholding individual dice updates locally without lag; held dice are synced to other players when rolling."
      ],
      "pd": [
        "Kniffeln (Online mit Freunden): Wörpel wackeln jetzt beim Wörpeln up allen verbundenen Geräten (Host un Mitspieler).",
        "Kniffeln (Online mit Freunden): Das Markieren/Fasthollen einzelner Wörpel reagiert sofort lokal ohne Verzögerung; die gehaltenen Wörpel warrt gebündelt beim nächsten Worp an die Mitspieler übertragen."
      ]
    }
  },
  {
    "version": "6.8.3",
    "changes": {
      "de": [
        "Kniffeln (Online mit Freunden): Wenn ein Mitspieler das Spiel verlässt, erhalten Host und übrige Mitspieler sofort einen Hinweis (inkl. Revanche-Prüfung, falls niemand mehr da ist).",
        "Schwimmen (Online mit Freunden): Auch auf dem Endbildschirm wird beim Verlassen eines Mitspielers direkt ein Hinweis angezeigt."
      ],
      "en": [
        "Yahtzee (Online with friends): when a player leaves the game, the host and remaining players immediately receive a notice (including rematch check if no players remain).",
        "Thirty-One (Online with friends): also shows an immediate notice on the end screen when a player leaves."
      ],
      "pd": [
        "Kniffeln (Online mit Freunden): Wenn een Mitspieler das Spöl verlässt, erhalten Host un übrige Mitspieler sofort eenen Hinweis (inkl. Revanche-Prüfung, falls niemand mehr da is).",
        "Swemmen (Online mit Freunden): Auch up dem Endbildschirm warrt beim Verlassen eines Mitspielers direkt een Hinweis angezeigt."
      ]
    }
  },
  {
    "version": "6.8.1",
    "changes": {
      "de": [
        "Schwimmen: Online-Lobby optisch an Kniffeln angelehnt und veraltete Versionshinweise entfernt."
      ],
      "en": [
        "Thirty-One: Restyled the online lobby to match Yahtzee and removed outdated version notices."
      ],
      "pd": [
        "Swemmen: Online-Lobby optisch an Kniffeln angelehnt un veraltete Versionshinweise entfernt."
      ]
    }
  },
  {
    "version": "6.8.0",
    "changes": {
      "de": [
        "Kniffeln: Doppelte Vorlagen-IDs bei Einstellungen, PIN-Dialog und CSV-Import bereinigt, sodass Fokus-Wiederherstellung und Statusmeldungen eindeutig zugeordnet sind.",
        "Werwolf: In der Spielleitungs-Übersicht und Abstimmung wird bei eingeblendeten Rollen nun auch der Status von Heil- und Gifttrank der Hexe angezeigt.",
        "Hochstapler: Zusatzliste hochstapler-begriffe.json um die drei Kategorien „Berufe“, „Filme & Serien“ und „Länder & Städte“ (je 20 zweisprachige Begriffe) erweitert.",
        "Manifest: App-Beschreibung auf sieben Partyspiele aktualisiert."
      ],
      "en": [
        "Yahtzee: deduplicated template IDs for settings, PIN modal, and CSV import so focus restoration and status messages target unique elements.",
        "Werewolf: the moderator village overview and voting screen now also display the status of the witch’s healing and poison potions when roles are revealed.",
        "Impostor: expanded the extra term list hochstapler-begriffe.json with three new categories (“Professions”, “Movies & Series”, and “Countries & Cities”, 20 bilingual terms each).",
        "Manifest: updated app description to seven party games."
      ],
      "pd": [
        "Kniffeln: Doppelte Vorlagen-IDs bi Einstellungen, PIN-Dialog un CSV-Import bereinigt, sodass Fokus-Wiederherstellung un Statusmeldungen eindeutig zugeordnet sünd.",
        "Werwulv: In der Spielleitungs-Översicht un Abstimmung warrt bi eingeblendeten Rullen nun auch der Status van Heil- un Gifttrank der Hex angezeigt.",
        "Hochstapler: Zusatzliste hochstapler-begriffe.json um die drei Kategorien „Berufe“, „Filme & Serien“ un „Länder & Städte“ (je 20 zweisprachige Begrepen) erweitert.",
        "Manifest: App-Beschreibung up sieben Partyspiele aktualisiert."
      ]
    }
  },
  {
    "version": "6.7.6",
    "changes": {
      "de": [
        "Hauptmenü: Aktive Auswahlfarbe von Schwimmen und Kniffeln in beiden Farbmodi korrigiert (gelb im Default-Design, weiß mit dunkler Schrift im Dark-Design)."
      ],
      "en": [
        "Main menu: fixed active selection styling for Thirty-One and Yahtzee tabs in both themes (amber in Default mode, white with dark text in Dark mode)."
      ],
      "pd": [
        "Hööftmenü: Aktive Auswahlfarbe van Swemmen un Kniffeln in beiden Farbmodi korrigiert (gelb im Default-Design, weiß mit dunkler Schrift im Dark-Design)."
      ]
    }
  },
  {
    "version": "6.7.5",
    "changes": {
      "de": [
        "Hauptmenü: Schwimmen und Perudo in der Spielauswahl getauscht und die Online-Spiele (Schwimmen und Kniffeln) nebeneinander platziert.",
        "Hauptmenü: Bei Kniffeln und Schwimmen jeweils oben rechts in der Ecke ein Weltkugel-Piktogramm ergänzt, um Spiele mit Online-Modus sofort kenntlich zu machen."
      ],
      "en": [
        "Main menu: swapped Thirty-One and Perudo in the game selector so online-capable games (Thirty-One and Yahtzee) sit side by side.",
        "Main menu: added a top-right globe icon on Yahtzee and Thirty-One tabs so games with online mode are immediately recognizable."
      ],
      "pd": [
        "Hööftmenü: Swemmen un Perudo in der Spielauswahl getauscht un die Online-Spölen (Swemmen un Kniffeln) nebeneinander platziert.",
        "Hööftmenü: Bi Kniffeln un Swemmen jeweils baven rechts in der Ecke een Weltkugel-Piktogramm ergänzt, um Spölen mit Online-Modus sofort kenntlich zu machen."
      ]
    }
  },
  {
    "version": "6.7.4",
    "changes": {
      "de": [
        "Kniffeln (Online mit Freunden): Fehlende Antwort des Hosts auf Raumsuche-Anfragen (KN_DISCOVER) ergänzt, sodass aktive Lobbys gefunden werden und der Beitritt per Raumliste oder Code funktioniert.",
        "Netzwerkdiagnose: Dateiname und App-Kennung der Diagnosedatei zeigen bei geöffnetem Kniffeln nun „Kniffeln-Netzwerkdiagnose-…“ statt „Schwimmen“."
      ],
      "en": [
        "Yahtzee (Online with friends): added missing host response to room discovery queries (KN_DISCOVER) so active lobbies appear in the room list and can be joined.",
        "Network diagnostics: diagnostic export filename and app field now report “Kniffeln” instead of “Schwimmen” when opened from Yahtzee."
      ],
      "pd": [
        "Kniffeln (Online mit Freunden): Fehlende Antwoord des Hosts up Raumsuche-Anfragen (KN_DISCOVER) ergänzt, sodass aktive Lobbys gefunden warrt un der Beitritt per Raumliste oder Code funktioniert.",
        "Nettwarkdiagnose: Dateiname un App-Kennung der Diagnosedatei zeigen bi geöffnetem Kniffeln nun „Kniffeln-Nettwarkdiagnose-…“ statt „Swemmen“."
      ]
    }
  },
  {
    "version": "6.7.3",
    "changes": {
      "de": [
        "Kniffeln: Den doppelten Netzwerkdiagnose-Button unten in der Online-Ansicht entfernt; der Button oben in der Kopfzeile bleibt erhalten."
      ],
      "en": [
        "Yahtzee: removed the duplicate Network diagnostics button at the bottom of the online view while keeping the button in the top header."
      ],
      "pd": [
        "Kniffeln: Den doppelten Nettwarkdiagnose-Knopp ünnen in der Online-Ansicht entfernt; der Knopp baven in der Kopfzeile bleibt erhalten."
      ]
    }
  },
  {
    "version": "6.7.2",
    "changes": {
      "de": [
        "Kniffeln: Vollständiger Release-Stand 6.7.2 mit Netzwerkdiagnose in Kopfzeile und Online-Setup, 2er-Raumsuchfenster mit Wiederholungsversuch und kompakter Schlagloch-Option."
      ],
      "en": [
        "Yahtzee: release build 6.7.2 with Network diagnostics in header and online setup, 2-slot room scan window with retry pass, and compact pothole straight option."
      ],
      "pd": [
        "Kniffeln: Vollständiger Release-Stand 6.7.2 mit Nettwarkdiagnose in Kopfzeile un Online-Setup, 2er-Raumsuchfenster mit Wiederholungsversuch un kompakter Schlagloch-Option."
      ]
    }
  },
  {
    "version": "6.7.1",
    "changes": {
      "de": [
        "Kniffeln: Netzwerkdiagnose-Option in Kopfzeile und Online-Ansicht ergänzt sowie Raumsuche und Verbindung auf das 2er-Fenster mit Wiederholungsversuch, RTC-Fehlererkennung und Diagnose-Einbindung aus Schwimmen abgestimmt."
      ],
      "en": [
        "Yahtzee: added Network diagnostics option in header and online view and aligned room scanning/connection with Thirty-One's 2-slot probe window, retry pass, RTC failure handling, and diagnostics snapshot."
      ],
      "pd": [
        "Kniffeln: Nettwarkdiagnose-Option in Kopfzeile un Online-Ansicht ergänzt sowie Raumsuche un Verbindung up das 2er-Fenster mit Wiederholungsversuch, RTC-Fehlererkennung un Diagnose-Einbindung ut Swemmen abgestimmt."
      ]
    }
  },
  {
    "version": "6.7.0",
    "changes": {
      "de": [
        "Kniffeln: Im Menü liegen „Spielregeln“ (inklusive „Was ist neu?“ und „Beenden“) nun unter den drei Spielvarianten; das Auswahlfeld für „Große Straße mit Schlagloch“ ist kompakter und näher am Text platziert (online wie offline)."
      ],
      "en": [
        "Yahtzee: moved “Rules” (along with “What’s new?” and “Exit”) below the three game modes; made the “Pothole Large Straight” option control more compact and closer to its label in both online and offline views."
      ],
      "pd": [
        "Kniffeln: Im Menü liegen „Spölregeln“ (inklusive „Was is nee?“ un „Beenden“) nun ünnen den drei Spielvarianten; das Auswahlfeld för „Grote Straße mit Schlagloch“ is kompakter un näher am Text platziert (online wie offline)."
      ]
    }
  },
  {
    "version": "6.6.10",
    "changes": {
      "de": [
        "Kniffeln: Neuer Menüeintrag „Online mit Freunden“ mit Raum-Erstellung (4-stelligem Zugangscode), Raumsuche/Beitritt und Synchronisation über die PeerJS-Technik aus Schwimmen."
      ],
      "en": [
        "Yahtzee: added “Online with friends” menu entry with room creation (4-digit access code), room scan/join, and state sync using Thirty-One's PeerJS networking."
      ],
      "pd": [
        "Kniffeln: Neuer Menüeintrag „Online mit Freunden“ mit Ruum-Erstellung (4-stelligem Togangscode), Raumsuche/Beitritt un Synchronisation över die PeerJS-Technik ut Swemmen."
      ]
    }
  },
  {
    "version": "6.6.9",
    "changes": {
      "de": [
        "Kniffeln: „Große Straße mit Schlagloch“ wird bei aktivierter Option wie alle anderen Kategorien behandelt (inklusive Streichen mit 0) und bei deaktivierter Option nicht als offenes/nächstes Feld gezählt."
      ],
      "en": [
        "Yahtzee: when enabled, “Pothole Large Straight” is treated like any other category (including scratching with 0), and excluded from open/next categories when disabled."
      ],
      "pd": [
        "Kniffeln: „Grote Straße mit Schlagloch“ warrt bi aktivierter Option wie all anderen Kategorien behandelt (inklusive Streichen mit 0) un bi deaktivierter Option nich als offenes/nächstes Feld gezählt."
      ]
    }
  },
  {
    "version": "6.6.8",
    "changes": {
      "de": [
        "Schwimmen: In der Spielerleiste im Spielfeld steht nun ein Leerzeichen zwischen der Lebenszahl und dem Rettungsring (z. B. „2 🛟“)."
      ],
      "en": [
        "Thirty-One: added a space between the life count and the life-ring icon in the in-game player strip (e.g. “2 🛟”)."
      ],
      "pd": [
        "Swemmen: In der Spielerleiste im Spielfeld steht nun een Leerzeichen zwischen der Lebenszahl un dem Rettungsring (z. B. „2 🛟“)."
      ]
    }
  },
  {
    "version": "6.6.7",
    "changes": {
      "de": [
        "Schwimmen (Pass-and-Play): Gewählte Spieleranzahl (2–6) und Mensch/KI-Auswahl bleiben dauerhaft gespeichert und werden nicht mehr auf 5 Spieler bzw. Mensch zurückgesetzt."
      ],
      "en": [
        "Thirty-One (Pass-and-Play): selected player count (2–6) and Human/AI settings now persist across sessions instead of resetting to 5 players or Human."
      ],
      "pd": [
        "Swemmen (Pass-and-Play): Gewählte Spieleranzahl (2–6) un Mensch/KI-Auswahl bleiben dauerhaft spiekert un warrt nich mehr up 5 Speler bzw. Mensch zurückgesetzt."
      ]
    }
  },
  {
    "version": "6.6.6",
    "changes": {
      "de": [
        "Kniffeln: Spielregeln für „Große Straße mit Schlagloch“ (35 Punkte) und „Von oben nach unten“ auf Deutsch und Englisch präzisiert.",
        "Manifest: Beschreibung von Partygames auf sieben Spiele aktualisiert."
      ],
      "en": [
        "Yahtzee: clarified rules for “Pothole Large Straight” (35 points) and “Top to bottom” in German and English.",
        "Manifest: updated Partygames description to seven games."
      ],
      "pd": [
        "Kniffeln: Spölregeln för „Grote Straße mit Schlagloch“ (35 Punten) un „Van baven na ünnen“ up Deutsch un Englisch präzisiert.",
        "Manifest: Beschreibung van Partygames up sieben Spölen aktualisiert."
      ]
    }
  },
  {
    "version": "6.6.5",
    "changes": {
      "de": [
        "Kniffeln: Fehler beim Starten des Spielskripts („Invalid regular expression: missing /“) behoben; alle Funktionen aus 6.6.4 bleiben vollständig erhalten."
      ],
      "en": [
        "Yahtzee: fixed the startup syntax error (“Invalid regular expression: missing /”); all features from 6.6.4 remain intact."
      ],
      "pd": [
        "Kniffeln: Fehler beim Starten des Spielskripts („Invalid regular expression: missing /“) behoben; all Funktionen ut 6.6.4 bleiben vollständig erhalten."
      ]
    }
  },
  {
    "version": "6.6.4",
    "changes": {
      "de": [
        "Kniffeln: Neue optionale Kategorie „Große Straße mit Schlagloch“ (35 Punkte bei 4 aufeinanderfolgenden Zahlen mit einer Lücke von 1).",
        "Kniffeln: Neue Spielvariante „Von oben nach unten“ – Einträge oder Streichungen (0) erfolgen streng von oben nach unten."
      ],
      "en": [
        "Yahtzee: added optional “Pothole Large Straight” category (35 points for 4 sequential numbers with a gap of 1).",
        "Yahtzee: added “Top to bottom” option — categories must be scored or scratched with 0 strictly from top to bottom."
      ],
      "pd": [
        "Kniffeln: Neeje optionale Kategorie „Grote Straße mit Schlagloch“ (35 Punten bi 4 aufeinanderfolgenden Tallen mit eene Lücke van 1).",
        "Kniffeln: Neeje Spielvariante „Van baven na ünnen“ – Einträge oder Streichungen (0) erfolgen streng van baven na ünnen."
      ]
    }
  },
  {
    "version": "6.6.3",
    "changes": {
      "de": [
        "Kniffeln: Im Punkteblock steht in der Bonuszeile jetzt „Oben (Bonus +35 ab 63)“.",
        "Kniffeln (digital): Zwei KI-Schwierigkeitsgrade wählbar – „KI (normal)“ und „KI (stark)“.",
        "Schwimmen: Die Kopfzeile im Spiel zeigt nun wie bei den übrigen Spielen „Spielregeln“ und „Zum Menü“; der doppelte Ton-Button im Spielfeld entfällt."
      ],
      "en": [
        "Yahtzee: the upper bonus row on the score sheet now reads “Upper (Bonus +35 at 63)”.",
        "Yahtzee (digital): two AI difficulty levels can be selected — “AI (normal)” and “AI (strong)”.",
        "Thirty-One: the in-game header now includes “Rules” and “Main menu” like the other games; the duplicate sound button inside the game header has been removed."
      ],
      "pd": [
        "Kniffeln: Im Punkteblock steht in der Bonuszeile jetzt „Baven (Bonus +35 ab 63)“.",
        "Kniffeln (digital): Zwei KI-Schwierigkeitsgrade wählbar – „KI (normal)“ un „KI (stark)“.",
        "Swemmen: Die Kopfzeile im Spöl zeigt nun wie bi den übrigen Spölen „Spölregeln“ un „Zum Menü“; der doppelte Ton-Knopp im Spielfeld entfällt."
      ]
    }
  },
  {
    "version": "6.6.2",
    "changes": {
      "de": [
        "Schwimmen: Zu tauschende Karten bleiben auch im Dark-Design gelb umrahmt statt weiß."
      ],
      "en": [
        "Thirty-One: cards selected to swap keep their yellow highlight border in the dark theme instead of turning white."
      ],
      "pd": [
        "Swemmen: Zu tauschende Korten bleiben auch im Dark-Design gelb umrahmt statt weiß."
      ]
    }
  },
  {
    "version": "6.6.1",
    "changes": {
      "de": [
        "Hochstapler: Bei fehlender, ungültiger oder nicht erreichbarer Zusatzliste bleibt die letzte gültige Liste nutzbar."
      ],
      "en": [
        "Impostor: The last valid extra term list remains available when the new list is missing, invalid, or unreachable."
      ],
      "pd": [
        "Hochstapler: Bi fehlender, ungültiger oder nich erreichbarer Zusatzliste bleibt die letzte gültige List nutzbar."
      ]
    }
  },
  {
    "version": "6.6.0",
    "changes": {
      "de": [
        "Schwimmen: Sobald der letzte menschliche Spieler ausgeschieden ist, endet die Partie. KI-Gegner spielen nicht gegeneinander weiter.",
        "Kniffeln (digital): KI-Gegner für Spieler 2–8 wählbar. Die KI würfelt sichtbar mit Haltewahl, trägt selbstständig ein und zeigt ihren letzten Zug an. Spieler 1 bleibt immer ein Mensch."
      ],
      "en": [
        "Thirty-One: the match ends as soon as the last human player has been eliminated. AI opponents no longer play on against each other.",
        "Yahtzee (digital): AI opponents can be chosen for players 2–8. The AI rolls visibly, holds dice, scores on its own and shows its last move. Player 1 is always human."
      ],
      "pd": [
        "Swemmen: Sobald der letzte menschliche Speler utscheeden is, endet die Partie. KI-Gegner spölen nich gegeneinander weiter.",
        "Kniffeln (digital): KI-Gegner för Speler 2–8 wählbar. Die KI wörpelt sichtbar mit Haltewahl, trägt selbstständig een un zeigt ihren letzten Toog an. Speler 1 bleibt immer een Mensch."
      ]
    }
  },
  {
    "version": "6.5.2",
    "changes": {
      "de": [
        "Werwolf: Der Button „Spielleiter – Verliebte festlegen“ auf dem Einleitungsbildschirm entfällt. Die Verliebten werden im Amor-Schritt des Nachtablaufs festgelegt."
      ],
      "en": [
        "Werewolf: the “Moderator – set lovers” button on the intro screen has been removed. The lovers are set in the Cupid step of the night flow."
      ],
      "pd": [
        "Werwulv: Der Knopp „Spielleiter – Verleefde festlegen“ up dem Einleitungsbildschirm entfällt. Die Verliebten warrt im Amor-Schritt des Nachtablaufs festgelegt."
      ]
    }
  },
  {
    "version": "6.5.1",
    "changes": {
      "de": [
        "Werwolf: Heil- und Gifttrank der Hexe können pro Partie nur je einmal eingesetzt werden. Eingesetzte Tränke sind danach ausgegraut und mit Hinweis markiert.",
        "Werwolf: Wird das Nachtopfer nach dem Heiltrank geändert, wird der Heiltrank wieder zurückgenommen. „Ausscheiden rückgängig“ macht einen dabei eingesetzten Gifttrank oder Heiltrank wieder verfügbar. „Neue Runde – gleiche Namen & Rollen“ startet jetzt direkt mit der Kartenverteilung statt auf der Einstellungsseite zu landen."
      ],
      "en": [
        "Werewolf: the witch’s healing and poison potions can each be used only once per game. Used potions are greyed out and marked with a note.",
        "Werewolf: changing the night victim after choosing the healing potion cancels the healing choice. Undoing an elimination makes a potion used in that night available again. “New round – same names & roles” now starts card dealing directly instead of landing on the setup page."
      ],
      "pd": [
        "Werwulv: Heil- un Gifttrank der Hex können pro Partie nur je einmal eingesetzt warrt. Eingesetzte Tränke sünd danach ausgegraut un mit Hinweis markiert.",
        "Werwulv: Wird das Nachtopfer na dem Heiltrank geändert, warrt der Heiltrank wieder zurückgenommen. „Ausscheiden rückgängig“ macht eenen dabei eingesetzten Gifttrank oder Heiltrank wieder verföögbor. „Neeje Runn – gleiche Namen & Rullen“ startet jetzt direkt mit der Kartenverteilung statt up der Einstellungsseite zu landen."
      ]
    }
  },
  {
    "version": "6.5.0",
    "changes": {
      "de": [
        "Werwolf: Ist die Hexe ausgeschieden, sind Heil- und Gifttrank in der Nacht ausgegraut und nicht mehr wählbar; der Vorlesetext bleibt erhalten.",
        "Werwolf: Neue Spielvariante „Ohne Rollendetail“ mit Erklärung im Start-Bildschirm. Beim Ausscheiden wird nur „Dorfseite“ oder „Werwolf“ aufgedeckt, die genaue Rolle bleibt verborgen."
      ],
      "en": [
        "Werewolf: when the witch has been eliminated, the healing and poison choices at night are greyed out and cannot be selected; the narration stays available.",
        "Werewolf: new game variant “Without role detail” with an explanation on the start screen. Eliminations only reveal “Village team” or “Werewolf”; the exact role stays hidden."
      ],
      "pd": [
        "Werwulv: Ist die Hex utscheeden, sünd Heil- un Gifttrank in der Nacht ausgegraut un nich mehr wählbar; der Vorlesetext bleibt erhalten.",
        "Werwulv: Neeje Spielvariante „Ohne Rollendetail“ mit Erklärung im Start-Bildschirm. Beim Ausscheiden warrt nur „Dörpsiet“ oder „Werwulv“ aufgedeckt, die genaue Rull bleibt verborgen."
      ]
    }
  },
  {
    "version": "6.4.1",
    "changes": {
      "de": [
        "Werwolf: Der Hinweis zum blinzelnden Mädchen steht jetzt als erster Nachtschritt vor Amor.",
        "Werwolf: Amor-Schritt mit Spielerliste wie bei Werwolf-Opfer und Hexe: zwei Personen antippen, Rollen werden nur der Spielleitung angezeigt."
      ],
      "en": [
        "Werewolf: the note for the Peeking Girl is now the first night step, before Cupid.",
        "Werewolf: the Cupid step uses a player list like the wolf victim and witch steps: tap two people, roles are shown to the moderator only."
      ],
      "pd": [
        "Werwulv: Der Hinweis zum blinzelnden Mädchen steht jetzt als erster Nachtschritt vor Amor.",
        "Werwulv: Amor-Schritt mit Spielerliste wie bi Werwulv-Opfer un Hex: zwei Lüüd antippen, Rullen warrt nur der Spölleitung angezeigt."
      ]
    }
  },
  {
    "version": "6.4.0",
    "changes": {
      "de": [
        "Hochstapler: Begriffsupdate-Modus mit optionaler Zusatzliste hochstapler-begriffe.json (100 neue Begriffe in den fünf bestehenden Kategorien). Die 100 eingebauten Begriffe bleiben unverändert.",
        "Neue Auswahl „Begriffsquelle“ (eingebaut + Zusatz, nur eingebaut, nur Zusatz) und Button „Begriffe aktualisieren“ mit Statusanzeige. Die Liste wird geprüft, offline zwischengespeichert und kann um neue Kategorien erweitert werden.",
        "Werwolf: Scrollposition bleibt bei Stimmeneingabe und Nachtauswahl erhalten."
      ],
      "en": [
        "Impostor: term update mode with an optional extra list hochstapler-begriffe.json (100 new terms across the five existing categories). The 100 built-in terms stay unchanged.",
        "New “Term source” choice (built-in + extra, built-in only, extra only) and an “Update terms” button with status display. The list is validated, stored for offline use and can add new categories.",
        "Werewolf: scroll position is kept while entering votes and night selections."
      ],
      "pd": [
        "Hochstapler: Begriffsupdate-Modus mit optionaler Zusatzliste hochstapler-begriffe.json (100 neeje Begrepen in den fünf bestehenden Kategorien). Die 100 eingebauten Begrepen bleiben unverändert.",
        "Neeje Auswahl „Begriffsquelle“ (eingebaut + Zusatz, nur eingebaut, nur Zusatz) un Knopp „Begrepen aktualisieren“ mit Statusanzeige. Die List warrt geprüft, offline zwischengespeichert un kann um neeje Kategorien erweitert warrt.",
        "Werwulv: Scrollposition bleibt bi Stimmeneingabe un Nachtauswahl erhalten."
      ]
    }
  },
  {
    "version": "6.3.6",
    "changes": {
      "de": [
        "Werwolf: Nacht-Reihenfolge als nebeneinanderliegende Tabs mit festem Tab-Leiste und fester Aktionsleiste, damit weniger gescrollt werden muss.",
        "Seherin: Spielerliste mit Rollen und Lebend-/Tot-Status direkt im Seherin-Schritt.",
        "Private Nachtauswahlen werden bei App-Unterbrechung verdeckt und erst nach Spielleitungs-Bestätigung wieder angezeigt."
      ],
      "en": [
        "Werewolf: night order shown as side-by-side tabs with a fixed tab bar and fixed action bar to reduce scrolling.",
        "Seer: player list with roles and alive/dead status directly in the Seer step.",
        "Private night selections are concealed when the app is interrupted and shown again only after moderator confirmation."
      ],
      "pd": [
        "Werwulv: Nacht-Reihenfolge als nebeneinanderliegende Tabs mit festem Tab-Leiste un fester Aktionsleiste, damit minner gescrollt warrt muss.",
        "Sehersch: Spielerliste mit Rullen un Lebend-/Tot-Status direkt im Sehersch-Schritt.",
        "Private Nachtauswahlen warrt bi App-Unterbrechung verdeckt un erst na Spielleitungs-Bestätigung wieder angezeigt."
      ]
    }
  },
  {
    "version": "6.3.5",
    "changes": {
      "de": [
        "Werwolf: Namen in privaten Spielleitungs-Auswahlen zeigen die zugehörige Rolle, unter anderem bei Nachtopfer, Hexentränken, Verliebten und Ausscheidungsbestätigung.",
        "Dorfübersicht und Abstimmung können Rollen nach ausdrücklicher Spielleitungsbestätigung einblenden; öffentliche Karten und die Rollenverteilung bleiben verdeckt.",
        "Rollen-Einblendung wird bei Unterbrechung oder Wechsel in eine andere Ansicht zurückgesetzt. Rückkehr zur Dorfübersicht im geführten Ablauf korrigiert."
      ],
      "en": [
        "Werewolf: names in private moderator selections include their role, including night victim, witch potions, lovers and elimination confirmation.",
        "Village overview and voting can show roles after explicit moderator confirmation; public cards and initial role distribution remain concealed.",
        "Moderator role revelation resets on interruption or when leaving the view. Fixed returning to the village overview in the guided flow."
      ],
      "pd": [
        "Werwulv: Namen in privaten Spielleitungs-Auswahlen zeigen die zugehörige Rull, ünnen anderem bi Nachtopfer, Hexentränken, Verliebten un Ausscheidungsbestätigung.",
        "Dorfübersicht un Abstimmung können Rullen na ausdrücklicher Spielleitungsbestätigung einblenden; öffentliche Korten un die Rollenverteilung bleiben verdeckt.",
        "Rullen-Einblendung warrt bi Unterbrechung oder Wechsel in eene andere Ansicht zurückgesetzt. Rückkehr zur Dorfübersicht im geführten Ablauf korrigiert."
      ]
    }
  },
  {
    "version": "6.3.4",
    "changes": {
      "de": [
        "Werwolf: Geführter Spielablauf für die Spielleitung mit Einleitungstext, Nacht-Reihenfolge, Tagesanbruch-Bekanntgabe, Diskussionsrunde sowie Abstimmung und Verbannung in der Dorfversammlung ergänzt."
      ],
      "en": [
        "Werewolf: added a guided moderator flow with opening narration, night turn order, dawn death announcement, discussion phase, and village council voting and banishment."
      ],
      "pd": [
        "Werwulv: Geführter Spölafloop för die Spölleitung mit Einleitungstext, Nacht-Reihenfolge, Tagesanbruch-Bekanntgabe, Diskussionsrunde sowie Abstimmung un Verbannung in der Dorfversammlung ergänzt."
      ]
    }
  },
  {
    "version": "6.3.3",
    "changes": {
      "de": [
        "Menüsperre nach wiederholtem Öffnen und Schließen der Hochstapler-Regeln behoben; verwaiste Eingabesperren werden nur im freien Hauptmenü aufgehoben.",
        "Zurück-Navigation schließt Netzwerkdiagnose, Match-Statistik und Perudo-Regeln korrekt, bevor eine Spielansicht verlassen wird.",
        "Alte Verlaufsmarker führen beim Neuladen nicht mehr automatisch aus der App. Die Neuerungen aus 6.3.2 bleiben erhalten."
      ],
      "en": [
        "Fixed the menu lock after repeatedly opening and closing Impostor rules; orphaned interaction locks are cleared only on an otherwise unobstructed main menu.",
        "Back navigation closes network diagnostics, match statistics and Perudo rules before leaving a game view.",
        "Old history markers no longer automatically leave the app on reload. Features from 6.3.2 are retained."
      ],
      "pd": [
        "Menüsperre na wiederholtem Öffnen un Tomaken der Hochstapler-Regeln behoben; verwaiste Eingabesperren warrt nur im freien Hööftmenü aufgehoben.",
        "Trügg-Navigation schließt Nettwarkdiagnose, Match-Statistik un Perudo-Regeln korrekt, bevor eene Spielansicht verlaten warrt.",
        "Alte Verlaufsmarker führen beim Neuladen nich mehr automatisch ut der App. Die Neuerungen ut 6.3.2 bleiben erhalten."
      ]
    }
  },
  {
    "version": "6.3.2",
    "changes": {
      "de": [
        "Konfetti-Sieganimation und Fanfare aus Schwimmen auch in Kniffeln, Perudo, Meiern, Secret Hitler und Hochstapler integriert.",
        "Aufklappbaren Runden- und Gesetzesverlauf sowie direkte Revanche-Buttons für Perudo, Meiern und Secret Hitler auf dem Endbildschirm ergänzt."
      ],
      "en": [
        "Integrated the confetti victory animation and fanfare from Thirty-One into Yahtzee, Perudo, Mia, Secret Hitler, and Impostor.",
        "Added collapsible round and policy history plus direct rematch buttons for Perudo, Mia, and Secret Hitler on the end screen."
      ],
      "pd": [
        "Konfetti-Sieganimation un Fanfare ut Swemmen auch in Kniffeln, Perudo, Meiern, Secret Hitler un Hochstapler integriert.",
        "Aufklappbaren Runnen- un Gesetzesverlauf sowie direkte Revanche-Knöpp för Perudo, Meiern un Secret Hitler up dem Endbildschirm ergänzt."
      ]
    }
  },
  {
    "version": "6.3.1",
    "changes": {
      "de": [
        "Gemeinsame Release-Einträge ab Version 6.1.9 in einem zentralen Template gebündelt statt siebenfach in index.html zu duplizieren.",
        "Übersetzungs-Dictionary für Version 6.3.0 und 6.3.1 vollständig auf Deutsch und Englisch abgeglichen.",
        "Automatische Konsistenzprüfung für Version, Titel, Log-Templates und Dictionary-Abdeckung ergänzt."
      ],
      "en": [
        "Bundled shared release entries from version 6.1.9 onward into a single template instead of duplicating them seven times in index.html.",
        "Aligned the translation dictionary for versions 6.3.0 and 6.3.1 completely across German and English.",
        "Added automated consistency verification for version, title, log templates, and dictionary coverage."
      ],
      "pd": [
        "Gemeinsame Release-Einträge ab Version 6.1.9 in eenen zentralen Template gebündelt statt siebenfach in index.html zu duplizieren.",
        "Übersetzungs-Dictionary för Version 6.3.0 un 6.3.1 vollständig up Deutsch un Englisch abgeglichen.",
        "Automatische Konsistenzprüfung för Version, Titel, Log-Templates un Dictionary-Abdeckung ergänzt."
      ]
    }
  },
  {
    "version": "6.3.0",
    "changes": {
      "de": [
        "Alle sieben Spielmodule (Schwimmen, Hochstapler, Werwolf, Secret Hitler, Meiern, Kniffeln, Perudo) auf Version 6.3.0 konsolidiert und eindeutige Rollensymbole für Secret Hitler ergänzt.",
        "Gemeinsame Hilfsfunktionen für HTML-Escaping, Spielerfarben und Fokus-Sicherheit über alle Module vereinheitlicht.",
        "Versionshinweise, Netzwerk-Protokollmeldungen, Manifest und Service-Worker-Cache vollständig auf 6.3.0 abgeglichen."
      ],
      "en": [
        "Consolidated all seven game modules (Thirty-One, Impostor, Werewolf, Secret Hitler, Mia, Yahtzee, Perudo) to version 6.3.0 and added distinct role icons for Liberal, Fascist, and Hitler in Secret Hitler.",
        "Unified shared helpers for HTML escaping, player colors, and focus safety across all modules.",
        "Aligned version labels, network protocol messages, manifest, and service worker cache to 6.3.0."
      ],
      "pd": [
        "All sieben Spielmodule (Swemmen, Hochstapler, Werwulv, Secret Hitler, Meiern, Kniffeln, Perudo) up Version 6.3.0 konsolidiert un eindeutige Rollensymbole för Secret Hitler ergänzt.",
        "Gemeinsame Hilfsfunktionen för HTML-Escaping, Spielerfarben un Fokus-Sicherheit över all Module vereinheitlicht.",
        "Versionshinweise, Netzwerk-Protokollmeldungen, Manifest un Service-Worker-Cache vollständig up 6.3.0 abgeglichen."
      ]
    }
  },
  {
    "version": "6.2.3",
    "changes": {
      "de": [
        "Update-Dialog: kurze Vorschau der neuesten Änderungen, vollständige Hinweise über „Mehr anzeigen“.",
        "Aktualisieren, Prüfen und Später bleiben außerhalb des scrollbaren Inhalts sichtbar – auch bei aufgeklapptem Verlauf.",
        "Vollständige Änderungslisten werden erst beim Ausklappen aufgebaut; Deutsch, Englisch und Dark Theme bleiben unterstützt."
      ],
      "en": [
        "Update dialog: short preview of the latest changes, with complete notes under “Show more”.",
        "Update, Check and Later remain outside the scrolling content, including when the history is expanded.",
        "Complete change lists are built only when expanded; German, English and Dark Theme remain supported."
      ],
      "pd": [
        "Update-Dialog: kurze Vorschau der neuesten Änderungen, vollständige Hinweise över „Mehr anzeigen“.",
        "Aktualisieren, Prüfen un Später bleiben außerhalb des scrollbaren Inhalts sichtbar – auch bi aufgeklapptem Verlauf.",
        "Vollständige Änderungslisten warrt erst beim Ausklappen aufgebaut; Deutsch, Englisch un Dark Theme bleiben unterstützt."
      ]
    }
  },
  {
    "version": "6.2.2",
    "changes": {
      "de": [
        "Perudo: Alle verbliebenen Würfel werden nur einmal am Rundenanfang geworfen und bleiben während der Gebotsfolge unverändert.",
        "Nach der Übergabebestätigung sind Erhöhen, Dudo und optional Calza sofort erreichbar. Eigene Würfel dürfen ohne erneutes Würfeln angesehen werden.",
        "Auflösungen zeigen die ursprünglichen Würfel vor Verlust oder Rückgewinn. Unterbrechungen verdecken private Würfel, ohne Ergebnisse zu ändern.",
        "Reguläres Update von 6.2.1; keine Downgrade- oder Sonderinstallation erforderlich."
      ],
      "en": [
        "Perudo: roll all remaining dice once at the start of the round and keep results unchanged throughout bidding.",
        "After handoff confirmation, raise, Dudo and optional Calza are immediately available. View your own dice without rerolling.",
        "Showdowns display the original dice before losses or recovery. Interruptions conceal private dice without changing results.",
        "Regular update from 6.2.1; no downgrade or special installation required."
      ],
      "pd": [
        "Perudo: All verbliebenen Wörpel warrt nur einmal am Rundenanfang geworfen un bleiben während der Gebotsfolge unverändert.",
        "Na der Übergabebestätigung sünd Erhöhen, Dudo un optional Calza sofort erreichbar. Eigene Wörpel dürfen ohne erneutes Wörpeln angesehen warrt.",
        "Auflösungen zeigen die ursprünglichen Wörpel vor Verlust oder Rückgewinn. Unterbrechungen verdecken private Wörpel, ohne Ergebnisse zu ändern.",
        "Reguläres Update van 6.2.1; keene Downgrade- oder Sonderinstallation erforderlich."
      ]
    }
  },
  {
    "version": "6.2.1",
    "changes": {
      "de": [
        "Übersetzung verarbeitet DOM-Änderungen inkrementell und bündelt Namensabfragen je Durchlauf; vollständiger Sprachwechsel bleibt synchron möglich.",
        "Spielvorbereitung erstellt Spielerzeilen in einem Durchlauf; Tab- und Bildschirmnavigation prüfen Ziele und vermeiden unnötige Zustandsänderungen.",
        "Service Worker in klar abgegrenzte Funktionen aufgeteilt: begrenzte Wiederholungen, release-sichere manuelle Aktualisierung, Offline-Fallback und nachträgliches Caching optionaler Dateien.",
        "Öffentliche Aufrufe, DOM-IDs, Speicherformate und Spielregeln beibehalten; keine neuen Laufzeitabhängigkeiten."
      ],
      "en": [
        "Localization handles DOM changes incrementally and collects player names once per pass; full language switches remain synchronous.",
        "Player setup builds rows in one pass; tab and screen navigation validate targets and avoid redundant state changes.",
        "Refactored the service worker into clear functions: bounded retries, release-safe manual refresh, offline fallback and caching recovered optional assets.",
        "Kept public calls, DOM IDs, stored formats and game rules; no new runtime dependencies."
      ],
      "pd": [
        "Übersetzung verarbeitet DOM-Änderungen inkrementell un bündelt Namensabfragen je Durchlauf; vollständiger Sprachwechsel bleibt synchron möglich.",
        "Spielvorbereitung erstellt Spielerzeilen in eenen Durchlauf; Tab- un Bildschirmnavigation prüfen Ziele un vermeiden unnötige Zustandsänderungen.",
        "Service Worker in klar abgegrenzte Funktionen aufgeteilt: begrenzte Wiederholungen, release-sichere manuelle Aktualisierung, Offline-Fallback un nachträgliches Caching optionaler Dateien.",
        "Öffentliche Aufrufe, DOM-IDs, Speicherformate un Spölregeln beibehalten; keene neejen Laufzeitabhängigkeiten."
      ]
    }
  },
  {
    "version": "6.2.0",
    "changes": {
      "de": [
        "Farbige Spielernamen in allen Spielen: Hochstapler, Secret Hitler, Schwimmen und Kniffeln zeigen nun wie Werwolf, Meiern und Perudo feste Spielerfarben in Vorbereitung, Spielansicht und Auswertung.",
        "Namensgedächtnis geprüft und abgesichert: Eingegebene Spielernamen bleiben in allen sieben Partyspielen über Sitzungen hinweg gespeichert; versehentlich geleerte Felder fallen beim Neuladen sauber auf Standardnamen zurück."
      ],
      "en": [
        "Colored player names across all games: Impostor, Secret Hitler, Thirty-One, and Yahtzee now display distinct player colors in setup, gameplay, and results just like Werewolf, Mia, and Perudo.",
        "Name memory verified and hardened: entered player names persist across sessions in all seven party games, while accidentally cleared fields safely fall back to default names on reload."
      ],
      "pd": [
        "Farbige Spielernamen in allen Spölen: Hochstapler, Secret Hitler, Swemmen un Kniffeln zeigen nun wie Werwulv, Meiern un Perudo feste Spielerfarben in Vörbereiden, Spielansicht un Auswertung.",
        "Namensgedächtnis geprüft un abgesichert: Eingegebene Spielernamen bleiben in allen sieben Partyspielen över Sitzungen hinweg spiekert; versehentlich geleerte Felder fallen beim Neuladen sauber up Standardnamen trügg."
      ]
    }
  },
  {
    "version": "6.1.9",
    "changes": {
      "de": [
        "Schwimmen wieder erreichbar: ein zu früh geschlossener Menücontainer bei Perudo wurde korrigiert. Lokale und Online-Vorbereitung sowie Spielfeld liegen wieder im App-Rahmen.",
        "Perudo korrekt in das gemeinsame Panel-Raster eingeordnet; Installation und Versionszeile wieder Teil des Hauptmenüs.",
        "Wirkungslosen Sichtbarkeits-Workaround entfernt. Ungültige Bildschirmziele werden zurückgewiesen, ohne die aktuelle Ansicht zu verstecken.",
        "Struktur- und Browserprüfungen für beide Schwimmen-Einstiege ergänzt."
      ],
      "en": [
        "Thirty-One is accessible again: corrected a prematurely closed menu container near Perudo. Local and online setup and the table are back inside the app frame.",
        "Restored Perudo to the shared panel grid and kept installation and version information inside the main menu.",
        "Removed an ineffective visibility workaround. Invalid screen targets are rejected without hiding the current view.",
        "Added structural and browser checks for both Thirty-One entry points."
      ],
      "pd": [
        "Swemmen wieder erreichbar: een zu früh geschlossener Menücontainer bi Perudo is korrigiert. Lokale un Online-Vörbereiden sowie Spielfeld liegen wieder im App-Rahmen.",
        "Perudo korrekt in das gemeinsame Panel-Raster eingeordnet; Installation un Versionszeile wieder Teil des Hauptmenüs.",
        "Wirkungslosen Sichtbarkeits-Workaround entfernt. Ungültige Bildschirmziele warrt zurückgewiesen, ohne die aktuelle Ansicht zu verstecken.",
        "Struktur- un Browserprüfungen för beide Swemmen-Einstiege ergänzt."
      ]
    }
  },
  {
    "version": "6.1.8",
    "changes": {
      "de": [
        "Sprach- und Titelanzeige: Verweise auf „Sieben Partyspiele“ / „Seven party games“ beim Lokalisieren und Sprachwechsel vereinheitlicht.",
        "Schwimmen-Navigation: Sichtbarkeits- und Layout-Absicherung für die Setup-Ansichten ergänzt."
      ],
      "en": [
        "Localization & title: unified references to “Seven party games” / “Sieben Partyspiele” during language switches and localization.",
        "Thirty-One navigation: added visibility and layout safeguards for the setup screens."
      ],
      "pd": [
        "Sprach- un Titelanzeige: Verweise up „Sieben Partyspiele“ / „Seven party games“ beim Lokalisieren un Sprachwechsel vereinheitlicht.",
        "Swemmen-Navigation: Sichtbarkeits- un Layout-Absicherung för die Setup-Ansichten ergänzt."
      ]
    }
  },
  {
    "version": "6.1.7",
    "changes": {
      "de": [
        "Code-Bereinigung: Doppeltes Hochstapler-Regelskript sowie ungenutzten Modus-Handler in Kniffeln entfernt.",
        "Stabilität: Fokus-Aufrufe nach Ansichts- und Renderwechseln abgesichert und Versions-/Spielbeschreibungen vereinheitlicht."
      ],
      "en": [
        "Code cleanup: removed duplicate Impostor rules script and unused mode handler in Yahtzee.",
        "Stability: guarded focus calls after view and render transitions and unified version and game descriptions."
      ],
      "pd": [
        "Code-Bereinigung: Doppeltes Hochstapler-Regelskript sowie ungenutzten Modus-Handler in Kniffeln entfernt.",
        "Stabilität: Fokus-Aufrufe na Ansichts- un Renderwechseln abgesichert un Versions-/Spielbeschreibungen vereinheitlicht."
      ]
    }
  },
  {
    "version": "6.1.6",
    "changes": {
      "de": [
        "Meiern: 2-Würfel-Zitteranimation beim Würfeln bei jedem Zug zuverlässig ausgelöst.",
        "Perudo: Dudo und Calza nach dem Würfeln für alle Spieler deaktiviert.",
        "Werwolf: Farbige Spielernamen und Akzentfärbungen ergänzt."
      ],
      "en": [
        "Mia: ensured the 2-die wobble animation triggers reliably on every roll.",
        "Perudo: disabled Dudo and Calza after rolling for all players.",
        "Werewolf: added colored player names and accent styling."
      ],
      "pd": [
        "Meiern: 2-Wörpel-Zitteranimation beim Wörpeln bi jedem Toog zuverlässig ausgelöst.",
        "Perudo: Dudo un Calza na dem Wörpeln för all Speler deaktiviert.",
        "Werwulv: Farbige Spielernamen un Akzentfärbungen ergänzt."
      ]
    }
  },
  {
    "version": "6.1.5",
    "changes": {
      "de": [
        "Meiern: Farbige Spielerkarten und Würfel wie in Perudo ergänzt sowie „Anzweifeln“ nach dem Würfeln deaktiviert."
      ],
      "en": [
        "Mia: added colored player cards and dice like Perudo and disabled Challenge after rolling."
      ],
      "pd": [
        "Meiern: Farbige Spielerkarten un Wörpel wie in Perudo ergänzt sowie „Anzweifeln“ na dem Wörpeln deaktiviert."
      ]
    }
  },
  {
    "version": "6.1.4",
    "changes": {
      "de": [
        "Meiern: Direkte Ansage-Auswahl auf demselben Screen wie die Würfel (ohne Extra-Zwischenschritt) und 2-Würfel-Animation wie in Perudo."
      ],
      "en": [
        "Mia: integrated bid buttons directly on the dice screen (skipping the extra cover step) with the 2-die wobble animation like Perudo."
      ],
      "pd": [
        "Meiern: Direkte Ansage-Auswahl up demselben Screen wie die Wörpel (ohne Extra-Zwischenschritt) un 2-Wörpel-Animation wie in Perudo."
      ]
    }
  },
  {
    "version": "6.1.3",
    "changes": {
      "de": [
        "Perudo: Weiter-Button auf dem Übergabe-Screen repariert; Würfel zittern beim Würfeln und bleiben bis zum Tippen auf „Würfel aufdecken“ verdeckt.",
        "Meiern: Zitteranimation beim Würfeln ergänzt und gefallene Würfel bis zum Tippen auf „Würfel aufdecken“ verdeckt gehalten."
      ],
      "en": [
        "Perudo: fixed Continue button on handoff screen; dice wobble while rolling and stay hidden until tapping “Reveal dice”.",
        "Mia: added dice wobble animation while rolling and kept rolled dice hidden until tapping “Reveal dice”."
      ],
      "pd": [
        "Perudo: Weiter-Knopp up dem Übergabe-Screen repariert; Wörpel zittern beim Wörpeln un bleiben bis zum Tippen up „Wörpel aufdecken“ verdeckt.",
        "Meiern: Zitteranimation beim Wörpeln ergänzt un gefallene Wörpel bis zum Tippen up „Wörpel aufdecken“ verdeckt gehalten."
      ]
    }
  },
  {
    "version": "6.1.2",
    "changes": {
      "de": [
        "Perudo: Weiter-Button auf dem Übergabe-Bildschirm repariert.",
        "Meiern: Würfelbecher entfernt und durch wackelnde Würfel-Slots sowie den Übergabe-Bildschirm mit vorheriger Ansage und Schüttelsperre wie in Perudo ersetzt."
      ],
      "en": [
        "Perudo: fixed the Continue button on the handoff screen.",
        "Mia: removed the cup and adopted the wobbling dice slots and handoff screen with previous bid and shake lock from Perudo."
      ],
      "pd": [
        "Perudo: Weiter-Knopp up dem Übergabe-Bildschirm repariert.",
        "Meiern: Würfelbecher entfernt un durch wackelnde Wörpel-Slots sowie den Übergabe-Bildschirm mit vorheriger Ansage un Schüttelsperre wie in Perudo ersetzt."
      ]
    }
  },
  {
    "version": "6.1.1",
    "changes": {
      "de": [
        "Perudo: Übergabe-Bildschirm mit vorheriger Ansage und Schüttelsperre ergänzt, damit beim Weitergeben des Smartphones kein versehentlicher Wurf ausgelöst wird."
      ],
      "en": [
        "Perudo: added a handoff screen showing the previous bid with shake-to-roll locked until the next player taps Continue."
      ],
      "pd": [
        "Perudo: Übergabe-Bildschirm mit vorheriger Ansage un Schüttelsperre ergänzt, damit beim Weitergeben des Smartphones keen versehentlicher Worp ausgelöst warrt."
      ]
    }
  },
  {
    "version": "6.1.0",
    "changes": {
      "de": [
        "Perudo: Würfelbecher entfernt, Kniffeln-Würfelreihe mit farbigen Würfeln, längerer Zitteranimation und Schüttel-Sensorik übernommen."
      ],
      "en": [
        "Perudo: removed cups and adopted Yahtzee's top dice-row rolling mechanic with colored dice, longer wobble animation, and shake-to-roll support."
      ],
      "pd": [
        "Perudo: Würfelbecher entfernt, Kniffeln-Würfelreihe mit farbigen Wörpeln, längerer Zitteranimation un Schüttel-Sensorik übernommen."
      ]
    }
  },
  {
    "version": "6.0.3",
    "changes": {
      "de": [
        "Namensgedächtnis: Eingetippte Spielernamen werden nun auch bei Perudo sowie den weiteren Partyspielen dauerhaft gespeichert."
      ],
      "en": [
        "Name memory: entered player names are now persisted across sessions in Perudo and the remaining party games as well."
      ],
      "pd": [
        "Namensgedächtnis: Eingetippte Spielernamen warrt nun auch bi Perudo sowie den weiteren Partyspielen dauerhaft spiekert."
      ]
    }
  },
  {
    "version": "6.0.2",
    "changes": {
      "de": [
        "Perudo: Der Name des aktiven Spielers wird nun gebogen als Gravur auf dem farbigen Würfelbecher angezeigt."
      ],
      "en": [
        "Perudo: the active player's name is now engraved along a curve on their colored dice cup."
      ],
      "pd": [
        "Perudo: Der Name des aktiven Spielers warrt nun gebogen als Gravur up dem farbigen Würfelbecher angezeigt."
      ]
    }
  },
  {
    "version": "6.0.1",
    "changes": {
      "de": [
        "Perudo: Doppelte Würfelreihe entfernt, Würfel in 3er-/2er-Gruppen im dunklen Becher-Schatten angeordnet (Becher leicht versetzt) und Wurf beim Anheben des Bechers ausgelöst."
      ],
      "en": [
        "Perudo: removed duplicate dice row, clustered dice in 3/2 rows inside the dark cup shadow with cup slightly offset, and rolled dice when lifting the cup."
      ],
      "pd": [
        "Perudo: Doppelte Würfelreihe entfernt, Wörpel in 3er-/2er-Gruppen im dunklen Becher-Schatten angeordnet (Becher leicht versetzt) un Worp beim Anheben des Bechers ausgelöst."
      ]
    }
  },
  {
    "version": "6.0.0",
    "changes": {
      "de": [
        "Neues Spiel Perudo (2–6 Spieler): farbige Würfelbecher und Würfel, Becheranimation + Würfelreihe sowie Dudo, Palifico und Calza."
      ],
      "en": [
        "New game Perudo (2–6 players): colored cups and dice, cup animation + dice row, plus Dudo, Palifico and Calza."
      ],
      "pd": [
        "Neues Spöl Perudo (2–6 Speler): farbige Würfelbecher un Wörpel, Becheranimation + Würfelreihe sowie Dudo, Palifico un Calza."
      ]
    }
  },
  {
    "version": "5.9.9",
    "changes": {
      "de": [
        "Kniffeln: Im Kniffel-Block steht nach Auswahl des Folge-Kniffel-Bonus in der Standardregel (+100 Pkt. & Feld streichen) bei anderen Feldern nur noch „0 (Streichen)“ zur Auswahl."
      ],
      "en": [
        "Yahtzee: on the score sheet, after adding an extra Yahtzee bonus under the default rule (+100 pts & scratch box), other categories only offer “0 (Scratch)”."
      ],
      "pd": [
        "Kniffeln: Im Kniffel-Block steht na Auswahl des Folge-Kniffel-Bonus in der Standardregel (+100 Pkt. & Feld strieken) bi anderen Feldern nur noch „0 (Streichen)“ zur Auswahl."
      ]
    }
  },
  {
    "version": "5.9.8",
    "changes": {
      "de": [
        "Namenseingabe: Zusätzlichen „Ändern“-Button in allen Spielen entfernt; beim Antippen eines Namensfelds wird überall direkt der komplette Name markiert."
      ],
      "en": [
        "Name inputs: removed the extra “Edit” button across all games; focusing any player name field now automatically selects the entire name for easy overwriting."
      ],
      "pd": [
        "Namenseingabe: Zusätzlichen „Ändern“-Knopp in allen Spölen entfernt; beim Antippen eines Namensfelds warrt überall direkt der komplette Name markiert."
      ]
    }
  },
  {
    "version": "5.9.7",
    "changes": {
      "de": [
        "Hauptmenü: Dark-Mode-Stil der Spiel-Buttons einheitlich für alle sechs Spiele auf dunkle Flächen und helle Schrift gesetzt."
      ],
      "en": [
        "Main menu: unified dark-mode button styling across all six games with dark surfaces and light text."
      ],
      "pd": [
        "Hööftmenü: Dark-Mode-Stil der Spöl-Knöpp einheitlich för all sechs Spölen up dunkle Flächen un helle Schrift gesetzt."
      ]
    }
  },
  {
    "version": "5.9.6",
    "changes": {
      "de": [
        "Hauptmenü: Dark-Mode-Darstellung der beiden Kniffeln-Buttons zuverlässig auf dunkle Flächen und helle Schrift umgestellt."
      ],
      "en": [
        "Main menu: reliably applied dark styling and light text to both Yahtzee mode buttons in dark mode."
      ],
      "pd": [
        "Hööftmenü: Dark-Mode-Darstellung der beiden Kniffeln-Knöpp zuverlässig up dunkle Flächen un helle Schrift umgestellt."
      ]
    }
  },
  {
    "version": "5.9.5",
    "changes": {
      "de": [
        "Kniffeln: Korrekturfunktion („Letzten Eintrag korrigieren“) ergänzt, um versehentliche Feld- oder Punkteinträge rückgängig zu machen.",
        "Hauptmenü: Kniffeln-Auswahlbuttons im Dark-Mode an das dunkle Design angeglichen."
      ],
      "en": [
        "Yahtzee: added undo correction (“Undo last entry”) to revert accidental category or score entries.",
        "Main menu: styled Yahtzee mode buttons consistently in dark mode."
      ],
      "pd": [
        "Kniffeln: Korrekturfunktion („Letzten Eintrag korrigieren“) ergänzt, um versehentliche Feld- oder Punkteinträge rückgängig zu machen.",
        "Hööftmenü: Kniffeln-Auswahlbuttons im Dark-Mode an das dunkle Design angeglichen."
      ]
    }
  },
  {
    "version": "5.9.4",
    "changes": {
      "de": [
        "Kniffeln: CSV-Export und CSV-Import für beide Spielvarianten ergänzt, um gespielte Runden zu sichern oder unterbrochene Partien fortzusetzen."
      ],
      "en": [
        "Yahtzee: added CSV export and import for both modes to save completed rounds or resume interrupted games."
      ],
      "pd": [
        "Kniffeln: CSV-Export un CSV-Import för beide Spielvarianten ergänzt, um gespielte Runnen zu sichern oder unterbrochene Partien fortzusetzen."
      ]
    }
  },
  {
    "version": "5.9.3",
    "changes": {
      "de": [
        "Kniffeln: Regel „+100 Pkt. & Feld streichen (0)“ als Standard bei beiden Spielvarianten gesetzt (weitere Varianten bleiben vor Spielstart wählbar)."
      ],
      "en": [
        "Yahtzee: set “+100 pts & scratch box (0)” as default for both modes (other options remain selectable before game start)."
      ],
      "pd": [
        "Kniffeln: Regel „+100 Pkt. & Feld strieken (0)“ als Standard bi beiden Spielvarianten gesetzt (weitere Varianten bleiben vor Spielstart wählbar)."
      ]
    }
  },
  {
    "version": "5.9.2",
    "changes": {
      "de": [
        "Kniffeln: Vor Spielstart wählbare Sonderregel für mehrere Kniffel ergänzt (Joker + 100 Pkt., +50 Pkt. & freies Feld oder ohne Zusatzbonus)."
      ],
      "en": [
        "Yahtzee: added pre-game option for multiple-Yahtzee rules (Joker + 100 pts, +50 pts & any open box, or no extra bonus)."
      ],
      "pd": [
        "Kniffeln: Vor Spielstart wählbare Sonderregel för mehrere Kniffel ergänzt (Joker + 100 Pkt., +50 Pkt. & freies Feld oder ohne Zusatzbonus)."
      ]
    }
  },
  {
    "version": "5.9.1",
    "changes": {
      "de": [
        "Kniffeln: Beide Spielvarianten („Komplett digital spielen“ und „Eigener Würfelbecher / Kniffel-Block“) stehen nun direkt im Hauptmenü zur Auswahl."
      ],
      "en": [
        "Yahtzee: both modes (“Full digital” and “Own dice cup / Score sheet”) are now selectable directly from the main menu."
      ],
      "pd": [
        "Kniffeln: Beide Spielvarianten („Komplett digital spölen“ un „Eigener Würfelbecher / Kniffel-Block“) stehen nun direkt im Hööftmenü zur Auswahl."
      ]
    }
  },
  {
    "version": "5.9.0",
    "changes": {
      "de": [
        "Kniffeln-Start repariert; Würfelbeschriftung vereinfacht und doppelte Start-Ereignisse entfernt.",
        "Initialisierungsdiagnose verhindert bei fehlerhaftem Spielskript einen stummen Menüausfall.",
        "Kniffeln-Wertung und Joker-Pflichtfelder korrigiert; manuelle Eingaben, Bonusbuchungen und veraltete Bedienelemente abgesichert.",
        "Würfelbutton funktioniert ohne Sensorfreigabe; Schütteln ist optional und in Dialogen sowie im Hintergrund pausiert.",
        "Service-Worker-Downloads inklusive Antwortinhalt zeitlich begrenzt; alte Caches bei mehreren offenen Ansichten erhalten.",
        "Ausführbare Release-Prüfung für Syntax, Versionen, Kniffeln-Initialisierung und Wertungsregressionen ergänzt."
      ],
      "en": [
        "Repaired Yahtzee startup; simplified dice labels and removed duplicate start events.",
        "Initialization diagnostics prevent silent menu failure when the game script is broken.",
        "Corrected Yahtzee scoring and mandatory Joker boxes; hardened manual entries, bonus recording and stale controls.",
        "Roll button works without motion permission; shaking is optional and paused in dialogs and in the background.",
        "Service worker downloads time out including response bodies; old caches are retained when multiple pages are open.",
        "Added an executable release check covering syntax, versions, Yahtzee initialization and scoring regressions."
      ],
      "pd": [
        "Kniffeln-Start repariert; Würfelbeschriftung vereinfacht un doppelte Start-Ereignisse entfernt.",
        "Initialisierungsdiagnose verhindert bi fehlerhaftem Spielskript eenen stummen Menüausfall.",
        "Kniffeln-Wertung un Joker-Pflichtfelder korrigiert; manuelle Eingaben, Bonusbuchungen un veraltete Bedienelemente abgesichert.",
        "Würfelbutton funktioniert ohne Sensorfreigabe; Schütteln is optional un in Dialogen sowie im Hintergrund pausiert.",
        "Service-Worker-Downloads inklusive Antwortinhalt zeitlich begrenzt; alte Caches bi mehreren offenen Ansichten erhalten.",
        "Ausführbare Release-Prüfung för Syntax, Versionen, Kniffeln-Initialisierung un Wertungsregressionen ergänzt."
      ]
    }
  },
  {
    "version": "5.8.7",
    "changes": {
      "de": [
        "Kniffeln: Im Modus „Nur Kniffel-Block“ werden Punkte jetzt per Dropdown-Menü mit den jeweils gültigen Punktzahlen statt per Freitextfeld ausgewählt.",
        "Code bereinigt: versionsgebundene interne Bezeichner entfernt."
      ],
      "en": [
        "Yahtzee: score-sheet mode now uses dropdown menus with only valid scores per category instead of free-text inputs.",
        "Code cleanup: removed version-suffixed internal identifiers."
      ],
      "pd": [
        "Kniffeln: Im Modus „Nur Kniffel-Block“ warrt Punten jetzt per Dropdown-Menü mit den jeweils gültigen Punktzahlen statt per Freitextfeld ausgewählt.",
        "Code bereinigt: versionsgebundene interne Bezeichner entfernt."
      ]
    }
  },
  {
    "version": "5.8.5",
    "changes": {
      "de": [
        "Service Worker: Mehrfacher Abgleich der Zielversion bei CDN-Verzögerung, um kurzzeitige Mismatch-Fehler zu vermeiden."
      ],
      "en": [
        "Service worker: retried release version check during CDN propagation to avoid transient mismatch errors."
      ],
      "pd": [
        "Service Worker: Mehrfacher Abgleich der Zielversion bi CDN-Verzögerung, um kurzzeitige Mismatch-Fehler zu vermeiden."
      ]
    }
  },
  {
    "version": "5.8.3",
    "changes": {
      "de": [
        "Kniffeln: Direkte Inline-Tab-Umschaltung und Sichtbarkeitsabsicherung im Hauptmenü ergänzt."
      ],
      "en": [
        "Yahtzee: added direct inline tab switching and visibility safeguard in the main menu."
      ],
      "pd": [
        "Kniffeln: Direkte Inline-Tab-Umschaltung un Sichtbarkeitsabsicherung im Hööftmenü ergänzt."
      ]
    }
  },
  {
    "version": "5.8.2",
    "changes": {
      "de": [
        "Kniffeln: Tab-Auswahl und Startbutton durch Capture-Event-Delegation und sauberes Attribut-Handling abgesichert."
      ],
      "en": [
        "Yahtzee: hardened tab switching and start button with capture event delegation and clean attribute handling."
      ],
      "pd": [
        "Kniffeln: Tab-Auswahl un Startbutton durch Capture-Event-Delegation un sauberes Attribut-Handling abgesichert."
      ]
    }
  },
  {
    "version": "5.8.1",
    "changes": {
      "de": [
        "Kniffeln: Startbutton im Hauptmenü repariert, sodass sich das Spiel auf allen Geräten zuverlässig öffnen lässt."
      ],
      "en": [
        "Yahtzee: fixed the main menu start button so the game opens reliably on all devices."
      ],
      "pd": [
        "Kniffeln: Startbutton im Hööftmenü repariert, sodass sich das Spöl up allen Geräten zuverlässig upmaken lässt."
      ]
    }
  },
  {
    "version": "5.8.0",
    "changes": {
      "de": [
        "Kniffeln (Yahtzee) als sechstes Partyspiel ergänzt (1–8 Spieler).",
        "Zwei Modi: Komplett digital mit 5 Würfeln (inklusive Halten, Schütteln und Vibration) oder als reiner Kniffel-Block für echte Würfel.",
        "Standardregeln mit 63er-Bonus, Kniffel-Bonus (+100) und Joker-Regel auf Deutsch und Englisch."
      ],
      "en": [
        "Added Yahtzee (Kniffeln) as the sixth party game (1–8 players).",
        "Two modes: Full digital with 5 dice (including hold, shake-to-roll and vibration) or score-sheet-only mode for physical dice.",
        "Standard rules with 63 upper bonus, Yahtzee bonus (+100) and Joker rule in German and English."
      ],
      "pd": [
        "Kniffeln (Yahtzee) als sechstes Partyspiel ergänzt (1–8 Speler).",
        "Zwei Modi: Komplett digital mit 5 Wörpeln (inklusive Fasthollen, Schütteln un Vibration) oder als reiner Kniffel-Block för echte Wörpel.",
        "Standardregeln mit 63er-Bonus, Kniffel-Bonus (+100) un Joker-Regel up Deutsch un Englisch."
      ]
    }
  },
  {
    "version": "5.7.3",
    "changes": {
      "de": [
        "Meiern: Übergabebildschirm entfernt – nach der Ansage sieht die nächste Person direkt die Ansage und den verdeckten Becher.",
        "Haptisches Würfeln: Becher lässt sich durch Schütteln des Smartphones auslösen; Vibration begleitet das Würfeln und Aufdecken."
      ],
      "en": [
        "Mia: removed the handoff screen — after a bid, the next player immediately sees the bid and covered cup.",
        "Haptic rolling: shake your smartphone to roll the cup, with vibration feedback during rolling and reveal."
      ],
      "pd": [
        "Meiern: Übergabebildschirm entfernt – na der Ansage sieht die nächste Minsch direkt die Ansage un den verdeckten Becher.",
        "Haptisches Wörpeln: Becher lässt sich durch Schütteln des Smartphones auslösen; Vibration begleitet das Wörpeln un Aufdecken."
      ]
    }
  },
  {
    "version": "5.7.2",
    "changes": {
      "de": [
        "Meiern: kompakter Übergabebildschirm ohne dekorativen Würfelbecher; verdeckte Bereitschaftsbestätigung bleibt erhalten.",
        "Optionaler Trinkmodus (18+) statt Leben: eine Trinkaufforderung pro verlorener Runde, auch bei Mäxchen; kein Ausscheiden.",
        "Moduswahl, Ergebnisanzeige und Spielregeln vollständig auf Deutsch und Englisch ergänzt.",
        "README durch eine versionsunabhängige Projektbeschreibung mit kurzen Spielporträts ersetzt."
      ],
      "en": [
        "Mia: compact handoff screen without the decorative dice cup; private readiness confirmation remains.",
        "Optional drinking mode (18+) instead of lives: one drinking prompt per round lost, including Mia; no elimination.",
        "Mode selection, results and rules fully updated in German and English.",
        "README replaced with a version-independent project description and short game summaries."
      ],
      "pd": [
        "Meiern: kompakter Übergabebildschirm ohne dekorativen Würfelbecher; verdeckte Bereitschaftsbestätigung bleibt erhalten.",
        "Optionaler Trinkmodus (18+) statt Leven: eene Trinkaufforderung pro verlorener Runn, auch bi Mäxchen; keen Ausscheiden.",
        "Moduswahl, Ergebnisanzeige un Spölregeln vollständig up Deutsch un Englisch ergänzt.",
        "README durch eene versionsunabhängige Projektbeschreibung mit kurzen Spielporträts ersetzt."
      ]
    }
  },
  {
    "version": "5.7.1",
    "changes": {
      "de": [
        "Meiern nutzt in der Spielauswahl nun dieselbe Icon-Breite wie die übrigen Spiele, sodass in der zweiten Zeile Platz für drei weitere Spiele bleibt."
      ],
      "en": [
        "Mia now uses the same single-column tab width as the other games, leaving room for three more games in the second row."
      ],
      "pd": [
        "Meiern nutzt in der Spielauswahl nun dieselbe Icon-Breite wie die übrigen Spölen, sodass in der zweiten Riegel Platz för drei weitere Spölen bleibt."
      ]
    }
  },
  {
    "version": "5.7.0",
    "changes": {
      "de": [
        "Meiern (Mäxchen) als fünftes Partyspiel: offline an einem Gerät für 2–12 Menschen.",
        "Animierter Würfelbecher, private Würfelansicht, steigende Ansagen, Blindweitergabe und Anzweifeln mit automatischer Lebenswertung.",
        "Neue Spielauswahl mit zweiter Zeile auf mobilen Geräten; vollständige deutsche und englische Mia-Anleitung.",
        "Versionsanzeige im Hauptmenü wird nun aus derselben Metadaten-Version wie die Update-Glocke erzeugt."
      ],
      "en": [
        "Mia (Meiern / Mäxchen) joins as the fifth party game: offline on one device for 2–12 human players.",
        "Animated dice cup, private rolls, rising bids, blind passes and challenges with automatic life tracking.",
        "New game selector with a second row on mobile; complete German and English Mia rules.",
        "Main-menu version now uses the same version metadata as the update bell."
      ],
      "pd": [
        "Meiern (Mäxchen) als fünftes Partyspiel: offline an eenen Gerät för 2–12 Minschen.",
        "Animierter Würfelbecher, private Würfelansicht, steigende Ansagen, Blindweitergabe un Anzweifeln mit automatischer Lebenswertung.",
        "Neeje Spielauswahl mit zweiter Riegel up mobilen Geräten; vollständige deutsche un englische Mia-Anleitung.",
        "Versionsanzeige im Hööftmenü warrt nun ut derselben Metadaten-Version wie die Update-Glocke erzeugt."
      ]
    }
  },
  {
    "version": "5.5.6",
    "changes": {
      "de": [
        "Desktop-Ansicht ab 900 Pixel Breite deutlich verbreitert; Menü, Einstellungen und Regeln nutzen den verfügbaren Platz besser.",
        "Größere Menü- und Aktionsflächen sowie klare Hover-Rückmeldung für Maus und Trackpad.",
        "Updateprüfung, Sprachwahl, Farbschema und Android-Zurück bleiben unverändert."
      ],
      "en": [
        "Desktop layout widens noticeably from 900 pixels; menu, setup and rules use available space better.",
        "Larger menu and action targets plus clear hover feedback for mouse and trackpad.",
        "Update checks, language selection, color scheme and Android Back remain unchanged."
      ],
      "pd": [
        "Desktop-Ansicht ab 900 Pixel Breite deutlich verbreitert; Menü, Einstellungen un Regeln nutzen den verfügbaren Platz besser.",
        "Größere Menü- un Aktionsflächen sowie klare Hover-Rückmeldung för Maus un Trackpad.",
        "Updateprüfung, Sprachwahl, Farbschema un Android-Trügg bleiben unverändert."
      ]
    }
  },
  {
    "version": "5.5.5",
    "changes": {
      "de": [
        "Updateprüfung mit zusätzlichem Versionsabruf vom Server und erneuter Registrierung nach Fehlern.",
        "Herunterladen und Bereitstellen werden bis zum Abschluss geprüft; unvollständige Updates werden als Fehler angezeigt.",
        "Fehlende Icons blockieren kein App-Update mehr. Serverversion und Fehlerhinweise sind in der Glocke sichtbar."
      ],
      "en": [
        "Update checks now also fetch the server version and retry registration after failures.",
        "Downloads and installation are monitored to completion; incomplete updates are reported as errors.",
        "Missing icons no longer block app updates. The bell shows the server version and error information."
      ],
      "pd": [
        "Updateprüfung mit zusätzlichem Versionsabruf vom Server un erneuter Registrierung na Fehlern.",
        "Herunterladen un Bereitstellen warrt bis zum Abschluss geprüft; unvollständige Updates warrt als Fehler angezeigt.",
        "Fehlende Icons blockieren keen App-Update mehr. Serverversion un Fehlerhinweise sünd in der Glocke sichtbar."
      ]
    }
  },
  {
    "version": "5.5.4",
    "changes": {
      "de": [
        "Das gewählte Farbschema Default oder Dark bleibt beim erneuten Öffnen erhalten.",
        "Das gespeicherte Schema wird bereits beim Start angewendet; Sprachwahl und Android-Zurück bleiben unverändert."
      ],
      "en": [
        "The selected Default or Dark color scheme is remembered when reopening the app.",
        "The saved theme is applied on startup; language selection and Android Back remain unchanged."
      ],
      "pd": [
        "Das gewählte Farbschema Default oder Dark bleibt beim erneuten Öffnen erhalten.",
        "Das gespeicherte Schema warrt bereits beim Start angewendet; Sprachwahl un Android-Trügg bleiben unverändert."
      ]
    }
  },
  {
    "version": "5.5.3",
    "changes": {
      "de": [
        "Android-Zurück am Anfang des App-Verlaufs wird nicht mehr durch den Beenden-Dialog abgefangen.",
        "Zusätzlichen Beenden-Verlaufseintrag entfernt; vorhandene alte Einträge werden beim Upgrade am Hauptmenü nach Möglichkeit bereinigt.",
        "Der separate Beenden-Button behält seine Rückfrage."
      ],
      "en": [
        "Android Back at the start of the app history is no longer intercepted by the exit dialog.",
        "Removed the extra exit history entry; existing legacy entries are migrated where possible when upgrading at the main menu.",
        "The separate Exit button keeps its confirmation."
      ],
      "pd": [
        "Android-Trügg am Anfang des App-Verlaufs warrt nich mehr durch den Beenden-Dialog abgefangen.",
        "Zusätzlichen Beenden-Verlaufseintrag entfernt; vorhandene alte Einträge warrt beim Upgrade am Hööftmenü na Möglichkeit bereinigt.",
        "Der separate Beenden-Knopp behält seine Rückfrage."
      ]
    }
  },
  {
    "version": "5.5.2",
    "changes": {
      "de": [
        "Versionshistorie in sw.js, nach Version gruppiert und auf Deutsch und Englisch.",
        "Die Glocke zeigt beim Update alle hinterlegten Änderungen seit der geöffneten Version.",
        "Der gesamte hinterlegte Versionsverlauf ist auch ohne anstehendes Update einsehbar."
      ],
      "en": [
        "Version history in sw.js, grouped by version in German and English.",
        "Update details show all recorded changes since the currently open version.",
        "The complete recorded version history is available even when no update is pending."
      ],
      "pd": [
        "Versionshistorie in sw.js, na Version gruppiert un up Deutsch un Englisch.",
        "Die Glocke zeigt beim Update all hinterlegten Änderungen seit der geöffneten Version.",
        "Der gesamte hinterlegte Versionsverlauf is auch ohne anstehendes Update einsehbar."
      ]
    }
  },
  {
    "version": "5.5.1",
    "changes": {
      "de": [
        "Drei Menübuttons: Spielregeln, Was ist neu? und Beenden.",
        "Beenden nach Rückfrage; Zurück fragt am Anfang des App-Verlaufs ebenfalls nach.",
        "Bei blockiertem automatischem Schließen wird ein Hinweis zum manuellen Schließen angezeigt."
      ],
      "en": [
        "Three menu buttons: Rules, What’s new and Exit.",
        "Exit after confirmation; Back also asks at the start of the app history.",
        "Manual closing instructions are shown if the browser blocks automatic closing."
      ],
      "pd": [
        "Drei Menübuttons: Spölregeln, Was is nee? un Beenden.",
        "Beenden na Rückfrage; Trügg fragt am Anfang des App-Verlaufs ebenfalls na.",
        "Bi blockiertem automatischem Tomaken warrt een Hinweis zum manuellen Tomaken angezeigt."
      ]
    }
  },
  {
    "version": "5.5.0",
    "changes": {
      "de": [
        "Alle vier Spielanleitungen auf Deutsch und Englisch verständlicher gegliedert.",
        "Schwimmen: Unentschieden bei gleichzeitigem Ausscheiden aller letzten Spieler korrekt angezeigt.",
        "Werwolf: Abbrechen der privaten Rollenansicht repariert; Verliebte nach dem ersten Ausscheiden geschützt einsehbar."
      ],
      "en": [
        "All four game guides restructured for clarity in German and English.",
        "Thirty-One: correctly show a draw when all remaining players are eliminated together.",
        "Werewolf: fixed cancelling private role review; lovers can be viewed privately after the first elimination."
      ],
      "pd": [
        "All vier Spielanleitungen up Deutsch un Englisch verständlicher gegliedert.",
        "Swemmen: Unentschieden bi gleichzeitigem Ausscheiden aller letzten Speler korrekt angezeigt.",
        "Werwulv: Afbreken der privaten Rollenansicht repariert; Verleefde na dem ersten Ausscheiden geschützt einsehbar."
      ]
    }
  },
  {
    "version": "5.4.14",
    "changes": {
      "de": [
        "Update-Glocke mit automatischer und manueller Versionsprüfung.",
        "Änderungshinweise, Offline-Status und Aktualisierung nach Bestätigung."
      ],
      "en": [
        "Update bell with automatic and manual version checks.",
        "Release notes, offline status and updates after confirmation."
      ],
      "pd": [
        "Update-Glocke mit automatischer un manueller Versionsprüfung.",
        "Änderungshinweise, Offline-Status un Aktualisierung na Bestätigung."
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
    './assets/sh-fascist.jpg', './assets/sh-liberal.jpg', './assets/sh-roles.jpg'
,
    './i18n/en.json', './i18n/pd.json'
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
