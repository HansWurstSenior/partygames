// Add future releases at the top; keep previous entries for users who skip versions.
const RELEASE_HISTORY=[{"version":"10.3.0","changes":{"de":["Weihnachts-Special (leicht abschaltbar): Weihnachtsmütze hinten auf dem „s“ des Partygames-Schriftzugs sowie ein kleines Würfelsymbol mit Mütze direkt unter „Freunde einladen“.","Weihnachtswürfel: Öffnet einen kompakten Dialog (#xmas-dice-modal, DE / EN / PD, Default & Dark Mode) mit großem W6, Würfel-Animation (respektiert prefers-reduced-motion), fairem Zufallsgenerator, dezenter Sound-/Vibrationsrückmeldung, Hervorhebung bei einer 6 und Verlauf der letzten 6 Würfe – ideal fürs Auspacken der Geschenke. Nach Weihnachten über PG_XMAS_ENABLED = false oder Entfernen der markierten XMAS-SEASON-2026-Blöcke spurlos abschaltbar."],"en":["Christmas Special (easy to toggle off): Santa hat resting on the “s” of the Partygames title plus a small die icon wearing a Santa hat right below “Invite friends”.","Christmas die: Opens a clean modal (#xmas-dice-modal, DE / EN / PD, Default & Dark Mode) with a big d6, roll animation (respects prefers-reduced-motion), fair crypto RNG, subtle sound/haptic feedback, golden highlight on a 6, and a list of the last 6 rolls — perfect for deciding who unwraps gifts first. Can be disabled cleanly after Christmas via PG_XMAS_ENABLED = false or by removing the XMAS-SEASON-2026 blocks."],"pd":["Wiehnachts-Spezial (licht uttoschalten): Wiehnachtsmütz achter op dat „s“ vun’n Partygames-Schrifttoog un en lütt Wörpelsymbol mit Mütz direkt ünner „Freunde einladen“.","Wiehnachtswörpel: Maakt en korten Dialog (#xmas-dice-modal, DE / EN / PD, Default & Dark Mode) mit grooten W6, Wörpel-Animatschoon, fairn Tofallsgenerator, lisen Sound/Vibration, goldenen Glanz bi en 6 un de lesten 6 Wörp. Na Wiehnachten över PG_XMAS_ENABLED = false oder Rutnehmen vun de XMAS-SEASON-2026-Blöcke eenfach wedder weg."]}},{"version":"10.2.6","changes":{"de":["Hochstapler (Eigene Begriffe): Neues aufklappbares Panel „Eigene Begriffe verwalten“ im Setup mit eigenem Speicher (collection-hochstapler-custom, getrennt von der hochstapler-begriffe.json-Zusatzliste). Unterstützt Direkteingabe (zeilenweise oder kommagetrennt, Kategorie frei wählbar oder aus Vorschlagsliste), Import von .json (Format 1, auch zweisprachig) und .txt, JSON-Export/Teilen sowie Löschen einzelner Kategorien oder der gesamten eigenen Liste.","Begriffsquellen & Backup-Präzisierung: Das Dropdown „Begriffsquelle“ bietet jetzt zusätzlich „Nur eigene Begriffe“ und führt alle drei Quellen zusammen („Alle (Eingebaut + Zusatzliste + Eigene)“). Im Backup-Modal wird nun sauber zwischen „Hochstapler-Zusatzliste (Cache)“ und „Eigene Hochstapler-Begriffe“ unterschieden."],"en":["Impostor (Custom words): Added a collapsible “Manage custom words” panel in setup backed by its own storage key (collection-hochstapler-custom, separate from the hochstapler-begriffe.json extra list). Supports direct text entry (line- or comma-separated, pick or create a category), importing .json (format 1, incl. bilingual) and .txt files, exporting/sharing as JSON, and deleting individual categories or the full custom list.","Term sources & Backup clarity: The “Term source” selector now includes “Custom terms only” and merges all three sources (“All (Built-in + extra list + custom)”). The Backup modal now clearly distinguishes between “Impostor extra list (cache)” and “Custom Impostor words”."],"pd":["Hochstapler (Egene Begrippe): Neeget opklappbort Panel „Egene Begrippe verwalten“ in’t Setup mit egenem Spieker (collection-hochstapler-custom, trennt vun hochstapler-begriffe.json). Kann Direktingaav (Reeg för Reeg oder mit Komma), Import vun .json (Formaat 1) & .txt, JSON-Export/Delen un Löschen vun enkelte Kategorien oder all egenen Begrippe.","Bornen & Backup: „Begrepen-Born“ hett nu ok „Bloots egene Begrippe“ un „All (Inbuut + Tosatzlist + Egene)“. Dat Backup-Modal ünnerscheedt nu sauber twüschen „Hochstapler-Tosatzlist (Cache)“ un „Egene Hochstapler-Begrippe“."]}},{"version":"10.2.5","changes":{"de":["Dark-Mode-Kontrastfix: Die Schrift auf den drei gelben Aktionsbuttons (#pwa-install.pwa-ready, #update-dialog #update-install und #pg-portrait-guard button) bleibt jetzt mit !important klar dunkel (#10251b / #13251a, Kontrast ≥ 9,5:1 statt 1,67:1).","Daten & Backup (Globales Zurücksetzen): Neuer zweistufiger Gefahrenbereich in #pg-backup-modal zum gezielten Löschen aller Partygames-Einträge im localStorage (nur Präfixe partygames_, collection-, schwimmen_, inkl. temporärer Schwimmen-Session-Keys) mit Direkt-Backup-Button, Bestätigungs-Checkbox, Hinweis zu anderen Domains/Offline-Cache und anschließendem Neuladen."],"en":["Dark Mode contrast fix: Kept dark text (!important, #10251b / #13251a, ≥ 9.5:1 contrast instead of 1.67:1) on the three yellow action buttons (#pwa-install.pwa-ready, #update-dialog #update-install, and #pg-portrait-guard button).","Data & Backup (Global reset): Added a two-step danger zone in #pg-backup-modal to clear all Partygames localStorage keys only (prefixes partygames_, collection-, schwimmen_, plus temporary Schwimmen session keys) with a quick backup-first button, confirmation checkbox, note about other apps/offline cache, and automatic reload."],"pd":["Dark-Mode-Kontrastfix: De Schrift op de dree gelen Knööp (#pwa-install.pwa-ready, #update-dialog #update-install un #pg-portrait-guard button) blifft nu mit !important düütlich dunkel (#10251b / #13251a, ≥ 9,5:1 statt 1,67:1).","Daten & Backup (Global trüggsetten): Neege tweestufige Gefohrenbereich in #pg-backup-modal, um all Partygames-Indrääg in’n localStorage (bloots Präfixen partygames_, collection-, schwimmen_, plus tietwies Schwimmen-Session-Keys) mit Backup-Knopp vörher, Bestätigungs-Haken un Nee-Laden to löschen."]}},{"version":"10.2.4","changes":{"de":["PWA (Opera Android & Update-Hilfe): Opera auf Android hat eine eigene Anleitung mit dem exakten Menüpfad „⋮ → Hinzufügen zu… → Startseite“, Chrome-Tipp für eine echte WebAPK und hervorgehobenem „Link kopieren“-Button; update.html ergänzt einen kurzen Backup-Hinweis. Der Service Worker gibt Kern-Assets (.js, .json, .webmanifest) jetzt 10 s Timeout und 1 Wiederholversuch.","Bugfixes & Sicherheit: Backgammon schließt #bg-resign-modal jetzt bei jedem Spiel-/Angebotswechsel sowie Settings-, Statistik- und Diagnose-Dialog in bgLeave(); Werwolf blendet geheime Ansichten jetzt auch bei window.blur aus; toten Schwimmen-Code connectManual() entfernt; Backup-Import verlangt format: \"partygames-backup\", prüft schemaVersion sowie ein Einzelwert- und Gesamtlimit (3,5 MB / 4,5 MB).","Feinschliff & Aufräumen: Footer-Links („Update-Hilfe“, „Impressum“) auf EN/PD übersetzbar gemacht (nur Versionslabel, TURN-Badge und Backup-Button bleiben geschützt), Backgammon-Regeltext um Matches bis 11 Punkte, Spiegel-Brett, Aufgabe-Angebot, Rückschau/Luck und .mat-Export ergänzt, kompakte Meiern-Chips auf „Raus“ / „Out“ / „Rut“ gekürzt und 21 exakt doppelte CSS-Zeilen entfernt."],"en":["PWA (Opera Android & update help): Split Opera Android from Edge with the exact menu path “⋮ → Add to… → Home screen”, a Chrome tip for a full WebAPK, and a highlighted Copy link button; added a backup tip to update.html. Service Worker now gives core assets (.js, .json, .webmanifest) a 10 s timeout and 1 retry.","Bugfixes & hardening: Backgammon now closes #bg-resign-modal on game/phase changes and closes Settings, Stats, and Diagnostics modals inside bgLeave(); Werewolf now covers private views on window.blur; removed dead Schwimmen function connectManual(); Backup import now requires format: \"partygames-backup\", checks schemaVersion, and caps individual value and total sizes (3.5 MB / 4.5 MB).","Polish & cleanup: Made footer links (“Update help”, “Legal notice”) translatable in EN/PD while keeping the version label, TURN badge, and Backup button protected; updated Backgammon rules text (matches up to 11 pts, mirror board, resign offers, Review/Luck, .mat export); shortened compact Mia chip status to “Out”; removed 21 exact duplicate CSS lines."],"pd":["PWA (Opera Android & Update-Hülp): Opera op Android hett nu ene egene Anleiden mit „⋮ → Hinnerdoon to… → Startseite“, Chrome-Tipp för en echte WebAPK un „Link koperen“; update.html hett en korten Backup-Henwies. Service Worker gifft Kern-Assets (.js, .json, .webmanifest) nu 10 s Timeout un 1 Wedderhalen.","Bugfixes & Sekerheit: Backgammon maakt #bg-resign-modal bi Spöl-/Phasenwessel un Opschonen-/Statistik-/Diagnose-Dialogen bi bgLeave() to; Werwulf schuult nu ok bi window.blur; doden Schwimmen-Code connectManual() rutnahmen; Backup-Import verlangt format: \"partygames-backup\", pröövt schemaVersion un Gröttenlimits (3,5 MB / 4,5 MB).","Fienarbeid & Opgrümen: Footer-Links („Update-Hülp“, „Impressum“) för EN/PD översettbor maakt, Backgammon-Regeln aktualiseert (bet 11 Punkte, Spegel-Brett, Upgaav, Trüggkiek/Luck & .mat), Meiern-Chips op „Rut“ kött un 21 exakt dubbelte CSS-Reegen rutnahmen."]}},{"version":"10.2.3","changes":{"de":["PWA-Installation (Web Install API-Fallback): Falls kein beforeinstallprompt-Event vorliegt, nutzt Partygames optional navigator.install() (u. a. Chrome/Edge 158+ über HTTPS außerhalb von In-App-Browsern). Ein abgebrochener Dialog (AbortError) öffnet keine Zusatzanleitung; bei sonstigen Fehlern fällt der Button automatisch auf das Anleitungs-Modal zurück.","PWA-Installation (Firefox für Windows): Eigene Anleitung „Windows · Firefox (ab v143)“ für das Anheften an die Taskleiste über die Adressleiste (Microsoft-Store-Version ab Firefox 150) sowie aktualisierter Hinweis für macOS, Linux und ältere Windows-Versionen."],"en":["PWA install (Web Install API fallback): When no beforeinstallprompt event is available, Partygames optionally calls navigator.install() (e.g. Chrome/Edge 158+ over HTTPS outside in-app browsers). Dismissing the dialog (AbortError) does not open the guide; other errors automatically fall back to the installation modal.","PWA install (Firefox on Windows): Added a dedicated “Windows · Firefox (143+)” guide for pinning web apps to the taskbar from the address bar (Microsoft Store build from Firefox 150), plus updated guidance for macOS, Linux, and older Windows versions."],"pd":["PWA-Installatschoon (Web Install API-Fallback): Wenn keen beforeinstallprompt dor is, bruukt Partygames optional navigator.install() (t. B. Chrome/Edge 158+ över HTTPS buten vun In-App-Browsern). Bi’t Afbreken (AbortError) geiht keen extra Anleiden up; bi anner Fehler schalt de Knopp automatisch op dat Anleidens-Modal trügg.","PWA-Installatschoon (Firefox för Windows): Egene Anleiden „Windows · Firefox (af v143)“ för dat Anheften an de Taskliest över de Adressliest (Microsoft-Store-Verschoon af Firefox 150) un aktualiseerten Henwies för macOS, Linux un öllere Windows-Verschonen."]}},{"version":"10.2.2","changes":{"de":["Daten & Backup (Export / Import für localStorage): Neuer Dialog (#pg-backup-modal, erreichbar über „Backup“ im Footer sowie direkt aus dem PWA-Installationsdialog) sichert alle App-Daten (Statistiken inkl. Backgammon-Elo/Luck/.mat-Archiv, Spiel-Setups, Namen, Tutorials, eigene Hochstapler-Begriffe, Sprache, Design und Ton) als JSON-Datei zum Teilen oder Herunterladen.","Sicherer Import mit Vorschau: Zeigt Dateigröße, Datum, Version und enthaltene Kategorien vor dem Überschreiben, unterstützt Zusammenführen oder exakte 1:1-Wiederherstellung („vorher löschen“), prüft erlaubte Schlüsselpräfixe (partygames_, collection-, schwimmen_) und rollt bei Speicherfehlern sauber zurück."],"en":["Data & Backup (localStorage Export / Import): Added #pg-backup-modal (accessible from “Backup” in the footer and directly from the PWA install dialog) to export all app data (stats incl. Backgammon Elo/Luck/.mat archive, game setups, names, tutorials, custom Impostor words, language, theme, and sound) as a shareable/downloadable JSON file.","Safe import with preview: Displays size, date, version, and included categories before applying, supports merging or clean 1:1 restore (“clear existing data first”), enforces key-prefix validation (partygames_, collection-, schwimmen_), and rolls back cleanly on storage errors."],"pd":["Daten & Backup (localStorage Export / Import): Neege Dialog (#pg-backup-modal, över „Backup“ in’n Footer un direkt ut den PWA-Installatschoonsdialog) sekert all App-Daten (Statistiken inkl. Backgammon-Elo/Luck/.mat-Archiv, Spöl-Setups, Naams, Tutorials, egene Begrippe, Spraak, Design & Ton) as JSON-Datei.","Sekern Import mit Vörschau: Wiest Grött, Datum, Verschoon un Kategorien vör’t Överschrieven, kann tosamenföhren oder 1:1 wedderherstellen („vörher löschen“), pröövt Präfixen (partygames_, collection-, schwimmen_) un rullt bi Spiekerfehler sauber trügg."]}},{"version":"10.2.1","changes":{"de":["PWA-Installation (Modal, Erkennung & Symbole): Das bisherige Alert-Fenster wurde durch einen eigenen Dialog (#pwa-install-modal, Default & Dark Mode, DE / EN / PD) ersetzt. Er erkennt In-App-Browser (z. B. WhatsApp, Signal, Telegram, Instagram, Facebook, Android-WebView), iOS/iPadOS (Safari vs. Chrome/Firefox/Edge), Android (Chrome/Brave, Samsung Internet, Firefox, Edge/Opera), Desktop (Chrome, Edge, macOS Safari, Firefox) sowie lokale file://-Aufrufe und zeigt passende Schritte mit SVG-Symbolen samt Browser-Umschalter.","PWA-Installation (Link kopieren, Button-Status & Manifest): Bei In-App-Browsern, iOS-Fremdbrowsern und Desktop-Firefox bietet der Dialog direkt „Link kopieren“ (mit Fallback-Eingabefeld); der Installations-Button unterscheidet klar zwischen „Jetzt als App installieren“ (wenn das native Prompt bereitsteht) und „Als App installieren · Anleitung“. In manifest.webmanifest wurden id, lang und explizites purpose: \"any\" ergänzt."],"en":["PWA install guide (Modal, detection & icons): Replaced the plain alert dialog with a dedicated in-app modal (#pwa-install-modal, Default & Dark Mode, DE / EN / PD). Detects in-app browsers (e.g. WhatsApp, Signal, Telegram, Instagram, Facebook, Android WebView), iOS/iPadOS (Safari vs. Chrome/Firefox/Edge), Android (Chrome/Brave, Samsung Internet, Firefox, Edge/Opera), desktop (Chrome, Edge, macOS Safari, Firefox), and local file:// launches, showing tailored steps with SVG icons and a manual browser switcher.","PWA install guide (Copy link, button state & manifest): Adds a “Copy link” button (with manual fallback input) for in-app browsers, third-party iOS browsers, and desktop Firefox; dynamically toggles the button label between “Install app now” (when native prompt is ready) and “Install app · Guide”; adds id, lang, and explicit purpose: \"any\" to manifest.webmanifest."],"pd":["PWA-Installatschoon (Modal, Kenner & Symbole): Dat ole Alert-Finster is dör een egen Dialog (#pwa-install-modal, Default & Dark Mode, DE / EN / PD) ersetzt. Kennt In-App-Browser (t. B. WhatsApp, Signal, Telegram, Instagram, Facebook), iOS/iPadOS (Safari vs. anner Browser), Android (Chrome/Brave, Samsung Internet, Firefox, Edge/Opera), Desktop (Chrome, Edge, macOS Safari, Firefox) un file://-Dateien un wiest passende Schreed mit SVG-Symbolen un Browser-Utsöker.","PWA-Installatschoon (Link koperen, Knopp-Text & Manifest): Biddt „Link koperen“ (mit Fallback-Feld) för In-App-Browser, iOS-Fremdbrowser un Desktop-Firefox an; de Knopp wesselt twüschen „Nu as App installeren“ (wenn dat Prompt klaar is) un „As App installeren · Anleiden“. In manifest.webmanifest sünd id, lang un purpose: \"any\" ergänzt."]}},{"version":"10.2.0","changes":{"de":["Meiern (Kompaktes Layout & 4er-Spielerchips): Spielerchips stehen im kompakten 4er-Raster und zeigen nur noch Name (gekürzt mit Tooltip) und Zähler ohne Farbtext, sodass auch größere Runden (bis 12 Personen) übersichtlich bleiben; Würfel, Abstände und die 21 Ansage-Buttons wurden verdichtet, damit der vollständige Bestätigen-Button direkt mit aufs Smartphone-Display passt.","Meiern (Pasch & Mäxchen hervorgehoben): Alle sechs Pasch-Zahlen (11–66) sind in warmem Terrakotta-Orange und Mäxchen (21 ★) mit goldenem Rand abgesetzt; der ausgewählte Wert bleibt im Default- und Dark Mode klar kontrastiert.","Changelog aufgeräumt: Die 21 Einträge von v10.0.0 bis v10.1.18 wurden in sw.js kompakt in einem Sammeleintrag (v10.1.18) gebündelt."],"en":["Mia (Compact layout & 4-column player chips): Player chips now use a compact 4-column grid showing only name (truncated with tooltip) and counter without color labels so larger groups (up to 12) stay compact; dice, spacing, and all 21 bid buttons were tightened so the full confirm button fits on mobile screens.","Mia (Doubles & Mia highlights): All six doubles (11–66) are highlighted in warm terracotta-orange and Mia (21 ★) uses a golden border and label, with high-contrast selected states in both Default and Dark Mode.","Changelog cleanup: Consolidated the 21 entries from v10.0.0 through v10.1.18 into one summary entry (v10.1.18) in sw.js."],"pd":["Meiern (Kompakt Layout & 4er-Spelerchips): Spelerchips staht in’t kompakte 4er-Raster un wiest bloots noch Naam (afkött mit Tooltip) un Teller ahn Farvtext, so dat ok gröttere Runnen (bet 12 Lüüd) översichtlich blievt; Wörpel, Afstännen un de 21 Ansage-Knööp sünd dichter maakt, so dat de ganze Bestätigen-Knopp op’t Handy-Display passt.","Meiern (Pasch & Mäxchen afsett): All söss Pasch-Tahlen (11–66) sünd in warm Terrakotta-Orange un Mäxchen (21 ★) mit goldenen Rand afsett; de utwählte Weert blifft in’n Default- un Dark Mode good to sehn.","Changelog opgrüümt: De 21 Indrääg vun v10.0.0 bet v10.1.18 sünd in sw.js in eenen Sammelindrag (v10.1.18) tosamenfaat."]}},{"version":"10.1.18","changes":{"de":["Zusammenfassung v10.0.0–v10.1.18 (Backgammon): 2-Ply-KI v3.4 mit Prime-/Containment-Logik, EPC-6, exactHitProb(), Match-/Crawford-/Cube-bewusstem Dopplerwürfel, realistischen Stufen (Turnier / Experte / Meister, Elo 1.100–1.900), asynchronem 1-Ply-Würfelglück (Luck inkl. Statistik/CSV über luckGames & META4), Match-Rückschau & Top-Fehler, JellyFish-.mat-Export & 5er-Ringpuffer in der Statistik, Web-Audio-Effekten, Lande-Animation, 7/9/11-Punkte-Matches, Jacoby- & Beaver-Regel, Spiegel-Brett, Aufgabe-Angebot (×1/×2/×3), In-Game-Optionen, Pip-Differenz, eigenen Punktnummern, „An + Skip“, 45-s-Reconnect, Diagnose & KI-Zugprotokoll-Fix.","Zusammenfassung v10.0.0–v10.1.18 (Schach & Schwimmen): Schach-KI v3.3.2 (PVS/Aspiration/NMP/LMR/SEE, Tapered Eval, Mobilität, Freibauern, inkrementelles Zobrist-Hashing, 128K-TT mit Generationszähler, legales 127-Positionen-/179-Züge-Eröffnungsbuch), einheitliche Online-Rapid-Elo (450–1.900), Remis-/Revanche-Schutz & 45-s-Reconnect; Schwimmen mit großem 7–8–9-Button, Hausregel-Chips, GEKLOPFT-Restzügen, Online-Aktionslog, Host-Undo (inkl. KI-Snapshot-Schutz), Blitz-/31-KI-Feedback, Solo-KI ohne Weitergeben-Schritt & EN/PD-i18n.","Zusammenfassung v10.0.0–v10.1.18 (Kniffeln & weitere Spiele): Kniffel Pro (6× W6, 18 Kat.) & Kniffel Extreme (5× W6 + W10, 22 Kat., Extra-Wurf-Chips) inkl. Online-/KI-/CSV-Unterstützung, Block-UX & Fixes; Werwolf (Jäger-Schuss mit Liebespaar-Kaskade & Undo), Secret Hitler (Revanche-Fix & Sichtschutz), Hochstapler (In-App-Abstimmung & Sprachpools), Meiern (unbeatenMia, cover()-Sichtschutz, Trinkbilanz, Plattdeutsch), Perudo (Dudo-/Calza!-/Palifico-Fixes) & Pokern (Reconnect & Diagnose).","Zusammenfassung v10.0.0–v10.1.18 (Plattform & Qualität): PartygamesStats für alle 10 Spiele, App-Diagnose-Debug-Modus, einheitlicher Update-Dialog, 45-s-Reconnect/Heartbeats/Status-Banner/Sende-Feedback über die Online-Spiele, collection-languagechange-Umstellung, sw.js-Verschlankung und ergänzte EN/PD-Übersetzungen."],"en":["Summary v10.0.0–v10.1.18 (Backgammon): 2-ply AI v3.4 with prime/containment logic, EPC-6, exactHitProb(), match-/Crawford-/cube-aware doubling cube, calibrated tiers (Tournament / Expert / Master, Elo 1,100–1,900), async 1-ply roll Luck (persisted via luckGames & META4), Match Review & top mistakes, JellyFish .mat export & 5-match archive buffer, Web Audio SFX, landing animations, 7/9/11-point matches, Jacoby & Beaver rules, mirror board, resignation offers (×1/×2/×3), in-game Options, pip difference, own point numbers, “On + Skip”, 45 s reconnect, diagnostics & AI move-logging fix.","Summary v10.0.0–v10.1.18 (Chess & Thirty-One): Chess AI v3.3.2 (PVS/aspiration/NMP/LMR/SEE, tapered eval, mobility, passed pawns, incremental Zobrist hashing, 128K aged TT, verified 127-position / 179-move opening book), unified Online Rapid Elo (450–1,900), draw/rematch safeguards & 45 s reconnect; Thirty-One with prominent 7–8–9 button, house-rule chips, KNOCKED turn countdown, online last-action log, Host Undo (with AI snapshot protection), Blitz/31 AI callouts, solo AI flow & EN/PD i18n.","Summary v10.0.0–v10.1.18 (Yahtzee & other games): Yahtzee Pro (6× d6, 18 cats) & Yahtzee Extreme (5× d6 + d10, 22 cats, extra-roll chips) with online/AI/CSV support, sheet UX & fixes; Werewolf (Hunter shot with Lovers cascade & undo), Secret Hitler (rematch fix & privacy), Impostor (in-app voting & per-language word pools), Mia (unbeatenMia, cover() privacy, drinking tally, Low German), Perudo (Dudo/Calza!/Palifico fixes) & Poker (reconnect & diagnostics).","Summary v10.0.0–v10.1.18 (Platform & quality): PartygamesStats across all 10 games, App Diagnostics debug mode, unified update dialog, 45 s reconnect/heartbeats/status banners/send feedback across online games, collection-languagechange migration, slimmed sw.js, and expanded EN/PD translations."],"pd":["Tosamenfaten v10.0.0–v10.1.18 (Backgammon): 2-Ply-KI v3.4 mit Prime-/Containment-Logik, EPC-6, exactHitProb(), Match-/Crawford-/Cube-Logik, kalibreerte Stufen (Turnier / Expert / Meester, Elo 1.100–1.900), 1-Ply-Wörpelglück (Luck mit luckGames & META4 in Statistik/CSV), Match-Trüggkiek & Top-Fehler, .mat-Export & 5er-Archiv, Web-Audio, Lande-Animatschoon, 7/9/11-Punkte-Matches, Jacoby & Beaver, Spegel-Brett, Upgaav-Anbott (×1/×2/×3), In-Game-Opschonen, Pip-Differenz, egen Punktnummern, „An + Skip“, 45-s-Reconnect & KI-Protokoll-Fix.","Tosamenfaten v10.0.0–v10.1.18 (Schach & Swemmen): Schach-KI v3.3.2 (PVS/NMP/LMR/SEE, Tapered Eval, Mobilität, Freebuurn, Zobrist-Hashing, 128K-TT mit Generatschoonsteller, prööft 127-Stellungen-Apenbook), Online-Rapid-Elo (450–1.900), Remis-/Revanche-Schuul & 45-s-Reconnect; Swemmen mit grooten 7–8–9-Knopp, Regel-Chips, KLOPPT-Resttöög, Online-Akschoonslog, Host-Undo (mit KI-Schuul), Blitz-/31-Mellen & EN/PD-i18n.","Tosamenfaten v10.0.0–v10.1.18 (Kniffeln & anner Spölen): Kniffel Pro (6× W6, 18 Kat.) & Kniffel Extreme (5× W6 + W10, 22 Kat., Extra-Wörp-Chips) inkl. Online/KI/CSV & Fixes; Werwulf (Jäger-Schööt mit Leevpaar-Kaskade & Undo), Secret Hitler (Revanche & Sichtschutz), Hochstapler (In-App-Afstimmen & Spraak-Pool), Meiern (unbeatenMia, cover(), Drink-Bilanz, Plattdüütsch), Perudo (Dudo/Calza!/Palifico) & Pokern (Reconnect & Diagnose).","Tosamenfaten v10.0.0–v10.1.18 (Plattform & Qualität): PartygamesStats för all 10 Spölen, App-Diagnose-Debug-Modus, eenheitlichen Update-Dialog, 45-s-Reconnect/Heartbeats/Status-Banner, collection-languagechange, slankere sw.js un EN/PD-Översetten."]}},{"version":"9.2.1","changes":{"de":["Zusammenfassung v9.0.0–v9.2.1: Schach- und Backgammon-Tutorials mit Regeleinführung und Wischgesten ausgebaut, Backgammon-Brett im Dark Mode und Würfelposition verbessert, einheitlicher „Partie verlassen?“-Dialog für alle Spiele, überarbeitete Online-Lobbys mit übersichtlicher Status- und Diagnosezeile sowie umschaltbarem Log-Level in der App-Diagnose."],"en":["Summary v9.0.0–v9.2.1: Expanded Chess and Backgammon tutorials with rule intros and swipe navigation, improved Backgammon dark mode and dice placement, unified “Leave game?” confirmation across all games, cleaner online lobbies with a consistent status/diagnostics footer, and toggleable logging in App Diagnostics."],"pd":["Tosamenfaten v9.0.0–v9.2.1: Schach- un Backgammon-Tutorials mit Regelinleiden un Wischgesten utboot, Backgammon-Brett in’n Dark Mode un Wörpelplatz verbetert, eenheitliche „Partie verlaten?“-Fraag för all Spölen, opgrümte Online-Lobbys mit Status-/Diagnosezeil un ümschaltbaar Log-Level in de App-Diagnose."]}},{"version":"8.9.9","changes":{"de":["Zusammenfassung v8.0.0–v8.9.9: Neues Spiel Backgammon (7-Stufen-KI, Web Worker, Match Coach, Einsteiger- & Fortgeschrittenen-Tutorial), Cloudflare-Realtime-TURN-Anbindung für stabiles Online-Multiplayer, integrierte App-/Netzwerk-/Backgammon-Diagnose, globale Fehlerdiagnose, einheitliche Statistik-Modals mit Einzel-/Gesamt-Reset sowie UI-/Dark-Mode- und DE/EN/PD-Feinschliff.","Backgammon-Details: Würfel in Steinfarbe (Schwarz links, Weiß rechts, vertikal zentriert), kompakte Bar-Buttons (✓ / ↩), Option „Letzter Zug markieren“ (Ein, Aus, Nur Gegner) lokal & online, KI-Bilanz (1–7) sowie Trennung von Coach-Übungspartien und Rangliste."],"en":["Summary v8.0.0–v8.9.9: Added Backgammon (7-level AI, Web Worker, Match Coach, beginner & advanced tutorials), Cloudflare Realtime TURN integration for reliable online multiplayer, integrated app/network/Backgammon diagnostics, global error log, unified stats modals with single/all reset, plus UI/dark-mode and DE/EN/PD polish.","Backgammon highlights: Checker-colored dice (Black left, White right, vertically centered), compact bar buttons (✓ / ↩), “Highlight last move” option (On, Off, Opponent only) locally & online, AI stats (1–7), and separation of coached practice matches from ranked stats."],"pd":["Tosamenfaten v8.0.0–v8.9.9: Nieg Spöl Backgammon (7-Stufen-KI, Web Worker, Match Coach, Instieger- & Fortschreden-Tutorial), Cloudflare-Realtime-TURN för stabiel Online-Spölen, App-/Nettwark-/Backgammon-Diagnose, globale Fehlerdiagnose, eenheitliche Statistik-Modals mit Eenkel-/All-Trüggsetten un UI-/Dark-Mode-/PD-Fienarbeit.","Backgammon-Details: Wörpels in Steenfarv (Swatt links, Witt rechts, in de Hööch zentreert), lütte Bar-Knööp (✓ / ↩), „Letzten Toog markeeren“ (An, Ut, Bloots Gegner) lokal & online, KI-Bilanz (1–7) un Övenspartien mit Coach ahn Ranglist."]}},{"version":"7.9.0","changes":{"de":["Zusammenfassung 7.0.0–7.9.x: Sammlung auf 10 Spiele im 5×2-Raster ausgebaut – neu hinzugekommen sind Pokern (Texas Hold’em, Offline-KI & Online), Schach (Offline/Online, 10-Stufen-KI-Schieberegler, 10 Einsteiger- & 20 Fortgeschrittenen-Lektionen, Coach-Übungspartie, CSV) und Backgammon (Offline/Online, 5-Stufen-KI, Match/Dopplerwürfel, Einsteiger-/Fortgeschrittenen-Tutorial, Coach-Übungspartie, CSV, manueller Querformat-Umschalter). Dazu kamen Plattdeutsch (Emsland) als 3. Sprache, der zentrale Online-Stack (PartygamesNet) inkl. Netzwerkdiagnose, Dark-Mode-Feinschliff und aktualisierte Dokumentation."],"en":["Summary 7.0.0–7.9.x: Expanded the collection to 10 games in a 5×2 grid — added Texas Hold’em Poker (offline AI & online), Chess (offline/online, 10-level AI slider, 10 beginner & 20 advanced lessons, coached practice match, CSV), and Backgammon (offline/online, 5-level AI, match/doubling cube, beginner/advanced tutorials, coached practice match, CSV, manual landscape toggle). Also added Low German (Emsland) as a 3rd language, the unified PartygamesNet online stack with diagnostics, dark-mode polish, and updated docs."],"pd":["Tosamenfaten 7.0.0–7.9.x: Sammlung up 10 Spölen in’t 5×2-Raster utboot – nee dortokamen sünd Pokern (Texas Hold’em, Offline-KI & Online), Schach (Offline/Online, 10-Stufen-KI-Schuuvregler, 10 Instieger- & 20 Fortschreden-Lektschoonen, Coach-Övenspartie, CSV) un Backgammon (Offline/Online, 5-Stufen-KI, Match/Verdubbel-Wörpel, Tutorials, Coach-Övenspartie, CSV, manuellen Dweerformat-Ümschalter). Dorto kemen Plattdüütsch (Emsland) as 3. Spraak, de zentrale Online-Stack (PartygamesNet) inkl. Nettwarkdiagnose, Dark-Mode-Fiensliep un aktualiseerte Dokumentatschoon."]}},{"version":"6.9.5","changes":{"de":["Zusammenfassung 6.0.0–6.9.x: Perudo als neues Spiel ergänzt, Kniffeln mit KI/Optionen/CSV-Export & Online-Lobby ausgebaut, einheitliches Hauptmenü und Dark-Mode-Kontraste umgesetzt."],"en":["Summary 6.0.0–6.9.x: Added Perudo, expanded Yahtzee with AI/options/CSV export & online lobby, unified the main menu, and improved dark-mode contrast."],"pd":["Tosamenfaten 6.0.0–6.9.x: Perudo as nee Spöl dorto, Kniffeln mit KI/Optschonen/CSV-Export & Online-Lobby utboot, een eenheitlich Hööftmenü un Dark-Mode-Kontraste maakt."]}},{"version":"5.9.9","changes":{"de":["Zusammenfassung 5.0.0–5.9.x: Sammlung auf „Partygames“ erweitert, Hochstapler, Werwolf, Secret Hitler, Meiern und Kniffeln ergänzt sowie Update-Glocke, Themes und Desktop-Layout aufgebaut."],"en":["Summary 5.0.0–5.9.x: Expanded the collection to “Partygames”, added Impostor, Werewolf, Secret Hitler, Mia, and Yahtzee, and introduced the update bell, themes, and desktop layout."],"pd":["Tosamenfaten 5.0.0–5.9.x: Sammlung up „Partygames“ utboot, Hochstapler, Werwulv, Secret Hitler, Meiern un Kniffeln dorto un Update-Glocke, Themes un Desktop-Layout inricht."]}},{"version":"4.9.9","changes":{"de":["Zusammenfassung 4.0.0–4.9.x: Schwimmen mit privaten Kartenansichten, Geberentscheidung, 7–8–9-Regel, Wischauswahl, eingebetteten SVG-Karten, Match-Statistik, Netzwerkdiagnose und Reload-Schutz ausgebaut."],"en":["Summary 4.0.0–4.9.x: Expanded Thirty-One with private card views, dealer choice, 7–8–9 rule, swipe selection, embedded SVG cards, match stats, network diagnostics, and reload protection."],"pd":["Tosamenfaten 4.0.0–4.9.x: Swemmen mit private Kortenansichten, Geverentscheedung, 7–8–9-Regel, Wischutwahl, inbouede SVG-Korten, Match-Statistik, Nettwarkdiagnose un Reload-Schutz utboot."]}},{"version":"3.9.9","changes":{"de":["Zusammenfassung 3.0.0–3.9.x: Lobby-Erstellung mit Rückmeldung bei belegten Raumcodes, angepasste Versionsanzeige und Spielbezeichnung."],"en":["Summary 3.0.0–3.9.x: Lobby creation with feedback on occupied room codes, revised version display, and game naming."],"pd":["Tosamenfaten 3.0.0–3.9.x: Lobby-Maken mit Antwoort bi besette Ruumcodes, anpasste Versionswiesung un Spölnaam."]}},{"version":"2.9.9","changes":{"de":["Zusammenfassung 2.0.0–2.9.x: Grundspiel Schwimmen für Pass-and-Play und Raumcode-Multiplayer, Blitz-/Knack-Wertung, Lebensübersicht, 7–8–9-Mitte und mobile Verbesserungen."],"en":["Summary 2.0.0–2.9.x: Core Thirty-One game for pass-and-play and room-code multiplayer, Blitz/Knack scoring, lives overview, 7–8–9 center rule, and mobile improvements."],"pd":["Tosamenfaten 2.0.0–2.9.x: Grundspöl Swemmen för Pass-and-Play un Ruumcode-Multiplayer, Blitz-/Knack-Wertung, Levensöversicht, 7–8–9-Mitt un mobile Verbeterungen."]}}];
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
        // Core JS/JSON/manifest assets get a longer timeout and 1 retry; failures still must not block the validated shell.
        const optionalAssets = SHELL.slice(1).map(async path => {
            const isCore = /\.(?:js|json|webmanifest)$/i.test(path);
            let asset;
            try {
                asset = await releaseFetch(path, isCore ? 10000 : 5000);
            } catch (err) {
                if (!isCore) throw err;
                await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS));
                asset = await releaseFetch(path, 10000);
            }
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
