// Was am Rand der Farm lebt: Straße mit Schneckenkarren, Fluss mit Steg und Lieferschiff.
import type Phaser from 'phaser';
import { SCHIFF, SEE_REGELN } from '../regeln/daten';
import { hat, type Stand } from '../regeln/kern';
import { amSteg } from '../regeln/teile/schiff';
import { spiel } from '../spiel';
import { dauer } from '../ui/bausteine';
import { ui } from '../ui/ui';
import { Blase, Figur, randTiefe } from './figur';
import { gib, trifftBild, type Bild } from './grafik';
import { bild, FLUSS, SEE, STRASSE } from './karte';
import type { Farm } from './szene';
const STEG = 31.5, /** hier kann eine Überraschungstruhe liegen */ TRUHEN = [[36.25, 9.2], [36.2, 11.4], [36.2, 1.7], [39.1, 2.4], [39, 10.2], [26.4, -.45], [28.6, -.5], [34.5, .3]], KARREN_Y = 1.4, FERN = 17, TOR = [3.6, 5.5, 7.4];
const UFER: [string, number, number, number][] = [[3.2, 0], [9.5, 1], [15.6, 0], [21.4, 1], [27.2, 0], [34.6, 0], [41, 1], [47, 0]].flatMap(([x, s]) => s
  ? [['schilf', x, -4.12, 1.15], ['fels', x + .75, -4.3, .5], ['schilf', x + 1.35, -4.16, .85]]
  : [['schilf', x, -1.9, 1.1], ['schilf', x + .6, -1.84, .8], ['fels', x - .65, -1.72, .45]]);
/** Durchhängendes Seil zwischen zwei Punkten, mit dunklem Rand wie gemalt */
const seil = (g: Phaser.GameObjects.Graphics, ax: number, ay: number, bx: number, by: number, durch: number) => { g.clear(); for (const [w, f] of [[4.2, 0x6b4a26], [2.4, 0xe6cb90]]) { g.lineStyle(w, f).beginPath().moveTo(ax, ay); for (let i = 1; i <= 10; i++) { const q = i / 10; g.lineTo(ax + (bx - ax) * q, ay + (by - ay) * q + Math.sin(q * Math.PI) * durch); } g.strokePath(); } };
export class Rand {
  private karren: Bild; private karrenSchatten: Bild; private karrenBlase: Blase; private schiff: Bild; private schiffBlase: Blase; private steg: Bild; private planke: Bild; private tau: Phaser.GameObjects.Graphics; private schiffX = 14; private wellen: Bild[] = []; private gaeste = new Map<number, { f: Figur; platz: number; geht: boolean }>(); private start = true; private truhe: Bild; private see: Bild; private seil: Phaser.GameObjects.Graphics; private boot: Bild; private ole: Bild; private oleBlase: Blase; private truheOrt: number | null = null;
  constructor(private farm: Farm) {
    for (let x = -3; x < 60; x += 6) { const p = bild(x, FLUSS); gib(farm.add.image(p.x, p.y, 'leer'), (x + 3) % 12 ? 'fluss_2' : 'fluss').setDepth(-4.5); }
    for (let y = 1; y < 49; y += 6) { const p = bild(STRASSE, y); gib(farm.add.image(p.x, p.y, 'leer'), y === 1 ? 'strasse_ende' : (y - 1) % 12 ? 'strasse_2' : 'strasse').setDepth(-5); }
    // Ladeplatz am Ende der Straße dazu Trampelpfade zum Schiffssteg und zum Angelsee: So kommt jeder zu Fuß überall hin
    for (const [n, x, y] of [['ladeplatz', STRASSE, .3], ['uferweg', 34, -.7], ['seeweg', 39.75, 8.1]] as const) { const p = bild(x, y); gib(farm.add.image(p.x, p.y, 'leer'), n).setDepth(-4.9); }
    this.steg = this.fest('anleger', STEG, -1.8); this.fest('laterne', STEG - .95, -.8); this.planke = gib(farm.add.image(0, 0, 'leer'), 'planke').setVisible(false); this.tau = farm.add.graphics();
    // Schilf und Ufersteine stehen in kleinen Gruppen genau an der Wasserkante, nie auf der trockenen Wiese
    for (const [n, x, y, g] of UFER) this.fest(n, x, y, g);
    // See, Hütte und Steg sind ein Bild. Ole steht auf dem Steg, das Boot hängt am Seil vom Ring am Stegende.
    const m = bild(SEE.x, SEE.y), t = randTiefe(m.y - 80); this.see = gib(farm.add.image(m.x, m.y, 'leer'), 'see').setDepth(t); this.boot = gib(farm.add.image(m.x, m.y, 'leer'), 'ruderboot').setDepth(t + .1); this.seil = farm.add.graphics().setDepth(t + .2);
    this.ole = gib(farm.add.image(m.x - 40, m.y - 22, 'leer'), 'fischer', .95).setDepth(t + .3); this.oleBlase = new Blase(farm);
    this.truhe = gib(farm.add.image(0, 0, 'leer'), 'truhe', .8).setVisible(false);
    this.karrenSchatten = farm.add.image(0, 0, 'schatten').setAlpha(.8).setScale(.95).setDepth(2); this.karren = farm.add.image(0, 0, 'leer'); this.karrenBlase = new Blase(farm);
    this.schiff = gib(farm.add.image(0, 0, 'leer'), 'schiff', 1); this.schiffBlase = new Blase(farm);
    for (let i = 0; i < 7; i++) this.wellen.push(farm.add.image(0, 0, 'funke').setTint(0xe8fbff).setBlendMode('ADD').setDepth(-4).setData('w', i * 1.9));
    if (spiel.stand.schiff && amSteg(spiel.stand, spiel.jetzt())) this.schiffX = STEG;
  }
  /** Besucher kommen die Straße herunter, warten am Tor und gehen wieder */
  private besuch(s: Stand, zeit: number, dt: number) {
    for (const g of s.besuch.gaeste) if (!this.gaeste.has(g.nr)) {
      const belegt = [...this.gaeste.values()].filter((q) => !q.geht).map((q) => q.platz), platz = TOR.findIndex((_, i) => !belegt.includes(i)); if (platz < 0) continue; const y = TOR[platz];
      const f = this.start ? new Figur(this.farm, `besucher_${g.wer + 1}`, STRASSE - .95, y, 1.05) : new Figur(this.farm, `besucher_${g.wer + 1}`, STRASSE - .2, FERN + platz, 1.05); if (!this.start) f.geh([STRASSE - .2, y], [STRASSE - .95, y]); this.gaeste.set(g.nr, { f, platz, geht: false });
    }
    this.start = false;
    for (const [nr, q] of this.gaeste) {
      const g = s.besuch.gaeste.find((x) => x.nr === nr); if (!g && !q.geht) { q.geht = true; q.f.geh([STRASSE + .3, q.f.y + .6], [STRASSE + .3, FERN + 2]); }
      if (q.f.steht && g) q.f.schau(0, -1); q.f.schritt(zeit, dt, g && q.f.steht ? 's_' + g.ware : ''); if (q.geht && q.f.steht) { q.f.weg(); this.gaeste.delete(nr); }
    }
  }
  private fest(n: string, x: number, y: number, mass = 1, spiegel = false) { const p = bild(x, y); return gib(this.farm.add.image(p.x, p.y, 'leer'), n, mass, spiegel).setDepth(randTiefe(p.y - (n === 'anleger' ? 30 : 0))); }
  get karrenPunkt() { const p = bild(STRASSE, KARREN_Y); return { x: p.x, y: p.y - 130 }; }
  /** true = hier wurde etwas angetippt */
  tippen(x: number, y: number): boolean {
    for (const [nr, q] of this.gaeste) if (!q.geht && trifftBild(q.f.im, x, y)) { ui.besuch(nr); return true; }
    if (this.truhe.visible && trifftBild(this.truhe, x, y)) { const e = spiel.tu({ art: 'truheOeffnen' }), p = this.truhe; if (e.ok) { this.farm.funken(p.x, p.y - 20, 26); ui.gewinn(e, this.farm.kamera.schirm(p.x, p.y - 30)); ui.melden('Eine Überraschungstruhe! Was für ein Glück.'); } return true; }
    if ([this.ole, this.boot, this.see].some((b) => trifftBild(b, x, y))) { if (spiel.stand.stufe < SEE_REGELN.ab) ui.melden(`Ab Level ${SEE_REGELN.ab} kannst du hier mit Fischer Ole angeln.`); else ui.see(); return true; }
    if (trifftBild(this.karren, x, y)) { this.karrenTipp(); return true; }
    if (trifftBild(this.schiff, x, y) || trifftBild(this.steg, x, y)) { this.schiffTipp(); return true; }
    return false;
  }
  private karrenTipp() {
    const w = spiel.stand.wagen, j = spiel.jetzt();
    if (!w) ui.tafel(); else if (w.fertig > j) ui.melden(`Der Schneckenkarren ist in ${dauer(w.fertig - j)} zurück.`);
    else { const e = spiel.tu({ art: 'karrenLeeren' }), p = bild(STRASSE, KARREN_Y); if (e.ok) { this.farm.funken(p.x, p.y - 40, 14); ui.lohn(e, this.farm.kamera.schirm(p.x, p.y - 50)); } }
  }
  private schiffTipp() {
    const s = spiel.stand, j = spiel.jetzt();
    if (s.stufe < SCHIFF.ab) ui.melden(`Ab Level ${SCHIFF.ab} legt hier ein Lieferschiff an.`); else if (amSteg(s, j)) ui.schiff(); else ui.melden(s.schiff ? `Das nächste Schiff kommt in ${dauer(s.schiff.ab - j)}.` : 'Gleich legt hier ein Schiff an.');
  }
  schritt(zeit: number, dt: number, jetzt: number, s: Stand) {
    this.besuch(s, zeit, dt);
    if (s.truhe.ort !== this.truheOrt) { this.truheOrt = s.truhe.ort; const o = TRUHEN[s.truhe.ort ?? -1]; this.truhe.setVisible(!!o); if (o) { const p = bild(o[0], o[1]); this.truhe.setPosition(p.x, p.y).setDepth(randTiefe(p.y)); } }
    if (this.truhe.visible) { const a = Math.max(0, Math.sin(zeit / 160)) * Number(zeit % 4200 < 1000), m = this.truhe.getData('my') as number; this.truhe.setScale(m * (1 - a * .04), m * (1 + a * .09)); if (zeit % 4200 < dt) this.farm.funken(this.truhe.x, this.truhe.y - 24, 4); }
    const b = bild(SEE.x, SEE.y), bx = b.x - 159 + Math.sin(zeit / 2100) * 2.5, by = b.y + 25 + Math.sin(zeit / 1300) * 1.5; this.boot.setPosition(bx, by).setRotation(Math.sin(zeit / 1500) * .02);
    seil(this.seil, b.x - 101, b.y + 15, bx + 38, by - 5, 6);
    this.oleBlase.zeige(s.stufe >= SEE_REGELN.ab && s.see.koeder >= 5 ? 's_angel' : '', this.ole.x, this.ole.y - 100, zeit);
    const w = s.wagen; let y = KARREN_Y, hin = false, da = true;
    if (w && w.fertig > jetzt) { const teil = Math.min(9000, (w.fertig - w.ab) * .4), raus = (jetzt - w.ab) / teil, rein = (w.fertig - jetzt) / teil; hin = raus < 1; da = raus < 1 || rein < 1; y = KARREN_Y + Math.min(1, hin ? raus : rein) * (FERN - KARREN_Y); }
    const p = bild(STRASSE, y), faehrt = !!w && w.fertig > jetzt, name = hin ? 'wagen_h' : 'wagen'; if (this.karren.getData('name') !== name) gib(this.karren, name, .92, !hin);
    this.karren.setVisible(da).setPosition(p.x, p.y - (faehrt ? Math.abs(Math.sin(zeit / 160)) * 2.5 : 0)).setDepth(randTiefe(p.y)).setAlpha(Math.min(1, (FERN - y) / 1.5 + .02)); this.karrenSchatten.setVisible(da).setPosition(p.x + 4, p.y + 2).setAlpha(this.karren.alpha * .8);
    this.karrenBlase.zeige(w && !faehrt ? 's_muenze' : '', p.x, p.y - 78, zeit);
    // Schiff: fährt ein, liegt am Steg, fährt weiter
    const liegt = amSteg(s, jetzt), ziel = liegt ? STEG : this.schiffX >= STEG - .01 ? 50 : 14; if (liegt && this.schiffX > STEG + .01) this.schiffX = 14;
    this.schiffX += Math.max(-1, Math.min(1, ziel - this.schiffX)) * Math.min(1, dt * .0022); if (ziel === 50 && this.schiffX > 49) this.schiffX = 14; if (ziel === 14 && this.schiffX < STEG - 1) this.schiffX = 14;
    const q = bild(this.schiffX, FLUSS - .28), x = q.x + Math.sin(zeit / 1700) * 3; this.schiff.setVisible(this.schiffX > 14.05).setPosition(x, q.y + Math.sin(zeit / 1100) * 3).setRotation(Math.sin(zeit / 1500) * .012).setDepth(randTiefe(q.y)).setAlpha(Math.min(1, (this.schiffX - 14) / 3));
    const geht = liegt ? s.schiff!.kisten.find((k) => !k.voll && hat(s, k.ware) >= k.menge) : undefined;
    // Am Steg ist das Schiff festgemacht: Planke zum Verladen und ein Tau vom Pfahl zum Bug
    const fest = liegt && Math.abs(this.schiffX - STEG) < .04; this.planke.setVisible(fest); this.tau.setVisible(fest);
    if (fest) { this.planke.setPosition(q.x + 43, q.y - 34).setDepth(randTiefe(q.y) + .1); this.tau.setDepth(randTiefe(q.y) + .2); seil(this.tau, q.x + 71, q.y - 28, x + 61, q.y - 10 + Math.sin(zeit / 1100) * 3, 5); }
    this.schiffBlase.zeige(liegt && Math.abs(this.schiffX - STEG) < .2 ? (s.schiff!.kisten.every((k) => k.voll) ? 's_geschenk' : (geht && 's_' + geht.ware) ?? '') : '', x + 14, q.y - 190, zeit);
    for (const f of this.wellen) { const t = zeit / 1000 + (f.getData('w') as number), k = Math.floor(t / 2.6), a = (t % 2.6) / 2.6, r = bild(4 + ((k * 7.31 + (f.getData('w') as number) * 5) % 34), FLUSS + Math.sin(k * 3.7) * .9); f.setPosition(r.x + a * 14, r.y + a * 7).setScale(.5 * Math.sin(a * 3.14), .22 * Math.sin(a * 3.14)); }
  }
}
