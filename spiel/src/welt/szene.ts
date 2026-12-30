import Phaser from 'phaser';
import { BAEUME, HAUSTIERE, LAND, TIERE, WAREN, kantenlaengeVon, objekt, type Typ, type Ware } from '../regeln/daten';
import { dingVon, fertige, frei, hat, tierArt, type Ding } from '../regeln/kern';
import { ordnen, type Flaeche } from '../regeln/reihenfolge';
import { landFrei } from '../regeln/teile/land';
import { klang } from '../klang';
import { spiel } from '../spiel';
import { ui } from '../ui/ui';
import { ansicht, bilderFuer, type Ansicht, type GehegeAnsicht, type HaustierAnsicht } from './ansichten';
import { Baumodus } from './baumodus';
import { G, datei, gib, type Bild } from './grafik';
import { bild, feldAn, flaeche, grenze, imWeg, jahresschmuck, mitte, rahmen, waldrand, wiesenkraut, wildnis, wuerfel, type Zier } from './karte';
import { Kamera } from './kamera';
import { Leben, jahreszeit } from './leben';
import { Rand } from './rand';
import { Zauber } from './wunder';

const KERN = ['wiese', 'schatten', 'blase', 'blase_fertig', 'haken', 'zahl', 'funke', 'wolke', 'feld', 'weizen_1', 'baum_1', 'baum_2', 'baum_3', 'baum_4', 'busch', 'busch_2', 'busch_3', 'fels', 'fels_2', 'fels_3', 'tuempel', 'zaun', 'verkauf', 's_muenze', 'fluss', 'wasser', 'see_maske', 'strasse', 'anleger', 'planke', 'strasse_ende', 'ladeplatz', 'uferweg', 'seeweg', 'see', 'wagen'];
export class Farm extends Phaser.Scene {
  kamera!: Kamera; bau!: Baumodus; rand!: Rand; leben!: Leben; zauber!: Zauber;
  ansichten = new Map<number, Ansicht>(); private formen = new Map<number, string>(); private raster = new Map<string, number>(); private wege = new Set<string>();
  private wald = new Map<string, Bild[]>(); private winde: Bild[] = []; private kraut: [Zier, Bild][] = []; private ordnung: { f: Flaeche; t: number }[] = []; private land = ''; private zaun: Bild[] = []; private nebel = new Map<string, Bild[]>();
  /** Fotomodus: keine Sprechblasen, Antippen tut nichts */ still = false;
  private wach = 0; private dpr = 1; private letztesFeld = -1;
  constructor() { super('farm'); }

  preload() {
    for (const n of new Set([...KERN, 'fluss_2', 'strasse_2', 'busch_' + jahreszeit(), ...spiel.stand.dinge.flatMap(bilderFuer)])) if (G[n]) this.load.image(n, datei(n));
    this.load.on('progress', (p: number) => ui.laden(p));
  }
  create() {
    this.load.off('progress');
    const leer = this.textures.createCanvas('leer', 4, 4); leer?.refresh();
    // Wiese aus einzelnen Kacheln: ein einziges großes Kachelbild würde den Grafikspeicher sprengen
    const w = G.wiese, k = w.groesse[0] * w.mass;
    for (let x = -900; x < 5500; x += k) for (let y = -1700; y < 1750; y += k) this.add.image(x, y, 'wiese').setOrigin(0).setScale(w.mass * 1.0006).setDepth(-10);
    for (const z of waldrand()) { const vorn = z.x > LAND.groesse || z.y < 0, p = bild(z.x, z.y); this.zier(z, (vorn ? 30000 : 10) + (p.y + 2000) * .01); }
    // Gräser und Wiesenblumen: eigene, deckende Bilder. Nach Sorte geordnet, dann zeichnet das Handy sie in wenigen Zügen. Äcker und Gebäude liegen darüber.
    for (const z of wiesenkraut()) { const p = bild(z.x, z.y); this.kraut.push([z, gib(this.add.image(p.x, p.y, 'leer'), z.bild, z.gross, z.x * 10 % 2 < 1).setDepth(.9)]); }
    for (const z of jahresschmuck(jahreszeit())) { const p = bild(z.x, z.y); gib(this.add.image(p.x, p.y, 'leer'), z.bild, z.gross).setDepth(3); }
    const m = bild(30, 6);
    this.kamera = new Kamera(this.game.canvas, this.ziel(), m.x, m.y - 35); this.bau = new Baumodus(this); this.rand = new Rand(this); this.leben = new Leben(this); this.zauber = new Zauber(this);
    this.scale.on('resize', () => this.messen()); this.messen();
    spiel.beiAenderung((a, e) => { if (a && e?.ok) { this.abgleich(); this.wecken(); } });
    this.abgleich(); ui.bereit(this);
  }
  private messen() { this.dpr = this.scale.width / innerWidth; }
  private zier(z: Zier, tiefe: number, farbe = 0xffffff): Bild[] {
    const p = bild(z.x, z.y), im = gib(this.add.image(p.x, p.y, 'leer'), z.bild, z.gross).setDepth(tiefe).setTint(farbe);
    if (!z.bild.startsWith('fels')) { im.setData('wind', (p.x * .013 + p.y * .007) % 6); this.winde.push(im); }
    return [im, this.add.image(p.x + 5, p.y + 1, 'schatten').setScale(.5 * z.gross).setDepth(1).setAlpha(.85)];
  }

  // ---------- Spielstand und Bild abgleichen ----------
  /** legt neue Dinge an, räumt verschwundene weg und sortiert neu, wenn sich etwas verändert hat */
  abgleich() {
    const s = spiel.stand, form = (d: Ding) => `${d.typ},${d.x},${d.y},${d.d ?? 0},${d.bau ? 1 : 0}`, da = new Set<number>(); let anders = false;
    for (const d of s.dinge) {
      da.add(d.nr); const v = this.ansichten.get(d.nr), f = form(d);
      if (v && this.formen.get(d.nr) === f) { v.d = d; continue; }
      v?.weg(); this.ansichten.delete(d.nr); this.formen.set(d.nr, f); anders = true;
    }
    for (const [nr, v] of this.ansichten) if (!da.has(nr)) { v.weg(); this.ansichten.delete(nr); this.formen.delete(nr); anders = true; }
    const land = s.land.join('|'), neuLand = land !== this.land; if (land !== this.land) { this.land = land; this.kamera.rahmen(rahmen(s.land)); anders = true; }
    if (anders) { this.sortieren(neuLand); const l = s.dinge.map(flaeche); for (const [z, im] of this.kraut) im.setVisible(!imWeg(z.x, z.y, z.gross, l)); } // Gräser und Blumen weichen allem Gebauten und kommen danach wieder
  }
  private sortieren(anders = false) {
    const s = spiel.stand, p = LAND.parzelle, n = LAND.groesse / p, l = s.dinge.map(flaeche), fremd: string[] = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (!s.land.includes(`${i},${j}`)) { fremd.push(`${i},${j}`); l.push({ id: `${i},${j}`, x0: i * p, x1: i * p + p, y0: j * p, y1: j * p + p }); }
    const o = ordnen(l), t = new Map(o.map((f, i) => [f.id, 100 + i * 10])); this.ordnung = o.map((f, i) => ({ f, t: 100 + i * 10 }));
    for (const [k, b] of this.wald) if (!fremd.includes(k)) { for (const im of b) im.destroy(); for (const n of this.nebel.get(k) ?? []) this.tweens.add({ targets: n, alpha: 0, scale: n.scale * 1.7, duration: 1400, onComplete: () => n.destroy() }); this.nebel.delete(k); this.winde = this.winde.filter((q) => q.active); this.wald.delete(k); }
    for (const k of fremd) {
      const z = wildnis(k), [i, j] = k.split(',').map(Number); if (!this.wald.has(k)) { this.wald.set(k, z.flatMap((q) => this.zier(q, 0, 0xc3d3cf))); this.nebel.set(k, this.nebelschwaden(i, j, k)); }
      const b = this.wald.get(k)!; z.forEach((q, a) => b[a * 2].setDepth(t.get(k)! + 5 + ((q.x - i * p) - (q.y - j * p)) * .7));
    }
    if (this.zaun.length === 0 || anders) {
      for (const im of this.zaun) im.destroy(); this.zaun = grenze(s.land).map((q) => { const m = bild(q.x, q.y); return gib(this.add.image(m.x, m.y, 'leer'), 'zaun', 1.02, q.laengs).setData('vorn', q.vorn); });
      for (const k of fremd) if (landFrei(s, k)) { const [i, j] = k.split(',').map(Number), m = bild((i + .5) * p, (j + .5) * p); this.zaun.push(gib(this.add.image(m.x, m.y, 'leer'), 'verkauf', 1.25).setData('schild', 1)); }
    }
    this.raster.clear(); for (const d of s.dinge) if (d.beet !== undefined) this.raster.set(`${d.x},${d.y}`, d.nr);
    this.wege.clear(); for (const d of s.dinge) if (objekt(d.typ)?.weg) this.wege.add(`${d.x},${d.y}`);
    for (const d of s.dinge) {
      const tief = t.get('d' + d.nr)!, v = this.ansichten.get(d.nr);
      if (!v) this.ansichten.set(d.nr, ansicht(this, d, tief)); else if (v.t !== tief) v.umhaengen(tief);
    }
    for (const v of this.ansichten.values()) (v as { randNeu?: () => void }).randNeu?.();
    this.zaunTiefe(); this.leben.leuchten();
  }
  istWeg(x: number, y: number) { return this.wege.has(`${x},${y}`); }
  istFeld(x: number, y: number) { return this.raster.has(`${x},${y}`); }
  /** Zaun und Schilder richten sich nach dem, was davor und dahinter steht */
  private zaunTiefe() { for (const im of this.zaun) { const f = feldAn(im.x, im.y); const v = (im.getData('vorn') as number[] | null) ?? [0, 0]; f.x += v[0] * .009; f.y += v[1] * .009; im.setDepth(im.getData('schild') ? this.tiefeBei(f.x, f.y) + .1 : this.tiefeBei(f.x, f.y, .008)); } }
  private nebelschwaden(i: number, j: number, k: string): Bild[] {
    const p = LAND.parzelle, r = wuerfel(500 + i * 11 + j * 71); return Array.from({ length: 5 }, (_, n) => { const m = bild((i + .5 + (n % 2 ? .3 : -.3) * (n > 2 ? -1 : 1) * Number(n > 0)) * p, (j + .5 + (n % 3 - 1) * .3) * p); return this.add.image(m.x, m.y - 30, 'wolke').setScale(7 + r() * 2, 4 + r()).setAlpha(.17).setTint(0xeaf4ff).setDepth(29000).setData('x', m.x).setData('w', r() * 6).setName(k); });
  }
  /** Tiefe für eine Figur, die an diesem Punkt steht (in Feldern) */
  tiefeBei(x: number, y: number, r = .05) {
    const q = { id: '', x0: x - r, x1: x + r, y0: y - r, y1: y + r }; let t = 60;
    for (const o of this.ordnung) if (o.t > t && q.x1 > o.f.x0 && q.y0 < o.f.y1) t = o.t; // steht darauf oder davor
    return t + 9.8;
  }
  neuesLand(k: string) { const p = LAND.parzelle, [i, j] = k.split(',').map(Number), m = bild((i + .5) * p, (j + .5) * p); this.kamera.hin(m.x, m.y); for (let a = 0; a < 6; a++) { const q = bild((i + Math.random()) * p, (j + Math.random()) * p); this.time.delayedCall(150 + a * 130, () => this.funken(q.x, q.y - 20, 12)); } }
  /** Bild der Farm speichern oder teilen, so wie sie gerade zu sehen ist */
  foto() {
    this.wecken(); this.game.renderer.snapshot((b) => {
      const im = b as HTMLImageElement, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d')!.drawImage(im, 0, 0);
      c.toBlob(async (q) => {
        if (!q) { ui.melden('Das Bild hat leider nicht geklappt.'); return; } const f = new File([q], 'meine-farm.jpg', { type: 'image/jpeg' });
        try { if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f] }); return; } } catch (x) { if ((x as Error).name === 'AbortError') return; }
        const a = document.createElement('a'); a.href = URL.createObjectURL(q); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10_000); ui.melden('Dein Bild wird gespeichert.');
      }, 'image/jpeg', .92);
    });
  }
  punkt = (nr: number) => { const d = dingVon(spiel.stand, nr); return d ? mitte(d) : { x: this.kamera.x, y: this.kamera.y }; };

  // ---------- kleine Effekte ----------
  federn(nr: number) {
    this.wecken();
    for (const im of this.ansichten.get(nr)?.koerper ?? []) {
      if (im.getData('federt')) continue;
      const x = im.getData('mx') as number, y = im.getData('my') as number; im.setData('federt', true);
      this.tweens.chain({ targets: im, tweens: [{ scaleX: x * 1.045, scaleY: y * .94, duration: 80 }, { scaleX: x * .98, scaleY: y * 1.035, duration: 100 }, { scaleX: x, scaleY: y, duration: 220, ease: 'Back.Out' }], onComplete: () => { if (im.active) im.setScale(x, y).setData('federt', false); } });
    }
  }
  funken(x: number, y: number, n = 7) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, s = this.add.image(x, y, 'funke').setDepth(50000).setScale(.2 + Math.random() * .4).setBlendMode('ADD');
      this.tweens.add({ targets: s, x: x + Math.cos(a) * (20 + Math.random() * 40), y: y + Math.sin(a) * 24 - 20 - Math.random() * 25, alpha: 0, angle: 90, duration: 450 + Math.random() * 350, ease: 'Quad.Out', onComplete: () => s.destroy() });
    }
  }
  woelkchen(x: number, y: number, tiefe: number, mass = 1.1) {
    const r = this.add.image(x + Math.random() * 8 - 4, y, 'wolke').setDepth(tiefe).setScale(.35).setAlpha(.75);
    this.tweens.add({ targets: r, y: y - 60 - Math.random() * 25, x: r.x + 14 + Math.random() * 18, scale: mass, alpha: 0, duration: 1900, onComplete: () => r.destroy() });
  }
  wecken() { this.wach = performance.now(); }

  // ---------- Fingerbedienung ----------
  feldBei(x: number, y: number): number { const p = feldAn(x, y); return this.raster.get(`${Math.floor(p.x)},${Math.floor(p.y)}`) ?? -1; }
  private reif = (nr: number) => { const b = dingVon(spiel.stand, nr)?.beet; return !!b && b.reif <= spiel.jetzt(); };
  /** vorderstes Ding unter dem Finger */
  dingBei(x: number, y: number): Ding | undefined {
    for (const v of this.ansichten.values()) if (v.trifftBlase(x, y)) return v.d;
    let gut: Ansicht | undefined; for (const v of this.ansichten.values()) if ((!gut || v.t > gut.t) && v.trifft(x, y)) gut = v;
    return gut?.d;
  }
  private ernten(nr: number) {
    if (nr < 0 || nr === this.letztesFeld || !this.reif(nr)) return;
    this.letztesFeld = nr;
    const e = spiel.tu({ art: 'ernten', ding: nr }), p = this.punkt(nr);
    if (e.ok) { this.funken(p.x, p.y - 20); ui.fliegen(e.plus, p.x, p.y - 20, 0, e.ep); }
  }
  private voll = (d: Ding) => !!d.baum && d.baum.rest > 0 && d.baum.reif <= spiel.jetzt();
  private pfluecken(d: Ding) {
    if (d.nr === this.letztesFeld) return; this.letztesFeld = d.nr; const p = mitte(d), e = spiel.tu({ art: 'pfluecken', ding: d.nr });
    if (e.ok) { this.federn(d.nr); this.funken(p.x, p.y - 70, 9); ui.fliegen(e.plus, p.x, p.y - 70, 0, e.ep); }
  }
  private ziel() {
    return {
      beruehrt: () => this.wecken(),
      greifen: (x: number, y: number) => {
        if (this.still) return false; ui.zu(); this.letztesFeld = -1; if (this.bau.an) return this.bau.greifen(x, y);
        const g = this.dingBei(x, y), nr = this.feldBei(x, y);
        if (g && this.voll(g)) { this.pfluecken(g); return true; }
        if (nr < 0 || g || !this.reif(nr)) return false;
        this.ernten(nr); return true;
      },
      wischen: (x: number, y: number) => { if (this.still) return; if (this.bau.an) this.bau.ziehen(x, y); else { this.ernten(this.feldBei(x, y)); const g = this.dingBei(x, y); if (g && this.voll(g)) this.pfluecken(g); } },
      loslassen: () => { this.letztesFeld = -1; this.bau.loslassen(); },
      halten: (x: number, y: number) => {
        if (this.bau.an || this.still) return false;
        const nr = this.feldBei(x, y), d = this.dingBei(x, y) ?? (nr >= 0 ? dingVon(spiel.stand, nr) : undefined);
        if (!d || objekt(d.typ)?.hindernis) return false;
        this.bau.start(); this.bau.nimm(d.nr); return this.bau.greifen(x, y);
      },
      tippen: (x: number, y: number) => {
        if (this.still) return; if (this.bau.an) { this.bau.tippen(x, y); return; }
        if (this.rand.tippen(x, y)) return;
        const d = this.dingBei(x, y), nr = this.feldBei(x, y);
        if (nr >= 0 && !d) { const p = this.punkt(nr); dingVon(spiel.stand, nr)?.beet ? ui.zeit(nr, p.x, p.y - 34) : ui.saat(nr, p.x, p.y); return; }
        if (d) { this.federn(d.nr); this.antippen(d); return; }
        const f = feldAn(x, y), p = LAND.parzelle, l = `${Math.floor(f.x / p)},${Math.floor(f.y / p)}`; if (f.x >= 0 && f.y >= 0 && f.x < LAND.groesse && f.y < LAND.groesse && !spiel.stand.land.includes(l)) landFrei(spiel.stand, l) ? ui.landKaufen(l) : ui.melden('Kaufe zuerst das Land daneben.');
      },
    };
  }
  private antippen(d: Ding) {
    const p = mitte(d);
    if (d.bau) {
      if (d.bau.fertig > spiel.jetzt()) { ui.baustelle(d.nr, p.x, p.y - 60); return; }
      const e = spiel.tu({ art: 'richtfest', ding: d.nr }); if (e.ok) { this.funken(p.x, p.y - 60, 26); ui.fliegen({}, p.x, p.y - 60, 0, e.ep); ui.melden(`${objekt(d.typ)!.name} ist fertig!`); } return;
    }
    if (objekt(d.typ)?.hindernis) { ui.hindernis(d.nr, p.x, p.y - (d.typ === 'wildbaum' ? 100 : 50)); return; }
    if (d.baum) { d.baum.rest > 0 ? ui.wartezeit(d.nr, WAREN[BAEUME[objekt(d.typ)!.baum!].frucht as Ware].name, (q) => q.baum && { ab: q.baum.ab, fertig: q.baum.reif }, p.x, p.y - 100) : ui.verdorrt(d.nr, p.x, p.y - 100); return; }
    if (d.honig !== undefined) { this.honig(d); return; }
    if (objekt(d.typ)?.gruppe === 'deko') { if (!objekt(d.typ)!.weg) { this.funken(p.x, p.y - 34, 6); klang.spiele(d.typ === 'brunnen' ? 'wasser' : 'herz'); } return; }
    if (objekt(d.typ)?.haustier) { this.haustier(d); return; }
    if (tierArt(d)) this.gehege(d); else if (d.arbeit) this.werk(d);
    else if (d.typ === 'haus') ui.lager('lager'); else if (d.typ === 'kornspeicher') ui.lager('ernte'); else if (d.typ === 'tafel') ui.tafel(); else if (d.typ === 'marktstand') ui.markt(); else if (d.typ === 'mine') ui.mine(d.nr); else if (d.typ === 'botenbaum') this.botin(d);
  }
  private botin(d: Ding) {
    const p = mitte(d), b = spiel.stand.botin, j = spiel.jetzt();
    if (b.weg && b.weg.fertig > j) { ui.wartezeit(d.nr, 'Botin Fenja ist unterwegs', () => spiel.stand.botin.weg, p.x, p.y - 130); return; }
    if (b.weg) { const e = spiel.tu({ art: 'botinHolen' }); if (e.ok) { this.funken(p.x, p.y - 30, 12); ui.fliegen(e.plus, p.x, p.y - 30); } return; }
    if (b.ruhe && b.ruhe.fertig > j) { ui.wartezeit(d.nr, 'Botin Fenja ruht sich aus', () => spiel.stand.botin.ruhe, p.x, p.y - 130); return; }
    ui.botin();
  }
  private honig(d: Ding) {
    const p = mitte(d); if (d.honig && d.honig.fertig > spiel.jetzt()) { ui.wartezeit(d.nr, 'Honig', (q) => q.honig, p.x, p.y - 90); return; }
    const e = spiel.tu({ art: 'honig', ding: d.nr }); if (e.ok) { this.funken(p.x, p.y - 50, 8); if (e.ep) ui.fliegen(e.plus, p.x, p.y - 50, 0, e.ep); }
  }
  private haustier(d: Ding) {
    const i = HAUSTIERE[objekt(d.typ)!.haustier!], v = this.ansichten.get(d.nr) as HaustierAnsicht, h = v.herz(); if (d.ruhe && d.ruhe.fertig > spiel.jetzt()) { ui.wartezeit(d.nr, `${i.name} ist satt`, (q) => q.ruhe, h.x, h.y - 40); return; }
    const e = spiel.tu({ art: 'verwoehnen', ding: d.nr }); if (e.ok) { ui.fliegen({}, h.x, h.y, 0, e.ep); this.funken(h.x, h.y, 14); ui.minus(i.futter as Ware, i.menge, h.x, h.y - 20); ui.melden(`${i.name} freut sich!`); }
  }
  private werk(d: Ding) {
    if (!fertige(d.arbeit, spiel.jetzt()).length) { ui.werk(d.nr); return; }
    const p = this.ansichten.get(d.nr)?.blasenOrt ?? mitte(d), e = spiel.tu({ art: 'abholen', ding: d.nr });
    if (e.ok) { this.funken(p.x, p.y, 10); ui.fliegen(e.plus, p.x, p.y, 0, e.ep); if (!fertige(dingVon(e.stand, d.nr)?.arbeit, spiel.jetzt()).length) ui.nochmal(d.nr, p.x, p.y - 14); }
  }
  private gehege(d: Ding) {
    const v = this.ansichten.get(d.nr) as GehegeAnsicht, jetzt = spiel.jetzt(), t = d.tiere ?? [], art = TIERE[tierArt(d)!], p = mitte(d);
    const reif = t.flatMap((h, i) => (h && h.fertig <= jetzt ? [i] : []));
    if (reif.length) {
      for (const [n, i] of reif.entries()) { const g = v.gabePunkt(i), e = spiel.tu({ art: 'einsammeln', ding: d.nr, tier: i }); if (!e.ok) return; this.funken(g.x, g.y); ui.fliegen(e.plus, g.x, g.y, n * 90, e.ep); }
      return;
    }
    const hungrig = t.flatMap((h, i) => (h ? [] : [i])), futter = art.futter as Ware;
    if (!hungrig.length || !hat(spiel.stand, futter)) { ui.gehege(d.nr); return; } // ohne Futter zeigt das Fenster, wie man welches macht
    let satt = 0;
    for (const i of hungrig) {
      if (satt && !hat(spiel.stand, futter)) break;
      if (!spiel.tu({ art: 'fuettern', ding: d.nr, tier: i }).ok) break;
      satt++; v.freude(i); const q = v.tierPunkt(i); this.funken(q.x, q.y, 4);
    }
    if (satt) ui.minus(futter, satt, p.x, p.y - 30);
  }
  /** freier Platz, möglichst dort, wo der Spieler gerade hinschaut. Ein Feld schließt an vorhandene Felder an, damit ein Acker daraus wird. */
  platzNahe(typ: Typ, x = this.kamera.x, y = this.kamera.y): { x: number; y: number } | null {
    const p = feldAn(x, y), b = kantenlaengeVon(typ), acker = typ === 'feld' ? spiel.stand.dinge.filter((d) => d.typ === 'feld') : []; let gut: { x: number; y: number } | null = null, weit = Infinity;
    for (let i = 0; i <= LAND.groesse - b; i++) for (let j = 0; j <= LAND.groesse - b; j++) { const w = (i + b / 2 - p.x) ** 2 + (j + b / 2 - p.y) ** 2 + (acker.length && !acker.some((d) => Math.abs(d.x - i) + Math.abs(d.y - j) === 1) ? 1e6 : 0); if (w < weit && frei(spiel.stand, i, j, b)) { weit = w; gut = { x: i, y: j }; } }
    return gut;
  }

  // ---------- jeder Bildschritt ----------
  update(zeit: number, dt: number) {
    const bewegt = this.kamera.schritt(dt); if (bewegt) this.wecken();
    // ruhig 30 Bilder pro Sekunde, bei Berührung und Bewegung 60
    const soll = performance.now() - this.wach < 1500 ? 60 : 30, loop = this.game.loop as unknown as { fpsLimit: number; hasFpsLimit: boolean; _limitRate: number };
    if (loop.fpsLimit !== soll) { loop.fpsLimit = soll; loop.hasFpsLimit = true; loop._limitRate = 1000 / soll - 6; } // etwas Luft: Der Bildschirm ist nie ganz pünktlich, sonst fiele beim Bewegen jedes zweite Bild aus
    const c = this.cameras.main, fein = this.kamera.zoom * this.dpr, rund = (v: number) => Math.round(v * fein) / fein; c.setZoom(fein); c.centerOn(rund(this.kamera.x), rund(this.kamera.y)); // immer um ganze Bildpunkte schieben, sonst flimmern feine Linien
    const s = spiel.stand, jetzt = spiel.jetzt();
    for (const v of this.ansichten.values()) if (v.da) v.schritt(zeit, dt, jetzt, s);
    for (const im of this.winde) im.rotation = Math.sin(zeit / 1500 + (im.getData('wind') as number)) * .009;
    for (const l of this.nebel.values()) for (const n of l) n.x = (n.getData('x') as number) + Math.sin(zeit / 5200 + (n.getData('w') as number)) * 26;
    this.rand.schritt(zeit, dt, jetzt, s); this.leben.schritt(zeit, dt); this.zauber.schritt(dt, s); this.bau.schritt(zeit); ui.schritt();
  }
}
