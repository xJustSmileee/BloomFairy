// Verbindet Regeln, Speichern und Anzeige. Alles, was im Spiel passiert, läuft über spiel.tu().
import { lesen, neuerStand, tu, zeitHeilen, type Aktion, type Ergebnis, type Stand } from './regeln/kern';
const PLATZ = 'maerchenfarm.stand';
type Hoerer = (aktion: Aktion | null, e: Ergebnis | null) => void;
const start = Date.now();
// Nur beim Entwickeln: ?zeit=10 lässt die Spielzeit zehnmal so schnell laufen, ?probe benutzt einen eigenen Spielstand.
const frage = import.meta.env.DEV ? new URLSearchParams(location.search) : new URLSearchParams();
const tempo = Math.max(1, Number(frage.get('zeit')) || 1);
export const ort = frage.has('probe') ? PLATZ + '.probe' : PLATZ;

function laden(): Stand {
  let text: string | null = null;
  try { text = localStorage.getItem(ort); } catch { /* privater Modus */ }
  const s = lesen(text, Date.now());
  if (s) {
    const alt = (JSON.parse(text!) as { version: number }).version;
    if (alt !== s.version) try { localStorage.setItem(`${ort}.version${alt}`, text!); } catch { /* egal */ } // Sicherheitskopie vor der Umwandlung
    return zeitHeilen(s, Date.now());
  }
  if (text) try { localStorage.setItem(ort + '.defekt', text); } catch { /* egal */ } // nie einfach wegwerfen
  return neuerStand(Date.now());
}
class Spiel {
  stand = laden();
  private hoerer: Hoerer[] = [];
  jetzt = () => start + (Date.now() - start) * tempo;
  beiAenderung(h: Hoerer) { this.hoerer.push(h); }
  tu(a: Aktion): Ergebnis {
    const e = tu(this.stand, a, this.jetzt());
    if (e.ok) { this.stand = e.stand; this.speichern(); }
    for (const h of this.hoerer) h(a, e);
    return e;
  }
  speichern() { try { localStorage.setItem(ort, JSON.stringify(this.stand)); } catch { /* voll oder gesperrt */ } }
}
export const spiel = new Spiel();
