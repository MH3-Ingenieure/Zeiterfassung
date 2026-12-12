'use strict';
/* =====================================================================
   Version und Änderungsprotokoll der Zeiterfassung
   Bei jeder Änderung: APP_VERSION erhöhen, Eintrag oben in CHANGELOG ergänzen,
   CHANGELOG.md und den Cache-Namen in sw.js mitziehen.
   Nummerierung: Hauptversion.Funktion.Korrektur (z. B. 1.9.1)
   ===================================================================== */
const APP_VERSION = '1.22.0';
const APP_RELEASE_DATE = '08.12.2026';

const CHANGELOG = [
  {
    v: '1.22.0', date: '08.12.2026', title: 'Schutz vor versehentlichem Überschreiben', items: [
      'Beim Bearbeiten steht oben, dass ein vorhandener Eintrag geändert wird. Ändern sich Zeit, Projekt oder Kommentar, zeigt eine Rückfrage alt und neu: „Abbrechen“, „Als neuen Eintrag“ (der alte bleibt) oder „Alten ersetzen“.',
      'Wird das Projekt direkt in der Liste geändert, kommt vorher eine Rückfrage.',
      'Überschneidet sich eine Zeit mit schon erfassten Einträgen (Hinzufügen, Diktieren, Bearbeiten), erscheint ein Hinweis. „Trotzdem speichern“ bleibt möglich.'
    ]
  },
  {
    v: '1.21.1', date: '02.12.2026', title: 'Abschließen und Löschen von Projekten funktioniert überall', items: [
      'Behoben: Bei manchen Browsern und in Teams passierte beim Klick auf „Abschließen“ oder „Löschen“ eines Projekts nichts, weil die Rückfrage vom Browser unterdrückt wurde.',
      'Die Rückfragen erscheinen jetzt als eigenes Fenster in der App (Abbrechen / Bestätigen). Das gilt auch für Löschen von Benutzern, Kunden, Tags, Funktionen und Berichten sowie für Abmelden.',
      'Zusätzlich abgesichert: Wird ein Projekt während der Rückfrage durch den Abgleich aktualisiert, wirkt Abschließen und Löschen trotzdem.'
    ]
  },
  {
    v: '1.21.0', date: '26.11.2026', title: 'Benutzer löschen', items: [
      'Unter „Benutzer & Rollen“ kann der Administrator Personen jetzt auch löschen (Knopf „Löschen“ unter dem Namen). Vorher kommt eine Rückfrage.',
      'Die Person wird aus der Benutzerliste und aus allen Projektteams entfernt, ihre Rechte in SharePoint werden beim nächsten Abgleich entzogen. Erfasste Zeiten bleiben erhalten und erscheinen weiter in den Berichten.',
      'Sich selbst kann man nicht löschen.'
    ]
  },
  {
    v: '1.20.4', date: '26.11.2026', title: 'Synchronisation für Projektleiter und Mitarbeiter repariert', items: [
      'Behoben: Bei Benutzern ohne die Rolle Administrator oder Buchhaltung konnte die Synchronisation mit „Fehler – Name already exists“ abbrechen. Dann fehlten Projekte und Änderungen kamen nicht an.',
      'Ursache: Die für diese Benutzer unsichtbare Stundensatz-Liste sollte neu angelegt werden. Sie wird jetzt übersprungen.'
    ]
  },
  {
    v: '1.20.3', date: '14.11.2026', title: 'Projektnummer wird zuverlässig gespeichert', items: [
      'Behoben: Bei manchen Projekten wurde die Projektnummer (oder eine andere Änderung) nicht übernommen, obwohl „Projekt gespeichert“ erschien. Ursache: Während der Dialog offen war, hatte der automatische Abgleich mit SharePoint das Projekt ersetzt, und die Änderung ging ins Leere.',
      'Dasselbe wurde beim Speichern des Teams abgesichert.'
    ]
  },
  {
    v: '1.20.2', date: '13.11.2026', title: 'Projektliste am Handy: Tipp öffnet die Karteikarte', items: [
      'Die Projektliste am iPhone ist wieder eine schlichte Liste (Name und Zeit, Pfeil am Rand). Ein Tipp auf ein Projekt öffnet die Karteikarte mit Projektnummer, Projektbezeichnung, Kunde, Projektleiter, Team, Zeit, abrechenbar und (für Administrator und Buchhaltung) den Stundensätzen.',
      'In der Karteikarte stehen die Aktionen: Zeit eintragen, Team, Bearbeiten, Abschließen/Wieder öffnen, Löschen – je nach Berechtigung. Mitarbeiter, die nur Zeit eintragen können, kommen mit einem Tipp direkt zur Zeiterfassung.',
      'Am PC bleibt die Tabelle mit den Symbolen.',
      'Projekt bearbeiten: Fehlt bei einem abrechenbaren Projekt noch der Stundensatz, steht oben im Dialog ein Hinweis, warum das Speichern (z. B. einer Projektnummer) sonst nicht klappt; Fehlermeldungen springen ins Bild.'
    ]
  },
  {
    v: '1.20.1', date: '13.11.2026', title: 'Eingabefenster: Projektfeld ohne „ändern“', items: [
      'Im Eingabefenster steht neben dem gewählten Projekt kein „ändern“ mehr, sondern ein kleiner Pfeil. Ein Tipp auf das Projektfeld öffnet wie bisher die Projektliste.'
    ]
  },
  {
    v: '1.20.0', date: '12.11.2026', title: 'Funktionen mit Stundensätzen je Projekt (Vertrag)', items: [
      'Ersetzt die einheitlichen Satzarten aus 1.19.0: Die Stundensätze gelten je Projekt, weil die Verträge unterschiedlich sind. Unter Einstellungen → Funktionen führen Administrator und Buchhaltung eine gemeinsame Liste (z. B. Junior Bauleiter, Bauleiter, Senior Bauleiter, Back Office, Projektleiter, Senior Projektleiter; „Vorschlag einsetzen“ trägt diese sechs ein).',
      'Beim Projekt werden die vertraglich vereinbarten Funktionen mit je einem Stundensatz eingetragen (höchstens 6, jede Funktion einmal).',
      'Beim Eintragen einer Zeit wird die Funktion gewählt (auch im Bearbeiten-Dialog und beim Diktieren: „… als Bauleiter“); die zuletzt gewählte bleibt vorbelegt. Berichte und Export rechnen mit dem Satz der Funktion und können nach Funktion aufschlüsseln.',
      'Projektliste am iPhone: Jedes Projekt ist eine Karte mit beschrifteten Knöpfen (Zeit, Team, Bearbeiten, Abschließen, Löschen) – bisher waren nur kleine Symbole zu sehen, die teils aus dem Bild ragten.',
      'Projektnummer und Projektbezeichnung lassen sich jederzeit ändern (Projektliste → Stift-Symbol, Administrator und Buchhaltung). Beim Umbenennen wird der Projektname auch in den bereits erfassten Zeiten in SharePoint nachgezogen.',
      'Stundensätze und Beträge sehen nur noch Administrator und Buchhaltung. Projektleiter sehen weiter die Zeiten ihres Teams auf den eigenen Projekten, aber ohne Sätze und Beträge (auch in SharePoint ist die Sätze-Liste für sie gesperrt). Mitarbeiter sehen nur eigene Zeiten ohne Beträge.',
      'Ohne Funktionen bleibt es bei einem Stundensatz je Projekt; bestehende Einträge und Projekte bleiben unverändert. In 1.19.0 probeweise eingetragene Satzarten und Sätze entfallen (bitte neu eintragen).'
    ]
  },
  {
    v: '1.19.0', date: '12.11.2026', title: 'Projektnummer, Projektbezeichnung und bis zu 4 Stundensätze', items: [
      'Stundensätze: Der Administrator legt unter Einstellungen bis zu 4 Satzarten an (z. B. Senior Bauleiter, Bauleiter, BackOffice). Je Projekt trägt die Buchhaltung für jede Satzart einen Satz ein; beim Eintragen einer Zeit wird die Satzart gewählt. (In 1.20.0 durch Funktionen je Projekt ersetzt.)',
      'Projekte haben zwei Felder: Projektnummer und Projektbezeichnung. Beide sind einzeln optional, mindestens eines muss ausgefüllt sein.',
      'Angezeigt wird „Nummer – Bezeichnung“ (überall: Auswahl, Listen, Berichte, Export). Bestehende Projekte behalten ihren Namen als Bezeichnung.',
      'Diktieren: Es genügt die Bezeichnung; wird die Projektnummer genannt, ist das Projekt sofort sicher erkannt.',
      'SharePoint: ZE_Projekte bekommt die Spalten „Projektnummer“ und „Projektbezeichnung“ (legt ein Administrator beim ersten Öffnen an).'
    ]
  },
  {
    v: '1.18.0', date: '11.11.2026', title: 'Zeitraum-Kalender und gespeicherte Berichte für alle', items: [
      'Berichte → Filter → „Benutzerdefiniert“: Zeitraum im Kalender markieren (Anfang und Ende antippen, am PC auch ziehen; am PC zwei Monate nebeneinander) statt zwei Datumsfelder.',
      'Gespeicherte Berichte: Filter unter einem Namen speichern und mit einem Klick wieder aufrufen, auf allen Geräten gleich. Administratoren, Projektleitung und Buchhaltung können Berichte für alle sichtbar machen.',
      'Der Testbereich in den Einstellungen entfällt, beide Funktionen sind für alle aktiv.'
    ]
  },
  {
    v: '1.17.1', date: '11.11.2026', title: 'Test: Zeitraum-Kalender verbessert', items: [
      'Mouse-over: Nach dem ersten Tag werden die Tage bis zur Mausposition vorab hinterlegt.',
      'Beim Antippen von „Benutzerdefiniert“ wird der ganze Kalender ins Bild geschoben (bisher fehlten auf kleinen Bildschirmen die letzten Wochen); ein Klick auf den Zeitraum in der Berichtsleiste öffnet ihn direkt.',
      'Handy: Wischen über den Kalender blättert das Fenster (statt Tage zu markieren); Anfang und Ende werden angetippt.'
    ]
  },
  {
    v: '1.17.0', date: '10.11.2026', title: 'Test: Zeitraum-Kalender und gespeicherte Berichte', items: [
      'Testfunktion „Gespeicherte Berichte“ (Einstellungen → Testfunktionen): Berichte mit allen Filtern unter einem Namen speichern und mit einem Klick wieder aufrufen; auf allen Geräten gleich (SharePoint-Liste ZE_Berichte). Administratoren, Projektleitung und Buchhaltung können Berichte für alle sichtbar machen.',
      'Testfunktion (Einstellungen → Testfunktionen → „Neuer Zeitraum-Kalender (Test)“, nur auf dem jeweiligen Gerät): Unter Berichte → Filter → „Benutzerdefiniert“ wird der Zeitraum in einem Kalender markiert – Anfang und Ende antippen oder über die Tage ziehen. Am PC zwei Monate nebeneinander.',
      'Ohne eingeschalteten Testschalter bleibt alles wie bisher.'
    ]
  },
  {
    v: '1.16.0', date: '02.11.2026', title: 'Als Administrator für einen Mitarbeiter eintragen', items: [
      'Namensmenü → „Ansicht als …“ → Mitarbeiter → Person wählen: normale Eingabemaske inkl. Diktieren mit Projekten und Zeiten dieser Person.',
      'Eintragen, Ändern, Löschen und Diktieren wird direkt bei der Person gespeichert; eigene Zeiten bleiben getrennt. Ersetzt das Fenster „Stunden nachtragen“.'
    ]
  },
  {
    v: '1.15.0', date: '02.11.2026', title: 'Stunden für Mitarbeiter nachtragen', items: [
      'Administratoren können unter Berichte oder Benutzer & Rollen mit „Stunden nachtragen“ Zeiten für einen Mitarbeiter eintragen, auch auf abgeschlossenen Projekten.',
      'Der Eintrag gehört danach dem Mitarbeiter: Er sieht ihn in seiner Liste, kann ihn ändern, und er zählt in allen Berichten.'
    ]
  },
  {
    v: '1.14.0', date: '31.10.2026', title: 'Stapeleingabe per Sprache', items: [
      'Mehrere Zeiten in einem Diktat: „Am 28.10. von 8 bis 12 für Kanzler UKD und von 13 bis 18 Uhr für NRW Bank Umkleiden. Am 29.10. …“ → ein Eintrag je Zeitspanne, jeweils mit eigenem Datum und Projekt.',
      'Zeiträume: „vom 28.10. bis 30.10. jeweils von 8 bis 12“ oder „Montag bis Mittwoch jeweils …“ → ein Eintrag pro Tag.',
      'Kontrollfenster mit allen erkannten Einträgen; einzelne mit ✕ herausnehmen, dann „Alle speichern“.',
      'Tätigkeit je Eintrag: vor oder hinter Projekt bzw. Uhrzeit sprechen („… von 8 bis 12 Kanzler UKD Planung, …“). Eine Tätigkeit ganz am Anfang („Planung: …“) gilt für alle Einträge. „Besprechung mit dem Bauherrn“ bleibt als Kommentar erhalten.',
      'Die aktuelle Version steht jetzt immer unten in der Menüleiste (am Handy unter „Mehr“); ein Klick zeigt das Änderungsprotokoll.',
      'Projektwörter wie „Umkleideprojekte“ oder „Bauprojekt“ werden erkannt; Erzählform („habe ich … gearbeitet“) landet nicht im Kommentar. Aufnahme darf längere Denkpausen haben (bis 3 Minuten).'
    ]
  },
  {
    v: '1.13.1', date: '22.10.2026', title: 'Diktieren: bessere Zuordnung, Timer entfernt', items: [
      'Wird ein Kunde genannt („NRW Bank“), haben seine Projekte Vorrang; hat er nur ein offenes Projekt, wird dieses automatisch gewählt.',
      'Ein Wort, das nur in einem längeren Wort steckt („Planung“ in „Planungskoordination“), führt nicht mehr zu einem falschen Projekt.',
      'Der Timer (START, „stattdessen Timer starten“, ▶ bei Einträgen) ist entfernt – Zeiten werden mit Beginn und Ende eingetragen oder diktiert.',
      'Uhrzeit „zwischen 14 und 15 Uhr“ wird erkannt; eine zusätzlich gesagte Dauer („eine Stunde“) stört nicht mehr.',
      'Projektnamen mit Punkt oder zusammengeschrieben („NRW.BANK“, „NRW Bank“, „NRWBank“) und abweichende Endungen („Umkleiden“) werden erkannt.',
      'Erkannte Teile (Projekt, Tag, Datum, Uhrzeit, Dauer) stehen nicht mehr im Kommentar – dort bleibt nur, was sonst noch gesagt wurde.'
    ]
  },
  {
    v: '1.13.0', date: '22.10.2026', title: 'Diktieren mit einem Tipp (Microsoft-Sprachdienst)', items: [
      '„Zeit diktieren“ ist zurück: Ein Tipp auf den roten Knopf startet sofort die Aufnahme – auch auf dem iPhone und in Teams. Kurz schweigen beendet sie.',
      'Spracherkennung über den Microsoft Azure Sprachdienst mit dem Firmenkonto; Projekt-, Kunden- und Tag-Namen werden als Wortliste mitgegeben und dadurch richtig geschrieben.',
      'Ohne eingerichteten Sprachdienst oder ohne Internet: Hinweis auf die Diktierfunktion des Geräts.',
      'Projekterkennung verbessert: ganzer Projektname im Text = sicherer Treffer. Uhrzeiten im Diktierfenster im 5-Minuten-Takt.',
      'Teams-App-Paket fordert wieder die Mikrofon-Berechtigung an.'
    ]
  },
  {
    v: '1.12.0', date: '22.10.2026', title: 'Uhrzeit in 5-Minuten-Schritten', items: [
      'Beginn und Ende werden über zwei Auswahllisten eingegeben: Stunde und Minute in 5-Minuten-Schritten (00, 05, 10 … 55). Auf dem iPhone erscheint ein Drehrad.',
      'Nach Wahl der Stunde ist die Minute mit „00“ vorbelegt.',
      'Gilt im Eingabefenster und beim Bearbeiten eines Eintrags; vorhandene Zeiten außerhalb des 5-Minuten-Takts (z. B. aus dem Timer) bleiben unverändert.'
    ]
  },
  {
    v: '1.11.0', date: '10.10.2026', title: 'Diktierfunktion entfernt', items: [
      '„Zeit diktieren“ entfällt (Startseite und Eingabefenster): Die Spracheingabe war auf iPhone und in Teams nicht zuverlässig genug. Zeiten werden wie gewohnt über das Eingabefenster eingetragen.',
      'Das Teams-App-Paket fordert keine Mikrofon-Berechtigung mehr an.'
    ]
  },
  {
    v: '1.10.0', date: '02.10.2026', title: 'Berichtsfilter und Export wie Clockify, Benutzerliste, Update-Hinweis', items: [
      'Berichte: Filterfenster mit Diese Woche, Letzte Woche, Letzte zwei Wochen, Diesen Monat, Letzten Monat, Dieses Jahr, Letztes Jahr, Benutzerdefiniert sowie Team, Kunde, Projekt, Tag (Mehrfachauswahl) und „Nur abrechenbare Zeiten“.',
      'Berichte: „Exportieren“ mit Als PDF speichern, Als CSV speichern und Als Excel speichern (.xlsx).',
      'Benutzer & Rollen: Suchfeld und Auswahl Alle/Aktiv/Inaktiv; ausgeschiedene Benutzer durchgestrichen, E-Mail unter dem Namen.',
      'Projekte: „Neues Projekt“ unter dem Suchfeld; „Zeit diktieren“ rot und oval (auch in der Zeiterfassung).',
      'Neue Version verfügbar: Die Wolke oben rechts wird rot und zeigt „Update“; ein Klick aktualisiert die App. Die App prüft alle 30 Minuten auf Updates.'
    ]
  },
  {
    v: '1.9.6', date: '01.10.2026', title: 'Namenssuche ab dem ersten Buchstaben', items: [
      'Benutzer hinzufügen: Vorschläge erscheinen schon nach dem ersten Buchstaben.',
      'Gesucht wird auch nach Vor- und Nachnamen einzeln („M“ findet z. B. auch „Hans Müller“); Treffer alphabetisch sortiert.'
    ]
  },
  {
    v: '1.9.5', date: '30.09.2026', title: 'Automatischer Update-Hinweis, Diktieren in Teams', items: [
      'Liegt auf dem Server eine neuere Version, zeigt die App unten den Hinweis „Neue Version verfügbar – Jetzt aktualisieren“ (wichtig für Teams, das die App lange geöffnet hält).',
      'Teams wird zuverlässiger erkannt; dort fragt die App das Mikrofon nicht mehr selbst an, sondern erklärt die Diktierfunktion von Windows/Mac/iPhone.',
      'Das Diktierfenster zeigt die laufende Versionsnummer.'
    ]
  },
  {
    v: '1.9.4', date: '30.09.2026', title: 'Updates kommen sofort an', items: [
      'Die App fragt ihre Dateien immer frisch beim Server an, statt bis zu 10 Minuten alte Kopien aus dem Browser-Zwischenspeicher zu verwenden. Offline-Betrieb bleibt erhalten.'
    ]
  },
  {
    v: '1.9.3', date: '30.09.2026', title: 'Diktieren auf dem iPhone repariert', items: [
      'Auf iPhone/iPad und in Teams wird die hängende Browser-Spracherkennung nicht mehr verwendet; stattdessen Diktat über die Mikrofontaste der iPhone-Tastatur (Anleitung direkt im Fenster).',
      'Sicherung für den Mikrofon-Knopf auf anderen Geräten: bricht nach 12 s ohne Sprache ab statt einzufrieren; Abbrechen beendet die Aufnahme.',
      'Auswertung erst nach kurzer Pause statt bei jedem Zeichen (flüssiger beim Diktieren).'
    ]
  },
  {
    v: '1.9.2', date: '30.09.2026', title: 'Mikrofon in Teams', items: [
      'Teams-App-Paket meldet die Mikrofon-Berechtigung an (devicePermissions „media“) – neues Paket im Teams Admin Center hochladen.',
      'Teams-Paket trägt jetzt die App-Versionsnummer (steigt mit jedem Release).',
      'Diktierfenster: Ist das Mikrofon nicht erlaubt, erklärt die App den Ausweichweg über die Diktierfunktion des Geräts (Windows-Taste + H, Mac-Diktat, iPhone-Tastatur).'
    ]
  },
  {
    v: '1.9.1', date: '30.09.2026', title: 'Änderungsprotokoll und Versionsanzeige', items: [
      'Release-Bezeichnung und Datum unter Einstellungen → „Über diese App“, im Namensmenü und in der Hilfe.',
      'Änderungsprotokoll in der App (Einstellungen → „Änderungsprotokoll anzeigen“) und als Datei CHANGELOG.md im Repository.'
    ]
  },
  {
    v: '1.9.0', date: '30.09.2026', title: 'Zeit diktieren (Spracheingabe)', items: [
      'Neuer Knopf „Zeit diktieren“ auf der Startseite und im Eingabefenster – ohne vorher ein Projekt zu öffnen.',
      'Erkennt Projekt (auch ungefähr), Datum (heute, gestern, Wochentag, 12.10.), Beginn/Ende („9 bis 12“, „halb neun bis viertel nach elf“), Dauer („90 Minuten“), Tags und Kommentar.',
      'Kontrollfenster mit Korrekturmöglichkeit vor dem Speichern; Projektvorschläge, wenn nicht eindeutig.',
      'Spracheingabe über das Gerät (Mikrofon-Knopf bzw. Mikrofontaste der iPhone-Tastatur).'
    ]
  },
  {
    v: '1.8.0', date: '30.09.2026', title: 'Neue Startseite und Eingabefenster, Rollen-Vorschau', items: [
      'Startseite ist die Projektübersicht; Klick auf den Projektnamen öffnet die Zeiterfassung für das Projekt.',
      'Eingabefenster in der Reihenfolge Projekt → Kommentar (schwarz umrandet) → Tag/€ → Datum, Beginn, Ende → HINZUFÜGEN; Timer nur noch optional.',
      'Nach dem Hinzufügen bleibt das Projekt gewählt, der nächste Beginn wird mit dem letzten Ende vorbelegt.',
      'Eintragsliste: Projekt als Überschrift, darunter der Kommentar.',
      'Projektleiter und Mitarbeiter können Projektname und -farbe nicht mehr bearbeiten.',
      'Administratoren können die Ansicht als Projektleiter, Mitarbeiter oder Buchhaltung testen („Ansicht testen als …“).'
    ]
  },
  {
    v: '1.7.1', date: '30.09.2026', title: 'Personenauswahl in Berichten', items: [
      'Feld „Person“ in den Berichten ist immer sichtbar und enthält alle aktiven Mitarbeiter (Projektleiter: ihr Team).',
      'Bei Auswahl einer Person automatische Aufschlüsselung nach Projekten.'
    ]
  },
  {
    v: '1.7.0', date: '29.09.2026', title: 'Projekte abschließen, MH3-Logo', items: [
      'Projekte können abgeschlossen werden: archiviert, aus der Auswahl entfernt, Einträge gesperrt; die SharePoint-Liste wird schreibgeschützt. Wieder öffnen möglich.',
      'MH3-Logo in der Kopfzeile (hell/dunkel, Wortmarke auf dem iPhone) und auf dem Anmeldebildschirm.',
      'Berichte/PDF mit Firmenkopf (Logo, Zeitraum, Filter, Erstellungsdatum) und verbessertem Drucklayout.'
    ]
  },
  {
    v: '1.6.0', date: '29.09.2026', title: 'Projektzuordnung', items: [
      'Mitarbeiter und Projektleiter sehen nur Projekte, denen sie zugeordnet sind.',
      'Projektleiter ordnen ihren Projekten Mitarbeiter zu (Team); Administratoren ordnen Projektleiter zu.',
      'Projekte und Kunden legen Administratoren und Buchhaltung an; Stundensätze pflegt die Buchhaltung.'
    ]
  },
  {
    v: '1.5.0', date: '29.09.2026', title: 'Teams-App, Hilfe, Einrichtungsanleitung', items: [
      'Zeiterfassung als Teams-App mit Anmeldung über das Teams-Konto; Teams-App-Paket zum Herunterladen für Administratoren.',
      'Hilfe-Menü in der App mit Suche und rollenabhängigen Themen.',
      'Einrichtungsanleitung für Administratoren (Word).'
    ]
  },
  {
    v: '1.4.0', date: '29.09.2026', title: 'Tags und Kommentar', items: [
      'Tags legt nur der Administrator an; alle anderen wählen aus der Liste.',
      'Mehrzeiliges Kommentarfeld; lange Kommentare vollständig in SharePoint (Spalte „Kommentar“).'
    ]
  },
  {
    v: '1.3.0', date: '29.09.2026', title: 'Rollen und Rechte', items: [
      'Rollen Administrator, Projektleiter, Mitarbeiter, Buchhaltung; Verwaltung unter „Benutzer & Rollen“.',
      'Je Projekt eine eigene SharePoint-Liste; die App setzt die Rechte automatisch (Mitarbeiter: nur eigene Zeiten, Projektleiter: ihre Projekte, Buchhaltung: alles lesend).',
      'Stundensätze in geschützter Liste, für Mitarbeiter nicht sichtbar.',
      'Schutz davor, den letzten Administrator zu entfernen.'
    ]
  },
  {
    v: '1.2.0', date: '29.09.2026', title: 'Stundensätze je Projekt', items: [
      'Stundensatz ist bei abrechenbaren Projekten Pflicht; geräteabhängiger Standardsatz entfernt.',
      'Nutzeranleitung (Word).'
    ]
  },
  {
    v: '1.1.0', date: '28.09.2026', title: 'Microsoft 365', items: [
      'Anmeldung mit dem Firmenkonto (Entra ID), Speicherung und Abgleich über SharePoint, offline-fähig.',
      'Benutzermenü (Profil, Synchronisieren, Abmelden), Menü ein-/ausklappbar, Hinweis bei falscher SharePoint-Adresse.'
    ]
  },
  {
    v: '1.0.0', date: '28.09.2026', title: 'Erste Version', items: [
      'Zeiterfassung per Timer und manuell, Einträge nach Woche/Tag, Projekte, Kunden, Tags.',
      'Berichte mit Diagrammen, CSV- und PDF-Export; Einstellungen; auf dem iPhone installierbar (auch offline).'
    ]
  }
];

function openChangelog() {
  openModal(`<h2>Änderungsprotokoll</h2>
    <p class="muted" style="margin-top:-8px">Aktuelles Release: <b>Version ${APP_VERSION}</b> vom ${APP_RELEASE_DATE}</p>
    <div class="cl-list">${CHANGELOG.map(r => `<div class="cl-item">
      <div class="cl-head"><span class="chip ${r.v === APP_VERSION ? 'cl-cur' : ''}">${r.v}</span> <b>${esc(r.title)}</b> <span class="muted small">${r.date}</span></div>
      <ul>${r.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('')}</div>
    <div class="modal-actions"><span class="grow"></span><button class="btn primary" data-action="close-modal">Schließen</button></div>`);
}
