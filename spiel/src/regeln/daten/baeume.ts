// Bäume und Büsche. Man pflückt sie mehrmals, danach sind sie verdorrt. dauer = Sekunden bis zur nächsten Ernte, male = so oft.
export interface BaumInfo { name: string; frucht: string; ab: number; dauer: number; ernte: number; male: number; preis: number; busch?: true }
const H = 3600;
const DATEN = {
  apfelbaum: { name: 'Apfelbaum', frucht: 'apfel', ab: 7, dauer: .5 * H, ernte: 3, male: 5, preis: 90 },
  himbeerbusch: { name: 'Himbeerbusch', frucht: 'himbeere', ab: 10, dauer: 1 * H, ernte: 3, male: 5, preis: 150, busch: true },
  kirschbaum: { name: 'Kirschbaum', frucht: 'kirsche', ab: 15, dauer: 2 * H, ernte: 3, male: 5, preis: 280 },
  blaubeerbusch: { name: 'Blaubeerbusch', frucht: 'blaubeere', ab: 20, dauer: 3 * H, ernte: 3, male: 5, preis: 360, busch: true },
  zitronenbaum: { name: 'Zitronenbaum', frucht: 'zitrone', ab: 23, dauer: 4 * H, ernte: 3, male: 5, preis: 440 },
  haselstrauch: { name: 'Haselstrauch', frucht: 'haselnuss', ab: 29, dauer: 5 * H, ernte: 4, male: 5, preis: 640, busch: true },
  kakaobaum: { name: 'Traumkakaobaum', frucht: 'kakao', ab: 33, dauer: 7 * H, ernte: 3, male: 5, preis: 720 },
} satisfies Record<string, BaumInfo>;
export type BaumArt = keyof typeof DATEN;
export const BAEUME: Record<BaumArt, BaumInfo> = DATEN;
/** Wiederbeleben kostet diesen Teil des Preises und bringt noch so viele Ernten */
export const BELEBEN = { anteil: .35, male: 2 };
