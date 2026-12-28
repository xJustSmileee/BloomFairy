// Baumaterial und Werkzeug. Man findet es beim Spielen, es braucht keinen Platz im Lager.
export const MATERIAL_NAMEN = {
  eichenbrett: 'Eichenbretter', messingnagel: 'Messingnägel', zauberseil: 'Zauberseile', lehmziegel: 'Lehmziegel', kupferband: 'Kupferbänder', moosmoertel: 'Moosmörtel',
};
export type Material = keyof typeof MATERIAL_NAMEN;
/** wofür es gebraucht wird, in dieser Reihenfolge in der Werkzeugkiste */
export const MATERIAL: Record<string, { name: string; ab: number; dinge: Material[] }> = {
  lager: { name: 'Lagerhaus', ab: 1, dinge: ['eichenbrett', 'messingnagel', 'zauberseil'] },
  ernte: { name: 'Kornspeicher', ab: 1, dinge: ['lehmziegel', 'kupferband', 'moosmoertel'] },
};
/** Chance auf einen Fund je Handgriff. splitter = Preis für ein fehlendes Stück. */
export const FUND = { ernten: .05, einsammeln: .07, abholen: .07, pfluecken: .08, liefern: .12, splitter: 2 };
