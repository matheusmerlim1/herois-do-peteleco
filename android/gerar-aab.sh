#!/bin/bash
# Monta o pacote da Google Play (.aab) só com o Android SDK e o bundletool (sem Gradle). Uso: bash android/gerar-aab.sh
# Difere do APK do GitHub: sem o atualizador (android/loja/Atualizador.java), sem internet e sem permissão de instalar pacotes.
# Assina com a chave de envio (upload key) que fica FORA do projeto, em ~/.peteleco-loja (criada na primeira vez).
# Guarde uma cópia dessa pasta: sem ela não dá para mandar atualizações (a Google pode trocar a chave, mas demora).
set -e
cd "$(dirname "$0")/.."
SDK="${ANDROID_SDK:-/c/Android/sdk}"; BT="$SDK/build-tools/36.0.0"; JAR="$(cygpath -m "$SDK/platforms/android-36/android.jar")"
BUNDLETOOL="${BUNDLETOOL:-$(ls /c/Android/bundletool-all-*.jar | tail -1)}"; BUNDLETOOL="$(cygpath -m "$BUNDLETOOL")"
JDK="${JDK:-$(cygpath -u "$(java -XshowSettings:properties -version 2>&1 | sed -n 's/.*java.home = //p' | tr -d '\r')")}"
KEYTOOL="$JDK/bin/keytool"; JARSIGNER="$JDK/bin/jarsigner"
VERSAO=$(node -p "require('./package.json').version"); IFS=. read -r a b c <<< "$VERSAO"; CODIGO=$((a * 10000 + b * 100 + c))

CHAVE="$HOME/.peteleco-loja"; KS="$CHAVE/upload.jks"; SENHA="$CHAVE/senha.txt"
if [ ! -f "$KS" ]; then
  mkdir -p "$CHAVE"
  python -I -c "import secrets; print(secrets.token_urlsafe(24), end='')" > "$SENHA"
  "$KEYTOOL" -genkeypair -keystore "$(cygpath -m "$KS")" -storetype PKCS12 -alias envio -keyalg RSA -keysize 4096 -validity 10000 \
    -storepass:file "$(cygpath -m "$SENHA")" -dname "CN=Herois do Peteleco" >/dev/null
  echo "Chave de envio criada em $CHAVE (upload.jks + senha.txt). FAÇA UMA CÓPIA DESSA PASTA."
fi

T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir -p "$T/assets/jogo" "$T/res/mipmap-xxxhdpi" "$T/cls" "$T/dex" "$T/mod/manifest" "$T/mod/dex"
cp -r index.html manifest.webmanifest css js fontes icones "$T/assets/jogo/"
mkdir "$T/assets/jogo/discos" && cp -r discos/herois discos/monstros "$T/assets/jogo/discos/"
sed -i '/<!-- so-web -->/,/<!-- \/so-web -->/d' "$T/assets/jogo/index.html"
cp icones/icone-192.png "$T/res/mipmap-xxxhdpi/icone.png"
grep -v -e 'permission.INTERNET' -e 'INSTALL_PACKAGES' -e 'UPDATE_PACKAGES' -e '\.Arquivo' -e 'entrega o APK' android/AndroidManifest.xml > "$T/AndroidManifest.xml"
cp -r android/src "$T/src"; cp android/loja/Atualizador.java "$T/src/br/peteleco/Atualizador.java"
RAIZ="$PWD"; cd "$T"
"$BT/aapt2.exe" compile --dir res -o res.zip
"$BT/aapt2.exe" link --proto-format -o base.apk -I "$JAR" --manifest AndroidManifest.xml -A assets --min-sdk-version 26 --target-sdk-version 36 \
  --version-code $CODIGO --version-name "$VERSAO" res.zip
javac -nowarn -encoding UTF-8 -source 11 -target 11 -cp "$JAR" -d cls src/br/peteleco/*.java
java -cp "$(cygpath -m "$BT/lib/d8.jar")" com.android.tools.r8.D8 --release --min-api 26 --lib "$JAR" --output dex $(find cls -name '*.class')
# módulo base no formato do bundletool: manifest/, dex/, res/, assets/, resources.pb
# aapt2 no Windows grava 'assets/jogo\\js\\x.js': o zipfile do Python troca a barra; o unzip achatava em jogo_js_x.js
(cd mod && python -I -c "import zipfile; zipfile.ZipFile('../base.apk').extractall('.')" && mv AndroidManifest.xml manifest/ && cp ../dex/classes.dex dex/ && python -I -c "
import os, zipfile
with zipfile.ZipFile('../base.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for r, _, fs in os.walk('.'):
        for f in fs: z.write(os.path.join(r, f), os.path.relpath(os.path.join(r, f), '.').replace(os.sep, '/'))")
java -jar "$BUNDLETOOL" build-bundle --modules=base.zip --output=jogo.aab
"$JARSIGNER" -keystore "$(cygpath -m "$KS")" -storepass:file "$(cygpath -m "$SENHA")" -sigalg SHA256withRSA -digestalg SHA-256 jogo.aab envio >/dev/null
"$JARSIGNER" -verify jogo.aab | tail -1
java -jar "$BUNDLETOOL" validate --bundle=jogo.aab | head -3
mkdir -p "$RAIZ/apk"; cp jogo.aab "$RAIZ/apk/herois-do-peteleco-$VERSAO.aab"; ls -la "$RAIZ/apk/"*.aab
