#!/bin/sh
# Копии звуков в m4a: старые iPhone не читают ogg
cd "$(dirname "$0")/../public/snd" && ls *.ogg | sed 's/.ogg$//' | xargs -P 6 -I{} ffmpeg -nostdin -v error -y -i {}.ogg -c:a aac -b:a 72k {}.m4a
