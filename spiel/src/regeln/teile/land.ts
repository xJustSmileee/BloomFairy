// Land dazukaufen und Hindernisse wegräumen.
import { HINDERNISSE, LAND, MATERIAL, landLevel, landMaterial, landPreis, objekt, wildwuchs, type Menge } from '../daten';
import type { Regeln } from '../kontext';
import { dingVon, neuesDing, type Stand } from '../stand';
export type LandAktion = { art: 'landKaufen'; p: string } | { art: 'raeumen'; ding: number };
export const gekauft = (s: Stand) => s.land.length - LAND.start.length;
export const landKosten = (s: Stand) => { const n = gekauft(s); return { muenzen: landPreis(n), ab: landLevel(n), material: Object.fromEntries(MATERIAL.land.dinge.map((w) => [w, landMaterial(n)])) as Menge }; };
/** liegt die Parzelle im Land und direkt neben einer eigenen? */
export function landFrei(s: Stand, p: string) {
  const m = /^(\d),(\d)$/.exec(p); if (!m || s.land.includes(p)) return false; const i = Number(m[1]), j = Number(m[2]), n = LAND.groesse / LAND.parzelle; if (i >= n || j >= n) return false;
  return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => s.land.includes(`${i + a},${j + b}`));
}
export const land: Regeln<LandAktion> = {
  landKaufen(k, a) {
    if (!landFrei(k.s, a.p)) return 'ungueltig'; const c = landKosten(k.s);
    if (c.ab > k.s.stufe) return 'stufeZuNiedrig'; if (k.s.muenzen < c.muenzen) return 'zuWenigMuenzen';
    const nein = k.raus(c.material) ?? k.zahle(c.muenzen); if (nein) return nein;
    k.s.land.push(a.p); for (const h of wildwuchs(a.p)) k.s.dinge.push(neuesDing(k.s.naechsteNr++, h.typ, h.x, h.y));
    k.lerne(20 + gekauft(k.s) * 10); k.zaehle('land');
  },
  raeumen(k, a) {
    const d = dingVon(k.s, a.ding), h = d && objekt(d.typ)?.hindernis; if (!h) return 'ungueltig'; const i = HINDERNISSE[h];
    const nein = k.raus({ [i.werkzeug]: 1 }); if (nein) return nein;
    k.s.dinge = k.s.dinge.filter((x) => x !== d); k.lerne(i.ep); k.zaehle('geraeumt'); k.fund('wald', 'raeumen');
  },
};
