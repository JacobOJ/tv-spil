#!/bin/bash
# Nyt spil: nyt.sh <id> "<navn>" "<forklaring>" [robotter] [tider]  -> stemme, på listen, test og samlet billede i /tmp/shot/<id>.png
cd "$(dirname "$0")/.."; [ -f .env ] && . ./.env; id=$1
node -e 'const fs=require("fs"),[i,n,f]=process.argv.slice(1);let s=JSON.parse(fs.readFileSync("stemmer.json"));s[i+"-navn"]=n;s[i]=f;fs.writeFileSync("stemmer.json",JSON.stringify(s,null,2)+"\n");let g=JSON.parse(fs.readFileSync("public/games/index.json"));if(!g.includes(i))g.push(i);fs.writeFileSync("public/games/index.json",JSON.stringify(g)+"\n")' "$id" "$2" "$3"
python3 lav-stemmer.py; rm -f /tmp/shot/$id-*.png
${PYTHON:-python3} test/proev.py $id ${4:-2} ${5:-5,20}
cd /tmp/shot; [ -f $id-1.png ] || cp $id-0.png $id-1.png; ffmpeg -loglevel error -y -i $id-0.png -i $id-1.png -i pad0.png -i pad1.png -filter_complex "[2]scale=-1:270[a];[3]scale=-1:270[b];[a][b]hstack,pad=960:270[c];[0][1]vstack[d];[d][c]vstack" $id.png
