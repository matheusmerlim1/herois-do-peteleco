#!/bin/bash
# Monta o APK só com o Android SDK (sem Gradle). Uso: bash android/gerar-apk.sh
# Compila numa pasta temporária porque o aapt2 não aceita o acento do caminho do projeto.
# Assina com a chave de debug desta máquina: compilar sempre aqui, senão o Android recusa atualizar por cima.
set -e
cd "$(dirname "$0")/.."
SDK="${ANDROID_SDK:-/c/Android/sdk}"; BT="$SDK/build-tools/36.0.0"; JAR="$(cygpath -m "$SDK/platforms/android-36/android.jar")"
VERSAO=$(node -p "require('./package.json').version"); IFS=. read -r a b c <<< "$VERSAO"; CODIGO=$((a * 10000 + b * 100 + c))
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir -p "$T/assets/jogo" "$T/res/mipmap-xxxhdpi" "$T/cls" "$T/dex"
cp -r index.html manifest.webmanifest css js fontes icones "$T/assets/jogo/"
mkdir "$T/assets/jogo/discos" && cp -r discos/herois discos/monstros "$T/assets/jogo/discos/"
sed -i '/<!-- so-web -->/,/<!-- \/so-web -->/d' "$T/assets/jogo/index.html" # tira o botão de baixar e o do Portfólio
cp icones/icone-192.png "$T/res/mipmap-xxxhdpi/icone.png"
cp android/AndroidManifest.xml "$T/"; cp -r android/src "$T/src"
RAIZ="$PWD"; cd "$T"
"$BT/aapt2.exe" compile --dir res -o res.zip
"$BT/aapt2.exe" link -o base.apk -I "$JAR" --manifest AndroidManifest.xml -A assets --min-sdk-version 26 --target-sdk-version 36 \
  --version-code $CODIGO --version-name "$VERSAO" res.zip
javac -nowarn -encoding UTF-8 -source 11 -target 11 -cp "$JAR" -d cls src/br/peteleco/*.java
java -cp "$(cygpath -m "$BT/lib/d8.jar")" com.android.tools.r8.D8 --min-api 26 --lib "$JAR" --output dex $(find cls -name '*.class')
# regrava o pacote com o classes.dex; resources.arsc tem de ficar sem compressão (exigência do Android 11+)
python -I - <<'PY'
import zipfile
with zipfile.ZipFile('base.apk') as e, zipfile.ZipFile('junto.apk', 'w', zipfile.ZIP_DEFLATED) as s:
    for i in e.infolist():
        s.writestr(i.filename, e.read(i), zipfile.ZIP_STORED if i.filename == 'resources.arsc' else zipfile.ZIP_DEFLATED)
    s.write('dex/classes.dex', 'classes.dex')
PY
"$BT/zipalign.exe" -f 4 junto.apk pronto.apk
java -jar "$(cygpath -m "$BT/lib/apksigner.jar")" sign --ks "$(cygpath -m ~/.android/debug.keystore)" --ks-pass pass:android --out final.apk pronto.apk
java -jar "$(cygpath -m "$BT/lib/apksigner.jar")" verify --print-certs final.apk | head -1
mkdir -p "$RAIZ/apk"; cp final.apk "$RAIZ/apk/herois-do-peteleco-$VERSAO.apk"; ls -la "$RAIZ/apk"
