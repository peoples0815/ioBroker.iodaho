<h1><img src="./admin/iodaho.svg" width="72" height="72" align="left" alt="ioDaho-Logo" /> ioDaho<br /><sub>ioBroker-Adapter</sub></h1>

**Anwesenheitserkennung für dein smartes „Dahoam“**

![Android](https://img.shields.io/badge/Android-0.1.0-3579b5)
![Adapter](https://img.shields.io/badge/Adapter-0.1.2-3579b5)
[![Lizenz](https://img.shields.io/badge/Lizenz-GPL--3.0-e2a123)](LICENSE)

**Adapter V0.1.2** · Versionsstand: 02.01.2027

Entwickler: **peoples0815**  
Entwicklungsunterstützung: OpenAI ChatGPT

> [!WARNING]
> **Nur für Komfortautomationen – niemals für Alarmanlagen, Zutrittssteuerung oder sicherheitskritische Zwecke.** UNKNOWN bedeutet unklar, nicht abwesend.

ioDaho verarbeitet die lokal auf dem Smartphone ermittelte Anwesenheit über Telegram. Der Adapter verwaltet die Bewohner, Einladungen und Verschlüsselung, stellt die Datenpunkte für Automationen bereit und zeigt kompakte Bewohnerkarten mit 24-/48-h-Historie. V0.1.2 unterstützt die [Android-App V0.1.x](https://github.com/peoples0815/ioDaho). Bewohner benötigen kein persönliches Telegram-Konto.

> [!IMPORTANT]
> **Kompatibilität:** ioDaho-Adapter V0.1.x und Android V0.1.x verwenden persönliche Sendebots. UNKNOWN und available=false bedeuten nicht sicher abwesend.

## 1. Voraussetzungen und Installation

- ioBroker, Admin ab 7.8.20, js-controller ab 5, Node.js ab 20.
- Internetzugang zu Telegram; keine öffentliche Portfreigabe, kein MQTT, kein separater Telegram-Adapter.
- Ein Telegram-Empfangsbot. Den Token ausschließlich im ioDaho-Adapter hinterlegen.
- Installieren bzw. aktualisieren über die [ioDaho-Adapter-Repository-URL](https://github.com/peoples0815/ioBroker.iodaho) im ioBroker-Admin. Bei einem privaten Repository sind entsprechend berechtigter Zugriff und die bisher verwendete Installationsmethode nötig.
- Vor einer Aktualisierung: ioBroker-Backup einschließlich Instanzdaten. Nicht deinstallieren, damit die verschlüsselten Bewohnerdaten erhalten bleiben. Bei Darstellungsproblemen nach einem Update `iob upload iodaho` ausführen und Admin neu laden.

## 2. Android-App herunterladen und aktualisieren

Unter **Instanzen → ioDaho → Android-App** findest du den dauerhaften Download-QR-Code mit ioDaho-Logo. Mit der normalen Smartphone-Kamera scannen oder **APK herunterladen** wählen. Die Adresse bleibt auch bei neuen Versionen identisch:

https://github.com/peoples0815/ioDaho/releases/latest/download/ioDaho.apk

Der Download setzt ein veröffentlichtes, zugängliches GitHub-Release mit der Datei `ioDaho.apk` voraus. Bei privater Repository ist eine berechtigte GitHub-Anmeldung nötig. Test-APKs aus GitHub Actions sind noch keine veröffentlichten Releases. **Release / Änderungen** zeigt die jeweilige Versionshistorie. Die Versionsanzeige wird erst beim Öffnen des Reiters abgerufen, erfolgreiche Antworten maximal einmal pro Tag pro laufender Adapterinstanz; bei Netzwerkfehlern frühestens nach einer Stunde erneut. Der Download-QR wird erst nach Bestätigung eines veröffentlichten Releases der neuen Versionsreihe angezeigt und fordert keine zusätzlichen Datenpunkte an.

Beim einmaligen Wechsel auf die App-ID `de.iodaho` ist eine Neuinstallation und Neuregistrierung nötig. Bei späteren Updates die bestehende App nicht deinstallieren; eine mit demselben Schlüssel signierte, kompatible APK mit höherem Versionscode darüber installieren. Die persönliche Registrierung bleibt bestehen.

Der öffentliche Download-QR enthält ausschließlich den Download-Link. Einladungs- und Bot-Erstellungs-QR werden ebenfalls lokal erzeugt, mit hoher Fehlerkorrektur und einem kleinen ioDaho-Logo, sofern genügend Platz vorhanden ist. Die persönlichen Einladungen weiterhin nur direkt an den jeweiligen Bewohner geben.

![Öffentlicher ioDaho-Download-QR](admin/iodaho-download.png)

## 3. Telegram einrichten

1. Als Administrator in [@BotFather](https://t.me/BotFather) mit `/newbot` einmalig Empfangsbot erstellen oder bisherigen ioDaho-Bot verwenden.
2. Token unter **Instanzen → iodaho.0 → Einstellungen** eintragen. Kein zweiter Adapter darf diesen Bot abfragen.
3. Empfangsbot in der Telegram-App des Administrators öffnen und einmal **Start** drücken. Im privaten Chat mit dem Empfangsbot `/id` senden. Er antwortet mit der eigenen numerischen Telegram-ID (nicht dem @Benutzernamen). Diese ID manuell in den Adaptereinstellungen hinterlegen. Die Abfrage selbst erteilt keine Berechtigung und legt keinen Bewohner an. Falls eine falsche Administrator-ID gespeichert wurde, zunächst das Feld in ioBroker leeren und speichern. Ohne ID steht die QR-/Link-Alternative zur Verfügung.
4. Heimatposition in den allgemeinen ioBroker-Systemeinstellungen hinterlegen; der Adapter liest diese automatisch.
5. Radien und optional die Heim-WLANs (eine SSID pro Zeile) festlegen.
6. Speichern, Adapter starten, **Gespeicherte Einstellungen testen**. Die offizielle Telegram Bot API aktiviert Bot-zu-Bot-Modus und Bot-Verwaltung.

## 4. Radien

Alle Abstände beziehen sich auf die Heimatposition, sind in ganzen Metern einzutragen und müssen streng aufsteigen. Der Heimradius beträgt mindestens 50 m mit mindestens einem hinterlegten Heim-WLAN, ansonsten mindestens 100 m. Bestehende Werte werden nicht automatisch verändert. Die App V1.0.0 nutzt an den Radiusgrenzen eine Hysterese statt einer normalen UNKNOWN-Zone. Nahbereich: NEARBY zwischen Heim- und Nahradius; äußerer Radius: RETURNING bei erkannter Annäherung, sonst AWAY. Bei unbrauchbaren oder zu alten Daten bleibt UNKNOWN möglich. Werte für bereits registrierte Geräte müssen in deren App angepasst werden.

## 5. Bewohner hinzufügen und freigeben

1. Tab **Bewohner → Bewohner hinzufügen**. Namen eingeben, z. B. MaxMustermann, und **Sendebot vorbereiten** anklicken.
2. Bei hinterlegter Administrator-ID verschickt ioDaho automatisch eine Nachricht direkt in den privaten Telegram-Chat des Empfangsbots. Dort die Schaltfläche **Sendebot erstellen – Name** wählen und die Erstellung bestätigen. Den vorgeschlagenen Bot-Benutzernamen unverändert lassen. Der Browser muss nicht geöffnet werden.
3. Der Adapter erkennt den neuen Bot, übernimmt seinen Token und aktiviert die Bot-zu-Bot-Kommunikation. Im offenen ioBroker-Dialog wird der Status alle fünf Sekunden geprüft: Anfrage zugestellt → Bot erkannt / Übernahme läuft → ioDaho-QR bereit. Nach erfolgreicher Übernahme erhält der Administrator zusätzlich eine Telegram-Nachricht. Der persönliche Einrichtungs-QR öffnet sich automatisch im geöffneten Bot-Erstellungsdialog. Alternativ **ioDaho-QR anzeigen** wählen. Wenn die Übernahme fehlschlägt, **Übernahme erneut versuchen** wählen, keinen zweiten Bot erstellen. Bei fehlender Zustellung zuerst Start und Administrator-ID prüfen, dann nach mindestens 30 Sekunden erneut senden oder **Alternative: QR-Code / Link** verwenden.
4. Falls Telegram die automatische Erstellung nicht ermöglicht, bei BotFather einen separaten Sendebot manuell anlegen und über **Sendebot-Token zuordnen** im Bewohner-Menü hinterlegen. Keine gemeinsame Wiederverwendung des Empfangsbot-Tokens.
5. Bewohner scannt den persönlichen QR-Code in ioDaho V0.1.x. QR-Codes enthalten vertrauliche Zugangs- und Verschlüsselungsdaten, sind 15 Minuten gültig und nicht zur öffentlichen Weitergabe gedacht.
6. Bewohner startet den Verbindungstest. Im Adapter erscheint **Freigabe ausstehend**. Bot-ID kontrollieren, **Freigeben** anklicken und bestätigen.
7. Die verschlüsselte Rückantwort erlaubt das Abschließen der App-Einrichtung. App-Überwachung starten. Keine persönliche Telegram-Anmeldung auf dem Smartphone erforderlich.

> [!IMPORTANT]
> **Im Normalfall nur ein QR-Code:** Die Bot-Erstellung erfolgt im Telegram-Chat des Administrators. Erst der persönliche Einrichtungs-QR wird mit ioDaho gescannt. Falls die direkte Anfrage nicht möglich ist, den alternativen Erstellungs-QR mit der normalen Smartphone-Kamera des Administrators scannen oder den Link in Telegram öffnen. Beide Codes nicht öffentlich teilen.

Telegram-Funktionen siehe [Bot API](https://core.telegram.org/bots/api). Die direkte Telegram-Schaltfläche verwendet die offizielle Bot API für verwaltete Bots. Die tatsächliche Ladezeit beim Bestätigen hängt weiterhin von Telegram ab. Bitte den neuen Ablauf und die laufende Anwesenheitsübertragung zunächst mit einem Testbewohner in der eigenen Installation prüfen.

## 6. Bewohner verwalten

Alle Aktionen stehen im Reiter **Bewohner** zur Verfügung.

- **Sperren / Freigeben:** Empfang vorübergehend unterbinden bzw. wieder aktivieren.
- **Neu registrieren:** neue Sendebot-Zuordnung, neue persönliche Verschlüsselungsdaten und neuer QR-Code. Historie, Datenpunktpfad und bisheriges Profilbild bleiben erhalten. Die alte Registrierung wird ungültig.
- **Widerrufen:** bisherige Registrierung und Schlüssel ungültig machen. Bei verwalteten Bots wird nach Möglichkeit auch der Telegram-Token erneuert; bei manuell zugeordneten Bots den Token zusätzlich über BotFather widerrufen.
- **Löschen:** Bewohner und dessen Datenpunkte einschließlich Historie löschen.

## 7. Bewohnerkarten

![ioDaho Bewohnerkarten](docs/screenshots/iodaho-bewohnerkarten.png)

Die Designvorschau zeigt die Bewohnerkarten der aktuellen ioDaho-Oberfläche mit fiktiven Beispieldaten. Sie ist eine Illustration, keine Originalaufnahme eines laufenden ioBroker-Systems.

## 8. Datenpunkte

Je angelegtem Bewohner entstehen fünf schreibgeschützte Datenpunkte:
| Datenpunkt unter `iodaho.0.residents.<Name>` | Inhalt |
|---|---|
| status | HOME / NEARBY / RETURNING / AWAY / UNKNOWN |
| available | true ausschließlich bei HOME; bei UNKNOWN false bedeutet nicht sicher abwesend |
| last_seen | Zeitpunkt der letzten akzeptierten Statusmeldung (UTC ISO) |
| source | GPS / WIFI / BOTH / NONE |
| history | JSON-Statuswechsel der letzten 48 Stunden, mit Baseline und UTC-Zeitstempeln (Unix ms) |

Nach standardmäßig 900 Sekunden ohne akzeptierte Nachricht wird der Status UNKNOWN. GPS und WLAN werden in der App ausgewertet. Für deine bestehenden Aliase wie `alias.0.Bewohner.MaxMustermann.AVAILABLE` und `last_seen` die neuen Datenpunkte als Ziel konfigurieren, statt doppelte Werte zu pflegen. Bei Abwesenheitslogik immer den Textstatus prüfen.

## 9. Profilbild und 48-Stunden-Historie

Das auf dem Smartphone ausgewählte Profilbild wird automatisch nach erfolgreicher Bewohnerfreigabe synchronisiert. Die App informiert bei der Auswahl über die Übertragung, fordert aber keine zusätzliche Bestätigung an. Ein kleines zugeschnittenes JPEG (maximal 128 × 128 Pixel, maximal 2.100 Bytes; bei komplexen Bildern kleiner) wird verschlüsselt übertragen. Die Originaldatei bzw. ihre Metadaten verlassen das Smartphone nicht. ioBroker zeigt das Bild als Bewohner-Icon; das lokale ioBroker-Kanalobjekt enthält die kleine Bildkopie. Der Schlüssel verbleibt im verschlüsselten Registrierungsbestand. Nach erfolgreicher Quittierung werden unveränderte Bilder nicht erneut gesendet. Beim Widerruf oder Löschen wird die bisherige Bildkopie entfernt.

Die Karte zeigt eine farbige, minutengenaue Zeitleiste auf Basis der tatsächlichen Statuswechsel der letzten 24 oder 48 Stunden. Unter **⋮ → Details / Historie** sind die letzten 20 Wechsel sichtbar. Die Zeitangaben der kompakten Ansicht verwenden die lokale Zeitzone des Browsers.

Die Aufzeichnung beginnt **mit der Einrichtung eines Bewohners**. Frühere, nicht gespeicherte Zeiträume werden als „Keine Daten“ dargestellt. Nur Änderungen des Status (einschließlich UNKNOWN bei Ablauf) werden protokolliert, nicht GPS-Koordinaten oder jeder Heartbeat. Die Historie wird auf 48 Stunden und zusätzlich 2.048 Statuswechsel pro Bewohner begrenzt. Bei extrem vielen Wechseln fehlt die älteste Teilstrecke und wird als nicht aufgezeichnet dargestellt. Beim Neu-Registrieren bleibt die bisherige Historie erhalten; beim Löschen wird sie entfernt. Die Daten im Historienobjekt sind für ioBroker-Berechtigte sichtbar; keine Historienadapter/SQL-Datenbank nötig.

Beispiel für den Datenpunkt history:

```json
{"version":1,"windowHours":48,"baseline":null,"truncated":false,"changes":[{"ts":1798155894804,"status":"HOME"},{"ts":1798159494804,"status":"AWAY"}]}
```

`baseline` ist der Zustand am Anfang des rollierenden 48-Stunden-Fensters, falls ein älterer Statuswechsel bekannt war; `null` bedeutet kein bekannter Ausgangswert. `truncated` weist auf den Schutz vor extrem häufigen Wechseln hin.

## 10. ioDaho-Bewohnerkarte in VIS-1 und VIS-2

Der Adapter bringt ein gemeinsames, schreibgeschütztes Widget im Format der nativen ioBroker-Webkomponenten mit. Es benötigt keine zusätzliche Adapterinstanz und keine eigene Verbindung; es verwendet die bereits vorhandene ioBroker-Verbindung.

1. ioDaho V0.1.x installieren. Falls nötig `iob upload iodaho` ausführen.
2. VIS-Editor neu öffnen. Voraussetzung ist eine VIS-Version mit Unterstützung für ioBroker-Webkomponenten (VIS-1 ab 1.6.1, VIS-2 mit Unterstützung für `common.webComponents`).
3. In der Widget-Auswahl unter **webcomponents / Web components** nach **ioDaho Bewohnerkarte** suchen.
4. Als Historien-Datenpunkt z. B. `iodaho.0.residents.MaxMustermann.history` auswählen.
5. Zeitraum 24 oder 48 Stunden, optional eigenen Anzeigenamen und Sichtbarkeit der Telegram-ID einstellen.
6. Karte in der VIS platzieren und die Größe anpassen.

Das Widget zeigt Profilbild, Namen, Empfang, Anwesenheit, available, last_seen (lokale Browserzeit), Quelle, Registrierung, optional verkürzte Telegram-ID und farbige Zeitleiste mit exakten Segmenten. Die übrigen Werte des Bewohnereintrags werden aus dem gewählten Historien-Datenpunkt-Pfad abgeleitet. Die Karte liest fünf vorhandene Bewohnerzustände, das Kanalobjekt sowie die bereits vorhandene Instanzanzeige alive. Die Zeitachse wird lokal jede Minute erneuert; dafür fragt das Widget keine Daten beim Server ab. Verwaltungsaktionen wie Sperren, Widerrufen, Löschen und Neu-Registrieren bleiben ausschließlich im Adapter-Admin.

Hinweis: Die Widget-Integration setzt aktuelle VIS-Versionen voraus. Ältere Installationen ohne Webkomponenten-Unterstützung können weiterhin sämtliche ioDaho-Datenpunkte verwenden. Für die Visualisierung und Bots gelten weiterhin die jeweiligen ioBroker-Zugriffsrechte. Auf öffentlich sichtbaren VIS-Ansichten empfiehlt es sich, die Telegram-ID auszublenden.

## 11. Verbindungsprobleme

- 409: anderer Adapter oder Webhook fragt den Bot ab. Nur ioDaho darf ihn empfangen.
- Fehlender Bot-Erstellungs-QR: Im Bewohnerdialog die **Alternative: QR-Code / Link** ausklappen. Bei Darstellungsproblemen Admin im Browser neu laden.
- Telegram lädt lange oder öffnet den Browser: Link kopieren, in Telegram bei Gespeicherte Nachrichten öffnen. Bei der Bestätigung den Status im Adapter prüfen. Bereits erkannte Bots nicht erneut erstellen.
- Bot-Erstellung ausstehend: vorgeschlagenen Namen beibehalten, Telegram-ID des Administrators kontrollieren. Alternativ separaten Token manuell zuordnen.
- **Registrierung widerrufen oder Einladung abgelaufen:** Neue Einladung für ioDaho erstellen.
- QR-Code abgelaufen: neu registrieren.
- Keine App-Rückantwort: beide Bots müssen Bot-zu-Bot aktiviert haben; Freigabe, Bot-ID und Internet prüfen.
- Keine aktuellen Meldungen: App-Standortberechtigung, Akku-Einstellungen, Hintergrunddienst und WLAN prüfen; nach dem konfigurierten Statusablauf wird UNKNOWN gesetzt.

## 12. Über dieses Projekt

ioDaho ist ein privates, nicht kommerzielles Open-Source-Projekt, das der ioBroker-Community kostenlos zur Verfügung gestellt wird. Die App wird direkt über GitHub bereitgestellt; eine Veröffentlichung im Google Play Store ist nicht vorgesehen.

Die Idee, Konzeption, Gestaltung und Erprobung erfolgen durch den Projektentwickler. Die Programmierung und Dokumentation entstanden mit Unterstützung künstlicher Intelligenz (OpenAI ChatGPT).

Die Entwicklung erfolgt in der Freizeit. Es besteht kein Anspruch auf Support, Fehlerbehebungen, Aktualisierungen oder eine dauerhafte Weiterentwicklung. Anregungen und konstruktives Feedback aus der Community sind willkommen. Die gesetzlichen Bestimmungen und die Lizenzbedingungen bleiben unberührt.

## 13. Lizenz / License

Copyright © 2026 peoples0815.

Der ioDaho-Adapter ist ein kostenloses Open-Source-Projekt unter der **GNU General Public License Version 3 (GPL-3.0-only)**. Nutzung, auch kommerziell, Weiterentwicklung und Weitergabe richten sich nach der GPL. Bei Weitergabe GPL-pflichtiger abgeleiteter Versionen gilt die Verpflichtung zur Bereitstellung des entsprechenden Quellcodes. Lizenz- und Urheberrechtshinweise müssen erhalten bleiben.

[LICENSE – vollständiger englischer Lizenztext](LICENSE). Abhängigkeiten behalten ihre jeweiligen Lizenzbedingungen; siehe [Drittanbieterhinweise](THIRD_PARTY_NOTICES.md).

The ioDaho adapter is released under GNU GPL version 3 only. Third-party dependencies remain subject to their own licenses. ioDaho is an independent community project, not an official ioBroker or Telegram product.

## 14. Datenschutz

Individuelle AES-256-GCM-Schlüssel, registrierte Bot-IDs und Zeitstempelprüfung. Die verschlüsselten Bewohnerdaten werden in den Instanzdaten gespeichert. Telegram sieht Metadaten; ioBroker speichert berechtigten Nutzern zugängliche Statuswechsel und kleine Profilbilder. QR-Einladungen nur direkt an die zugehörigen Bewohner weitergeben. Der Adapter ignoriert unregistrierte oder nicht authentifizierbare Chats. Personen müssen über die Auswertung informiert sein.

## 15. Gewährleistung und Haftung / Disclaimer

ioDaho ist ein kostenloses Open-Source-Freizeitprojekt.

Die Software wird im vorhandenen Zustand („as is“) und ohne
ausdrückliche oder stillschweigende Garantien bereitgestellt.
Eine fehlerfreie Funktion, dauerhafte Verfügbarkeit oder Eignung
für einen bestimmten Anwendungszweck wird nicht zugesichert.

Die Nutzung erfolgt eigenverantwortlich. Für Gewährleistung
und Haftung gelten die Bestimmungen der GNU General Public
License Version 3 (GPL-3.0), insbesondere die Abschnitte 15 bis 17.

Zwingende gesetzliche Haftungsbestimmungen bleiben unberührt.

ioDaho ist ausschließlich für Komfortautomationen vorgesehen
und nicht für Alarmanlagen, Zutrittssteuerungen, Personenschutz
oder andere sicherheitsrelevante Anwendungen geeignet.

Es besteht kein Anspruch auf Support, Fehlerbehebungen,
Aktualisierungen oder eine dauerhafte Weiterentwicklung.

## 16. Versionshistorie und Kompatibilität

| Adapter | Versionsstand | Android-App | Änderungen |
|---|---|---|---|
| **0.1.2** | 02.01.2027 | 0.1.x | Einheitliches QR-Kartendesign mit Bewohnername, Scan-Hinweis und Gültigkeitsanzeige. |
| **0.1.1** | 01.01.2027 | 0.1.x | Automatischer Einrichtungs-QR, Hinweise auf ausstehende Freigaben, stabilerer Telegram-Empfang. |
| **0.1.0** | **26.12.2026** | **0.1.x** | **First Release** – Bewohnerverwaltung, persönliche Sendebots, QR-Einrichtung und Freigabe, verschlüsselte Meldungen und Profilbilder, 48-Stunden-Historie, VIS-Bewohnerkarte und Download-QR. |
| **0.x** | bis 26.12.2026 | – | Interne Entwicklungs- und Testphase unter einem früheren Projektnamen, ausschließlich für den privaten Gebrauch. |

Die Versionsdaten sind Erstellungsstände; den tatsächlichen Veröffentlichungszeitpunkt zeigt die jeweilige [GitHub-Veröffentlichung](https://github.com/peoples0815/ioBroker.iodaho/releases).
