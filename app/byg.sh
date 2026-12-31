#!/bin/bash
# Bygger tv-appen uden Gradle. Serverens adresse (HOST, PORT) og nøglens placering (KEYSTORE) læses fra ../.env
set -e
cd "$(dirname "$0")"; [ -f ../.env ] && . ../.env; : "${HOST:?Skriv serverens adresse som HOST i .env}"; KEYSTORE=${KEYSTORE:-~/.tv-spil.keystore}; SDK=${ANDROID_HOME:-~/Android/Sdk}; BT=$SDK/build-tools/36.0.0; J=$SDK/platforms/android-37.0/android.jar; JH=${JAVA_HOME:-/usr/lib/jvm/java-25-openjdk-amd64}/bin
export PATH=$JH:$PATH; t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
$BT/aapt2 compile --dir res -o "$t/res.zip"; $BT/aapt2 link -o "$t/a.apk" -I $J --manifest AndroidManifest.xml "$t/res.zip"
cp -r src "$t/src"; sed -i "s/@HOST@/$HOST/; s/@PORT@/${PORT:-8010}/" $(find "$t/src" -name '*.java')
javac -nowarn --release 11 -cp $J -d "$t/c" $(find "$t/src" -name '*.java'); $BT/d8 --release --min-api 26 --lib $J --output "$t" $(find "$t/c" -name '*.class')
(cd "$t" && python3 -m zipfile -l a.apk >/dev/null && python3 -c "import zipfile;z=zipfile.ZipFile('a.apk','a',zipfile.ZIP_DEFLATED);z.write('classes.dex')")
[ -f "$KEYSTORE" ] || { (umask 077; keytool -genkeypair -keystore "$KEYSTORE" -storepass tvspil -alias tv -keyalg RSA -validity 20000 -dname CN=tvspil 2>/dev/null); }
$BT/zipalign -f 4 "$t/a.apk" "$t/b.apk"; $BT/apksigner sign --ks "$KEYSTORE" --ks-pass pass:tvspil --out /tmp/tv-spil.apk "$t/b.apk"; ls -l /tmp/tv-spil.apk
