"""Schneidet einen gemalten Bogen in Einzelbilder. Wird von figuren.py und beete.py benutzt."""
import sys
import numpy as np
from PIL import Image
def stuecke(maske):
    """zusammenhaengende Bereiche (grob, auf 1/4 verkleinert), kleine Kruemel zaehlen zum naechsten grossen Stueck"""
    m = maske[::4, ::4]; nr = np.zeros(m.shape, int); n = 0; l = []
    for y, x in zip(*np.nonzero(m)):
        if nr[y, x]: continue
        n += 1; nr[y, x] = n; st = [(y, x)]; k = 0
        while st:
            a, b = st.pop(); k += 1
            for c, d in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1), (a + 1, b + 1), (a - 1, b - 1), (a + 1, b - 1), (a - 1, b + 1)):
                if 0 <= c < m.shape[0] and 0 <= d < m.shape[1] and m[c, d] and not nr[c, d]: nr[c, d] = n; st.append((c, d))
        yy, xx = np.nonzero(nr == n); l.append((k, n, xx.mean() * 4, yy.mean() * 4))
    return nr, sorted(l, reverse=True)
def zerlegen(pfad, nz, ns, klein=.25):
    """gibt nz Reihen mit je ns (Bild, Rahmen) zurueck. klein = kleinstes erlaubtes Stueck im Vergleich zum groessten"""
    im = Image.open(pfad).convert('RGBA'); A = np.asarray(im)[..., 3]; nr, l = stuecke(A > 24); gross = l[:nz * ns]
    print('Bild', im.size, 'durchsichtig', round(float((A == 0).mean()), 3), 'Stuecke', len(l), 'davon gross', [g[0] for g in gross], 'naechstes', l[len(gross)][0] if len(l) > len(gross) else 0)
    if len(gross) < nz * ns or gross[-1][0] < gross[0][0] * klein: sys.exit('FEHLER: Teile beruehren sich oder fehlen')
    unten = {g[1]: np.nonzero((nr == g[1]).any(1))[0].max() for g in gross}                       # Reihen nach der Standlinie ordnen
    gross.sort(key=lambda g: unten[g[1]]); reihen = [sorted(gross[i:i + ns], key=lambda g: g[2]) for i in range(0, len(gross), ns)]
    zu = {g[1]: g[1] for g in gross}
    for k, n, x, y in l[len(gross):]: zu[n] = min(gross, key=lambda g: (g[2] - x) ** 2 + (g[3] - y) ** 2)[1]
    tab = np.zeros(nr.max() + 1, int)
    for a, b in zu.items(): tab[a] = b
    voll = np.kron(tab[nr], np.ones((4, 4), int))[:im.height, :im.width]
    def ausschnitt(n):
        m = np.asarray(Image.fromarray(((voll == n) * 255).astype('uint8')).resize(im.size)) > 0
        m = m | np.roll(m, 4, 0) | np.roll(m, -4, 0) | np.roll(m, 4, 1) | np.roll(m, -4, 1)      # weicher Rand gehoert dazu
        m &= ~((voll > 0) & (voll != n)); q = np.asarray(im).copy(); q[~m] = 0; q[q[..., 3] < 6] = 0
        r = Image.fromarray(q); b = r.getbbox(); return r.crop(b), b
    return [[ausschnitt(g[1]) for g in reihe] for reihe in reihen]
