#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
root="$PWD"
mkdir -p scratch
build=$(mktemp -d "$root/scratch/apk-full.XXXXXXXX")
sdk="${ANDROID_HOME:?Set ANDROID_HOME to the Android SDK directory}"
tools="$sdk/build-tools/${BUILD_TOOLS_VERSION:-35.0.0}"
platform="$sdk/platforms/android-35/android.jar"
export PATH="$tools:$PATH"
sign="$root/android/.signing"
version=$(python -c 'from xml.etree import ElementTree as ET; print(ET.parse("android/AndroidManifest.xml").getroot().get("{http://schemas.android.com/apk/res/android}versionName"))')
apk="$root/AshenFront-${version}-Full.apk"
if [[ ! -e "$sign/ashen.p12" && ! -e "$sign/pass" ]]; then
  (
    umask 077
    mkdir -p "$sign"
    python -c 'import secrets; print(secrets.token_hex(24))' > "$sign/pass"
    keytool -genkeypair -alias ashenfront -keystore "$sign/ashen.p12" -storetype PKCS12 -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=Ashen Front Local" -storepass:file "$sign/pass"
  )
fi
test -s "$sign/ashen.p12" && test -s "$sign/pass" || { echo "Incomplete local signing files"; exit 1; }
mkdir -p "$build/"{assets,classes,dex}
python android/pack.py "$build/assets" "$version"
aapt2 compile --dir android/res -o "$build/res.zip"
aapt2 link -o "$build/base.apk" -I "$platform" --manifest android/AndroidManifest.xml -A "$build/assets" -0 webp "$build/res.zip"
java -m jdk.compiler/com.sun.tools.javac.Main -encoding UTF-8 -source 8 -target 8 -bootclasspath "$platform" -d "$build/classes" android/src/GameActivity.java
d8 --lib "$platform" --min-api 26 --release --output "$build/dex" "$build"/classes/cn/ashenfront/survivor/*.class
(cd "$build/dex" && zip -q -0 ../base.apk classes.dex)
zipalign -f 4 "$build/base.apk" "$build/aligned.apk"
(
 umask 077
 apksigner sign --ks "$sign/ashen.p12" --ks-key-alias ashenfront --ks-pass "file:$sign/pass" --v4-signing-enabled false --out "$build/full.apk" "$build/aligned.apk"
)
apksigner verify --verbose --print-certs "$build/full.apk"
zipalign -c 4 "$build/full.apk"
aapt dump badging "$build/full.apk" | head -25
install -m 644 "$build/full.apk" "$apk"
echo "Build directory $build"
sha256sum "$apk"
