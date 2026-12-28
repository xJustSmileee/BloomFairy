// Menüs als HTML über dem Spielfeld.
import liste from '../grafik.json';
import { LAGER, PFLANZEN, WAREN, WERKE, type Menge, type Pflanze, type Ware, type Werk } from '../regeln/daten';
import { anteil, belegt, fehlend, fertige, hat, platz, reicht, type Aktion, type Ergebnis } from '../regeln/kern';
import { ort, spiel } from '../spiel';
import type { Farm } from '../welt/szene';
type Fenster = { art: 'lager' } | { art: 'tafel' } | { art: 'werk'; werk: Werk };
const G = liste as Record<string, { groesse: number[]; sichtbar: number[] }>;
const $ = (s: string) => document.querySelector<HTMLElement>(s)!;
const posten = (m: Menge) => Object.entries(m) as [Ware, number][];
const icon = (n: string, k = '') => `<img class="icon ${k}" src="grafik/s_${n}.webp" alt="" draggable="false">`;
export const dauer = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)); return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ''}`; };
/** Gebäude aus seiner Grafik ausschneiden und einpassen */
function haus(n: string, w: number, h: number) {
  const { groesse: [gw, gh], sichtbar: [l, o, r, u] } = G[n], f = Math.min(w / (r - l), h / (u - o));
  return `<i class="haus" style="width:${(r - l) * f}px;height:${(u - o) * f}px;background:url(grafik/${n}.webp) ${-l * f}px ${-o * f}px/${gw * f}px ${gh * f}px"></i>`;
}
const HILFE = ['Tippe ein leeres Feld an und zieh das Saatgut mit dem Finger über alle Felder.', 'Sobald der Weizen goldgelb ist: einfach mit dem Finger darüberwischen.', 'Tippe die Mühle an und mach aus deinem Weizen Mehl.', 'An der Auftragstafel warten Bestellungen. Liefere deine erste!'];
const HILFE_ZIEL: Aktion['art'][] = ['saeen', 'ernten', 'herstellen', 'liefern'];

class Ui {
  private farm?: Farm; private fenster: Fenster | null = null; private bild = ''; private takt = 0; private meldeZeit = 0; private chip: { ende: () => number; ab: number; text: string; x: number; y: number; bis: number } | null = null;
  private hilfe = Number(localStorage.getItem(ort + '.hilfe') ?? 0); private ziehen: { p: Pflanze; id: number; x: number; y: number; weit: boolean; feld: number; gesaet: number } | null = null;

  start() {
    $('#ui').innerHTML = `<div class="leiste"><div class="pille" id="muenzen">${icon('muenze')}<b></b></div><button class="pille" id="lager">${icon('lager', 'breit')}<b></b><span class="balken"><i></i></span></button></div>
      <div id="hilfe"></div><div id="meldung"></div><div id="chip"></div><div id="saat"></div><div id="schleier"><div id="fenster"></div></div><div id="laden"><div>${haus('muehle', 150, 170)}<p>Die Farm erwacht …</p><span class="balken"><i></i></span></div></div>`;
    $('#lager').onclick = () => this.lager();
    $('#schleier').addEventListener('click', (e) => { if (e.target === e.currentTarget) this.schliessen(); });
    $('#fenster').addEventListener('click', (e) => this.klick(e));
    this.saatZiehen();
    spiel.beiAenderung((a, e) => { if (a && e) this.geaendert(a, e); });
    this.kopf();
  }
  laden(p: number) { $('#laden .balken i').style.width = `${p * 100}%`; }
  bereit(f: Farm) { this.farm = f; $('#laden').classList.add('weg'); setTimeout(() => $('#laden').remove(), 600); this.zeigeHilfe(); }

  // ---------- Kopfleiste, Meldungen, fliegende Waren ----------
  private kopf() {
    const s = spiel.stand, n = belegt(s), p = platz(s);
    $('#muenzen b').textContent = s.muenzen.toLocaleString('de-DE'); $('#lager b').textContent = `${n}/${p}`;
    $('#lager i:last-child').style.width = `${Math.min(100, n / p * 100)}%`; $('#lager').classList.toggle('voll', n > p - 3);
  }
  private geaendert(a: Aktion, e: Ergebnis) {
    if (!e.ok) {
      if (e.grund === 'lagerVoll') { this.melden('Dein Lager ist voll. Liefere Bestellungen oder bau es aus.'); this.huepfen('#lager'); }
      else if (e.grund === 'zuWenigMuenzen') { this.melden('Dafür fehlen dir noch Münzen.'); this.huepfen('#muenzen'); }
      else if (e.grund === 'schlangeVoll') this.melden('Alle Plätze sind belegt. Warte, bis etwas fertig ist.');
      else if (e.grund === 'fehlt') this.melden(a.art === 'fuettern' ? 'Die Hühner haben Hunger. Futter stellst du in der Mühle her.' : 'Es fehlt noch: ' + posten(e.fehlt ?? {}).map(([w, n]) => `${n} ${(n === 1 && WAREN[w].einzahl) || WAREN[w].name}`).join(', '));
      return;
    }
    this.kopf(); if (e.muenzen) this.huepfen('#muenzen');
    if (HILFE_ZIEL[this.hilfe] === a.art) { this.hilfe++; try { localStorage.setItem(ort + '.hilfe', String(this.hilfe)); } catch { /* egal */ } this.zeigeHilfe(); }
    this.zeichnen(true);
  }
  private zeigeHilfe() { const t = this.fenster ? '' : HILFE[this.hilfe] ?? '', h = $('#hilfe'); if (t) h.textContent = t; h.classList.toggle('da', !!t); }
  melden(t: string) { const m = $('#meldung'); m.textContent = t; m.classList.add('da'); $('#hilfe').classList.add('leise'); this.meldeZeit = performance.now() + 2600; }
  private huepfen(q: string) { $(q).animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' }); }
  private flug(ware: string, von: { x: number; y: number }, nach: string, warte: number) {
    const r = $(nach).getBoundingClientRect(), im = document.createElement('img'); im.src = `grafik/s_${ware}.webp`; im.className = 'flug'; $('#ui').append(im);
    const x = von.x - 22, y = von.y - 22, zx = r.left + 4, zy = r.top - 2, sx = x + (Math.random() - .5) * 70, sy = y - 40 - Math.random() * 30;
    im.animate([{ transform: `translate(${x}px,${y}px) scale(.3)`, opacity: 0 }, { transform: `translate(${sx}px,${sy}px) scale(1.15)`, opacity: 1, offset: .3, easing: 'ease-in' }, { transform: `translate(${zx}px,${zy}px) scale(.6)`, opacity: 1 }], { duration: 760, delay: warte, fill: 'both', easing: 'ease-out' })
      .onfinish = () => { im.remove(); this.huepfen(nach); };
  }
  private plus(text: string, x: number, y: number, k = '') {
    const d = document.createElement('div'); d.className = 'plus ' + k; d.innerHTML = text; $('#ui').append(d);
    d.animate([{ transform: `translate(${x}px,${y}px) translate(-50%,0) scale(.6)`, opacity: 0 }, { transform: `translate(${x}px,${y - 26}px) translate(-50%,0) scale(1.1)`, opacity: 1, offset: .25 }, { transform: `translate(${x}px,${y - 60}px) translate(-50%,0)`, opacity: 0 }], { duration: 1150, fill: 'both' }).onfinish = () => d.remove();
  }
  fliegen(m: Menge, wx: number, wy: number, warte = 0) {
    const p = this.farm!.kamera.schirm(wx, wy); let i = 0;
    for (const [w, n] of posten(m)) { this.plus(`+${n}${icon(w)}`, p.x + i * 14, p.y - i * 26); for (let k = 0; k < Math.min(4, n); k++) this.flug(w, p, '#lager', warte + i++ * 70); }
  }
  minus(w: Ware, n: number, wx: number, wy: number) { const p = this.farm!.kamera.schirm(wx, wy); this.plus(`−${n}${icon(w)}`, p.x, p.y, 'weniger'); }

  // ---------- Zeitanzeige am Feld ----------
  zeit(nr: number, x: number, y: number) { const b = spiel.stand.felder[nr]; if (b) this.zeigeChip(WAREN[b.pflanze].name, () => spiel.stand.felder[nr]?.reif ?? 0, b.ab, x, y); }
  zeitGehege(x: number, y: number) { const h = spiel.stand.huehner.filter((q) => !!q).sort((a, b) => a!.fertig - b!.fertig)[0]; if (h) this.zeigeChip('Nächstes Ei', () => h.fertig, h.ab, x, y); }
  private zeigeChip(text: string, ende: () => number, ab: number, x: number, y: number) { this.chip = { text, ende, ab, x, y, bis: performance.now() + 2600 }; $('#chip').innerHTML = '<b></b><span class="balken"><i></i></span>'; }

  // ---------- Säen: Saatgut über die Felder ziehen ----------
  saat(nr: number, wx: number, wy: number) {
    const p = this.farm!.kamera.schirm(wx, wy), s = $('#saat'); s.dataset.feld = String(nr);
    s.innerHTML = (Object.keys(PFLANZEN) as Pflanze[]).map((k) => { const q = PFLANZEN[k]; return `<button data-p="${k}" class="${spiel.stand.muenzen < q.saat ? 'knapp' : ''}">${icon(k)}<b>${WAREN[k].name}</b><small>${dauer(q.dauer * 1000)}</small><em>${q.saat ? q.saat + icon('muenze') : 'gratis'}</em></button>`; }).join('');
    s.style.left = `${Math.min(innerWidth - 130, Math.max(130, p.x))}px`; s.style.top = `${Math.max(150, p.y - 26 * this.farm!.kamera.zoom)}px`; s.classList.add('da');
  }
  private saatZiehen() {
    const s = $('#saat'), geist = document.createElement('img'); geist.className = 'geist';
    s.addEventListener('pointerdown', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('button'); if (!b || this.ziehen) return;
      e.preventDefault(); this.ziehen = { p: b.dataset.p as Pflanze, id: e.pointerId, x: e.clientX, y: e.clientY, weit: false, feld: Number(s.dataset.feld), gesaet: 0 };
      geist.src = `grafik/s_${this.ziehen.p}.webp`;
    });
    addEventListener('pointermove', (e) => {
      const z = this.ziehen; if (!z || e.pointerId !== z.id) return;
      if (!z.weit) { if (Math.hypot(e.clientX - z.x, e.clientY - z.y) < 8) return; z.weit = true; s.classList.add('zieht'); $('#ui').append(geist); }
      const f = this.farm!, n = Math.max(1, Math.ceil(Math.hypot(e.clientX - z.x, e.clientY - z.y) / 12)); f.wecken();
      for (let i = 1; i <= n; i++) {
        const p = f.kamera.welt(z.x + (e.clientX - z.x) * i / n, z.y + (e.clientY - z.y) * i / n), nr = f.feldBei(p.x, p.y);
        if (nr >= 0 && !spiel.stand.felder[nr]) { if (spiel.stand.muenzen < PFLANZEN[z.p].saat && performance.now() < this.meldeZeit) continue; if (this.saeen(nr, z.p)) z.gesaet++; }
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
  private saeen(nr: number, p: Pflanze) { const e = spiel.tu({ art: 'saeen', feld: nr, pflanze: p }); if (e.ok) { const q = this.farm!.feldPunkt(nr); this.farm!.funken(q.x, q.y - 6, 4); } return e.ok; }
  /** alles Schwebende am Spielfeld schließen */
  zu() { $('#saat').classList.remove('da'); this.chip = null; $('#chip').classList.remove('da'); }

  // ---------- Fenster ----------
  lager() { this.oeffnen({ art: 'lager' }); } tafel() { this.oeffnen({ art: 'tafel' }); } werk(w: Werk) { this.oeffnen({ art: 'werk', werk: w }); }
  private oeffnen(f: Fenster) { this.zu(); this.fenster = f; this.bild = ''; this.zeichnen(true); $('#schleier').classList.add('da'); this.zeigeHilfe(); }
  private schliessen() { this.fenster = null; $('#schleier').classList.remove('da'); this.zeigeHilfe(); }
  private zeichnen(sofort = false) {
    const f = this.fenster; if (!f) return;
    const s = spiel.stand, j = spiel.jetzt(), marke = JSON.stringify([f, f.art === 'werk' ? fertige(s.werke[f.werk], j).length : 0, s.auftraege.map((a) => a.ab <= j)]);
    if (!sofort && marke === this.bild) return;
    this.bild = marke; const e = $('#fenster'); e.className = f.art;
    e.innerHTML = `<h2>${f.art === 'werk' ? WERKE[f.werk].name : f.art === 'lager' ? 'Lager' : 'Auftragstafel'}</h2><button class="x" data-tu="zu" aria-label="Schließen"></button>` + (f.art === 'lager' ? this.lagerHtml() : f.art === 'tafel' ? this.tafelHtml() : this.werkHtml(f.werk)); this.balken();
  }
  private lagerHtml() {
    const s = spiel.stand, k = LAGER.kosten(s.lagerStufe);
    return `<div class="regal">${(Object.keys(WAREN) as Ware[]).map((w) => `<div class="fach ${hat(s, w) ? '' : 'leer'}">${icon(w)}<b>${hat(s, w)}</b><small>${WAREN[w].name}</small></div>`).join('')}</div>
      <div class="fuss"><div class="fuell"><b>${belegt(s)} von ${platz(s)} Plätzen belegt</b><span class="balken"><i style="width:${belegt(s) / platz(s) * 100}%"></i></span></div><button class="knopf ${s.muenzen < k ? 'aus' : ''}" data-tu="ausbau">+${LAGER.jeStufe} Plätze<span>${k}${icon('muenze')}</span></button></div>`;
  }
  private tafelHtml() {
    const s = spiel.stand, j = spiel.jetzt();
    return `<div class="zettel">${s.auftraege.map((a) => a.ab > j ? `<div class="blatt warte"><p>Neue Bestellung in</p><b data-rest="${a.ab}"></b></div>` : `<div class="blatt">
      <div class="posten">${posten(a.posten).map(([w, n]) => `<div class="${hat(s, w) >= n ? 'ok' : ''}">${icon(w)}<b>${Math.min(hat(s, w), n)}/${n}</b></div>`).join('')}</div>
      <div class="lohn">${a.lohn}${icon('muenze')}</div><button class="knopf ${reicht(s, a.posten) ? '' : 'aus'}" data-tu="liefern" data-nr="${a.nr}">Liefern</button><button class="ab" data-tu="ablehnen" data-nr="${a.nr}">Andere Bestellung</button></div>`).join('')}</div>`;
  }
  private werkHtml(w: Werk) {
    const s = spiel.stand, j = spiel.jetzt(), l = s.werke[w], da = fertige(l, j).length;
    return `<div class="werkraum">${haus(w, 150, 190)}<div class="rezepte">${WERKE[w].rezepte.map((r, i) => `<div class="rezept"><div class="ware">${icon(r.ware, 'gross')}${r.anzahl > 1 ? `<em>×${r.anzahl}</em>` : ''}</div><b>${WAREN[r.ware].name}</b><small>${dauer(r.dauer * 1000)}</small>
      <div class="posten">${posten(r.braucht).map(([z, n]) => `<div class="${hat(s, z) >= n ? 'ok' : ''}">${icon(z)}<b>${hat(s, z)}/${n}</b></div>`).join('')}</div><button class="knopf ${Object.keys(fehlend(s, r.braucht)).length || l.length >= WERKE[w].plaetze ? 'aus' : ''}" data-tu="herstellen" data-r="${i}">Herstellen</button></div>`).join('')}</div></div>
      <div class="fuss schlange">${Array.from({ length: WERKE[w].plaetze }, (_, i) => { const x = l[i]; return !x ? '<div class="platz"></div>' : `<div class="platz ${i < da ? 'fertig' : ''}">${icon(x.ware)}${i < da ? '<small>fertig</small>' : i === da ? `<small data-rest="${x.fertig}"></small><span class="balken" data-ab="${x.ab}" data-bis="${x.fertig}"><i></i></span>` : '<small>wartet</small>'}</div>`; }).join('')}
      <button class="knopf ${da ? '' : 'aus'}" data-tu="abholen">Einsammeln</button></div>`;
  }
  private klick(e: MouseEvent) {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-tu]'), f = this.fenster; if (!b || !f) return;
    const r = b.getBoundingClientRect(), von = { x: r.left + r.width / 2, y: r.top }, nr = Number(b.dataset.nr);
    switch (b.dataset.tu) {
      case 'zu': this.schliessen(); break;
      case 'ausbau': if (spiel.tu({ art: 'lagerAusbauen' }).ok) this.melden('Dein Lager ist jetzt größer!'); break;
      case 'liefern': { const x = spiel.tu({ art: 'liefern', nr }); if (x.ok) { this.plus(`+${x.muenzen}${icon('muenze')}`, von.x, von.y); for (let i = 0; i < 6; i++) this.flug('muenze', von, '#muenzen', i * 60); } break; }
      case 'ablehnen': spiel.tu({ art: 'ablehnen', nr }); break;
      case 'herstellen': if (f.art === 'werk') spiel.tu({ art: 'herstellen', werk: f.werk, rezept: Number(b.dataset.r) }); break;
      case 'abholen': if (f.art === 'werk') { const x = spiel.tu({ art: 'abholen', werk: f.werk }); if (x.ok) { let i = 0; for (const [w, n] of posten(x.plus)) { this.plus(`+${n}${icon(w)}`, von.x, von.y - i * 24); for (let k = 0; k < Math.min(4, n); k++) this.flug(w, von, '#lager', i++ * 70); } } } break;
    }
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
      else { const p = this.farm!.kamera.schirm(c.x, c.y); e.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-100%)`; e.firstElementChild!.textContent = `${c.text}: ${dauer(ende - j)}`; (e.querySelector('i') as HTMLElement).style.width = `${anteil(c, ende, j) * 100}%`; e.classList.add('da'); }
    }
    if (this.meldeZeit && t > this.meldeZeit) { this.meldeZeit = 0; $('#meldung').classList.remove('da'); $('#hilfe').classList.remove('leise'); }
    if (t - this.takt > 250) { this.takt = t; this.zeichnen(); this.balken(); }
  }
}
export const ui = new Ui();
