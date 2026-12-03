# Android-обёртка

WebView, который открывает `assets/index.html` (копия `../index.html`). Gradle не нужен, сборка через Android SDK build-tools 35 и platform 35:

```sh
cp ../index.html assets/index.html
aapt2 compile --dir res -o build/res.zip
aapt2 link -o build/base.apk -I $ANDROID_JAR --manifest AndroidManifest.xml -A assets --java build/gen build/res.zip --min-sdk-version 24 --target-sdk-version 35 --version-code 2 --version-name 1.1
javac -source 8 -target 8 -bootclasspath $ANDROID_JAR -d build/classes src/com/clutch/procareer/MainActivity.java build/gen/com/clutch/procareer/R.java
d8 --release --lib $ANDROID_JAR --min-api 24 --output build/dex build/classes/com/clutch/procareer/*.class
cp build/base.apk build/unsigned.apk && (cd build/dex && zip ../unsigned.apk classes.dex)
zipalign -p 4 build/unsigned.apk build/aligned.apk
apksigner sign --ks <твой keystore> --out CLUTCH-Pro-Career.apk build/aligned.apk
```
