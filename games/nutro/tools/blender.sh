#!/bin/sh
# bpy лежит в кэше uv: tools/blender.sh tools/granny.py
C=~/.cache/uv; PYTHONPATH=$(dirname "$(ls -d $C/archive-v0/*/bpy | head -1)"):$(dirname "$(ls -d $C/archive-v0/*/numpy | head -1)") exec ~/.local/share/uv/python/cpython-3.13-linux-x86_64-gnu/bin/python3.13 "$@"
