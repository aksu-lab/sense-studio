# Sense Studio

**[Anleitung für GitHub Pages, iPhone und Android](START-HIER.txt)**

Die Startseite öffnet das Labor. Die installierbare Web-App ist als statische Website vorbereitet. Im GitHub-Paket liegen alle benötigten Dateien in einer Ebene. Nach der Veröffentlichung per HTTPS funktioniert die Installation direkt aus Safari oder Chrome. Warte in der installierten App beim ersten Online-Start auf „Offline bereit“. Beim Wechsel von der Vorschau zur neuen Adresse können Galerie und Sammlung einzeln über ihre Sicherungen übertragen werden.

## Lokal testen
Im entpackten Verzeichnis mit python3 -m http.server 3000 starten und http://localhost:3000 in einem aktuellen Browser öffnen. Die Web-App nutzt Web Workers und DecompressionStream. Die HTML-Datei allein reicht nicht aus.

## Labor
Eine Prozentzahl antippen, ersetzen und mit Enter oder durch Verlassen des Felds übernehmen. Plus und Minus ändern den Wert um einen Prozentpunkt. Bis 100 % sind erlaubt. Zurücksetzen leert den Entwurf und lässt die Galerie erhalten. Rückgängig stellt den vorherigen Entwurf wieder her. Alte gespeicherte Teile werden beim Öffnen auf 100 % umgerechnet und erst beim erneuten Speichern überschrieben. Die Galerie bleibt pro Browser und Adresse lokal. Die vier schlichten Glasformen sind eigene Illustrationen. Nach erfolgreichem Speichern erscheint ein neuer leerer Flakon. Bei reduzierter Bewegung entfällt die Animation.

## Daten und Lizenz
Siehe credits.html. Die bearbeiteten Daten in pyramid.gz und finds.gz sind nur unter den Bedingungen von CC BY-NC-SA 4.0 zur nichtkommerziellen Nutzung enthalten. Vor einer kommerziellen Nutzung sind Daten- und Linkrechte gesondert zu klären. Der Katalog ist eine Momentaufnahme. Die Parfumo-Zuordnung ist ein automatischer Abgleich und kann abweichen. Suchaliase und die lokale Notenliste in lexicon.js beruhen auf demselben Katalog.

## Vergleich
engine.js berechnet aus dem Katalog einen invertierten Index. Die Notenliste wird über Kosinusähnlichkeit mit den eingegebenen Anteilen verglichen. Nicht belegte Restprozente haben keinen Einfluss. Der Katalog enthält keine echten Rezepturprozente. Weitere internationale Noten sind teilweise englisch und haben keine feste Phase. Eigene freigegebene JSON-Profile lassen sich über die Profilübersicht ergänzen. Eingabeformat und Beispiel sind im Importdialog angegeben.

## PDF aus der Galerie
Der Download wird lokal mit pdf-lib 1.17.1 erstellt (MIT, pdf-lib-LICENSE.txt). Die Tabelle zeigt digitale Anteile und mögliche Riechstoffe zur Orientierung. Für Noten ohne kuratierte Zuordnung wird auf einen passenden Duftakkord im Fachhandel verwiesen. Die Zuordnung ist keine Herstellungsformel.

## Mengenplan
Der Mengenplan bietet fünf wählbare Zielgrößen und Links zu beispielhaften Grundstoffen von Fraterworks. Das Rechenmodell gilt ausschließlich für Duftstreifen mit separat beschafften ethanolischen 1-%-Lösungen (1 g je 100 ml fertiger Lösung). Prozent mal Zielvolumen geteilt durch 100 ergibt die ml der Lösung. Freie Prozente entsprechen ungefähr dem zusätzlichen Parfümalkohol. Offene Zuordnungen erfordern eine fachliche Klärung. Kein Hautprodukt. Die Anbieterlinks belegen Grundstoffe, keine Verfügbarkeit der benötigten Verdünnungen.

## Sammlung und Random Scent

Die App startet immer im Labor. Über „Sammlung“ öffnest du die erste Edition. Auf „Alle Düfte“ kann man nach Name oder Marke suchen, nach Bereich und Spielstufe filtern und einen Wunschduft wählen. „Meine Funde“ enthält auch offene Karten. Mit „In Sammlung aufnehmen“ wird ein Fund als gesammelt gezählt. Ein erneuter Fund erhöht den Zähler derselben Karte. Eine Bestätigung ist dann nicht mehr nötig. Die Sammlung wird getrennt von Galerie und Entwürfen im Browser gespeichert. Unter „Sicherung“ werden offene und angenommene Funde exportiert und beim Einlesen mit vorhandenen Karten zusammengeführt.

| Ergebnis pro Klick | Chance | Düfte |
| --- | ---: | ---: |
| Eigene Kreation | 75 % | |
| Klassisch | 10 % | 2.248 |
| Besonders | 7 % | 1.376 |
| Selten | 4,5 % | 1.049 |
| Episch | 2,5 % | 734 |
| Legendär | 1 % | 358 |

Bei einer gezogenen Stufe wird gleichverteilt aus allen Karten dieser Stufe gewählt. Liegt der Wunschduft in dieser Stufe, wird er mit 25 % Wahrscheinlichkeit vorab gewählt. In den übrigen 75 % bleibt er in der regulären Auswahl. Beim Fund erlischt der Wunsch. Über die Raute neben „Random Scent“ kann man die Funktion ausschalten. Dann entstehen ausschließlich eigene Kreationen.

Ein Sammelfund zeigt das konkrete Katalogprofil und lässt die aktuelle Mischung unangetastet. Über „Als Studie mischen“ entsteht im Labor eine bearbeitbare Schätzung aus den Wahrnehmungsgewichten des Vergleichs. Bei mehreren Phasen bekommt eine Note eine der belegten Phasen. Fehlen Angaben, bleibt sie offen. Zum Vergleich wird das Originalprofil angeheftet. Die Studien verwenden keine Herstellerrezepturen.

Die Auswahl umfasst 5.765 Profile von 404 Marken aus dem eingebauten Katalog. Sie ist eine redaktionelle Momentaufnahme mit einer Mindestzahl von 100 Bewertungen. Details stehen in credits.html. Mit dem passenden CSV-Datensatz von LeDécanteur kann die Edition durch `python scripts/edition.py pfad/zum/datensatz.csv` aus dem Projektverzeichnis neu erstellt werden. Die Profilnummer der Quelladresse dient als dauerhafter Schlüssel. Der Vergleich nutzt weiterhin alle 137.668 Profile und eigene Importe.

## Freie Zufallsmischung
Die Zufallsauswahl kombiniert gleichverteilt 6 bis 18 Noten aus einer kuratierten Palette von 30 Noten mit unterschiedlichen Materialzuordnungen. Die Anteile ergeben genau 100 %. Der Zufallsverlauf merkt sich bis zu 20 Entwürfe im geöffneten Tab bis zum Neuladen. Er ist unabhängig vom automatischen Entwurfsverlauf. Für längerfristige Speicherung die Galerie verwenden. PDF und Mengenplan können direkt im Labor geöffnet werden. Die Auswahl ist ein Experiment für Teststreifen, keine geprüfte Hautrezeptur.

## Duftphasen und Effekte
Die Mischung gruppiert Noten nach Phase. Über den Notennamen lässt sich die Phase je Entwurf anpassen, über das Plus in der Gruppenüberschrift die Bibliothek filtern. Die Zuordnung wird in der Galerie gespeichert und im PDF angezeigt. Für zusätzliche Noten verwendet stages.js eine absolute Mehrheit bei mindestens drei Phasenangaben aus dem Katalog. Lizenz wie pyramid.gz, siehe credits.html. Unklare Noten bleiben ohne Zuordnung.

Soundeffekte starten nach der ersten Interaktion und werden lokal mit Web Audio erzeugt. Die Tonwahl wird im Browser gespeichert. Bei reduzierter Bewegung entfallen die Glasbruch- und Pipettenanimationen. Rückgängig stellt den letzten zurückgesetzten Entwurf in dieser Sitzung wieder her.

99.031 der 137.668 Profile enthalten mindestens eine Phasenzuordnung. Beim Kosinusvergleich wird der Beitrag jeder gemeinsamen Note nach ihrer Phase gewichtet. Gleiche Phasen zählen zu 100 %, benachbarte zu 75 %, Kopf und Basis zu 50 %. Bei fehlenden Angaben zählen 80 %. Bei mehreren Phasen gilt der beste Treffer. Diese Faktoren sind Modellannahmen.

Manrope · SIL Open Font License, siehe Manrope-OFL.txt.

## Vergleich und Bedienung
Die Rangliste umfasst bis zu zwölf Profile mit gemeinsamen Noten. Auf großen Bildschirmen sind sechs davon direkt sichtbar. Auf kleinen Bildschirmen lässt sich die Reihe seitlich durchwischen. Beim Bearbeiten einer Note in der Bibliothek bleibt die Liste auch während der asynchronen Neuberechnung an ihrer Bildschirmposition. Hover und Scrollen bleiben lautlos.

## Referenz und Flakonfarbe
In der Detailansicht eines Treffers oder in der Katalogsuche lässt sich ein Duft als Referenz anheften. Seine Ähnlichkeit wird bei jeder Änderung neu berechnet, auch außerhalb der zwölf besten Treffer. Beim Anheften merkt sich die App den Ausgangswert. Die Änderung in Prozentpunkten bleibt auch nach dem Neuladen sichtbar, bis du die Referenz löst oder ersetzt.

Ein neuer Entwurf bekommt einen von acht abgestimmten Farbverläufen. Beim Zurücksetzen, Speichern und Zufallsmischen wechselt die Farbe für den nächsten Entwurf. Die Galerie speichert den Farbindex zusammen mit der Mischung. Ältere Einträge erscheinen in Mint.

## Entwürfe und Galerie
Das Labor sichert nach Änderungen automatisch einen Entwurf mit bis zu 30 Bearbeitungsschritten lokal. Unter derselben Adresse wird beim Neuladen die tabbezogene Kopie bevorzugt. Neue Tabs können den zuletzt gesicherten Stand übernehmen. Die Tastenkürzel Strg oder Cmd mit Z (rückgängig) und Umschalt+Z (wiederholen) greifen außerhalb von Textfeldern. Bei blockiertem oder vollem Speicher zeigt die App einen Hinweis.

Über „Galerie sichern“ lassen sich alle gespeicherten Düfte lokal als JSON herunterladen. „Sicherung laden“ prüft die Datei, überspringt identische Düfte und fügt nach Bestätigung nur neue Einträge hinzu. Der aktuelle Entwurf, Favoriten, Einstellungen und der Verlauf gehören nicht zur Sicherung. Mit „Vergleichen“ prüfst du eine Galeriemischung gegen den Laborentwurf oder eine zweite gespeicherte Kreation.

## Mischen
„Auf 100 %“ verteilt freie Anteile proportional. Bei einem zu großen Anteil für eine einzelne Note kann der Nutzer die übrigen Anteile automatisch verkleinern. Die Vorschau zeigt alle Änderungen vor der Übernahme. Die Rundung verteilt die größten Reste zuerst und hält mindestens einen Prozentpunkt pro Note frei. Ist das unmöglich, erfolgt keine Anpassung.

Die Kurven zeigen die Phasen schematisch. Über die farbigen Schaltflächen lassen sich die einzelnen Noten einer Phase anzeigen. Unter „Passende Noten“ erscheint die Häufigkeit bisher fehlender Noten in bis zu 100 ähnlichen Katalogprofilen. Fehlende Noten lassen sich auch direkt aus einer Trefferkarte übernehmen. Bei genau einer belegten Referenzphase wird diese zugeordnet.

## Entwicklung im Quellprojekt
Das Upload-Paket enthält die fertige App. Die Entwicklungswerkzeuge und Tests gehören zum Quellprojekt. Mit `python scripts/package.py` aktualisierst du dort die Cache-Version und erzeugst das ZIP für GitHub Pages. Der Service Worker hält nur die öffentlichen Dateien aus der Liste in sw.js vor. Jede Pages-Unteradresse verwendet einen eigenen Cache-Namen. Eine neue Version wird nach dem Schließen aller alten Fenster aktiv.

## Tests im Quellprojekt
Die Tests laufen mit Python, Playwright und Chromium. Die Standardadresse ist http://localhost:3000. Eine alternative Adresse kann mit STUDIO_URL gesetzt werden.

- python tests/finds.py prüft Katalogzuordnung, Ziehbarkeit aller Karten, Wahrscheinlichkeiten, Wünsche, offene Funde, Mehrfachfunde, Sicherung und Studien.
- python tests/install.py prüft das entpackte GitHub-Paket auf einer Unteradresse mit Start im Labor, App-Manifest, Offline-Modus und lokalem PDF.
- python tests/lab.py prüft Entwürfe, Verlauf, Mengenverteilung, Favoriten, Galerie, Sicherung und PDF.
- python tests/responsive.py prüft verschiedene Bildschirmbreiten, Scrollposition, Menü und Ton.
- python tests/comparison.py prüft das Öffnen und Anheften von Treffern.

Der Regressionstest in tests/comparison.py benötigt Python, Playwright und Chromium sowie den laufenden Server auf Port 3000. Er prüft die Klickfolge bei einem offenen Prozentfeld, die Navigation in einen neuen Tab mit abgefangener externer Anfrage, eine Referenz ohne gemeinsame Noten und die Bedienung per Touch.
