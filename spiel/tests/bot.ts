// Ein fleißiger Spieler, der auf jedem Level zurechtkommt: er schaut, was fehlt, baut es an, stellt es her und kauft Neues.
import { eintraege, FREUND, FREUNDE, FUNDORT_NAMEN, HINDERNISSE, TRAENKE, OBJEKTE, PFLANZEN, PRODUKTE, SAISONS, SEE_REGELN, TIERE, WAREN, type Menge, type Pflanze, type Produkt, type Tier, type Trank, type Typ, type Ware } from '../src/regeln/daten';
import { ausbauMaterial, belegt, fehlend, fertige, freierPlatz, gebaut, gehegePlatz, hat, objektVon, plaetze, platz, reicht, tu, type Aktion, type Stand } from '../src/regeln/kern';
import { anzahl, preis } from '../src/regeln/teile/bauen';
import { landFrei } from '../src/regeln/teile/land';
import { herzOffen, projekt, projektVoll, reiheOffen } from '../src/regeln/teile/dorf';
import { geschafft, saisonOffen, tageFertig, wocheFertig } from '../src/regeln/teile/aufgaben';
import { erfolgeOffen } from '../src/regeln/teile/belohnungen';
import { preisSpanne } from '../src/regeln/teile/markt';
import { materialPreis } from '../src/regeln/teile/lager';
import { bestellbar } from '../src/regeln/teile/auftraege';

export class Bot {
  t: number; geliefert = 0; letzte: number; pause = 0; gruende: Record<string, number> = {}; /** ab diesem Anteil wird nichts auf Vorrat gesät */ grenze = .95; /** Münzen, Splitter und Erfahrung je Art von Handgriff */ buch: Record<string, { m: number; s: number; e: number }> = {};
  constructor(public s: Stand, start: number, public faul = 1) { this.t = start; this.letzte = start; }
  v(a: Aktion) { const e = tu(this.s, a, this.t); if (e.ok) { this.s = e.stand; const q = (this.buch[a.art === 'kaufen' ? 'kaufen.' + OBJEKTE[a.typ].gruppe : a.art] ??= { m: 0, s: 0, e: 0 }); q.m += e.muenzen; q.s += e.splitter; q.e += e.ep; } else this.gruende[`${a.art}:${e.grund}`] = (this.gruende[`${a.art}:${e.grund}`] ?? 0) + 1; return e.ok; }
  /** was gerade gebraucht wird, samt allen Zutaten */
  bedarf(): Map<Ware, number> {
    const s = this.s, m = new Map<Ware, number>(), voll = { ernte: belegt(s, 'ernte') / platz(s, 'ernte') > .8, lager: belegt(s, 'lager') / platz(s, 'lager') > .8, kiste: true };
    const inArbeit = (w: Ware) => s.dinge.reduce((n, d) => n + (d.arbeit ?? []).reduce((q, x) => q + (x.ware === w ? x.anzahl : 0), 0), 0);
    const will = (w: Ware, n: number, tief = 0) => {
      if (tief > 6) return; const alt = m.get(w) ?? 0; m.set(w, alt + n); const luecke = alt + n - hat(s, w) - inArbeit(w), p = PRODUKTE[w as Produkt];
      if (luecke > 0 && p && p.ab <= s.stufe) for (const [z, a] of eintraege(p.braucht as Menge)) will(z, a * Math.ceil(Math.min(luecke, n) / p.anzahl), tief + 1);
    };
    for (const a of s.auftraege) for (const [w, n] of eintraege(a.posten)) will(w, n);
    for (const d of s.dinge) { const o = objektVon(d); if (o?.tier && d.tiere?.length && !d.bau) will(TIERE[o.tier].futter as Ware, d.tiere.length * 2); }
    const pr = projekt(s); if (pr && pr.ab <= s.stufe) for (const [w, n] of pr.koerbe.flatMap((k) => eintraege(k.will))) { const r = n - (s.dorf.gegeben[w] ?? 0); if (r > 0) will(w, Math.min(r, 5)); }
    for (const g of s.ort.gaeste) for (const w of g.wunsch) if (!w.bis) will(w.ware, w.menge);
    for (const w of bestellbar(s)) if (!voll[WAREN[w].ort]) will(w, PRODUKTE[w as Produkt] ? 1 : 3);
    return m;
  }
  schritt() {
    const s0 = this.s, t = this.t;
    for (const d of s0.dinge) {
      if (d.bau) { if (d.bau.fertig <= t) this.v({ art: 'richtfest', ding: d.nr }); continue; }
      if (d.beet && d.beet.reif <= t) this.v({ art: 'ernten', ding: d.nr });
      if (d.arbeit && fertige(d.arbeit, t).length) this.v({ art: 'abholen', ding: d.nr });
      if (d.baum) { if (!d.baum.rest) this.v({ art: 'beleben', ding: d.nr }); else if (d.baum.reif <= t) this.v({ art: 'pfluecken', ding: d.nr }); } if (d.honig !== undefined && (!d.honig || d.honig.fertig <= t)) this.v({ art: 'honig', ding: d.nr });
      d.tiere?.forEach((z, i) => { if (z && z.fertig <= t) this.v({ art: 'einsammeln', ding: d.nr, tier: i }); });
    }
    this.v({ art: 'uhr' }); this.liefern(); this.schiff(); this.handel(); this.freude(); this.aufgaben(); this.dorf();
    let w = this.bedarf();
    const futterFuer = new Set(Object.values(TIERE).map((x) => x.futter));
    for (const d of this.s.dinge) { const o = objektVon(d); if (o?.tier && !d.bau) d.tiere!.forEach((z, i) => { if (!z && hat(this.s, TIERE[o.tier as Tier].gibt as Ware) < 25 && hat(this.s, TIERE[o.tier as Tier].futter as Ware)) this.v({ art: 'fuettern', ding: d.nr, tier: i }); }); }
    // herstellen: zuerst Futter, dann was für Aufträge fehlt
    const l = ([...w].filter(([k]) => PRODUKTE[k as Produkt]) as [Produkt, number][]).sort((a, b) => Number(futterFuer.has(b[0])) - Number(futterFuer.has(a[0])));
    for (const [k, n] of l) { const d = this.s.dinge.find((q) => !q.bau && objektVon(q)?.werk === PRODUKTE[k].werk); if (!d) continue; const da = hat(this.s, k) + d.arbeit!.reduce((q, x) => q + (x.ware === k ? x.anzahl : 0), 0); if (da < n && d.arbeit!.length < plaetze(d)) this.v({ art: 'herstellen', ding: d.nr, ware: k }); }
    // säen: was am meisten fehlt
    const leer = this.s.dinge.filter((d) => d.beet === null); w = this.bedarf(); const waechst = new Map<string, number>(); for (const d of this.s.dinge) if (d.beet) waechst.set(d.beet.pflanze, (waechst.get(d.beet.pflanze) ?? 0) + PFLANZEN[d.beet.pflanze].ernte);
    const voll = belegt(this.s, 'ernte') + [...waechst.values()].reduce((a, b) => a + b, 0) > platz(this.s, 'ernte') * this.grenze;
    for (const d of leer) {
      const f = ([...w].filter(([k]) => k in PFLANZEN) as [Pflanze, number][]).map(([k, n]) => [k, (n - hat(this.s, k) - (waechst.get(k) ?? 0)) / Math.max(1, n)] as const).filter(([k, n]) => n > 0 && PFLANZEN[k].saat <= this.s.muenzen && PFLANZEN[k].ab <= this.s.stufe).sort((a, b) => b[1] - a[1])[0];
      if (!f && voll) break; const p = f?.[0] ?? 'weizen'; if (this.v({ art: 'saeen', ding: d.nr, pflanze: p })) waechst.set(p, (waechst.get(p) ?? 0) + PFLANZEN[p].ernte);
    }
    this.kaufen();
    // volles Lager oder lange nichts Passendes: andere Bestellung holen, wie es ein Mensch tun würde
    if (t - this.letzte > 120_000 * this.faul || ((['ernte', 'lager'] as const).some((o) => belegt(this.s, o) > platz(this.s, o) - 4) && t - this.letzte > 30_000 * this.faul)) { const a = this.s.auftraege.filter((x) => x.ab <= t); if (a.length) this.v({ art: 'ablehnen', nr: a[Math.floor(t / 1000) % a.length].nr }); }
  }
  freude() {
    const s = this.s, j = this.t; if (s.geschenk.ab <= j) this.v({ art: 'geschenkHolen' }); if (s.truhe.ort !== null) this.v({ art: 'truheOeffnen' }); for (const id of erfolgeOffen(s)) this.v({ art: 'erfolgHolen', id });
    const m = s.dinge.find((d) => d.typ === 'mine' && !d.bau); if (m) { if (hat(this.s, 'spitzhacke')) this.v({ art: 'graben', ding: m.nr, hacke: true }); if (!m.ruhe || m.ruhe.fertig <= j) this.v({ art: 'graben', ding: m.nr }); }
    if (this.s.botin.weg && this.s.botin.weg.fertig <= j) this.v({ art: 'botinHolen' });
  }
  /** Freunde beschenken, Körbe füllen, Reihen und Herzen abholen, brauen, was der Staub hergibt */
  dorf() {
    if (this.s.stufe >= FREUND.ab) FREUNDE.forEach((f, i) => { if (this.s.freunde[i].ab <= this.t) { const w = f.liebt.find((x) => hat(this.s, x) > 0) ?? bestellbar(this.s).find((x) => hat(this.s, x) > 3); if (w) this.v({ art: 'schenken', wer: i, ware: w }); } if (herzOffen(this.s, i)) this.v({ art: 'herzHolen', wer: i }); });
    const p = projekt(this.s); if (p && p.ab <= this.s.stufe) { for (const [w, n] of p.koerbe.flatMap((k) => eintraege(k.will))) if ((this.s.dorf.gegeben[w] ?? 0) < n && hat(this.s, w)) this.v({ art: 'korbFuellen', ware: w }); if (projektVoll(this.s)) this.v({ art: 'projektFeiern' }); }
    for (const r of FUNDORT_NAMEN) if (reiheOffen(this.s, r)) this.v({ art: 'reiheHolen', reihe: r }); for (const t of Object.keys(TRAENKE) as Trank[]) if (TRAENKE[t].ab <= this.s.stufe && this.s.staub >= TRAENKE[t].staub && !this.s.traenke[t]) this.v({ art: 'brauen', trank: t });
    this.s.tage?.aufgaben.forEach((a, i) => { if (!a.geholt && geschafft(this.s, a) >= a.ziel) this.v({ art: 'heuteHolen', i }); }); if (tageFertig(this.s)) this.v({ art: 'tageHolen' });
  }
  aufgaben() {
    const s = this.s; s.woche?.aufgaben.forEach((a, i) => { if (!a.geholt && geschafft(s, a) >= a.ziel) this.v({ art: 'aufgabeHolen', i }); }); if (wocheFertig(this.s)) this.v({ art: 'wocheHolen' }); for (const z of SAISONS) if (saisonOffen(this.s, z)) this.v({ art: 'saisonHolen', saison: z });
    if (s.stufe >= SEE_REGELN.ab && s.see.koeder && this.v({ art: 'auswerfen' })) this.v({ art: 'einholen', guete: (Math.floor(this.t / 1000) % 3) as 0 | 1 | 2 });
  }
  handel() {
    const s = this.s; for (const g of s.besuch.gaeste) this.v({ art: hat(this.s, g.ware) >= g.menge ? 'besuchAnnehmen' : 'besuchAblehnen', nr: g.nr });
    for (const q of s.markt.angebote) if (q.fertig <= this.t) this.v({ art: 'marktHolen', nr: q.nr });
    if (gebaut(s, 'marktstand')) for (const w of bestellbar(s)) if (hat(this.s, w) > 12 && this.s.markt.angebote.length < this.s.markt.plaetze) { const n = Math.min(10, hat(this.s, w) - 6); this.v({ art: 'anbieten', ware: w, menge: n, preis: preisSpanne(w, n).normal }); }
  }
  /** Schiff beladen und losschicken, wenn alles voll ist */
  schiff() { const f = this.s.schiff; if (!f || f.ab > this.t) return; f.kisten.forEach((q, i) => { if (!q.voll && hat(this.s, q.ware) >= q.menge) this.v({ art: 'kisteFuellen', i }); }); if (this.s.schiff!.kisten.every((q) => q.voll)) this.v({ art: 'schiffAblegen' }); }
  liefern() { if (this.s.wagen && this.s.wagen.fertig <= this.t) this.v({ art: 'karrenLeeren' }); if (this.s.wagen) return; for (const x of [...this.s.auftraege]) if (x.ab <= this.t && this.v({ art: 'liefern', nr: x.nr })) { this.geliefert++; this.pause = Math.max(this.pause, this.t - this.letzte); this.letzte = this.t; break; } }
  kaufen() {
    for (const wo of ['ernte', 'lager'] as const) { const m = ausbauMaterial(this.s, wo); if (belegt(this.s, wo) > platz(this.s, wo) * .8) { const f = fehlend(this.s, m); if (Object.keys(f).length && this.s.splitter > materialPreis(f)) this.v({ art: 'materialHolen', menge: f }); } if (reicht(this.s, m)) this.v({ art: 'ausbauen', wo }); }
    for (let i = 0; i < 36; i++) { const p = `${i % 6},${Math.floor(i / 6)}`; if (landFrei(this.s, p) && this.v({ art: 'landKaufen', p })) break; }
    for (const d of this.s.dinge) { const h = objektVon(d)?.hindernis; if (h && hat(this.s, HINDERNISSE[h].werkzeug)) this.v({ art: 'raeumen', ding: d.nr }); }
    for (const [typ, o] of Object.entries(OBJEKTE) as [Typ, (typeof OBJEKTE)[Typ]][]) {
      if (!['feld', 'werk', 'gehege', 'haus', 'baum', 'bienen'].includes(o.gruppe) || (['baum', 'bienen'].includes(o.gruppe) && anzahl(this.s, typ) >= 3) || o.ab > this.s.stufe || anzahl(this.s, typ) >= o.max(this.s.stufe) || preis(this.s, typ) > this.s.muenzen) continue;
      const p = freierPlatz(this.s, o.b); if (p) this.v({ art: 'kaufen', typ, ...p });
    }
    for (const d of this.s.dinge) { const o = objektVon(d); if (o?.tier && !d.bau && d.tiere!.length < gehegePlatz(this.s, o.tier)) this.v({ art: 'tierKaufen', ding: d.nr }); }
  }
  /** spielt dauer Millisekunden, alle takt Millisekunden einmal */
  spiele(dauer: number, takt: number, pruefe?: (s: Stand) => void) { const ende = this.t + dauer; for (; this.t < ende; this.t += takt) { this.schritt(); pruefe?.(this.s); } this.pause = Math.max(this.pause, this.t - this.letzte); return this; }
}
