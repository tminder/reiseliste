// Texte der Datenschutzerklärung (D-091): eine Quelle für die Seite in der App (src/Privacy.tsx)
// und die festen Seiten /datenschutz/ und /privacy/ (src/staticPages.ts, beim Build erzeugt).
// Grundlage: Schweizer DSG (Art. 19 ff.) und – für Nutzer in der EU – DSGVO (Art. 13).
// Bei Änderungen an Datenflüssen (neue Dienste, Speicherdauer …) diese Texte mit anpassen.

import { FEATURES } from './features.ts'

export const UPDATED = '2026-11-21'
/** Nur für Anfragen zum Datenschutz (gesetzlich nötig), nicht für Support oder Rückmeldungen (D-091) */
export const CONTACT = 'mail@tobiasminder.ch'

export type Section = { h: string; p: (string | string[])[] }

export const PRIVACY_DE: { title: string; back: string; updated: string; sections: Section[] } = {
  title: 'Datenschutz',
  back: 'Zurück',
  updated: `Stand: ${UPDATED}`,
  sections: [
    {
      h: 'Wer ist verantwortlich?',
      p: [
        `Tobias Minder, Schweiz, E-Mail: ${CONTACT} (nur für Anfragen zum Datenschutz, kein Support). Cart on the Road ist ein privates, nicht kommerzielles Projekt in der Testphase. Es gibt keine Werbung, kein Tracking und keine Analyse-Tools, nur eine eigene Fehlerüberwachung (siehe unten).`,
      ],
    },
    {
      h: 'Welche Daten bearbeitet die App und wozu?',
      p: [
        [
          'Profil: Dein Name und deine Sprache. Gespeichert auf deinem Gerät und – sobald du eine Liste öffnest – bei der Mitgliedschaft der Liste, damit die anderen Mitglieder sehen, wer dabei ist. Wer den Link zur Liste hat, sieht Namen und Sprachen der Mitglieder schon vor dem Beitreten, um sich auf einem neuen Gerät als bestehendes Mitglied auszuwählen.',
          'Listen und Artikel: Name und Land der Liste, Artikel, Mengen, wer einen Artikel hinzugefügt hat, wer ihn holt, abgehakt/gelöscht. Damit die Liste mit allen Mitgliedern geteilt und abgeglichen werden kann.',
          'Anonyme Anmeldung: Jedes Gerät erhält eine zufällige Kennung (ohne E-Mail oder Passwort), damit nur Mitglieder eine Liste sehen können.',
          'Standort: Nur wenn du es im Browser erlaubst. Er wird verwendet, um das Land der Liste vorzuschlagen bzw. beim Grenzübertritt anzupassen und den nächsten Supermarkt zu finden. Die Koordinaten werden dafür an OpenStreetMap-Dienste geschickt (siehe unten), aber nicht auf einem Server gespeichert. Auf deinem Gerät werden die Stelle der letzten Suche, die gefundenen Läden und der zuletzt besuchte Laden bis zu 12 Stunden gespeichert, damit nicht unnötig neu gesucht wird und erledigte Artikel nach dem Einkauf verschwinden.',
          'Kamera: Nur zum Scannen des QR-Codes einer Liste und nur mit deiner Erlaubnis. Das Bild wird ausschliesslich auf deinem Gerät ausgewertet, nicht gespeichert und nicht gesendet.',
          'Produktfotos: Für die Fotosuche werden Produktkategorie bzw. Suchbegriff, Land und ggf. die Ladenkette an Open Food Facts geschickt.',
          // Nur mit Community-Modul (D-027)
          ...(FEATURES.community
            ? ['Korrekturvorschläge: Korrigierst du einen Begriff in der Landessprache, wird der Vorschlag (Artikel, alter und neuer Begriff, Land, Liste, anonyme Kennung) gespeichert, damit der Betreiber das Wörterbuch verbessern kann. Eine Zusammenfassung ohne Kennungen (Begriffe, Sprache, Anzahl, Beispiel-Artikel) wird wöchentlich in das öffentliche Code-Repository der App übertragen.']
            : []),
          'Fehlermeldungen: Tritt in der App oder beim Abgleich ein Fehler auf, werden Fehlertext, App-Version, Browser und Gerätetyp, der Bereich der App und die anonyme Kennung an Supabase geschickt, damit der Betreiber Fehler findet. Listeninhalte und Listen-Kennungen werden vorher entfernt. Gespeichert 30 Tage.',
          'Rückmeldungen zum Wörterbuch: Findet die App für einen Artikel keine Übersetzung, oder tippst du im Menü „…“ eines Artikels auf „Begriff stimmt nicht?“, werden der Artikeltext (ohne Menge), deine Sprache, Land der Liste und Landessprache, gegebenenfalls der angezeigte und dein vorgeschlagener Begriff sowie die anonyme Kennung an Supabase geschickt, damit der Betreiber das Wörterbuch verbessern kann. Ohne Listen-Kennung. Gespeichert 180 Tage. Eine Zusammenfassung ohne Kennungen (Texte, Sprachen, Land, Anzahl Personen), nur für Einträge, die mindestens zwei Personen gemeldet haben, wird ins öffentliche Code-Repository der App übertragen.',
          'Auf deinem Gerät (Browser-Speicher): Profil, Listen zum Offline-Gebrauch (mit den Namen der Mitglieder für die Übersicht), zwischengespeicherte Fotos und Suchergebnisse. Cookies werden nicht verwendet.',
        ],
      ],
    },
    {
      h: 'An wen werden Daten übermittelt?',
      p: [
        [
          'Supabase, Inc. (USA): Datenbank und Anmeldung für Listen, Artikel und Mitglieder. Die Daten liegen in einem Rechenzentrum in London (Vereinigtes Königreich).',
          'GitHub, Inc. (USA): Hosting der App (GitHub Pages). Beim Aufruf fallen technisch bedingt Server-Protokolle mit IP-Adresse an.',
          'OpenStreetMap: Overpass API (FOSSGIS e.V., Deutschland; bei Ausfall Private.coffee, gemeinnütziger Verein in Österreich) für die Ladensuche, Nominatim (OpenStreetMap Foundation, Vereinigtes Königreich) für das Land – jeweils mit Koordinaten und IP-Adresse.',
          'Frankfurter (frankfurter.dev, Open-Source-Dienst für Referenzkurse): Wechselkurse für „Umrechnen“, nur wenn du es öffnest. Übertragen werden die beiden Währungscodes und, wie bei jedem Abruf, die IP-Adresse. Der Kurs wird auf deinem Gerät bis 12 Stunden gespeichert.',
          'Karten-App: Tippst du in der Ladenauswahl auf das Karten-Symbol, öffnet sich die Karten-App deines Geräts (z. B. Apple Karten, Google Maps) bzw. OpenStreetMap mit Lage und Name dieses Ladens. Was dort mit den Daten geschieht, regelt der jeweilige Anbieter.',
          'Open Food Facts (Frankreich): Fotosuche, mit IP-Adresse.',
        ],
        'Bei Diensten in den USA und im Vereinigten Königreich kann ein Zugriff durch Behörden nach dortigem Recht nicht ausgeschlossen werden. Die Übermittlung erfolgt, soweit vorhanden, gestützt auf Angemessenheitsbeschlüsse bzw. Standardvertragsklauseln der Anbieter.',
      ],
    },
    {
      h: 'Rechtsgrundlagen (für Nutzer in der EU)',
      p: [
        'Bereitstellung der geteilten Liste: Art. 6 Abs. 1 lit. b DSGVO (Nutzung der App). Standort: Einwilligung über die Browser-Abfrage, Art. 6 Abs. 1 lit. a DSGVO – jederzeit in den Browser-Einstellungen widerrufbar. Technischer Betrieb und Sicherheit: berechtigtes Interesse, Art. 6 Abs. 1 lit. f DSGVO.',
      ],
    },
    {
      h: 'Wie lange werden Daten gespeichert?',
      p: [
        `Listen, Artikel${FEATURES.community ? ', Mitgliedschaften und Korrekturvorschläge' : ' und Mitgliedschaften'} bleiben gespeichert, bis du die Löschung verlangst. „Liste verlassen“ löscht die Kopie auf deinem Gerät und deine Mitgliedschaft. Die Liste selbst bleibt für die anderen Mitglieder bestehen. Bist du das einzige Mitglied, heisst der Punkt „Liste löschen“: Dann werden die Liste, alle Artikel und die Mitgliedschaften auch auf dem Server endgültig gelöscht. Entfernt ein Mitglied eine andere Person aus der Liste, speichern wir die anonymen Kennungen ihrer Geräte bei der Liste, damit diese Geräte nicht wieder beitreten. Sie werden mit der Liste gelöscht. Daten auf deinem Gerät kannst du jederzeit über die Browser-Einstellungen löschen.`,
      ],
    },
    {
      h: 'Deine Rechte',
      p: [
        `Du kannst Auskunft über deine Daten verlangen sowie deren Berichtigung oder Löschung. Schreib dazu an ${CONTACT}. Du kannst dich zudem beim Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten (EDÖB) beschweren oder – in der EU – bei der Datenschutzaufsicht deines Landes.`,
      ],
    },
    {
      h: 'Fotos und Marken',
      p: [
        'Produktfotos stammen von Open Food Facts (Lizenz CC BY-SA) und werden zur Wiedererkennung im Laden angezeigt. Abgebildete Marken gehören ihren Inhabern.',
      ],
    },
  ],
}

export const PRIVACY_EN: typeof PRIVACY_DE = {
  title: 'Privacy',
  back: 'Back',
  updated: `Last updated: ${UPDATED}`,
  sections: [
    {
      h: 'Who is responsible?',
      p: [
        `Tobias Minder, Switzerland, email: ${CONTACT} (for privacy requests only, no support). Cart on the Road is a private, non-commercial project in a test phase. There are no ads, no tracking and no analytics tools, only our own error monitoring (see below).`,
      ],
    },
    {
      h: 'What data does the app process and why?',
      p: [
        [
          'Profile: your name and language. Stored on your device and – once you open a list – with your membership of that list, so other members can see who is in it. Anyone with the link to the list can see the members’ names and languages before joining, so they can pick themselves as an existing member on a new device.',
          'Lists and items: list name and country, items, quantities, who added an item, who is getting it, checked/deleted. So the list can be shared and synced with all members.',
          'Anonymous sign-in: each device gets a random identifier (no email or password) so that only members can see a list.',
          'Location: only if you allow it in your browser. It is used to suggest the list’s country (or update it when you cross a border) and to find the nearest supermarket. The coordinates are sent to OpenStreetMap services (see below) but not stored on any server. The place of the last search, the shops found and the last shop you visited are stored on your device for up to 12 hours, to avoid unnecessary new searches and to clear checked items after shopping.',
          'Camera: only to scan a list’s QR code and only with your permission. The image is analysed on your device only, never stored or sent.',
          'Product photos: for the photo search, the product category or search term, the country and possibly the shop chain are sent to Open Food Facts.',
          // Nur mit Community-Modul (D-027)
          ...(FEATURES.community
            ? ['Correction suggestions: if you correct a term in the local language, the suggestion (item, old and new term, country, list, anonymous identifier) is stored so the operator can improve the dictionary. A summary without identifiers (terms, language, count, example items) is copied weekly to the app’s public code repository.']
            : []),
          'Error reports: if an error occurs in the app or while syncing, the error text, app version, browser and device type, the part of the app and the anonymous identifier are sent to Supabase so the operator can find bugs. List contents and list identifiers are removed first. Kept for 30 days.',
          'Dictionary feedback: if the app finds no translation for an item, or you tap “Wrong term?” in an item’s “…” menu, the item text (without quantity), your language, the list’s country and local language, where applicable the term shown and the term you suggest, and the anonymous identifier are sent to Supabase so the operator can improve the dictionary. No list identifier. Kept for 180 days. A summary without identifiers (texts, languages, country, number of people), only for entries reported by at least two people, is transferred to the app’s public code repository.',
          'On your device (browser storage): profile, lists for offline use (including the members’ names for the overview), cached photos and search results. No cookies are used.',
        ],
      ],
    },
    {
      h: 'Who receives data?',
      p: [
        [
          'Supabase, Inc. (USA): database and sign-in for lists, items and members. The data is stored in a data centre in London (United Kingdom).',
          'GitHub, Inc. (USA): hosting of the app (GitHub Pages). Server logs including IP addresses are created for technical reasons.',
          'OpenStreetMap: Overpass API (FOSSGIS e.V., Germany; if unavailable, Private.coffee, a non-profit association in Austria) for the shop search, Nominatim (OpenStreetMap Foundation, United Kingdom) for the country – each with coordinates and IP address.',
          'Frankfurter (frankfurter.dev, open-source service for reference rates): exchange rates for “Convert currency”, only when you open it. The two currency codes and, as with every request, the IP address are transmitted. The rate is stored on your device for up to 12 hours.',
          'Maps app: if you tap the map symbol in the shop list, your device’s maps app (e.g. Apple Maps, Google Maps) or OpenStreetMap opens with that shop’s location and name. What happens to the data there is governed by that provider.',
          'Open Food Facts (France): photo search, with IP address.',
        ],
        'For services in the USA and the United Kingdom, access by authorities under local law cannot be ruled out. Transfers rely, where available, on adequacy decisions or the providers’ standard contractual clauses.',
      ],
    },
    {
      h: 'Legal bases (for users in the EU)',
      p: [
        'Providing the shared list: Art. 6(1)(b) GDPR (use of the app). Location: consent via the browser prompt, Art. 6(1)(a) GDPR – revocable at any time in your browser settings. Technical operation and security: legitimate interest, Art. 6(1)(f) GDPR.',
      ],
    },
    {
      h: 'How long is data kept?',
      p: [
        `“Leave list” deletes the copy on your device and your membership. The list itself stays for the other members. If you are the only member, the item is called “Delete list”: the list, all items and memberships are then deleted for good on the server too. If a member removes another person from the list, we store the anonymous identifiers of that person’s devices with the list so these devices cannot join again. They are deleted together with the list. Lists, items${FEATURES.community ? ', memberships and correction suggestions' : ' and memberships'} are kept until you request deletion. You can delete data on your device at any time in your browser settings.`,
      ],
    },
    {
      h: 'Your rights',
      p: [
        `You can request access to your data as well as correction or deletion. Write to ${CONTACT}. You can also complain to the Swiss Federal Data Protection and Information Commissioner (FDPIC) or – in the EU – to the data protection authority of your country.`,
      ],
    },
    {
      h: 'Photos and trademarks',
      p: ['Product photos come from Open Food Facts (licence CC BY-SA) and are shown to help recognise products in the shop. Trademarks shown belong to their owners.'],
    },
  ],
}
