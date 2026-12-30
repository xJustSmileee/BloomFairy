// Baumaterial und Werkzeug. Man findet es beim Spielen, es braucht keinen Platz im Lager.
export const MATERIAL_NAMEN = {
  eichenbrett: 'Eichenbretter', messingnagel: 'Messingnägel', zauberseil: 'Zauberseile', lehmziegel: 'Lehmziegel', kupferband: 'Kupferbänder', moosmoertel: 'Moosmörtel',
  grenzstein: 'Grenzsteine', landkarte: 'Landkarten', feenkompass: 'Feenkompasse', axt: 'Äxte', saege: 'Sägen', donnerpulver: 'Donnerpulver', schaufel: 'Schaufeln', spitzhacke: 'Spitzhacken',
};
export type Material = keyof typeof MATERIAL_NAMEN;
/** ein einzelnes Stück, wo es anders heißt */
export const MATERIAL_EINZAHL: Partial<Record<Material, string>> = { eichenbrett: 'Eichenbrett', messingnagel: 'Messingnagel', zauberseil: 'Zauberseil', kupferband: 'Kupferband', grenzstein: 'Grenzstein', landkarte: 'Landkarte', feenkompass: 'Feenkompass', axt: 'Axt', saege: 'Säge', schaufel: 'Schaufel', spitzhacke: 'Spitzhacke' };
/** wofür es gebraucht wird, in dieser Reihenfolge in der Werkzeugkiste */
export const MATERIAL: Record<string, { name: string; ab: number; dinge: Material[] }> = {
  lager: { name: 'Lagerhaus', ab: 1, dinge: ['eichenbrett', 'messingnagel', 'zauberseil'] },
  ernte: { name: 'Kornspeicher', ab: 1, dinge: ['lehmziegel', 'kupferband', 'moosmoertel'] },
  land: { name: 'Neues Land', ab: 4, dinge: ['grenzstein', 'landkarte', 'feenkompass'] },
  werkzeug: { name: 'Werkzeug', ab: 4, dinge: ['axt', 'saege', 'donnerpulver', 'schaufel'] },
  mine: { name: 'Mine', ab: 14, dinge: ['spitzhacke'] },
};
/** Chance auf einen Fund je Handgriff. splitter = Preis für ein fehlendes Stück. */
export const FUND = { ernten: .05, einsammeln: .07, abholen: .07, pfluecken: .08, liefern: .12, splitter: 2 };
