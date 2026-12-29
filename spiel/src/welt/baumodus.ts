// Bauen und Umstellen: ein Ding hängt als „Geist“ am Finger, darunter zeigen grüne und rote Felder, ob es passt.
import type Phaser from 'phaser';
import { kantenlaengeVon, LAND, objekt, type Typ } from '../regeln/daten';
import { dingVon, frei, neuesDing, type Ding } from '../regeln/kern';
import { anzahl, preis } from '../regeln/teile/bauen';
import { spiel } from '../spiel';
import { ui } from '../ui/ui';
import { ansicht, type Ansicht } from './ansichten';
import { bild, feldAn, mitte } from './karte';
import type { Farm } from './szene';
interface Geist { d: Ding; alt: Ding | null; v: Ansicht; passt: boolean }

export class Baumodus {
  an = false; geist: Geist | null = null; /** nur zum Einkaufen offen, danach geht es zurück ins Spiel */ private kauf = false; /** zuletzt gesetztes Stück, damit Wege und Zäune in einer Linie weiterlaufen */ private vorher: { x: number; y: number } | null = null;
  private gitter: Phaser.GameObjects.Graphics; private felder: Phaser.GameObjects.Graphics; private griff: { x: number; y: number } | null = null;
  constructor(private farm: Farm) { this.gitter = farm.add.graphics().setDepth(4).setVisible(false); this.felder = farm.add.graphics().setDepth(40000); }

  start() { if (this.an) return; this.an = true; this.kauf = false; this.zeichneGitter(); this.gitter.setVisible(true); ui.zu(); ui.bauleiste(); }
  ende() { this.lass(); this.an = false; this.gitter.setVisible(false); ui.bauleiste(); }
  /** neues Ding aus dem Laden in die Hand nehmen */
  kaufe(typ: Typ, nah?: { x: number; y: number }, wunsch?: { x: number; y: number }, d?: 1) {
    const p = wunsch && frei(spiel.stand, wunsch.x, wunsch.y, kantenlaengeVon(typ)) ? wunsch : this.farm.platzNahe(typ, nah?.x, nah?.y); if (!p) { ui.melden('Auf deinem Land ist kein Platz mehr frei.'); return false; }
    this.start(); this.kauf = true; this.lass(); const neu = neuesDing(-1, typ, p.x, p.y); if (d) neu.d = 1; if (!nah) this.vorher = null;
    this.geist = { d: neu, alt: null, v: this.zeige(neu), passt: true }; this.pruefen(); const m = mitte(neu); if (!nah) this.farm.kamera.hin(m.x, m.y); ui.bauleiste(); return true;
  }
  nimm(nr: number) {
    const alt = dingVon(spiel.stand, nr); if (!alt) return; if (objekt(alt.typ)?.hindernis) { ui.melden('Das musst du erst wegräumen. Tippe es außerhalb vom Umbauen an.'); return; }
    this.lass(); this.kauf = false; const d = { ...alt }; this.sichtbar(nr, false);
    this.geist = { d, alt, v: this.zeige(d), passt: true }; this.pruefen(); ui.bauleiste();
  }
  private zeige(d: Ding) { return ansicht(this.farm, d, 41000); }
  private sichtbar(nr: number, da: boolean) { const v = this.farm.ansichten.get(nr); if (!da) v?.verstecken(); else if (v) v.umhaengen(v.t); }
  /** Geist weglegen, ohne etwas zu ändern */
  lass() { const g = this.geist; if (!g) return; this.geist = null; g.v.weg(); if (g.alt) this.sichtbar(g.alt.nr, true); this.felder.clear(); }
  private setze(x: number, y: number) {
    const g = this.geist; if (!g || (g.d.x === x && g.d.y === y)) return;
    const b = kantenlaengeVon(g.d.typ), n = LAND.groesse - b; g.d.x = Math.min(n, Math.max(0, x)); g.d.y = Math.min(n, Math.max(0, y)); g.v.weg(); g.v = this.zeige(g.d); this.pruefen();
  }
  drehen() { const g = this.geist; if (!g) return; if (g.d.d) delete g.d.d; else g.d.d = 1; g.v.weg(); g.v = this.zeige(g.d); this.pruefen(); }
  private pruefen() {
    const g = this.geist!, b = kantenlaengeVon(g.d.typ), s = spiel.stand; g.passt = frei(s, g.d.x, g.d.y, b, g.alt?.nr ?? -1); this.felder.clear();
    for (let i = 0; i < b; i++) for (let j = 0; j < b; j++) {
      const ok = frei(s, g.d.x + i, g.d.y + j, 1, g.alt?.nr ?? -1); this.felder.fillStyle(ok ? 0x7dff4d : 0xff4d3d, .5).lineStyle(3, ok ? 0x3c9a14 : 0xa81b10, .9); this.raute(this.felder, g.d.x + i, g.d.y + j, 1); this.felder.fillPath(); this.felder.strokePath();
    }
    ui.baustand();
  }
  private raute(g: Phaser.GameObjects.Graphics, x: number, y: number, b: number) { const p = [bild(x, y), bild(x + b, y), bild(x + b, y + b), bild(x, y + b)]; g.beginPath(); g.moveTo(p[0].x, p[0].y); for (const q of p.slice(1)) g.lineTo(q.x, q.y); g.closePath(); }
  private zeichneGitter() { const g = this.gitter.clear().lineStyle(2, 0xffffff, .28), p = LAND.parzelle; for (const l of spiel.stand.land) { const [i, j] = l.split(',').map(Number); for (let a = 0; a < p; a++) for (let b = 0; b < p; b++) { this.raute(g, i * p + a, j * p + b, 1); g.strokePath(); } } }
  gitterNeu() { if (this.an) this.zeichneGitter(); }

  bestaetigen() {
    const g = this.geist; if (!g) return; if (!g.passt) { ui.melden('Hier passt es nicht hin. Die roten Felder sind belegt.'); return; }
    const { x, y, d, typ } = g.d, m = mitte(g.d);
    if (g.alt) { this.lass(); spiel.tu({ art: 'verschieben', ding: g.alt.nr, x, y, d }); ui.bauleiste(); return; }
    const kosten = preis(spiel.stand, typ), e = spiel.tu({ art: 'kaufen', typ, x, y, d }); if (!e.ok) return;
    this.lass(); this.farm.funken(m.x, m.y - 10, 12); if (kosten) ui.bezahlt(kosten, m.x, m.y - 30);
    const o = objekt(typ)!; if (['feld', 'deko'].includes(o.gruppe) && (spiel.stand.kiste[typ] || anzahl(spiel.stand, typ) < o.max(spiel.stand.stufe))) { const v = this.vorher, b = kantenlaengeVon(typ), dx = v ? x - v.x : 0, dy = v ? y - v.y : 0, linie = Math.abs(dx) + Math.abs(dy) === b; this.vorher = { x, y }; if (this.kaufe(typ, m, linie ? { x: x + dx, y: y + dy } : undefined, d)) return; } // gleich noch eins
    this.ende();
  }
  einlagern() { const g = this.geist; if (!g?.alt) return; const nr = g.alt.nr; this.lass(); spiel.tu({ art: 'einlagern', ding: nr }); ui.bauleiste(); }
  abbrechen() { const k = this.kauf; this.lass(); if (k) this.ende(); else ui.bauleiste(); }

  // ---------- Finger ----------
  greifen(x: number, y: number) {
    const g = this.geist; if (!g) return false; const p = feldAn(x, y), b = kantenlaengeVon(g.d.typ), r = .6;
    if (!(p.x > g.d.x - r && p.x < g.d.x + b + r && p.y > g.d.y - r && p.y < g.d.y + b + r) && !g.v.trifft(x, y)) return false;
    this.griff = { x: p.x - g.d.x, y: p.y - g.d.y }; return true;
  }
  ziehen(x: number, y: number) { const g = this.griff; if (!g) return; const p = feldAn(x, y); this.setze(Math.round(p.x - g.x), Math.round(p.y - g.y)); }
  loslassen() { this.griff = null; }
  tippen(x: number, y: number) {
    const g = this.geist;
    if (g) { const p = feldAn(x, y), b = kantenlaengeVon(g.d.typ); this.setze(Math.round(p.x - b / 2), Math.round(p.y - b / 2)); return; }
    const nr = this.farm.feldBei(x, y), d = this.farm.dingBei(x, y); if (d) this.nimm(d.nr); else if (nr >= 0) this.nimm(nr);
  }
  schritt(zeit: number) { if (this.geist) { this.felder.setAlpha(.75 + Math.sin(zeit / 200) * .2); this.geist.v.schritt(zeit, 0, spiel.jetzt(), spiel.stand); } }
}
