# Wörterbuch-Ernte: Wörterbuch aus Nutzer-Eingaben verbessern (D-059, R-004)

Stand: 2026-12-18 · Ohne Muttersprachler, KI vorerst nur von Hand (ohne API).

„Wörterbuch-Ernte“ ist der feste, wiederholbare Ablauf, mit dem die Eingaben der Nutzer ins Wörterbuch einfliessen.
Auslöser: Der Inhaber sagt „Wörterbuch-Ernte“ (oder „Wörterbuch-Feedback auswerten“). Rhythmus: siehe R-004.

## Ablauf

1. **Sammeln (läuft automatisch in der App):**
   - Eingaben ohne Übersetzung („keine Übersetzung“) meldet die App anonym als `miss`, ausser die eigene Sprache ist
     die Landessprache.
   - Im Menü „…“ eines Artikels gibt es „Begriff stimmt nicht?“, wahlweise mit besserem Begriff (`wrong`).
   - Jede Meldung pro Gerät nur einmal. Gespeichert in Supabase (`dictionary_feedback`), 180 Tage.
     Gelesen wird nur über die Zusammenfassung `dictionary_feedback_summary` (ohne Nutzer- und Listen-Kennungen).
2. **Ernten (von Hand), einer der zwei Wege:**
   - **Export-Workflow (Standard):** „Wörterbuch-Feedback exportieren“ läuft am 1. jedes Monats von selbst, von Hand
     über GitHub → Actions → Run workflow. Schwelle: nur Einträge von mindestens 2 verschiedenen Personen
     (`min_users`, der Job lehnt weniger ab, weil die Datei im öffentlichen Repo landet). Gibt es Neues, öffnet er
     einen Pull Request „Wörterbuch-Ernte: neue Rückmeldungen“ mit `docs/woerterbuch-feedback.csv` (ein offener PR
     wird beim nächsten Lauf aktualisiert). Bei Vorschlägen stehen in
     `off_term` und `off_suggestion` die Zahl der Produkte im Reiseland bei Open Food Facts, deren Name den Begriff
     enthält.
   - **Blick in die Rohdaten (nur lesend):** Supabase → SQL Editor:
     ```sql
     select * from public.dictionary_feedback_summary limit 500;
     ```
     So sieht man auch Einträge von nur 1 Person, etwa solange es wenige Nutzer gibt. Diese Liste bleibt im
     Gespräch mit Claude und kommt nicht ins Repo; ins Wörterbuch gehen daraus nur allgemeine Supermarkt-Begriffe.
   - Die Korrekturvorschläge des Community-Moduls (`term_suggestions_summary`, Workflow „Korrekturvorschläge
     exportieren“, D-024) gehören erst dazu, wenn das Modul eingeschaltet ist (D-027).
3. **Auswerten mit Claude (von Hand):** Liegt ein PR „Wörterbuch-Ernte: neue Rückmeldungen“ offen, Claude in diesem
   Repo bitten: „Wörterbuch-Ernte“. Claude fasst zuerst
   zusammen: Zahl der Einträge, häufigste `miss`-Begriffe, Sprachen der Eingabe und Reiseländer, dann die
   Änderungen nach den Regeln unten.
4. **Übernehmen:** Änderungen ins Wörterbuch, `npm test`, Commit „Wörterbuch-Ernte: Rückmeldungen übernommen“ auf den
   Branch des Export-PRs, dann den PR mergen (CSV und Wörterbuch zusammen).
5. **Abschluss:** In `docs/05-pruefungen.md` bei R-004 „Zuletzt“ auf das Datum setzen (im selben Commit). Dem Inhaber
   eine kurze Liste der Änderungen und der bewusst nicht übernommenen Einträge geben.

## Regeln für Claude beim Auswerten

- Nur Einträge aus dem Export bzw. der Abfrage verwenden, nichts dazuerfinden.
- **miss** (fehlender Artikel): Ist es ein üblicher Supermarkt-Artikel, neuen Eintrag in `concepts.json` und in
  **allen** Sprachdateien anlegen (der Test meldet Lücken). Passt die Eingabe zu einem bestehenden Artikel, nur den
  Namen als weitere Variante in der Sprache der Eingabe ergänzen. Private oder unsinnige Eingaben ignorieren.
- **wrong** mit Vorschlag: Nur übernehmen, wenn `off_suggestion` deutlich mehr Treffer hat als `off_term`, oder
  `off_term` 0 ist und `off_suggestion` grösser als 0. Sonst nur festhalten, nicht ändern.
- **wrong** ohne Vorschlag: Begriff selbst prüfen und eine Alternative nur übernehmen, wenn sie in Open Food Facts
  belegt ist (Abfrage im Workflow oder Liste im Antworttext an den Inhaber).
- Jede Änderung ein zweites Mal unabhängig gegenprüfen (eigener Durchgang „Stimmt das wirklich?“). Nur was beide
  Durchgänge bestätigen, kommt ins Wörterbuch. Landesabweichungen (z. B. Mexiko) in die Datei `es-MX.json` usw.
