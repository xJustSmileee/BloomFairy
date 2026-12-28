// Mine und Botin.
/** kommt beim Graben heraus. gewicht = wie oft */
export const MINE = { ab: 14, /** mit den Händen, danach Pause in Sekunden */ hand: [1, 2], pause: 15 * 60, /** mit Spitzhacke */ hacke: [3, 5], funde: [{ ware: 'kupfererz', gewicht: 38, ab: 14 }, { ware: 'kohle', gewicht: 28, ab: 15 }, { ware: 'silbererz', gewicht: 19, ab: 16 }, { ware: 'golderz', gewicht: 11, ab: 18 }, { ware: 'mondstein', gewicht: 5, ab: 19 }] };
/** Die Botin besorgt Waren. Sie ist teurer als alles, was man fürs Verkaufen bekommt. */
export const BOTIN = { ab: 10, faktor: 1.7, /** Sekunden je Größe */ weg: [180, 420, 900], ruhe: 40 * 60, groessen: [1, 2, 3] };
