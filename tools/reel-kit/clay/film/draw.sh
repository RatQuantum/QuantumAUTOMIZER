#!/bin/bash
# draw.sh <out> <width> <height> <samples> <processes> shot:from:to[:samples] ...   draws the pieces, several at a time.
# Finished pictures are skipped, so run it again to go on after a stop. PY = the Python that has bpy.
cd "$(dirname "$0")"; export O=$(realpath -m "$1") W=$2 H=$3 Q=$4 PY=${PY:-python}; P=$5; shift 5; mkdir -p "$O/log"
one() { IFS=: read -r s a b q <<< "$1"; $PY -I film.py "$s" "$O" $W $H ${q:-$Q} $a $b > "$O/log/$s-$a.log" 2>&1; echo "$1 exit $?, $(grep -c draw "$O/log/$s-$a.log") drawn"; }
export -f one; printf '%s\n' "$@" | xargs -P $P -I{} bash -c 'one {}'
