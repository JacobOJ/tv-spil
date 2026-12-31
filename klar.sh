#!/bin/bash
# Godkendt: hæv versionen, publicér, gem i git, og fortæl hvad tv'et viser lige nu. Brug: klar.sh <patch|minor|major> "<commit-titel>" ["<uddybning>"]
case "$1" in patch|minor|major) ;; *) echo 'Brug: klar.sh <patch|minor|major> "<commit-titel>" ["<uddybning>"]'; exit 1;; esac
[ -n "$2" ] || { echo "Mangler commit-titel"; exit 1; }
cd "$(dirname "$0")"; [ -f .env ] && . ./.env; ${PYTHON:-python3} test/proev.py menu >/tmp/menu-test.txt || { echo "MENUEN FEJLER, intet udgivet"; cat /tmp/menu-test.txt; exit 1; }
# Repoet er offentligt: intet fra .env og ingen rigtig mailadresse må med
case "$(git config user.email)" in *noreply*) ;; *) echo "STOP: git config user.email skal være en noreply-adresse"; exit 1;; esac
git add .; for v in "$HOST" "${TV_ADB%%:*}" "$HA_ENV" "$KEYSTORE" "$HOME/" "$HA_TOKEN"; do [ -z "$v" ] || ! git grep --cached -nIF -e "$v" || { echo "STOP: det her må ikke i git"; exit 1; }; done
npm version "$1" --no-git-tag-version >/dev/null && ./publicer.sh || exit 1
git add . && git commit -qm "$2${3:+

$3}

Co-Authored-By: Claude Code <noreply@anthropic.com>" && git push -q; git log --oneline | head -1
journalctl -u tv-spil --since "-40 min" -o cat --no-pager | grep '^tv:' | tail -8
[ -z "$TV_ADB" ] || timeout 8 adb -s "$TV_ADB" shell 'dumpsys power | grep mWakefulness=; dumpsys activity activities | grep mResumedActivity'
