#!/bin/bash
# check.sh <reel.mp4> <voice.wav>   what the finished file really holds
F=$1; ffprobe -v error -show_entries stream=codec_name,width,height,avg_frame_rate,nb_frames,pix_fmt,bit_rate,sample_rate:format=duration,size -of compact=p=0 "$F"
echo "sound: $(ffmpeg -hide_banner -nostats -i "$F" -vn -af ebur128=peak=true:framelog=quiet -f null - 2>&1 | grep -E ' I:|Peak:' | tr -s ' ' | tr '\n' ' ')"
echo "black: $(ffmpeg -hide_banner -nostats -i "$F" -an -vf blackdetect=d=0.05:pix_th=0.02 -f null - 2>&1 | grep -c black_start)  frozen: $(ffmpeg -hide_banner -nostats -i "$F" -an -vf freezedetect=n=0.0006:d=0.25 -f null - 2>&1 | grep -c freeze_start)"
echo "cuts found at: $(ffmpeg -hide_banner -nostats -i "$F" -an -vf "scale=270:-2,select='gt(scene,0.16)',showinfo" -f null - 2>&1 | grep -oE 'pts_time:[0-9.]+' | cut -d: -f2 | tr '\n' ' ')"
echo "cuts planned:  $(python3 -I -c "
import re,sys;print(*['%.3f'%(int(a)/24) for a,b in re.findall(r's\d\d=\((\d+), (\d+)\)',open('$(dirname "$(realpath "$0")")/film.py').read())][1:])")"
