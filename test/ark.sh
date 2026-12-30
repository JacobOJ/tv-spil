#!/bin/bash
# Samler billederne af flere spil side om side i /tmp/shot/ark.png
cd /tmp/shot; rm -f ark.png; a=(); for s in "$@"; do a+=(-i $s.png); done; ffmpeg -loglevel error -y "${a[@]}" -filter_complex "hstack=$#" ark.png
