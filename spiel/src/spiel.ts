// Verbindet Regeln, Speichern und Anzeige. Alles, was im Spiel passiert, läuft über spiel.tu().
import { lesen, neuerStand, tu, zeitHeilen, type Aktion, type Ergebnis, type Stand } from './regeln/kern';
const PLATZ = 'maerchenfarm.stand';
type Hoerer = (aktion: Aktion | null, e: Ergebnis | null) => void;
const start = Date.now();
// Nur beim Entwickeln: ?zeit=10 lässt die Spielzeit zehnmal so schnell laufen, ?probe benutzt einen eigenen Spielstand.
const frage = import.meta.env.DEV ? new URLSearchParams(location.search) : new URLSearchParams();
/** ?dorf: getrennte Probefarm auf Level 34, damit man Lindenwinkel gleich ansehen kann. Der eigene Spielstand bleibt unberührt. */
const probefarm = new URLSearchParams(location.search).has('dorf') ? JSON.stringify((await import('./probefarm.json')).default) : null;
const tempo = Math.max(1, Number(frage.get('zeit')) || 1);
export const ort = probefarm ? PLATZ + '.dorf' : frage.has('probe') ? PLATZ + '.probe' : PLATZ;

function laden(): Stand {
  let text: string | null = null;
  try { text = localStorage.getItem(ort); } catch { /* privater Modus */ }
  let s = lesen(text, Date.now());
  if (s) try { localStorage.setItem(ort + '.sicher', text!); } catch { /* egal */ } // letzter guter Stand, falls einmal etwas kaputtgeht
  if (s) {
    const alt = (JSON.parse(text!) as { version: number }).version;
    if (alt !== s.version) try { localStorage.setItem(`${ort}.version${alt}`, text!); } catch { /* egal */ } // Sicherheitskopie vor der Umwandlung
    return zeitHeilen(s, Date.now());
  }
  if (text) try { localStorage.setItem(ort + '.defekt', text); } catch { /* egal */ } // nie einfach wegwerfen
  if (text) try { s = lesen(localStorage.getItem(ort + '.sicher'), Date.now()); if (s) return zeitHeilen(s, Date.now()); } catch { /* egal */ }
  if (probefarm && (s = lesen(probefarm, Date.now()))) return zeitHeilen(s, Date.now());
  return neuerStand(Date.now());
}
class Spiel {
  stand = laden();
  private hoerer: Hoerer[] = [];
  jetzt = () => start + (Date.now() - start) * tempo;
  /** gibt zurück, wie man sich wieder abmeldet */
  beiAenderung(h: Hoerer) { this.hoerer.push(h); return () => { this.hoerer = this.hoerer.filter((q) => q !== h); }; }
  tu(a: Aktion): Ergebnis {
    const e = tu(this.stand = zeitHeilen(this.stand, this.jetzt()), a, this.jetzt()); // auch wenn die Uhr mitten im Spiel zurückgestellt wird
    if (e.ok) { this.stand = e.stand; this.speichern(); }
    for (const h of this.hoerer) h(a, e);
    return e;
  }
  /** true: der Browser lässt das Speichern gerade nicht zu */ speicherFehler = false;
  speichern() { try { localStorage.setItem(ort, JSON.stringify(this.stand)); this.speicherFehler = false; } catch { this.speicherFehler = true; } }
}
export const spiel = new Spiel();
void navigator.storage?.persist?.().catch(() => false); // bittet den Browser, den Spielstand nicht von selbst zu löschen
