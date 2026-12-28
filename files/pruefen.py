"""Prueft, ob ein uebermaltes Bild noch genau auf dem Rohmodell sitzt, und legt es passgenau ab.

Aufruf: python pruefen.py scheune_roh.png scheune_gemalt.png scheune_fertig.png
- braucht echte Transparenz im gemalten Bild
- sucht die beste Groesse/Lage (ohne zu verzerren!) und vergleicht die UNTERKANTE mit dem Rohmodell; dort sieht man falsche Winkel
- Ausgabe: BESTANDEN/ABGELEHNT; bei BESTANDEN das ausgerichtete Bild in der Lage des Rohmodells (Anker aus der .json gilt weiter)
"""
import sys
import numpy as np
from PIL import Image

NEIGUNG = 2.0   # erlaubter Winkelfehler der beiden Bodenkanten in Grad
GRENZE = 0.02   # erlaubte Abweichung der Unterkante (90 % der Spalten), Anteil der Sockelbreite


def maske(im):
    return np.array(im.getchannel('A')) > 128


def unterkante(m):
    u = np.where(m.any(0), m.shape[0] - 1 - m[::-1].argmax(0), -1)
    return u.astype(float)


def lage(im, s, dx, dy, gr):
    """verschiebt/skaliert gleichmaessig um die Bildmitte"""
    W, H = gr
    return im.transform(gr, Image.AFFINE, (1 / s, 0, im.width / 2 - (W / 2 + dx) / s, 0, 1 / s, im.height / 2 - (H / 2 + dy) / s), Image.BICUBIC)


def main(roh, gemalt, ziel):
    a, b = Image.open(roh).convert('RGBA'), Image.open(gemalt).convert('RGBA')
    ma = maske(a)
    if maske(b).mean() > 0.97:
        sys.exit('ABGELEHNT: Hintergrund ist nicht transparent')
    ua = unterkante(ma)
    sp = np.nonzero(ua >= 0)[0]
    # nur die Spalten des Sockels: dort, wo die Unterkante in der unteren Haelfte des Objekts liegt
    oben, unten = np.nonzero(ma.any(1))[0][[0, -1]]
    sp = sp[ua[sp] > (oben + unten) / 2]
    breite = sp[-1] - sp[0]
    ausw = Image.fromarray((maske(b) * 255).astype('uint8'))
    ausw = Image.merge('RGBA', [ausw] * 4)
    grund = a.width / b.width
    def fehler(p):
        m = maske(lage(ausw, grund * p[0], p[1], p[2], a.size))
        d = np.abs(unterkante(m)[sp] - ua[sp])
        return float(np.percentile(np.minimum(d, breite), 90)), 1 - (m & ma).sum() / (m | ma).sum()
    # grob bis fein suchen
    best, bp = (9e9, 9e9), (1.0, 0.0, 0.0)
    wert = lambda f: f[0] / breite + 0.15 * f[1]
    for ds, dt in [(.04, 24), (.02, 12), (.01, 6), (.005, 3), (.0025, 1)]:
        for _ in range(12):
            alt = bp
            for i in (-1, 0, 1):
                for x in (-1, 0, 1):
                    for y in (-1, 0, 1):
                        p = (alt[0] + i * ds, alt[1] + x * dt, alt[2] + y * dt)
                        f = fehler(p)
                        if wert(f) < wert(best) - 1e-9:
                            best, bp = f, p
            if bp == alt:
                break
    # Neigung der linken und rechten Bodenkante gegen das Rohmodell (gekippte oder zu steile Bilder)
    d = unterkante(maske(lage(ausw, grund * bp[0], bp[1], bp[2], a.size)))[sp] - ua[sp]
    winkel = []
    for teil in (slice(len(sp) // 20, len(sp) * 9 // 20), slice(len(sp) * 11 // 20, len(sp) * 19 // 20)):
        x, y = sp[teil].astype(float), d[teil]
        gut = np.abs(y - np.median(y)) < 0.1 * breite      # einzelne Blumen/Ranken nicht mitzaehlen
        winkel.append(float(np.degrees(np.arctan(np.polyfit(x[gut], y[gut], 1)[0]))))
    ok = best[0] <= GRENZE * breite and max(map(abs, winkel)) <= NEIGUNG
    print(f"{'BESTANDEN' if ok else 'ABGELEHNT'}: Unterkante weicht {best[0]:.1f} px ab (erlaubt {GRENZE * breite:.1f}), Winkelfehler links/rechts {winkel[0]:+.1f}/{winkel[1]:+.1f} Grad (erlaubt {NEIGUNG}), Umriss zu {100 * (1 - best[1]):.0f} % gleich, Groesse x{bp[0]:.3f}, verschoben {bp[1]:.0f}/{bp[2]:.0f} px")
    if ok:
        lage(b, grund * bp[0], bp[1], bp[2], a.size).save(ziel)
    return ok


if __name__ == '__main__':
    sys.exit(0 if main(*sys.argv[1:4]) else 1)
