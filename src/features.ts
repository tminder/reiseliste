/**
 * Optionale Module. Ein ausgeschaltetes Modul ist in der Oberfläche unsichtbar und sendet keine Daten.
 * Zum Einschalten: Flag auf true setzen, Datenschutz (src/privacyText.ts) und Planung (D-027) prüfen.
 */
export const FEATURES = {
  /**
   * Community (D-024): Begriffe in der Landessprache korrigieren bzw. bei unbekannten Artikeln selbst eintragen,
   * Korrektur gilt für die ganze Liste und wird als Vorschlag fürs Wörterbuch gesammelt.
   * Code: src/features/community.ts · Datenbank: term_suggestions · Export: .github/workflows/export-suggestions.yml
   */
  community: false,
  /**
   * Test (D-110): Menge per Wischen ändern, rechts mehr, links weniger. Sendet keine zusätzlichen Daten.
   * Code: src/ui/list/ItemRow.tsx (swipeHandlers), src/lib/qty.ts (stepQty)
   */
  swipeQty: true,
} as const
