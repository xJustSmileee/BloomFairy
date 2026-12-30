// Der Hof der kleinen Wunder: Wer Dinge schön zusammenstellt, erlebt eine kleine Szene. Das Wunderbuch merkt sie sich.
// Ein neues Wunder braucht hier nur einen Eintrag, dazu eine Szene in welt/wunder.ts und ein Bild wunder_<id>.
import type { Tier } from './tiere';
import type { Typ } from './objekte';
/** eine bestimmte Sache oder eine ganze Gruppe: bluete = jedes Blumenbeet, weg = jeder Weg */
export type Muster = Typ | 'bluete' | 'weg';
/** weit = so viele Felder dürfen dazwischen liegen, 0 = direkt daneben. fehlt = Hinweis im Buch, solange es noch nicht passt */
export interface Dabei { was: Muster; weit: number; fehlt: string }
export interface Wunder {
  name: string; /** ab diesem Level kann man alles dafür haben */ ab: number; wann: 'tag' | 'nacht';
  /** hier passiert es */ haupt: Muster; dabei?: Dabei[];
  /** so viele Tiere müssen zugleich satt sein */ satt?: { tier: Tier; n: number; fehlt: string }; /** die Werkstatt muss gerade arbeiten */ arbeitet?: { fehlt: string };
  /** steht im Buch, solange man noch gar nichts dafür hat */ raetsel: string; /** wenn nur das Gegenstück schon dasteht */ halb?: string;
  /** Ort für die Meldung */ wo: string; /** steht im Buch, wenn man es erlebt hat */ text: string;
}
export const WUNDER = {
  fruehstueck: {
    name: 'Das goldene Frühstück', ab: 2, wann: 'tag', haupt: 'baeckerei', arbeitet: { fehlt: 'Jemand Kleines wartet auf frischen Duft. Back am Tag etwas in der Bäckerei.' },
    raetsel: 'Wo es nach Brot duftet, bleibt man nicht lange allein.', wo: 'An der Bäckerei', text: 'Eine kleine Fee ist dem Duft gefolgt und hat heimlich ein Brötchen genascht.',
  },
  huehnerkonzert: {
    name: 'Das Hühnerkonzert', ab: 2, wann: 'tag', haupt: 'gehege_huhn', satt: { tier: 'huhn', n: 3, fehlt: 'Mit leerem Bauch singt niemand. Füttere drei Hühner, bis alle zugleich satt sind.' },
    raetsel: 'Drei satte Schnäbel, und schon klingt der ganze Hof.', wo: 'Bei den Hühnern', text: 'Erst eins, dann zwei, dann drei: Deine Hühner haben im Takt gegackert.',
  },
  bluetentanz: {
    name: 'Der erste Blütentanz', ab: 3, wann: 'tag', haupt: 'bluete', dabei: [{ was: 'weg', weit: 0, fehlt: 'Dein Blumenbeet ist schön. Leg noch einen Weg direkt daneben.' }],
    raetsel: 'Bunte Flügel tanzen gern, wo Blumen am Weg stehen.', wo: 'Am Blumenbeet', text: 'Drei Schmetterlinge haben über deinen Blumen Ringelreihen getanzt.',
  },
  laternenzauber: {
    name: 'Der Laternenzauber', ab: 5, wann: 'nacht', haupt: 'laterne', dabei: [{ was: 'weg', weit: 0, fehlt: 'Eine Laterne möchte direkt an einem Weg stehen.' }, { was: 'laterne', weit: 4, fehlt: 'Die Laterne fühlt sich allein. Stell eine zweite in ihre Nähe.' }],
    raetsel: 'Zwei Lichter am Weg haben sich nachts viel zu erzählen.', wo: 'An den Laternen', text: 'Kleine Lichtgeister sind von Laterne zu Laterne gehüpft, hin und wieder zurück.',
  },
  kaetzchen: {
    name: 'Das müde Kätzchen', ab: 7, wann: 'tag', haupt: 'bank', dabei: [{ was: 'katze', weit: 4, fehlt: 'Auf der Bank ist noch ein Platz frei. Wer schläft gern in der Sonne? Das Körbchen sollte in der Nähe stehen.' }],
    raetsel: 'Auch wer ein Körbchen hat, träumt manchmal lieber draußen.', halb: 'Dein Kätzchen schaut sich nach einem Platz in der Sonne um. Stell eine Bank in seine Nähe.', wo: 'Auf der Bank', text: 'Dein Kätzchen ist auf die Bank geklettert und hat dort leise geschnurrt.',
  },
  bienenherz: {
    name: 'Die fleißigen Blütenfeen', ab: 17, wann: 'tag', haupt: 'bienenstock', dabei: [{ was: 'bluete', weit: 1, fehlt: 'Die Bienen haben es weit zu den Blüten. Stell ein Blumenbeet dicht an den Bienenstock.' }],
    raetsel: 'Fleißige Summer malen am liebsten mit Honig.', wo: 'Am Bienenstock', text: 'Deine Bienen sind ein Herz geflogen. Es roch ganz süß nach Honig.',
  },
} satisfies Record<string, Wunder>;
export type WunderId = keyof typeof WUNDER;
export const WUNDER_LISTE = Object.keys(WUNDER) as WunderId[];
