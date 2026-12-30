#!/bin/bash
# master.sh <mix.wav> <out.wav> <target LUFS>   level + safe peaks
M=$1; O=$2; T=${3:--14.2}
I() { ffmpeg -hide_banner -nostats -i "$1" -af ebur128=peak=true:framelog=quiet -f null - 2>&1 | grep -E ' I:' | tail -1 | grep -oE '\-?[0-9.]+ LUFS' | cut -d' ' -f1; }
G=$(python3 -I -c "print(round($T-($(I $M)),2))")
for k in 1 2 3; do ffmpeg -v error -y -i "$M" -af "volume=${G}dB,aresample=192000,alimiter=limit=0.84:attack=4:release=90:level=false,aresample=48000" -c:a pcm_s16le "$O"; N=$(I $O); G=$(python3 -I -c "print(round($G+($T)-($N),2))"); done
echo "$O $(ffmpeg -hide_banner -nostats -i "$O" -af ebur128=peak=true:framelog=quiet -f null - 2>&1 | grep -E ' I:|Peak:|LRA:' | tr -s ' ' | tr '\n' ' ')"
