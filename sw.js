// Add future releases at the top; keep previous entries for users who skip versions.
const RELEASE_HISTORY=[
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
        "Architektur-Meilenstein abgeschlossen: Zehn verstreute Mini-Skripte sauber in #partygames-core gebündelt (29 → 20 Skriptblöcke) und einen alten ungeschlossenen <template>-Rest vor </body> entfernt.",
        "Kniffeln (Online): Transport-Watchdog (PartygamesNet.watchTransportFailure) beim Gast-Beitritt ergänzt – alle drei Online-Spiele nutzen nun denselben WebRTC-Ausfallschutz.",
        "release_check.py deutlich erweitert: Prüft jetzt zusätzlich HTML-Tag-Balance (inkl. <template>, <dialog>, <section>, <div>), abgeschnittene <-Fragmente, HTML-Inline-Handler-Exports, sw.js-RELEASE_HISTORY-JSON (DE/EN/PD) und alle JSON-Dateien im Release-ZIP."
      ],
      "en": [
        "Completed architecture milestone: consolidated ten scattered mini-scripts into #partygames-core (29 → 20 script blocks) and removed a legacy unclosed <template> fragment before </body>.",
        "Yahtzee (Online): Added PartygamesNet.watchTransportFailure on guest join so all three online games share the same WebRTC transport watchdog.",
        "Significantly expanded release_check.py: now also verifies HTML tag balance (including <template>, <dialog>, <section>, <div>), stray truncated < fragments, HTML inline-handler exports, sw.js RELEASE_HISTORY JSON (DE/EN/PD), and all JSON files in the release ZIP."
      ],
      "pd": [
        "Architektur-Mielensteen afslaten: Teihn verstreute Mini-Skripte sauber in #partygames-core bünnelt (29 → 20 Skriptblöcke) un eenen olen nich slatenen <template>-Rest vör </body> wegmaakt.",
        "Kniffeln (Online): Transport-Watchdog (PartygamesNet.watchTransportFailure) bi’n Gast-Bitritt ergänzt – all dree Online-Spölen bruukt nu densülvigen WebRTC-Utfallschutz.",
        "release_check.py düütlich utboot: Prööft nu tosätzlich HTML-Tag-Balance (inkl. <template>, <dialog>, <section>, <div>), afsnedene <-Fragmente, HTML-Inline-Handler-Exports, sw.js-RELEASE_HISTORY-JSON (DE/EN/PD) un all JSON-Dateien in’t Release-ZIP."
      ]
    }
  },
  {
    "version": "7.5.11",
    "changes": {
      "de": [
        "Rollback auf den stabilen Stand von 7.5.9 (inkl. zentraler UI-/Sprachhelfer, Dark-Mode-Vereinheitlichung und PartygamesNet), um den Fehler aus 7.5.10 (nicht ausgeführter #partygames-core-Block) sofort zu beheben."
      ],
      "en": [
        "Rolled back to the stable 7.5.9 baseline (including shared UI/localization helpers, unified Dark Mode, and PartygamesNet) to immediately fix the 7.5.10 regression where #partygames-core failed to execute."
      ],
      "pd": [
        "Rollback up den stabilen Stand vun 7.5.9 (inkl. zentrale UI-/Spraakhelper, Dark-Mode-Eenheitlichkeit un PartygamesNet), um den Fehler ut 7.5.10 (nich utföhrten #partygames-core-Block) foorts to beheven."
      ]
    }
  },
  {
    "version": "7.5.9",
    "changes": {
      "de": [
        "Gemeinsame UI- und Sprachhelfer zentralisiert: window.collectionL ersetzt fünf doppelte Übersetzungshelfer, window.COLLECTION_PLAYER_PALETTE deckt nun auch alle Würfel-/Becherfarben ab (Werwolf, Meiern, Perudo) und window.PartygamesUI bündelt buzz() sowie die Würfel-SVG-Erzeugung für Meiern, Kniffeln und Perudo."
      ],
      "en": [
        "Centralized shared UI and localization helpers: window.collectionL replaces five duplicate translation helpers, window.COLLECTION_PLAYER_PALETTE now also supplies dice/cup colors (Werewolf, Mia, Perudo), and window.PartygamesUI unifies buzz() and dice SVG rendering for Mia, Yahtzee, and Perudo."
      ],
      "pd": [
        "Gemeensame UI- un Spraakhelper zentraliseert: window.collectionL ersett fief dubbelte Översettenshelper, window.COLLECTION_PLAYER_PALETTE deckt nu ok all Wörpel-/Bekerfarven af (Werwulv, Meiern, Perudo) un window.PartygamesUI bünnelt buzz() un de Wörpel-SVG-Erstellen för Meiern, Kniffeln un Perudo."
      ]
    }
  },
  {
    "version": "7.5.8",
    "changes": {
      "de": [
        "Dark Mode vereinheitlicht: Online- und Setup-Masken über alle Spiele (inkl. Schwimmen, Kniffeln und Pokern) nutzen nun durchgehend dunkle Flächen (#202020) mit gelben Primärbuttons (#fbbf24) und gut lesbarer dunkler Schrift."
      ],
      "en": [
        "Unified Dark Mode: Online and setup screens across all games (including Thirty-One, Yahtzee, and Poker) now consistently use dark surfaces (#202020) with amber primary buttons (#fbbf24) and crisp dark text."
      ],
      "pd": [
        "Dark Mode eenheitlich maakt: Online- un Setup-Masken över all Spölen (inkl. Swemmen, Kniffeln un Pokern) bruukt nu dörgängig dünkle Flachen (#202020) mit geele Primärknöpp (#fbbf24) un good lesbore dünkle Schrift."
      ]
    }
  },
  {
    "version": "7.5.7",
    "changes": {
      "de": [
        "Schwimmen (gegen KI): Gelben Auswahlrahmen auf den eigenen Handkarten während eines KI-Einzelkartentauschs behoben (Auswahl wird direkt nach dem Tausch zurückgesetzt und bei KI-Zügen unterdrückt).",
        "PartygamesNet erweitert: Gemeinsamer Room-Scanner (2er-Fenster inkl. Retry & RTC-Prüfung), zentrales Zwischenablage-Kopieren (copyText) und einheitliche Online-Namensspeicherung in Schwimmen, Kniffeln und Pokern eingebunden."
      ],
      "en": [
        "Thirty-One (vs AI): Fixed yellow selection border appearing on the human player's hand cards during an AI single-card swap (selection now resets immediately after the swap and is suppressed on AI turns).",
        "Extended PartygamesNet: Unified room scanner (2-slot window with retry & RTC check), shared clipboard copyText helper, and unified online player name storage wired across Thirty-One, Yahtzee, and Poker."
      ],
      "pd": [
        "Swemmen (gegen KI): Geelen Utwahlrahmen up de egen Handkorten wiel een KI-Eenzelkartentuusch utbessert (Utwahl warrt direkt na’n Tuusch trüggsett un bi KI-Töög ünnerdrückt).",
        "PartygamesNet utboot: Gemeensamen Room-Scanner (2er-Finster inkl. Retry & RTC-Prööv), zentralet Twüschenaflaag-Kopeeren (copyText) un eenheitliche Online-Naamspiekern in Swemmen, Kniffeln un Pokern inbunnen."
      ]
    }
  },
  {
    "version": "7.5.6",
    "changes": {
      "de": [
        "Schwimmen vollständig in eine strict-mode-IIFE gekapselt (inkl. CollectionNameSources, DOMContentLoaded und gezielten window-Exports) – keine globalen Spielvariablen mehr.",
        "Gemeinsamen Online-/Netzwerk-Kern (window.PartygamesNet) für PeerJS-Loader, ICE-Konfiguration, Transport-Watchdog und Netzwerkdiagnose extrahiert und in Schwimmen, Kniffeln und Pokern eingebunden."
      ],
      "en": [
        "Encapsulated Thirty-One in a strict-mode IIFE (including CollectionNameSources, DOMContentLoaded, and explicit window exports), eliminating global game-state leaks.",
        "Extracted a shared online networking core (window.PartygamesNet) for the PeerJS loader, ICE config, transport watchdog, and diagnostics, wired across Thirty-One, Yahtzee, and Poker."
      ],
      "pd": [
        "Swemmen vullstännig in eene strict-mode-IIFE kapselt (inkl. CollectionNameSources, DOMContentLoaded un gezielte window-Exports) – keen globale Spölvariablen mehr.",
        "Gemeensamen Online-/Nettwark-Kearn (window.PartygamesNet) för PeerJS-Loader, ICE-Konfiguratschoon, Transport-Watchdog un Nettwarkdiagnose rutnahmen un in Swemmen, Kniffeln un Pokern inbunnen."
      ]
    }
  },
  {
    "version": "7.5.5",
    "changes": {
      "de": [
        "Release-Historie gestrafft: Einträge unter 7.0.0 in grobe Block-Zusammenfassungen (2.x bis 6.x) verdichtet; Details bleiben ab 7.0.0 vollständig erhalten.",
        "Versionsnummer auf 7.5.5 aktualisiert."
      ],
      "en": [
        "Streamlined release history: condensed entries below 7.0.0 into block summaries (2.x through 6.x) while keeping full details from 7.0.0 onward.",
        "Bumped version to 7.5.5."
      ],
      "pd": [
        "Release-Historie slanker maakt: Indrääg ünnen 7.0.0 in grobe Block-Tosamenfaten (2.x bet 6.x) verdicht; Details blievt vun 7.0.0 an vullstännig erholden.",
        "Versionsnummer up 7.5.5 sett."
      ]
    }
  },
  {
    "version": "7.5.4",
    "changes": {
      "de": [
        "Schritt 2 der Bereinigung: Vier CSS-Blöcke zusammengeführt, Kommentare und exakte Duplikate entfernt sowie veraltete Build-/Fallback-Metadaten auf 7.5.4 bereinigt.",
        "Secret-Hitler-Druckvorlagen unter ./assets/ von JPEG auf WebP umgestellt (~170 KB kleiner im Offline-Cache und ZIP) sowie ungenutzte icons/readme.txt entfernt."
      ],
      "en": [
        "Cleanup step 2: consolidated all four CSS blocks, stripped comments and exact duplicate rules, and updated build/fallback metadata to 7.5.4.",
        "Converted Secret Hitler print-and-play sheets under ./assets/ from JPEG to WebP (~170 KB smaller in offline cache and ZIP) and removed unused icons/readme.txt."
      ],
      "pd": [
        "Tritt 2 vun’t Uprömen: Veer CSS-Blöcke tohoopföhrt, Kommentare un exakte Duplikaten wegmaakt un ole Build-/Fallback-Metadaten up 7.5.4 bröcht.",
        "Secret-Hitler-Druckvörlagen ünnen ./assets/ vun JPEG up WebP ümstellt (~170 KB lütter in’n Offline-Cache un ZIP) un unbruukte icons/readme.txt wegmaakt."
      ]
    }
  },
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
      "de": [
        "Update-Prüfung korrigiert: Ein bereits wartender neuer Service Worker wird erkannt, statt SERVER_WORKER_MISMATCH zu melden."
      ],
      "en": [
        "Fixed the update check: an already waiting new service worker is detected instead of reporting SERVER_WORKER_MISMATCH."
      ],
      "pd": [
        "Update-Prööv utbessert: Een al wachtenden nee Service Worker warrt erkennt, statt SERVER_WORKER_MISMATCH to melden."
      ]
    }
  },
  {
    "version": "7.3.3",
    "changes": {
      "de": [
        "Plattdeutsch (Emsland) für Menüs, Spielregeln, Dialoge und Meldungen flächendeckend ergänzt; wortbasierter Fallback statt Teilstring-Ersetzung."
      ],
      "en": [
        "Added Low German (Emsland) across menus, game rules, dialogs and messages; word-based fallback replaces substring replacement."
      ],
      "pd": [
        "Plattdüütsch (Emsland) för Menüs, Spölregeln, Dialoge un Meldungen överall dorto kamen; woortbasierten Fallback statt Deelstring-Ersetten."
      ]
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
