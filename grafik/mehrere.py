"""Fuehrt mehrere Werkzeuge hintereinander in einem einzigen Start aus (viel schneller, und die Bilderliste wird nie gleichzeitig beschrieben).
Aufruf: bash grafik/r.sh grafik/mehrere.py <liste.txt>   je Zeile: <werkzeug.py> <einstellung.json> [pruefen]"""
import runpy, sys
from pathlib import Path
hier = Path(__file__).parent; sys.path.insert(0, str(hier)); zeilen = [z.split() for z in Path(sys.argv[1]).read_text().splitlines() if z.strip()]
for w, *r in zeilen:
    sys.argv = [str(hier / w), *r]
    try: runpy.run_path(sys.argv[0], run_name='__main__')
    except SystemExit as f:
        if f.code: print('NICHT GEKLAPPT', w, r, f.code)
    except Exception as f: print('NICHT GEKLAPPT', w, r, repr(f))
