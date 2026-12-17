# consenticide

We value your privacy. Unfortunately, so does everyone else. A filter list that blocks cookie banners, consent pop-ups, and other unsolicited negotiations with your 847 trusted partners.

consenticide blendet Cookie- und Consent-Banner aus und klappt die Leerflächen ein, die entfernte Werbung auf Websites hinterlässt. Es gibt zwei Wege: eine Filterliste für uBlock Origin und eine Chrome-Erweiterung. Die Erweiterung kann mehr, weil sie zusätzlich per Skript eingreift.

Beide klicken nichts an und erteilen keine Einwilligung in deinem Namen. Sie blenden nur aus.

## Filterliste für uBlock Origin

1. uBlock Origin öffnen, Dashboard (Zahnrad) aufrufen.
2. Reiter „Filterlisten“, unten „Importieren“ beziehungsweise „Eigene Listen“.
3. Diese URL einfügen:

   ```
   https://raw.githubusercontent.com/KGRNxo/consenticide/main/consenticide-filterlist.txt
   ```

4. „Änderungen übernehmen“.

Die Liste enthält 183 kosmetische Filter für die gängigen Consent-Plattformen (OneTrust, Cookiebot, Usercentrics, Sourcepoint, Didomi, Quantcast, TrustArc, Google Funding Choices, Borlabs, Complianz, CookieYes, Osano, Klaro, consentmanager, etracker, CCM19, Real Cookie Banner und weitere) plus Regeln für Werbe-Container und deren Leerflächen. Über die URL aktualisiert sie sich automatisch.

## Chrome-Erweiterung

Die Erweiterung liegt im Ordner `extension/` (Manifest V3, Version 1.1.0).

1. Repository herunterladen oder klonen.
2. Icons erzeugen, sie liegen als Binärdateien nicht im Repository:

   ```
   cd extension
   python3 tools/generate_icons.py
   ```

3. In Chrome `chrome://extensions` öffnen, Entwicklermodus einschalten.
4. „Entpackte Erweiterung laden“, den Ordner `extension` wählen.

Im Popup lassen sich die Erweiterung global und pro Website abschalten (Whitelist), die Option „Werbe-Leerflächen einklappen“ getrennt schalten und die Zahl ausgeblendeter Banner und eingeklappter Flächen ablesen. Einstellungen liegen in `chrome.storage.local`. Keine Telemetrie, keine externen Ressourcen.

## Funktionsweise

Die Erweiterung startet ihr Content Script bei `document_start` und injiziert CSS, bevor die Seite gezeichnet wird. Selektoren decken die verbreiteten Consent-Plattformen ab, eine Heuristik über Text-, Button- und Positionsmuster fängt unbekannte Banner. Ein MutationObserver erwischt nachgeladene Banner, Scroll-Sperren auf `html` und `body` werden aufgehoben, Backdrops mit ausgeblendet.

Werbe-Leerflächen: Bekannte Container wie `div-gpt-ad`, `ins.adsbygoogle`, `ad-container` sowie Taboola- und Outbrain-Widgets werden ausgeblendet. Leere Container mit Werbe-Klassen oder -IDs, die nur Platzhalter enthalten, klappt das Skript ein. Echte Inhalte bleiben unangetastet, Muster wie „download“ oder „header“ werden nicht getroffen.

Die Filterliste bildet dieselben Selektoren als kosmetische uBlock-Filter ab, inklusive `:has()`-Regeln für Eltern-Container, die nur Werbung enthalten, und Höhen-Reset per `:style()`.

## Grenzen

„Sämtliche“ Banner sind nicht garantierbar. Stark angepasste Banner, geschlossene Shadow DOMs und Canvas-Banner können durchrutschen. Die Selektorliste in `extension/selectors.js` und in der Filterliste lässt sich pflegen.

Ausblenden ist keine Einwilligung. Manche Seiten funktionieren ohne Auswahl eingeschränkt oder bleiben hinter ihrer Zustimmungsabfrage gesperrt, weil nichts angeklickt wird.

Die Filterliste kann Heuristik und MutationObserver der Erweiterung nur teilweise abbilden. Scroll-Sperren lassen sich mit kosmetischen Filtern nicht zuverlässig aufheben, dafür gibt es kein allgemein korrektes Scriptlet. Reserviert eine Seite den Werbeplatz über ihr eigenes Layout, hilft nur ein seitenbezogener Filter über uBlocks Elementauswahl.

## Lizenz

MIT, siehe [LICENSE](LICENSE).
