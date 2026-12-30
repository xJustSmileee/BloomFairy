// Lindenwinkel zum Hinfahren: Kutsche, Läden, Gäste, Ansehen. Zeiten in Sekunden. Nichts läuft ab, niemand wird böse.
import type { Preis } from './belohnungen';
import { BESUCHER } from './handel';
import type { Ware } from './waren';

export const ORT = {
  ab: 34, /** Kutsche flott machen */ kutsche: 20_000, /** so oft kommt sie */ takt: 3 * 3600, /** so viele Gäste bringt sie höchstens */ sitze: 4,
  /** so lange sitzt ein Gast und genießt, nur zum Zuschauen */ sitzen: [100, 200],
  /** besser als an der Auftragstafel (1,15 bis 1,4) */ faktor: [1.35, 1.6], ep: .7,
  /** Anteil der Gäste mit nur einem Wunsch, und wie oft jemand ein, zwei oder drei Stück möchte */ einer: .7, stueck: [.6, .3, .1], /** Ernte ist billig, davon darf es mehr sein */ ernteMal: 3, /** so oft etwas, das schon im Lager liegt */ vorrat: .67,
  /** Ansehen für: Wunsch, Päckchen, freigeräumte Stelle */ punkte: { wunsch: 6, paket: 4, platz: 4 },
  /** bei so vielen Besuchen erzählt ein Stammgast weiter */ erzaehlt: [1, 3, 6, 10],
} as const;
/** zugewucherte Stellen auf dem Dorfplatz */
export const ORT_PLATZ = 8;
export const gastPlaetze = (stufe: number) => 5 + Number(stufe >= 3);

/** Ansehen: ab = so viele Punkte braucht die Stufe. In Teil 1 gibt es fünf Stufen, Punkte darüber gehen nicht verloren. */
export const ANSEHEN: { ab: number; name: string; neu: string; lohn: Preis }[] = [
  { ab: 0, name: 'Ein verschlafenes Dorf', neu: 'Das Teehaus empfängt die ersten Gäste.', lohn: {} },
  { ab: 40, name: 'Es spricht sich herum', neu: 'Lisbet kann ihre Blütenstube eröffnen.', lohn: { splitter: 4, staub: 6 } },
  { ab: 240, name: 'Ein netter Ort', neu: 'Bänke und Blumen am Platz. Ein Gast mehr hat Platz.', lohn: { splitter: 5, material: 4 } },
  { ab: 480, name: 'Ein beliebter Ort', neu: 'Laternen leuchten am Dorfplatz.', lohn: { splitter: 6, staub: 10 } },
  { ab: 780, name: 'Ein Ort zum Verlieben', neu: 'Rosenbogen und Wunschbrunnen schmücken den Platz.', lohn: { splitter: 10, material: 6 } },
];

export type Laden = 'teehaus' | 'blueten';
export const LAEDEN: Record<Laden, { name: string; /** Nummer in BESUCHER */ wer: number; ab: number; preis: number; satz: string; will: Ware[] }> = {
  teehaus: { name: 'Teehaus zur warmen Kanne', wer: 2, ab: 1, preis: 0, satz: 'Setz dich, Schätzchen. Der Kessel summt schon.', will: ['sonnentee', 'lavendeltee', 'mondtee', 'kekse', 'honigkuchen', 'apfelstrudel', 'zitronentarte', 'milchreis', 'trinkschokolade', 'honig', 'milch', 'kuchen'] },
  blueten: { name: 'Lisbets Blütenstube', wer: 1, ab: 2, preis: 25_000, satz: 'Riechst du das? So duftet mein liebstes Blau.', will: ['lavendel', 'sonnenblume', 'mondblume', 'duftkissen', 'honigkerze', 'lavendelkerze', 'mondkerze', 'honig'] },
};
export const LADEN_NAMEN = Object.keys(LAEDEN) as Laden[];

/** Wer ins Dorf kommt. Die Nummern 0 bis 5 sind die Freunde aus BESUCHER, ab 6 kommen die Stammgäste. Neue immer hinten anfügen. */
export const STAMMGAST_AB = BESUCHER.length;
export const STAMMGAESTE: { name: string; ist: string; sagt: string[]; geschichte: [string, string, string, string] }[] = [
  { name: 'Nuri', ist: 'Tareks Bruder', sagt: ['Hier riecht es wie in Tareks Brief!', 'Ich bleibe nur kurz. Das sage ich jedes Mal.', 'Mein Bruder pfeift, wenn er glücklich ist. Hörst du es?'], geschichte: [
    'Ich bin Nuri. Tarek hat mir nach zwölf Jahren einen Brief geschrieben. Da bin ich losgefahren, noch mit Hausschuhen an.',
    'Als Kinder hatten wir einen Karren aus Obstkisten. Tarek war der Händler, ich war das Pferd. Immer war ich das Pferd!',
    'Weißt du, warum wir gestritten haben? Um einen Hut. Zwölf Jahre wegen eines Hutes. Er stand uns beiden nicht.',
    'Ich habe etwas entschieden: Ich ziehe her. Tarek sucht schon Obstkisten zusammen. Diesmal ist er das Pferd.'] },
  { name: 'Juna', ist: 'Briefträgerin', sagt: ['Ich kenne jedes Geheimnis im Tal. Nein, ich verrate keines.', 'Achtzehn Briefe, drei Hunde, ein Schwan. Ganz normaler Morgen.', 'Kurze Pause. Die Post läuft ja nicht weg. Ich schon.'], geschichte: [
    'Ich bin Juna und bringe die Post. In meiner Tasche ist immer ein Brief zu viel. Den ohne Adresse.',
    'Den Brief ohne Adresse habe ich im ersten Winter gefunden. Darauf steht nur: Für jemanden, der ihn braucht.',
    'Ich habe ihn schon dreimal fast verschenkt. Jedes Mal brauchte ihn am Ende doch jemand anderes mehr.',
    'Heute habe ich den Brief aufgemacht. Darin stand: Danke, dass du ihn getragen hast. Er war die ganze Zeit für mich.'] },
  { name: 'Herr Zwirbel', ist: 'sehr großer Schnurrbart, sehr kleine Stimme', sagt: ['Psst. Verzeihung. So laut wollte ich gar nicht sein.', 'Der linke Zwirbel zeigt nach Norden. Meistens.', 'Ich nehme den Tee ohne Löffel. Dafür habe ich den Bart.'], geschichte: [
    'Gestatten, Zwirbel. Wenn Sie mich nicht hören: Achten Sie auf den Bart. Er wackelt, wenn ich spreche.',
    'Ich war einmal Opernsänger. Einen Abend lang. In der ersten Reihe fragte jemand, wann es losgeht.',
    'Den Schnurrbart habe ich wachsen lassen, damit man mich wenigstens sieht. Nun sieht man nur noch ihn.',
    'Gestern habe ich unter der Linde gesungen. Ganz leise. Und stellen Sie sich vor: Alle sind näher gekommen.'] },
  { name: 'Frau Morgentau', ist: 'Lehrerin, sammelt Regentropfen', sagt: ['Dieser Tropfen ist vom Dienstag. Man merkt es am Glanz.', 'Wer weiß, wie viele Blätter die Linde hat? Ich komme immer nur bis neunhundert.', 'Bitte nicht rennen. Außer in Pfützen.'], geschichte: [
    'Guten Morgen! Ich bin Frau Morgentau. In jedem dieser Gläschen ist ein Regentropfen. Alle haben Namen.',
    'Der Tropfen Balthasar fiel an meinem ersten Schultag. Ich war so aufgeregt, dass ich die Kreide aufgegessen habe.',
    'Meine Klasse hat mir ein leeres Gläschen geschenkt. Für den schönsten Regen, haben sie gesagt. Es ist noch leer.',
    'Heute war es so weit. Es regnete, die Sonne schien, und alle Kinder tanzten. Das Gläschen ist voll. Schau, es leuchtet.'] },
];
export const GAST_NAMEN: string[] = [...BESUCHER, ...STAMMGAESTE.map((g) => g.name)];
/** Was die Freunde sagen, wenn sie im eigenen Dorf spazieren gehen */
export const BUMMEL = ['Schön, dich hier zu sehen!', 'Man kommt ja sonst zu nichts. Heute schon.', 'Im eigenen Dorf Urlaub machen, das ist das Beste.', 'Hast du die Linde summen gehört?'];
/** Lohnt sich ein Besuch gleich beim ersten Mal? Diese drei sitzen in der ersten Kutsche, so erlebt man sofort die erste Begegnung. */
export const ERSTE_GAESTE = [STAMMGAST_AB, 3, STAMMGAST_AB + 1];

/** Sind zwei Bestimmte gleichzeitig da, treffen sie sich unter der Linde. zeilen: wer spricht (0 oder 1) und was. */
export interface Treffen { name: string; wer: [number, number]; hinweis: string; zeichen: 'herz' | 'note' | 'brief' | 'bluete'; zeilen: [0 | 1, string][] }
export const BEGEGNUNGEN = {
  brueder: { name: 'Zwölf Jahre und ein Hut', wer: [6, 3], hinweis: 'Ein Händler wartet auf jemanden in Hausschuhen.', zeichen: 'herz', zeilen: [[0, 'Tarek! Du hast ja graue Haare!'], [1, 'Und du trägst Hausschuhe!'], [0, 'Komm her, du altes Pferd.']] },
  leiser_brief: { name: 'Post für den Schnurrbart', wer: [7, 8], hinweis: 'Eine Tasche voller Briefe trifft eine sehr kleine Stimme.', zeichen: 'brief', zeilen: [[0, 'Ein Brief für Sie, Herr Zwirbel!'], [1, 'psst … von wem denn?'], [0, 'Vom ganzen Dorf. Wir hören Ihnen gern zu.']] },
  tropfen: { name: 'Der Tropfen mit Namen', wer: [9, 4], hinweis: 'Wer Tautropfen poliert, sollte die Lehrerin kennenlernen.', zeichen: 'bluete', zeilen: [[1, 'Den Tropfen da habe ICH poliert!'], [0, 'Dann soll er Pip heißen.'], [1, 'Hui! Ich bin ein Tropfen!']] },
  stille: { name: 'Zwei, die wenig sagen', wer: [8, 5], hinweis: 'Einer spricht leise, der andere fast nie.', zeichen: 'note', zeilen: [[0, 'psst …'], [1, 'Hm.'], [0, 'Das war ein schönes Gespräch.']] },
  zaunpost: { name: 'Post für den Igel', wer: [7, 0], hinweis: 'Unter einem krummen Zaun wohnt jemand, der nie Post bekommt.', zeichen: 'brief', zeilen: [[0, 'Hanno, wohnt bei Ihnen ein Herr Igel?'], [1, 'Unter dem Zaun, zweite Latte links.'], [0, 'Dann lege ich es ihm leise hin.']] },
  hausschuhe: { name: 'Hausschuhe im Unterricht', wer: [9, 6], hinweis: 'Bei dieser Lehrerin darf man auch in Hausschuhen kommen.', zeichen: 'bluete', zeilen: [[0, 'Straßenschuhe bitte ausziehen!'], [1, 'Ich trage schon Hausschuhe.'], [0, 'Vorbildlich. Eins mit Tropfen!']] },
} satisfies Record<string, Treffen>;
export type Begegnung = keyof typeof BEGEGNUNGEN;
export const BEGEGNUNG_NAMEN = Object.keys(BEGEGNUNGEN) as Begegnung[];
/** für das erste Mal, danach wiederholen sie sich still */
export const BEGEGNUNG_LOHN: Preis = { staub: 5 };
/** gewicht: was in einem Päckchen liegt */
export const PAKET = { material: 1, staub: .35, staubMenge: 3, splitter: .2 };
