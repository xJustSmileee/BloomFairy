// Was am Rand der Farm lebt: Straße mit Schneckenkarren, Fluss mit Steg und Lieferschiff.
import { SCHIFF } from '../regeln/daten';
import { hat, type Stand } from '../regeln/kern';
import { amSteg } from '../regeln/teile/schiff';
import { spiel } from '../spiel';
import { dauer } from '../ui/bausteine';
import { ui } from '../ui/ui';
import { Blase, randTiefe } from './figur';
import { gib, trifftBild, type Bild } from './grafik';
import { bild, FLUSS, STRASSE } from './karte';
import type { Farm } from './szene';
const STEG = 31.5, KARREN_Y = 1.4, FERN = 17;
export class Rand {
  private karren: Bild; private karrenSchatten: Bild; private karrenBlase: Blase; private schiff: Bild; private schiffBlase: Blase; private steg: Bild; private schiffX = 14; private wellen: Bild[] = [];
  constructor(private farm: Farm) {
    for (let x = -3; x < 60; x += 6) { const p = bild(x, FLUSS); gib(farm.add.image(p.x, p.y, 'leer'), 'fluss').setDepth(-4.5); }
    for (let y = 1; y < 49; y += 6) { const p = bild(STRASSE, y); gib(farm.add.image(p.x, p.y, 'leer'), 'strasse').setDepth(-5); }
    this.steg = this.fest('steg', STEG, -.95, 1, true); this.fest('laterne', STEG - 1.1, -.5); this.fest('schilf', STEG + 2.6, -1.35); this.fest('schilf', STEG - 3.4, -1.4, 1.15); this.fest('schilf', STEG + 5.7, -4.5, 1.2);
    this.karrenSchatten = farm.add.image(0, 0, 'schatten').setAlpha(.8).setScale(.95).setDepth(2); this.karren = farm.add.image(0, 0, 'leer'); this.karrenBlase = new Blase(farm);
    this.schiff = gib(farm.add.image(0, 0, 'leer'), 'schiff', 1.25); this.schiffBlase = new Blase(farm);
    for (let i = 0; i < 7; i++) this.wellen.push(farm.add.image(0, 0, 'funke').setTint(0xe8fbff).setBlendMode('ADD').setDepth(-4).setData('w', i * 1.9));
    if (spiel.stand.schiff && amSteg(spiel.stand, spiel.jetzt())) this.schiffX = STEG;
  }
  private fest(n: string, x: number, y: number, mass = 1, spiegel = false) { const p = bild(x, y); return gib(this.farm.add.image(p.x, p.y, 'leer'), n, mass, spiegel).setDepth(randTiefe(p.y - (n === 'steg' ? 30 : 0))); }
  /** true = hier wurde etwas angetippt */
  tippen(x: number, y: number): boolean {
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
    const w = s.wagen; let y = KARREN_Y, hin = false, da = true;
    if (w && w.fertig > jetzt) { const teil = Math.min(9000, (w.fertig - w.ab) * .4), raus = (jetzt - w.ab) / teil, rein = (w.fertig - jetzt) / teil; hin = raus < 1; da = raus < 1 || rein < 1; y = KARREN_Y + Math.min(1, hin ? raus : rein) * (FERN - KARREN_Y); }
    const p = bild(STRASSE, y), faehrt = !!w && w.fertig > jetzt, name = hin ? 'wagen_h' : 'wagen'; if (this.karren.getData('name') !== name) gib(this.karren, name, .92, !hin);
    this.karren.setVisible(da).setPosition(p.x, p.y - (faehrt ? Math.abs(Math.sin(zeit / 160)) * 2.5 : 0)).setDepth(randTiefe(p.y)).setAlpha(Math.min(1, (FERN - y) / 1.5 + .02)); this.karrenSchatten.setVisible(da).setPosition(p.x + 4, p.y + 2).setAlpha(this.karren.alpha * .8);
    this.karrenBlase.zeige(w && !faehrt ? 's_muenze' : '', p.x, p.y - 78, zeit);
    // Schiff: fährt ein, liegt am Steg, fährt weiter
    const liegt = amSteg(s, jetzt), ziel = liegt ? STEG : this.schiffX >= STEG - .01 ? 50 : 14; if (liegt && this.schiffX > STEG + .01) this.schiffX = 14;
    this.schiffX += Math.max(-1, Math.min(1, ziel - this.schiffX)) * Math.min(1, dt * .0022); if (ziel === 50 && this.schiffX > 49) this.schiffX = 14; if (ziel === 14 && this.schiffX < STEG - 1) this.schiffX = 14;
    const q = bild(this.schiffX, FLUSS - .1), x = q.x + Math.sin(zeit / 1700) * 3; this.schiff.setVisible(this.schiffX > 14.05).setPosition(x, q.y + Math.sin(zeit / 1100) * 3).setRotation(Math.sin(zeit / 1500) * .012).setDepth(randTiefe(q.y)).setAlpha(Math.min(1, (this.schiffX - 14) / 3));
    const geht = liegt ? s.schiff!.kisten.find((k) => !k.voll && hat(s, k.ware) >= k.menge) : undefined;
    this.schiffBlase.zeige(liegt && Math.abs(this.schiffX - STEG) < .2 ? (s.schiff!.kisten.every((k) => k.voll) ? 's_geschenk' : (geht && 's_' + geht.ware) ?? '') : '', x + 14, q.y - 190, zeit);
    for (const f of this.wellen) { const t = zeit / 1000 + (f.getData('w') as number), k = Math.floor(t / 2.6), a = (t % 2.6) / 2.6, r = bild(4 + ((k * 7.31 + (f.getData('w') as number) * 5) % 34), FLUSS + Math.sin(k * 3.7) * .9); f.setPosition(r.x + a * 14, r.y + a * 7).setScale(.5 * Math.sin(a * 3.14), .22 * Math.sin(a * 3.14)); }
  }
}
