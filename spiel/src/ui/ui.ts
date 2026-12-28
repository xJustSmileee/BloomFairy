// Menüs als HTML über dem Spielfeld: Kopfleiste, Knöpfe, Meldungen, Säen und der Rahmen für alle Fenster.
import { eintraege, epBis, objekt, PFLANZEN, WAREN, type Menge, type Pflanze, type Ware } from '../regeln/daten';
import { anteil, belegt, dingVon, platz, type Aktion, type Ergebnis } from '../regeln/kern';
import { einlagerbar, splitterFuer } from '../regeln/teile/bauen';
import { ort, spiel } from '../spiel';
import { datei } from '../welt/grafik';
import type { Farm } from '../welt/szene';
import { $, aufzaehlen, dauer, haus, icon, zahl } from './bausteine';
import type { Fenster, Punkt } from './fenster';
import { gehegeFenster } from './fenster/gehege';
import { ladenFenster } from './fenster/laden';
import { lagerFenster } from './fenster/lager';
import { aufstiegFenster, stufeFenster } from './fenster/stufe';
import { tafelFenster } from './fenster/tafel';
import { werkFenster } from './fenster/werk';

const HILFE = ['Tippe ein leeres Feld an und zieh das Saatgut mit dem Finger über alle Felder.', 'Sobald der Weizen goldgelb ist: einfach mit dem Finger darüberwischen.', 'Tippe die Mühle an und mach aus deinem Weizen Mehl.', 'An der Auftragstafel warten Bestellungen. Liefere deine erste!'];
const HILFE_ZIEL: Aktion['art'][] = ['saeen', 'ernten', 'herstellen', 'liefern'];
type Gut = Extract<Ergebnis, { ok: true }>;

class Ui {
  farm!: Farm; private fenster: Fenster | null = null; private bild = ''; private takt = 0; private meldeZeit = 0; private aufstiege: number[] = []; private seite = new Map<string, number>();
  private chip: { ende: () => number; ab: number; text: string; x: number; y: number; bis: number; ding?: number } | null = null;
  private hilfe = Number(localStorage.getItem(ort + '.hilfe') ?? 0); private ziehen: { p: Pflanze; id: number; x: number; y: number; weit: boolean; feld: number; gesaet: number } | null = null;

  start() {
    $('#ui').innerHTML = `<div class="leiste"><button class="pille stufe" id="stufe"><span class="stern">${icon('stern')}<b></b></span><span class="balken"><i></i></span></button><div class="pille" id="muenzen">${icon('muenze')}<b></b></div><div class="pille" id="splitter">${icon('splitter')}<b></b></div></div>
      <div class="leiste rechts"><button class="pille" id="lager">${icon('lager', 'breit')}<b></b><span class="balken"><i></i></span></button></div>
      <div class="knoepfe" id="links"><button class="rund" id="laden">${icon('laden')}<small>Laden</small></button><button class="rund" id="umbauen">${icon('hammer')}<small>Umbauen</small></button></div>
      <div id="bauleiste"></div><div id="hilfe"></div><div id="meldung"></div><div id="chip"></div><div id="saat"></div><div id="schleier"><div id="fenster"></div></div><div id="start"><div>${haus('muehle', 150, 170)}<p>Die Farm erwacht …</p><span class="balken"><i></i></span></div></div>`;
    $('#lager').onclick = () => this.lager(); $('#stufe').onclick = () => this.oeffnen(stufeFenster());
    $('#laden').onclick = () => this.oeffnen(ladenFenster()); $('#umbauen').onclick = () => this.farm.bau.start();
    $('#schleier').addEventListener('click', (e) => { if (e.target === e.currentTarget && this.fenster?.id !== 'aufstieg') this.schliessen(); });
    $('#fenster').addEventListener('click', (e) => this.klick(e)); $('#fenster').addEventListener('scroll', (e) => this.geblaettert(e.target as HTMLElement), true);
    $('#bauleiste').addEventListener('click', (e) => this.bauKlick(e)); $('#chip').addEventListener('click', (e) => this.chipKlick(e));
    this.saatZiehen();
    spiel.beiAenderung((a, e) => { if (a && e) this.geaendert(a, e); });
    this.kopf();
  }
  laden(p: number) { const b = document.querySelector<HTMLElement>('#start .balken i'); if (b) b.style.width = `${p * 100}%`; }
  bereit(f: Farm) { this.farm = f; $('#start').classList.add('weg'); setTimeout(() => $('#start').remove(), 600); this.zeigeHilfe(); }

  // ---------- Kopfleiste, Meldungen, fliegende Waren ----------
  private kopf() {
    const s = spiel.stand, n = belegt(s), p = platz(s);
    $('#muenzen b').textContent = zahl(s.muenzen); $('#splitter b').textContent = zahl(s.splitter); $('#lager b').textContent = `${n}/${p}`;
    $('#stufe b').textContent = String(s.stufe); $('#stufe .balken i').style.width = `${Math.min(100, s.ep / epBis(s.stufe) * 100)}%`;
    $('#lager .balken i').style.width = `${Math.min(100, n / p * 100)}%`; $('#lager').classList.toggle('voll', n > p - 3);
  }
  private geaendert(a: Aktion, e: Ergebnis) {
    if (!e.ok) { this.nein(a, e); return; }
    this.kopf(); if (e.muenzen) this.huepfen('#muenzen'); if (e.splitter) this.huepfen('#splitter'); if (e.ep) this.huepfen('#stufe');
    if (HILFE_ZIEL[this.hilfe] === a.art) { this.hilfe++; try { localStorage.setItem(ort + '.hilfe', String(this.hilfe)); } catch { /* egal */ } this.zeigeHilfe(); }
    if (e.aufstieg.length) this.aufstiege.push(...e.aufstieg);
    this.zeichnen(true);
  }
  private nein(a: Aktion, e: Extract<Ergebnis, { ok: false }>) {
    switch (e.grund) {
      case 'lagerVoll': this.melden('Dein Lager ist voll. Liefere Bestellungen oder bau es aus.'); this.huepfen('#lager'); break;
      case 'zuWenigMuenzen': this.melden('Dafür fehlen dir noch Münzen.'); this.huepfen('#muenzen'); break;
      case 'zuWenigSplitter': this.melden('Dafür fehlen dir noch Sternensplitter.'); this.huepfen('#splitter'); break;
      case 'schlangeVoll': this.melden('Alle Plätze sind belegt. Warte, bis etwas fertig ist.'); break;
      case 'stufeZuNiedrig': this.melden('Das kommt erst mit einem höheren Level.'); break;
      case 'keinPlatz': this.melden('Hier passt es nicht hin.'); break;
      case 'imBau': this.melden('Hier wird noch gebaut.'); break;
      case 'genug': this.melden('Mehr davon geht mit einem höheren Level.'); break;
      case 'fehlt': this.melden(a.art === 'fuettern' ? `Deine Tiere haben Hunger. Es fehlt: ${eintraege(e.fehlt ?? {}).map(([w]) => WAREN[w].name).join(', ')}` : 'Es fehlt noch: ' + aufzaehlen(e.fehlt ?? {})); break;
      case 'belegt': if (a.art === 'einlagern') this.melden('Das kannst du gerade nicht einlagern.'); break;
    }
  }
  private zeigeHilfe() { const t = this.fenster || this.farm?.bau.an ? '' : HILFE[this.hilfe] ?? '', h = $('#hilfe'); if (t) h.textContent = t; h.classList.toggle('da', !!t); }
  melden(t: string) { const m = $('#meldung'); m.textContent = t; m.classList.add('da'); $('#hilfe').classList.add('leise'); this.meldeZeit = performance.now() + 2600; }
  huepfen(q: string) { $(q).animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' }); }
  private flug(ware: string, von: Punkt, nach: string, warte: number) {
    const r = $(nach).getBoundingClientRect(), im = document.createElement('img'); im.src = datei('s_' + ware); im.className = 'flug'; $('#ui').append(im);
    const x = von.x - 22, y = von.y - 22, zx = r.left + 4, zy = r.top - 2, sx = x + (Math.random() - .5) * 70, sy = y - 40 - Math.random() * 30;
    im.animate([{ transform: `translate(${x}px,${y}px) scale(.3)`, opacity: 0 }, { transform: `translate(${sx}px,${sy}px) scale(1.15)`, opacity: 1, offset: .3, easing: 'ease-in' }, { transform: `translate(${zx}px,${zy}px) scale(.6)`, opacity: 1 }], { duration: 760, delay: warte, fill: 'both', easing: 'ease-out' })
      .onfinish = () => { im.remove(); this.huepfen(nach); };
  }
  private plus(text: string, x: number, y: number, k = '') {
    const d = document.createElement('div'); d.className = 'plus ' + k; d.innerHTML = text; $('#ui').append(d);
    d.animate([{ transform: `translate(${x}px,${y}px) translate(-50%,0) scale(.6)`, opacity: 0 }, { transform: `translate(${x}px,${y - 26}px) translate(-50%,0) scale(1.1)`, opacity: 1, offset: .25 }, { transform: `translate(${x}px,${y - 60}px) translate(-50%,0)`, opacity: 0 }], { duration: 1150, fill: 'both' }).onfinish = () => d.remove();
  }
  private ziel(_w: Ware) { return '#lager'; }
  private streuen(m: Menge, p: Punkt, warte = 0, ep = 0) {
    let i = 0;
    for (const [w, n] of eintraege(m)) { this.plus(`+${n}${icon(w)}`, p.x + i * 14, p.y - i * 26); for (let k = 0; k < Math.min(4, n); k++) this.flug(w, p, this.ziel(w), warte + i++ * 70); }
    if (ep) { this.plus(`+${ep}${icon('stern')}`, p.x + 44, p.y + 14, 'ep'); this.flug('stern', p, '#stufe', warte + 120); }
  }
  fliegen(m: Menge, wx: number, wy: number, warte = 0, ep = 0) { this.streuen(m, this.farm.kamera.schirm(wx, wy), warte, ep); }
  minus(w: Ware, n: number, wx: number, wy: number) { const p = this.farm.kamera.schirm(wx, wy); this.plus(`−${n}${icon(w)}`, p.x, p.y, 'weniger'); }
  bezahlt(n: number, wx: number, wy: number) { const p = this.farm.kamera.schirm(wx, wy); this.plus(`−${zahl(n)}${icon('muenze')}`, p.x, p.y, 'weniger'); }
  muenzregen(von: Punkt) { for (let i = 0; i < 6; i++) this.flug('muenze', von, '#muenzen', i * 60); }
  lohn(e: Gut, von: Punkt) { this.plus(`+${zahl(e.muenzen)}${icon('muenze')}`, von.x, von.y); this.muenzregen(von); this.streuen(e.plus, von, 200, e.ep); }
  insLager(e: Gut, von: Punkt) { this.streuen(e.plus, von, 0, e.ep); }

  // ---------- Zeitanzeige am Feld ----------
  zeit(nr: number, x: number, y: number) { const b = dingVon(spiel.stand, nr)?.beet; if (b) this.zeigeChip({ text: WAREN[b.pflanze].name, ende: () => dingVon(spiel.stand, nr)?.beet?.reif ?? 0, ab: b.ab, x, y }); }
  baustelle(nr: number, x: number, y: number) { const d = dingVon(spiel.stand, nr); if (d?.bau) this.zeigeChip({ text: objekt(d.typ)!.name, ende: () => dingVon(spiel.stand, nr)?.bau?.fertig ?? 0, ab: d.bau.ab, x, y, ding: nr }); }
  private zeigeChip(c: Omit<NonNullable<Ui['chip']>, 'bis'>) { this.chip = { ...c, bis: performance.now() + (c.ding ? 5000 : 2600) }; $('#chip').innerHTML = `<b></b><span class="balken"><i></i></span>${c.ding ? '<button class="eil"></button>' : ''}`; }
  private chipKlick(e: Event) { const c = this.chip; if (c?.ding && (e.target as HTMLElement).closest('.eil')) { if (spiel.tu({ art: 'bauBeschleunigen', ding: c.ding }).ok) this.zu(); } }

  // ---------- Säen: Saatgut über die Felder ziehen ----------
  saat(nr: number, wx: number, wy: number) {
    const p = this.farm.kamera.schirm(wx, wy), s = $('#saat'), l = (Object.keys(PFLANZEN) as Pflanze[]).filter((k) => PFLANZEN[k].ab <= spiel.stand.stufe); s.dataset.feld = String(nr);
    s.innerHTML = l.map((k) => { const q = PFLANZEN[k]; return `<button data-p="${k}" class="${spiel.stand.muenzen < q.saat ? 'knapp' : ''}">${icon(k)}<b>${WAREN[k].name}</b><small>${dauer(q.dauer * 1000)}</small><em>${q.saat ? q.saat + icon('muenze') : 'gratis'}</em></button>`; }).join('');
    s.style.left = `${Math.min(innerWidth - 130, Math.max(130, p.x))}px`; s.style.top = `${Math.max(150, p.y - 26 * this.farm.kamera.zoom)}px`; s.classList.add('da');
  }
  private saatZiehen() {
    const s = $('#saat'), geist = document.createElement('img'); geist.className = 'geist';
    s.addEventListener('pointerdown', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('button'); if (!b || this.ziehen) return;
      e.preventDefault(); this.ziehen = { p: b.dataset.p as Pflanze, id: e.pointerId, x: e.clientX, y: e.clientY, weit: false, feld: Number(s.dataset.feld), gesaet: 0 };
      geist.src = datei('s_' + this.ziehen.p);
    });
    addEventListener('pointermove', (e) => {
      const z = this.ziehen; if (!z || e.pointerId !== z.id) return;
      if (!z.weit) { if (Math.hypot(e.clientX - z.x, e.clientY - z.y) < 8) return; z.weit = true; s.classList.add('zieht'); $('#ui').append(geist); }
      const f = this.farm, n = Math.max(1, Math.ceil(Math.hypot(e.clientX - z.x, e.clientY - z.y) / 12)); f.wecken();
      for (let i = 1; i <= n; i++) {
        const p = f.kamera.welt(z.x + (e.clientX - z.x) * i / n, z.y + (e.clientY - z.y) * i / n), nr = f.feldBei(p.x, p.y);
        if (nr >= 0 && !dingVon(spiel.stand, nr)?.beet) { if (spiel.stand.muenzen < PFLANZEN[z.p].saat && performance.now() < this.meldeZeit) continue; if (this.saeen(nr, z.p)) z.gesaet++; }
      }
      z.x = e.clientX; z.y = e.clientY; geist.style.transform = `translate(${z.x - 28}px,${z.y - 58}px)`;
    });
    for (const n of ['pointerup', 'pointercancel'] as const) addEventListener(n, (e) => {
      const z = this.ziehen; if (!z || e.pointerId !== z.id) return;
      this.ziehen = null; geist.remove(); s.classList.remove('zieht');
      if (!z.weit && n === 'pointerup' && this.saeen(z.feld, z.p)) z.gesaet++;
      if (z.gesaet) this.zu();
    });
  }
  private saeen(nr: number, p: Pflanze) { const e = spiel.tu({ art: 'saeen', ding: nr, pflanze: p }); if (e.ok) { const q = this.farm.punkt(nr); this.farm.funken(q.x, q.y - 6, 4); } return e.ok; }
  /** alles Schwebende am Spielfeld schließen */
  zu() { $('#saat').classList.remove('da'); this.chip = null; $('#chip').classList.remove('da'); }

  // ---------- Bauleiste ----------
  bauleiste() {
    const b = this.farm.bau, g = b.geist; document.body.classList.toggle('baut', b.an); this.zeigeHilfe(); if (!b.an) { $('#bauleiste').innerHTML = ''; return; }
    $('#bauleiste').innerHTML = !g ? '<p>Tippe etwas an, um es zu verschieben.</p><button class="knopf" data-b="ende">Fertig</button>'
      : `<button class="rund rot" data-b="weg">${icon('kreuz')}</button>${g.d.beet === undefined ? `<button class="rund" data-b="drehen">${icon('drehen')}<small>Drehen</small></button>` : ''}${g.alt && einlagerbar(spiel.stand, g.alt.nr) ? `<button class="rund" data-b="lager">${icon('schuppen')}<small>Einlagern</small></button>` : ''}<p>${objekt(g.d.typ)!.name}<small>Zieh es an seinen Platz.</small></p><button class="rund gruen" data-b="ok">${icon('haken')}</button>`;
    this.baustand();
  }
  baustand() { document.querySelector('#bauleiste [data-b=ok]')?.classList.toggle('aus', !this.farm.bau.geist?.passt); }
  private bauKlick(e: Event) {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-b]')?.dataset.b, b = this.farm.bau; this.farm.wecken();
    if (t === 'ende') b.ende(); else if (t === 'weg') b.abbrechen(); else if (t === 'drehen') b.drehen(); else if (t === 'lager') b.einlagern(); else if (t === 'ok') b.bestaetigen();
  }

  // ---------- Fenster ----------
  lager() { this.oeffnen(lagerFenster()); } tafel() { this.oeffnen(tafelFenster()); } werk(nr: number) { this.oeffnen(werkFenster(nr)); } gehege(nr: number) { this.oeffnen(gehegeFenster(nr)); }
  oeffnen(f: Fenster) { if (this.farm.bau.an) this.farm.bau.ende(); this.zu(); this.fenster?.zu?.(); this.fenster = f; this.bild = ''; this.zeichnen(true); $('#schleier').classList.add('da'); this.zeigeHilfe(); }
  schliessen() { this.fenster?.zu?.(); this.fenster = null; $('#schleier').classList.remove('da'); this.zeigeHilfe(); }
  neu() { this.zeichnen(true); }
  get offen() { return this.fenster?.id ?? null; }
  private zeichnen(sofort = false) {
    const f = this.fenster; if (!f) return;
    const marke = JSON.stringify(f.marke?.() ?? 0); if (!sofort && marke === this.bild) return;
    this.bild = marke; const e = $('#fenster'); e.className = 'f-' + f.id;
    e.innerHTML = `<h2>${f.titel}</h2>${f.id === 'aufstieg' ? '' : '<button class="x" data-tu="zu" aria-label="Schließen"></button>'}${f.html()}`;
    e.querySelectorAll<HTMLElement>('.wischen').forEach((w) => { w.scrollLeft = (this.seite.get(w.dataset.w!) ?? 0) * w.clientWidth; this.geblaettert(w); });
    this.balken(); f.gezeichnet?.(e);
  }
  private geblaettert(w: HTMLElement) {
    if (!w.classList?.contains('wischen') || !w.clientWidth) return; const n = Math.round(w.scrollLeft / w.clientWidth), max = w.children.length - 1; this.seite.set(w.dataset.w!, n);
    const r = w.closest('.wischrahmen'); r?.querySelector('.links')?.classList.toggle('aus', n <= 0); r?.querySelector('.rechts')?.classList.toggle('aus', n >= max);
    [...(r?.nextElementSibling?.children ?? [])].forEach((p, i) => p.classList.toggle('an', i === n));
  }
  private klick(e: MouseEvent) {
    const t = e.target as HTMLElement, pf = t.closest<HTMLElement>('[data-blatt]');
    if (pf) { const w = pf.parentElement!.querySelector<HTMLElement>('.wischen')!; w.scrollTo({ left: (Math.round(w.scrollLeft / w.clientWidth) + Number(pf.dataset.blatt)) * w.clientWidth, behavior: 'smooth' }); return; }
    const b = t.closest<HTMLElement>('[data-tu]'), f = this.fenster; if (!b || !f || !b.dataset.tu) return;
    const r = b.getBoundingClientRect(); if (b.dataset.tu === 'zu') this.schliessen(); else f.klick?.(b.dataset.tu, b, { x: r.left + r.width / 2, y: r.top });
  }
  private balken() {
    const j = spiel.jetzt();
    document.querySelectorAll<HTMLElement>('#fenster [data-rest]').forEach((x) => { x.textContent = dauer(Number(x.dataset.rest) - j); });
    document.querySelectorAll<HTMLElement>('#fenster [data-ab]').forEach((x) => { (x.firstElementChild as HTMLElement).style.width = `${anteil({ ab: Number(x.dataset.ab) }, Number(x.dataset.bis), j) * 100}%`; });
  }
  /** jeder Bildschritt */
  schritt() {
    const t = performance.now(), c = this.chip;
    if (c) {
      const e = $('#chip'), j = spiel.jetzt(), ende = c.ende();
      if (t > c.bis || ende <= j) { this.chip = null; e.classList.remove('da'); }
      else {
        const p = this.farm.kamera.schirm(c.x, c.y), eil = e.querySelector<HTMLElement>('.eil'), preis = `Sofort fertig ${splitterFuer(ende - j)}`; e.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-100%)`; e.firstElementChild!.textContent = `${c.text}: ${dauer(ende - j)}`; (e.querySelector('i') as HTMLElement).style.width = `${anteil(c, ende, j) * 100}%`; e.classList.add('da');
        if (eil && eil.dataset.p !== preis) { eil.dataset.p = preis; eil.innerHTML = preis + icon('splitter'); }
      }
    }
    if (this.meldeZeit && t > this.meldeZeit) { this.meldeZeit = 0; $('#meldung').classList.remove('da'); $('#hilfe').classList.remove('leise'); }
    if (this.aufstiege.length && !this.fenster && !this.ziehen && !this.farm.bau.an) { const l = this.aufstiege; this.aufstiege = []; this.oeffnen(aufstiegFenster(l)); }
    if (t - this.takt > 250) { this.takt = t; this.zeichnen(); this.balken(); }
  }
}
export const ui = new Ui();
