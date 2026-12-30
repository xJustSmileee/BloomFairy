// So sieht jedes Ding auf der Farm aus. Eine Ansicht gehört zu genau einem Ding im Spielstand.
import type Phaser from 'phaser';
import { BAEUME, HAUSTIERE, TIERE, kantenlaengeVon, objekt, type Ware } from '../regeln/daten';
import { fertige, hat, imLand, reicht, tierArt, wuchs, type Ding, type Stand } from '../regeln/kern';
import { G, gib, holen, tierBild, trifftBild, type Bild } from './grafik';
import { Blase, type BlasenArt } from './figur';
import { bild, feldAn, hindernisBild, mitte } from './karte';
import type { Farm } from './szene';

export class Ansicht {
  /** Teile, die beim Antippen federn */ koerper: Bild[] = [];
  protected alles: Phaser.GameObjects.GameObject[] = [];
  protected p: { x: number; y: number };
  protected sprech?: Blase;
  constructor(readonly farm: Farm, public d: Ding, public t: number) { this.p = mitte(d); this.bauen(); }
  protected bauen() {}
  schritt(_zeit: number, _dt: number, _jetzt: number, _s: Stand) {}
  get da() { return this.alles.length > 0; }
  weg() { for (const o of this.alles) { this.farm.tweens.killTweensOf(o); o.destroy(); } this.alles = []; this.koerper = []; this.sprech?.weg(); this.sprech = undefined; }
  /** neue Zeichenreihenfolge: einfach neu aufstellen */
  umhaengen(t: number) { this.weg(); this.t = t; this.bauen(); }
  verstecken() { this.weg(); }
  protected get m() { return !!this.d.d; }
  protected dazu(name: string, tiefe: number, mass = 1, x = this.p.x, y = this.p.y, spiegel = this.m): Bild { const im = gib(this.farm.add.image(x, y, 'leer'), name, mass, spiegel).setDepth(tiefe); this.alles.push(im); return im; }
  /** Punkt neben der Mitte, in Feldern. Beim gespiegelten Gebäude wandert er mit. */
  ort(x: number, y: number) { const b = this.m ? bild(-y, -x) : bild(x, y); return { x: this.p.x + b.x, y: this.p.y + b.y }; }
  protected schatten(breit: number) { this.alles.push(this.farm.add.image(this.p.x + 5, this.p.y + 1, 'schatten').setScale(breit).setDepth(1).setAlpha(.85)); }
  /** Gebäude mit Boden darunter und Gras davor, damit es ohne Sockel in der Wiese steht */
  protected haus(name: string) {
    const b = kantenlaengeVon(this.d.typ);
    this.koerper = [this.dazu(name, this.t)];
    if (G[name + '_boden']) { this.dazu(name + '_boden', 1); this.dazu(name + '_gras', this.t + 1); }
    else if (G['boden_' + b]) { this.dazu('boden_' + b, 1); this.dazu('gras_' + b, this.t + 1); }
    else this.schatten(b * .98);
  }
  /** Blase über dem Ding, ware leer = keine. Golden mit Haken heißt: abholbereit. */
  protected blase(ware: string, zeit: number, hoch: number, art: BlasenArt = {}) {
    if (!this.sprech) { if (!ware) return; this.sprech = new Blase(this.farm); }
    this.sprech.zeige(ware, this.p.x, this.p.y - hoch, zeit, { unten: this.p.y + kantenlaengeVon(this.d.typ) * 24 - 12, nr: this.d.nr, ...art });
  }
  /** die Blase lässt sich auch selbst antippen */
  trifftBlase(x: number, y: number) { return !!this.sprech?.trifft(x, y); }
  /** von hier fliegt das Abgeholte los */
  get blasenOrt() { return this.sprech?.ort ?? { x: this.p.x, y: this.p.y - 20 }; }
  trifft(x: number, y: number) {
    const f = feldAn(x, y), b = kantenlaengeVon(this.d.typ);
    if (f.x > this.d.x && f.x < this.d.x + b && f.y > this.d.y && f.y < this.d.y + b) return true;
    return this.trifftBild(x, y);
  }
  protected trifftBild(x: number, y: number) { return this.koerper.some((im) => trifftBild(im, x, y)); }
}

/** Alles Flache (Äcker, Wege) liegt unter den Gebäuden. Was weiter vorn liegt, liegt oben, egal wann es gebaut wurde. */
const flachTiefe = (d: Ding) => 2 + (d.x - d.y + 64) * .004;
/** Nachbarn: vorn rechts, vorn links, hinten rechts, hinten links */
const SEITEN = [[1, 0], [0, -1], [0, 1], [-1, 0]];

class Feld extends Ansicht {
  declare private pflanze: Bild; declare private zeigt: string;
  /** an welchen Seiten kein Feld angrenzt: dort wächst Gras in den Acker hinein */ private seiten = '';
  private offen() { return SEITEN.map(([a, b]) => this.farm.istFeld(this.d.x + a, this.d.y + b) ? '-' : 'x').join(''); }
  /** nach dem Umbauen: haben sich die Nachbarn geändert, wird der Rand neu gemacht */
  randNeu() { if (this.da && this.offen() !== this.seiten) this.umhaengen(this.t); }
  protected bauen() {
    const { x, y } = this.d, sorte = (x * 7 + y * 5) % 9 === 4 ? 4 : (x * 3 + y * 5 + (x * y) % 3) % 4;
    this.zeigt = ''; this.dazu(sorte ? `feld_${sorte + 1}` : 'feld', flachTiefe(this.d), 1, this.p.x, this.p.y, false); this.seiten = this.offen();
    ['vorn', 'vorn', 'hinten', 'hinten'].forEach((n, i) => { if (this.seiten[i] === 'x') this.dazu('feld_rand_' + n, 2.9, 1, this.p.x, this.p.y, i % 2 === 1); });
    this.pflanze = this.dazu('weizen_1', this.t).setVisible(false);
  }
  schritt(zeit: number, _dt: number, jetzt: number) {
    const b = this.d.beet, st = b ? wuchs(b, jetzt) : 0, n = b ? `${b.pflanze}_${st}` : '', im = this.pflanze;
    // manche Pflanzen haben ein seltenes zweites Bild mit einem kleinen Gast, zum Beispiel einer Schnecke
    const z = G[n + 'b'] && (this.d.x * 5 + this.d.y * 3) % 4 === 1 ? n + 'b' : n;
    if (z !== this.zeigt) {
      this.zeigt = z; im.setVisible(!!b);
      if (b) { gib(im, z, 1, (this.d.x + this.d.y) % 2 === 1); const m = im.getData('my') as number; im.scaleY = m * .6; this.farm.tweens.add({ targets: im, scaleY: m, duration: 380, ease: 'Back.Out' }); }
    }
    im.rotation = st > 1 ? Math.sin(zeit / 900 + this.d.nr) * .012 * st : 0;
  }
  trifft() { return false; }
}

/** wo Rauch oder Staub aufsteigt, in Spielpixeln neben der Mitte */
const RAUCH: Record<string, [number, number]> = { muehle: [10, -40], baeckerei: [77, -168], futterkueche: [72, -128], molkerei: [47, -165], zuckermuehle: [1, -162], grill: [71, -152], saftpresse: [0, -170], webstube: [0, -165], marmelade: [10, -170], naeherei: [0, -140], kerzen: [0, -200], suppe: [0, -130], konditorei: [0, -180], teestube: [100, -110], eis: [0, -195], schoko: [0, -165], schmelze: [30, -165], goldschmied: [40, -150] };
class Werkstatt extends Ansicht {
  declare private rauch: number; private war = -1;
  protected bauen() { this.rauch = 0; this.haus(this.d.typ); }
  schritt(zeit: number, dt: number, jetzt: number) {
    const l = this.d.arbeit ?? [], fertig = fertige(l, jetzt), k = this.m ? -1 : 1;
    // Fertiges zeigt allein die goldene Blase. Am Boden sähe es aus wie die gemalten Säcke und Körbe und verschwände hinter dem Nachbarhaus.
    const g = G[this.d.typ], oben = g ? (g.anker[1] - g.sichtbar[1]) * g.mass : 180, sorten = [...new Set(fertig.map((x) => x.ware))], w = sorten[Math.floor(zeit / 2500) % sorten.length]; // verschiedene Waren zeigen sich abwechselnd
    this.blase(w ? 's_' + w : '', zeit, Math.max(90, oben * .78), { fertig: true, zahl: fertig.reduce((n, x) => n + (x.ware === w ? x.anzahl : 0), 0) });
    if (this.war >= 0 && fertig.length > this.war) { this.farm.federn(this.d.nr); this.farm.funken(this.p.x, this.p.y - oben * .6, 14); this.sprech?.blitz(zeit); } this.war = fertig.length;
    if (l.length <= fertig.length) return;
    // bei der Arbeit: sanftes Schnaufen und Dampf oder Mehlstaub
    const im = this.koerper[0], mx = im.getData('mx') as number, my = im.getData('my') as number;
    if (!im.getData('federt')) im.setScale(mx * (1 - Math.sin(zeit / 260) * .005), my * (1 + Math.sin(zeit / 260) * .009));
    if ((this.rauch += dt) < 260) return;
    this.rauch = 0; const [rx, ry] = RAUCH[this.d.typ] ?? [30, -150];
    this.farm.woelkchen(this.p.x + rx * k, this.p.y + ry, this.t + 3);
  }
}

interface Lauf { im: Bild; name: string; schatten: Bild; gabe: Bild; x: number; y: number; zx: number; zy: number; ruhe: number; t: number; links: boolean; froh: number }
/** hier liegt, was die Tiere geben */
const GABEN = [[-.35, -.95], [.35, -.75], [.95, -.45], [.75, -1.0], [-.8, -.7], [.1, -.3]];
class Gehege extends Ansicht {
  declare private laeufer: Lauf[];
  private get art() { return tierArt(this.d)!; }
  protected bauen() {
    this.laeufer = [];
    const n = this.d.typ === 'gehege_huhn' ? 'gehege' : this.d.typ;
    this.koerper = [this.dazu(n + '_hinten', this.t), this.dazu(n + '_vorn', this.t + 9)];
    if (G[n + '_hinten_boden']) { this.dazu(n + '_hinten_boden', 1); this.dazu(n + '_hinten_gras', this.t + 1); this.dazu(n + '_vorn_gras', this.t + 9.5); }
    else if (G.boden_3) { this.dazu('boden_3', 1); this.dazu('gras_3', this.t + 9.5); } else this.schatten(3);
  }
  /** freie Stelle im Hof: von mehreren zufälligen die, die am weitesten von den anderen Tieren weg ist */
  private platz(ich?: Lauf) {
    let best = { x: 0, y: -.6 }, weit = -1;
    for (let n = 0; n < 9; n++) {
      const x = -.95 + Math.random() * 1.9, y = -1.05 + Math.random() * .85;
      const ab = Math.min(9, ...this.laeufer.filter((q) => q !== ich).map((q) => Math.hypot(x + y - q.zx - q.zy, (y - q.zy - x + q.zx) * .8)));
      if (ab > weit) { weit = ab; best = { x, y }; }
    } return best;
  }
  private neu(i: number): Lauf {
    const { x, y } = this.platz(), g = this.ort(GABEN[i][0], GABEN[i][1]);
    const gabe = this.dazu('s_' + TIERE[this.art].gibt, 0, .36, g.x, g.y - 7, false).setVisible(false), s = this.farm.add.image(0, 0, 'schatten').setScale(.3).setAlpha(.8);
    const name = tierBild(this.art, i); for (const h of ['_pickt', '_schlaeft']) if (G[name + h]) holen(this.farm, name + h, () => {});
    this.alles.push(s); return { im: this.dazu(name, 0, .8, 0, 0, false), name, schatten: s, gabe, x, y, zx: x, zy: y, ruhe: 500 + i * 900, t: i, links: i % 2 === 1, froh: 0 };
  }
  /** gemalte Haltung zeigen, sobald ihr Bild geladen ist. false = gibt es für dieses Tier (noch) nicht */
  private haltung(h: Lauf, wie: '' | '_pickt' | '_schlaeft') {
    const n = h.name + wie, da = !!G[n] && this.farm.textures.exists(n), soll = da ? n : h.name;
    if (h.im.getData('name') !== soll) gib(h.im, soll, .8); return da;
  }
  schritt(zeit: number, dt: number, jetzt: number, s: Stand) {
    const t = this.d.tiere ?? [], art = TIERE[this.art]; while (this.laeufer.length < t.length) this.laeufer.push(this.neu(this.laeufer.length));
    const da = t.some((h) => h && h.fertig <= jetzt), leer = t.some((h) => !h);
    this.blase(da ? 's_' + art.gibt : leer && hat(s, art.futter as Ware) ? 's_' + art.futter : '', zeit, 186, { fertig: da, zahl: da ? t.filter((h) => h && h.fertig <= jetzt).length : 0 });
    this.laeufer.forEach((h, i) => {
      const dx = h.zx - h.x, dy = h.zy - h.y, weg = Math.hypot(dx, dy); let huepf = 0, neig = 0, flach = 1, wie: '' | '_pickt' | '_schlaeft' = '';
      if (weg > .03) { const v = Math.min(weg, dt * .00055); h.x += dx / weg * v; h.y += dy / weg * v; h.t += dt * .013; huepf = Math.abs(Math.sin(h.t)) * 5; neig = Math.sin(h.t) * .05; if (Math.abs(dx + dy) > .02) h.links = this.m ? dx + dy > 0 : dx + dy < 0; }
      else if (this.farm.leben.dunkel > .8) { wie = '_schlaeft'; flach = 1 + Math.sin(zeit / 800 + i) * .018; } // nachts schlafen sie
      else if ((h.ruhe -= dt) < 0) { h.ruhe = 900 + Math.random() * 3200; const z = this.platz(h); h.zx = z.x; h.zy = z.y; }
      else if ((zeit / 1000 + i * 1.7) % 4 < .9) { wie = '_pickt'; neig = Math.sin(zeit / 90) * .10; } // picken
      if (h.froh > 0) { h.froh -= dt; wie = ''; huepf = Math.abs(Math.sin(h.froh / 110)) * 13; }
      // ohne gemalte Haltung wird das Grundbild gekippt oder flach gedrückt
      if (!this.haltung(h, wie)) { if (wie === '_pickt') neig += .16 * (h.links ? -1 : 1); else if (wie) flach *= .84; } else if (wie === '_pickt') neig = Math.max(0, Math.sin(zeit / 90)) * .07 * (h.links ? -1 : 1);
      const p = this.ort(h.x, h.y), m = Math.abs(h.im.getData('my') as number), tief = this.t + 4 + (h.x - h.y) * .5;
      h.im.setPosition(p.x, p.y - huepf).setRotation(neig).setScale(h.links ? -m : m, m * flach).setDepth(tief); h.schatten.setPosition(p.x, p.y).setDepth(this.t + 1);
      const b = t[i], reif = !!b && b.fertig <= jetzt;
      if (reif !== h.gabe.visible) { h.gabe.setVisible(reif).setDepth(this.t + 4 + (GABEN[i][0] - GABEN[i][1]) * .5).setScale(0); if (reif) this.farm.tweens.add({ targets: h.gabe, scale: .09, duration: 350, ease: 'Back.Out' }); }
    });
  }
  tierPunkt(i: number) { const h = this.laeufer[i]; return h ? { x: h.im.x, y: h.im.y - 20 } : this.p; }
  gabePunkt(i: number) { const h = this.laeufer[i]; return h ? { x: h.gabe.x, y: h.gabe.y } : this.p; }
  /** für das Hühnerkonzert: stehen bleiben und im Takt hüpfen */
  stillhalten(i: number) { const h = this.laeufer[i]; if (h) { h.zx = h.x; h.zy = h.y; h.ruhe = 1500; } }
  gackern(i: number, ms: number) { const h = this.laeufer[i]; if (h) h.froh = ms; }
  freude(i: number) { const h = this.laeufer[i]; if (h) h.froh = 1000; }
}
export type GehegeAnsicht = Gehege;

/** Baum oder Busch: belaubt, voller Früchte oder verdorrt */
const baumBild = (d: Ding, jetzt: number) => { const z = d.baum!; return z.rest < 1 ? (BAEUME[objekt(d.typ)!.baum!].busch ? 'busch_tot' : 'baum_tot') : d.typ + (z.reif <= jetzt ? '_2' : '_1'); };
class Baum extends Ansicht {
  declare private zeigt: string; declare private stamm: Bild;
  protected bauen() { this.zeigt = ''; this.stamm = this.dazu(this.d.typ + '_1', this.t); this.koerper = [this.stamm]; this.schatten(BAEUME[objekt(this.d.typ)!.baum!].busch ? .5 : .62); }
  schritt(zeit: number, _dt: number, jetzt: number) {
    const n = baumBild(this.d, jetzt), im = this.stamm;
    if (n !== this.zeigt) { const erst = !this.zeigt; this.zeigt = n; gib(im, n, 1, this.m); if (!erst) { const m = im.getData('my') as number; im.scaleY = m * .9; this.farm.tweens.add({ targets: im, scaleY: m, duration: 420, ease: 'Back.Out' }); } }
    im.rotation = Math.sin(zeit / 1300 + this.d.nr) * .012;
  }
}
class Bienenstock extends Ansicht {
  declare private bienen: Phaser.GameObjects.Image[];
  protected bauen() {
    this.koerper = [this.dazu('bienenstock', this.t)]; this.schatten(.7);
    this.bienen = Array.from({ length: 4 }, () => this.farm.add.image(this.p.x, this.p.y - 50, 'funke').setScale(.24).setTint(0xffc81e).setDepth(this.t + 5).setVisible(false)); this.alles.push(...this.bienen);
  }
  schritt(zeit: number, _dt: number, jetzt: number) {
    const h = this.d.honig, fertig = !!h && h.fertig <= jetzt; this.blase(fertig ? 's_honig' : '', zeit, 104, { fertig: true });
    this.bienen.forEach((b, i) => { const a = zeit / (620 + i * 90) + i * 1.7; b.setVisible(!!h && !fertig).setPosition(this.p.x + Math.cos(a) * (44 + i * 10), this.p.y - 52 + Math.sin(a * 2.3) * 22 + i * 7).setDepth(this.t + (Math.sin(a) > 0 ? 5 : -.5)); });
  }
}
/** Haustier: Körbchen als fester Platz, das Tier spaziert drumherum und schläft satt im Körbchen */
class Haustier extends Ansicht {
  /** kleines Wunder: Hierhin läuft es, und hier schläft es */ declare private ruf: { x: number; y: number } | undefined; declare private bett: { x: number; y: number; t: number; links: boolean } | undefined;
  declare private tier: Bild; declare private unten: Phaser.GameObjects.Image; declare private w: { x: number; y: number; zx: number; zy: number; ruhe: number; t: number; links: boolean } | undefined;
  protected bauen() {
    this.w ??= { x: this.d.x + .5, y: this.d.y + .5, zx: this.d.x + .5, zy: this.d.y + .5, ruhe: 1500, t: 0, links: false };
    this.koerper = [this.dazu('korb_' + this.d.typ, this.t, 1.2)]; for (const h of ['_sitzt', '_schlaeft']) if (G[this.d.typ + h]) holen(this.farm, this.d.typ + h, () => {}); this.unten = this.farm.add.image(0, 0, 'schatten').setScale(.34).setAlpha(.8).setDepth(1); this.alles.push(this.unten); this.tier = this.dazu(this.d.typ, this.t + 1, .92, this.p.x, this.p.y, false);
  }
  schritt(zeit: number, dt: number, jetzt: number, s: Stand) {
    if (this.bett) { const b = this.bett, m = Math.abs(this.tier.getData('my') as number) * .9; this.haltung('_schlaeft'); this.tier.setPosition(b.x, b.y).setRotation(0).setScale(b.links ? -m : m, m * (1 + Math.sin(zeit / 700) * .018)).setDepth(b.t); this.unten.setVisible(false); this.blase('', zeit, 92); return; }
    const w = this.w!, satt = !this.ruf && !!this.d.ruhe && this.d.ruhe.fertig > jetzt, hx = this.d.x + .5, hy = this.d.y + .5, dx = w.zx - w.x, dy = w.zy - w.y, weg = Math.hypot(dx, dy); let huepf = 0, neig = 0;
    if (satt && (w.zx !== hx || w.zy !== hy)) { w.zx = hx; w.zy = hy; }
    if (weg > .03) { const v = Math.min(weg, dt * .0009); w.x += dx / weg * v; w.y += dy / weg * v; w.t += dt * .014; huepf = Math.abs(Math.sin(w.t)) * 5; neig = Math.sin(w.t) * .05; if (Math.abs(dx + dy) > .02) w.links = dx + dy < 0; }
    else if (!satt && !this.ruf && (w.ruhe -= dt) < 0) { w.ruhe = 1500 + Math.random() * 5000; const x = hx + Math.random() * 8 - 4, y = hy + Math.random() * 8 - 4; if (this.offen(s, x, y)) { w.zx = x; w.zy = y; } }
    const p = bild(w.x, w.y), daheim = Math.hypot(w.x - hx, w.y - hy) < .3, liegt = satt && daheim, gemalt = this.haltung(liegt ? '_schlaeft' : weg > .03 ? '' : '_sitzt'), m = Math.abs(this.tier.getData('my') as number);
    this.tier.setPosition(p.x, p.y - huepf - (daheim ? 7 : 0)).setRotation(neig).setScale(w.links ? -m : m, m * (liegt ? (gemalt ? 1 : .86) + Math.sin(zeit / 700) * .015 : 1)).setDepth(daheim ? this.t + 1 : this.farm.tiefeBei(w.x, w.y));
    this.unten.setPosition(p.x, p.y).setVisible(!daheim); this.blase(!satt && hat(s, HAUSTIERE[objekt(this.d.typ)!.haustier!].futter as Ware) ? 's_herz' : '', zeit, 92);
  }
  /** zu einer Bank laufen. true = steht daneben, false = ist unterwegs, null = kein freier Weg */
  zurBank(bank: Ding, s: Stand): boolean | null {
    const w = this.w!; if (this.ruf) return Math.hypot(this.ruf.x - w.x, this.ruf.y - w.y) < .06;
    const l = [[1.35, .5], [.5, -.35], [-.35, .5], [.5, 1.35]].map(([a, b]) => ({ x: bank.x + a, y: bank.y + b })).filter((q) => this.offen(s, q.x, q.y)).sort((a, b) => Math.hypot(a.x - w.x, a.y - w.y) - Math.hypot(b.x - w.x, b.y - w.y));
    if (l[0]) { this.ruf = l[0]; w.zx = l[0].x; w.zy = l[0].y; return false; } return null;
  }
  schlafen(p: { x: number; y: number }, t: number, links: boolean) { this.bett = { ...p, t, links }; }
  aufstehen() { this.bett = this.ruf = undefined; if (this.w) this.w.ruhe = 1200; }
  /** gemalte Haltung zeigen, sobald ihr Bild geladen ist */
  private haltung(wie: '' | '_sitzt' | '_schlaeft') { const n = this.d.typ + wie, da = !!G[n] && this.farm.textures.exists(n), soll = da ? n : this.d.typ; if (this.tier.getData('name') !== soll) gib(this.tier, soll, wie === '_schlaeft' ? .82 : .92); return da; }
  /** Ziel und Weg dürfen durch kein Gebäude führen */
  private offen(s: Stand, zx: number, zy: number) {
    const w = this.w!; for (let i = 1; i <= 8; i++) {
      const x = w.x + (zx - w.x) * i / 8, y = w.y + (zy - w.y) * i / 8; if (!imLand(s.land, Math.floor(x), Math.floor(y), 1)) return false;
      for (const d of s.dinge) { if (d === this.d || d.beet !== undefined || objekt(d.typ)?.weg) continue; const b = kantenlaengeVon(d.typ); if (x > d.x - .15 && x < d.x + b + .15 && y > d.y - .15 && y < d.y + b + .15) return false; }
    } return true;
  }
  trifft(x: number, y: number) { return (Math.abs(x - this.tier.x) < 34 && y > this.tier.y - 72 && y < this.tier.y + 8) || super.trifft(x, y); }
  herz() { return { x: this.tier.x, y: this.tier.y - 45 }; }
}
export type HaustierAnsicht = Haustier;
class Hindernis extends Ansicht {
  protected bauen() { this.koerper = [this.dazu(hindernisBild(this.d.typ, this.d.x, this.d.y), this.t, 1.1)]; if (this.d.typ !== 'tuempel') this.schatten(.55); }
  schritt(zeit: number) { if (this.d.typ === 'wildbaum') this.koerper[0].rotation = Math.sin(zeit / 1500 + this.d.x * 1.7 + this.d.y) * .009; }
}

/** Deko: Wege liegen flach im Gras, der Rest steht */
class Deko extends Ansicht {
  private seiten = '';
  private get weg_() { return !!objekt(this.d.typ)?.weg; }
  private offen() { return this.weg_ ? SEITEN.map(([a, b]) => this.farm.istWeg(this.d.x + a, this.d.y + b) ? '-' : 'x').join('') : ''; }
  randNeu() { if (this.weg_ && this.da && this.offen() !== this.seiten) this.umhaengen(this.t); }
  /** Weg: innen glatt, nur an den offenen Rändern wächst Gras und ab und zu eine Blume */
  private pflaster() {
    const { x, y, typ } = this.d; this.koerper = [this.dazu(typ, flachTiefe(this.d), 1, this.p.x, this.p.y, typ !== 'weg_holz' && (x + y) % 2 === 1)]; this.seiten = this.offen();
    ['vorn', 'vorn', 'hinten', 'hinten'].forEach((n, i) => {
      if (this.seiten[i] !== 'x') return; this.dazu('weg_rand_' + n, 2.9, 1, this.p.x, this.p.y, i % 2 === 1);
      if (typ === 'weg_holz' && (x * 7 + y * 11 + i * 5) % 13 === 0) this.dazu('weg_blume_' + n, 2.91, 1, this.p.x, this.p.y, i === 1 || i === 2);
    });
  }
  protected bauen() { if (this.weg_) { this.pflaster(); return; } if (G[this.d.typ + '_boden']) { this.haus(this.d.typ); return; } this.koerper = [this.dazu(this.d.typ, this.t)]; this.schatten(this.d.typ === 'zaun' ? .5 : kantenlaengeVon(this.d.typ) * .8); }
  schritt(zeit: number) { if (this.d.typ === 'ballon') this.koerper[0].rotation = Math.sin(zeit / 1100 + this.d.nr) * .03; }
}
class Gebaeude extends Ansicht {
  protected bauen() { this.haus(this.d.typ === 'haus' ? 'speicher' : this.d.typ); }
  schritt(zeit: number, _dt: number, jetzt: number, s: Stand) {
    if (this.d.typ === 'tafel') this.blase(s.auftraege.some((a) => a.ab <= jetzt && reicht(s, a.posten)) ? 's_muenze' : '', zeit, 120, { fertig: true });
  }
}
/** Auf dem Marktstand liegt, was man gerade anbietet */
class Marktstand extends Ansicht {
  declare private ware: Bild[];
  protected bauen() { this.haus('marktstand'); this.ware = [-.5, 0, .5].map((x, i) => { const p = this.ort(x, -.34); return this.dazu('s_muenze', this.t + 2 + i * .1, .5, p.x, p.y - 58, false).setVisible(false).setData('name', ''); }); }
  schritt(zeit: number, _dt: number, jetzt: number, s: Stand) {
    const l = s.markt.angebote.filter((a) => a.fertig > jetzt); this.blase(s.markt.angebote.length > l.length ? 's_muenze' : '', zeit, 150, { fertig: true, zahl: s.markt.angebote.length - l.length });
    this.ware.forEach((im, i) => { const n = l[i] ? 's_' + l[i].ware : ''; im.setVisible(!!n); if (n && im.getData('name') !== n) gib(im, n, .5); });
  }
}
class Mine extends Ansicht {
  protected bauen() { this.haus('mine'); }
  schritt(zeit: number, _dt: number, jetzt: number) { this.blase(!this.d.ruhe || this.d.ruhe.fertig <= jetzt ? 's_spitzhacke' : '', zeit, 135); }
}
/** Die Botin steht vor ihrem Baumhaus, wenn sie da ist */
class Botenbaum extends Ansicht {
  declare private jule: Bild;
  protected bauen() { this.koerper = [this.dazu('botenbaum', this.t)]; this.schatten(.9); const p = this.ort(.42, -.42); this.jule = this.dazu('botin', this.t + 2, .82, p.x, p.y); }
  schritt(zeit: number, _dt: number, jetzt: number, s: Stand) {
    const w = s.botin.weg, da = !w || w.fertig <= jetzt; if (da !== this.jule.visible) { this.jule.setVisible(da); this.farm.woelkchen(this.jule.x, this.jule.y - 20, this.t + 3); }
    const m = this.jule.getData('my') as number; this.jule.scaleY = m * (1 + Math.sin(zeit / 500) * .012); this.blase(w && da ? 's_' + w.ware : '', zeit, 135, { fertig: true });
  }
}
class Baustelle extends Ansicht {
  declare private hammer: number;
  protected bauen() { this.hammer = 0; const b = kantenlaengeVon(this.d.typ); this.haus(G['baustelle_' + b] ? 'baustelle_' + b : 'fels'); }
  schritt(zeit: number, dt: number, jetzt: number) {
    const fertig = this.d.bau!.fertig <= jetzt; this.blase(fertig ? 's_geschenk' : '', zeit, 120, { fertig: true });
    if (!fertig && (this.hammer += dt) > 900) { this.hammer = 0; const q = this.ort(Math.random() - .5, -.5 - Math.random() * .4); this.farm.woelkchen(q.x, q.y - 20, this.t + 3, .8); }
  }
}
export function ansicht(farm: Farm, d: Ding, t: number): Ansicht {
  if (d.bau) return new Baustelle(farm, d, t);
  switch (objekt(d.typ)?.gruppe) {
    case 'feld': return new Feld(farm, d, t);
    case 'werk': return new Werkstatt(farm, d, t);
    case 'gehege': return new Gehege(farm, d, t);
    case 'baum': return new Baum(farm, d, t);
    case 'bienen': return new Bienenstock(farm, d, t);
    case 'hindernis': return new Hindernis(farm, d, t);
    case 'deko': return new Deko(farm, d, t);
    case 'haustier': return new Haustier(farm, d, t);
    default: return d.typ === 'mine' ? new Mine(farm, d, t) : d.typ === 'botenbaum' ? new Botenbaum(farm, d, t) : d.typ === 'marktstand' ? new Marktstand(farm, d, t) : new Gebaeude(farm, d, t);
  }
}
/** Bilder, die zu diesem Ding gehören. Die Ladeanzeige am Anfang wartet auf sie. */
export function bilderFuer(d: Ding): string[] {
  const n = d.typ === 'haus' ? 'speicher' : d.typ === 'gehege_huhn' ? 'gehege' : d.typ, l = [n, ...['_boden', '_gras', '_hinten', '_vorn', '_hinten_boden', '_hinten_gras', '_vorn_gras'].map((e) => n + e)];
  const t = tierArt(d); if (t) l.push(t); if (d.beet) for (const i of [1, 2, 3, 4]) l.push(`${d.beet.pflanze}_${i}`);
  if (d.baum) l.push(d.typ + '_1', d.typ + '_2', 'baum_tot', 'busch_tot'); if (objekt(d.typ)?.haustier) l.push('korb_' + d.typ);
  if (objekt(d.typ)?.hindernis) l.push(hindernisBild(d.typ, d.x, d.y));
  return l.filter((x) => G[x]);
}
