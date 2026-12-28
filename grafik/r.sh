export BLENDERLIB="${BLENDERLIB:-$(cygpath -m "$LOCALAPPDATA")/Temp/claude/s/541981497455/scratchpad/blenderlib}"
"/c/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --factory-startup --python grafik/start.py -- "$@" 2>&1 | grep -vE "Deprecation|use_nodes|^\s*$"
