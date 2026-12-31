# Fahrwert

Öffne **index.html** per Doppelklick. Bei einer ZIP-Datei zuerst den gesamten Ordner entpacken. Rechner, Schrift, Bild, Textimport und gespeicherte Vergleiche funktionieren ohne lokalen Server.

## Eigene Monatskosten vergleichen

1. Stelle Jahreskilometer, Laufzeit und den Anteil des zu Hause geladenen Stroms ein. Kilometer und Monate kannst du auch als Zahl eingeben.
2. Trage unter **Energiepreise** deine Tarife für zu Hause und unterwegs sowie den Kraftstoffpreis ein.
3. Bearbeite mit dem Stift alle drei Angebote. Die Vorgaben sind frei gewählte Beispielwerte. Setze Kosten, die schon in der Rate enthalten sind, auf null.
4. Bei einem Kauf mit Eigenanteil trägst du den verbleibenden Kredit ein. Für Barkauf ist der Kreditbetrag null. Die Rechnung geht von einem vollständig getilgten Ratenkredit ohne Schlussrate aus.
5. Die **Kostenanalyse** zeigt getrennt, was zum Start anfällt, was laufend pro Monat anfällt und was dich das Auto effektiv kostet. Letzteres schließt beim Kauf auch den erwarteten Wiederverkauf ein. Passe den Restwert an Laufzeit und Kilometer an.

Die Vertragsdauer 0 folgt der oben gewählten Laufzeit. Eine feste Vertragsdauer verteilt Einmalkosten auf die tatsächlichen Vertragsmonate. Für den Gesamtvergleich werden diese Durchschnittswerte auf den gewählten Zeitraum umgerechnet. Bei verschiedenen Laufzeiten ist das eine Hochrechnung. Nach Änderungen des Fahrprofils die angebotenen Raten, Kilometergrenzen und Mehrkilometerpreise prüfen.

**Vergleich speichern** legt einen Stand im Browser ab. Gespeicherte Daten gelten nur für diesen Browser und diese Adresse. Dateiansicht, GitHub Pages und Erweiterung haben getrennte Speicher. Browser können die Speicherung für lokale Dateien einschränken. Unter Kostenanalyse kannst du das Ergebnis drucken oder über den Druckdialog als PDF sichern.

## Angebote importieren

Unter **Angebot importieren** einen HTTPS-Link zu einem einzelnen Angebot von GoLeasy, MeinAuto, LeasingMarkt, mobile.de oder Null-Leasing einfügen. Beim Linkabruf fragt der Browser die Angebotsseite direkt an. Es gibt keinen externen Abrufdienst. Manche Portale blockieren solche Anfragen oder laden die Konditionen erst nachträglich.

**Ohne Installation** kannst du den sichtbaren Angebotstext mit Fahrzeugname, Antrieb, Verbrauch und Vertragsangaben kopieren und statt des Links einfügen. Die Auswertung läuft lokal. Beispiel zum Testen

```text
VW ID.3 Pro
Elektro
Leasingrate 249,90 € monatlich
Laufzeit 36 Monate
Fahrleistung 10.000 km/Jahr
Sonderzahlung 0 €
Überführungskosten 1.090 €
16,4 kWh/100 km
```

Der Import sucht nach typischen deutschsprachigen Bezeichnungen, Zahlen und Einheiten. Markierte Felder wurden erkannt. Übrige Werte prüfen und ergänzen. Unbedingt Privatkunden-Bruttopreise, Laufzeit, Bereitstellung, Anzahlung und Verbrauch mit dem Original abgleichen. Angebote mit mehreren Varianten können zu falschen Zuordnungen führen. Dynamische Konfiguratoren, Plug-in-Hybride und Login-Seiten werden nicht zuverlässig unterstützt.

### Optionaler Linkimport in Chrome oder Edge

1. Öffne in der Erweiterungsverwaltung von Chrome oder Edge den Entwicklermodus.
2. Klicke auf **Entpackte Erweiterung laden** und wähle den Ordner mit der Datei `manifest.json`.
3. Öffne Fahrwert über das Erweiterungssymbol. Nur dieser Reiter hat die zusätzlichen Zugriffsrechte auf die fünf Portale.
4. Füge den Link ein. Falls nötig, nutze **Angebot im Tab öffnen**. Wenn die Konditionen sichtbar sind, wechsle zurück zu Fahrwert und klicke **Geladenes Angebot auslesen**.

Die Erweiterung darf auf Seiten der fünf angegebenen Portale zugreifen. Sie liest den geöffneten Tab erst auf deinen Klick aus. Bei Zugriffssperren weiterhin den kopierten Text verwenden.

## GitHub Pages

Lade den **Inhalt des Ordners fahrwert** in dein Repository, sodass `index.html` auf der obersten Ebene liegt. Behalte den Unterordner `assets` bei. In den Repository-Einstellungen unter **Pages** die Veröffentlichung aus dem Hauptbranch und dem Ordner `/ (root)` auswählen. Es ist kein Build nötig. Achte beim Veröffentlichen auf die gewünschte Sichtbarkeit.

## Entwicklung

- `kosten.js` enthält Modell und Beispieldaten.
- `import.js` verarbeitet Texte, URLs und HTML.
- `app.js` steuert die Oberfläche.
- `start.js` und `manifest.json` dienen der optionalen Erweiterung.
- Die Tests laufen bei installiertem Node.js mit `node --test tests/kosten.test.js`.
- Die lokale Schrift Inter steht unter der SIL Open Font License. Siehe [Lizenz](assets/inter-LICENSE.txt).
- Die [Silhouette](assets/silhouette.png) wurde mit dem integrierten Imagegen-Tool erstellt. [Bildprompt](assets/bildprompt.txt)

