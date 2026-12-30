#!/bin/bash
# export.sh <master.mp4> <sound.wav> <out.mp4> <megabytes>   two-pass H.264 that stays below a size
V=$1; A=$2; O=$3; MB=${4:-27}; D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V"); R=$(python3 -I -c "print(int(min(9500, ($MB*8*1024*1024/$D/1000-200)*.985)))"); L=$(mktemp -d)
X="aq-mode=3:aq-strength=0.95:deblock=-1,-1:keyint=48:bframes=4:ref=4"
C="-c:v libx264 -preset slow -b:v ${R}k -maxrate $((R*17/10))k -bufsize $((R*2))k -profile:v high -level 4.2 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709"
ffmpeg -v error -y -i "$V" $C -x264-params $X -pass 1 -passlogfile $L/p -an -f null - && ffmpeg -v error -y -i "$V" -i "$A" -map 0:v -map 1:a $C -x264-params $X -pass 2 -passlogfile $L/p -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart -metadata comment="Devotional art made digitally with AI" "$O"; rm -r $L; ls -la "$O" | awk '{print $5/1048576 " MB"}'
