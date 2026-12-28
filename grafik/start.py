"""Startet ein Rohmodell-Skript im installierten Blender (statt 'pip install bpy').
Aufruf: blender --background --factory-startup --python grafik/start.py -- <skript.py> [argumente]
Pillow wird im Ordner aus der Umgebungsvariable BLENDERLIB gesucht."""
import os, runpy, sys, traceback
from pathlib import Path
hier = Path(__file__).resolve().parent
sys.path += [os.environ.get('BLENDERLIB', ''), str(hier), str(hier.parent / 'files')]
sys.argv = sys.argv[sys.argv.index('--') + 1:]
try:
    runpy.run_path(sys.argv[0], run_name='__main__')
except SystemExit as e:
    if isinstance(e.code, str):
        print(e.code)
    sys.stdout.flush()
    os._exit(0 if not e.code else 1)
except BaseException:
    traceback.print_exc()
    os._exit(1)
