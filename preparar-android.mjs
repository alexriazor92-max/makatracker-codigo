// Ajusta el proyecto Android que genera `npx cap add android`:
// iconos, permisos, firma y número de versión. Se puede ejecutar varias veces.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const android = path.join(root, 'android');
const app = path.join(android, 'app');
const res = path.join(app, 'src/main/res');
const must = (cond, msg) => { if (!cond) { console.error('✖ ' + msg); process.exit(1); } };
must(fs.existsSync(app), 'No existe android/app. Ejecuta antes: npx cap add android');

// 1) Iconos, splash e icono de notificación
const copyDir = (from, to) => {
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, e.name), b = path.join(to, e.name);
    if (e.isDirectory()) { fs.mkdirSync(b, { recursive: true }); copyDir(a, b); }
    else fs.copyFileSync(a, b);
  }
};
copyDir(path.join(root, 'resources/android/res'), res);
// el icono adaptativo usa nuestro PNG de primer plano, no el vector por defecto de Capacitor
fs.rmSync(path.join(res, 'drawable-v24/ic_launcher_foreground.xml'), { force: true });
console.log('✔ iconos y splash');

// 2) Permisos extra en el manifest
const manifestPath = path.join(app, 'src/main/AndroidManifest.xml');
let manifest = fs.readFileSync(manifestPath, 'utf8');
const perms = [
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.SCHEDULE_EXACT_ALARM',
  'android.permission.USE_EXACT_ALARM',
  'android.permission.health.READ_STEPS',
  'android.permission.health.READ_NUTRITION',
  'android.permission.health.READ_WEIGHT',
  'android.permission.health.READ_EXERCISE',
  'android.permission.health.READ_HEALTH_DATA_HISTORY',
];
for (const p of perms) {
  if (!manifest.includes(`"${p}"`)) manifest = manifest.replace('</manifest>', `    <uses-permission android:name="${p}" />\n</manifest>`);
}
// abrir con MakaTracker los archivos .json que llegan por WhatsApp (recetas, tortillas, viajes…)
if (!manifest.includes('android:mimeType="application/json"')) {
  manifest = manifest.replace('</intent-filter>', `</intent-filter>
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:scheme="content" android:mimeType="application/json" />
            </intent-filter>`);
}
fs.writeFileSync(manifestPath, manifest);
console.log('✔ permisos');

// 3) Colores del tema nativo (barra de estado oscura)
const stylesPath = path.join(res, 'values/styles.xml');
let styles = fs.readFileSync(stylesPath, 'utf8');
if (!styles.includes('android:statusBarColor')) {
  styles = styles.replace('<item name="android:background">@null</item>',
    '<item name="android:background">@null</item>\n        <item name="android:statusBarColor">#111318</item>\n        <item name="android:navigationBarColor">#111318</item>');
  fs.writeFileSync(stylesPath, styles);
}

// 4) Firma fija (para que cada APK nuevo se instale encima del anterior sin perder datos)
//    y versionCode creciente con cada compilación de GitHub.
const gradlePath = path.join(app, 'build.gradle');
let gradle = fs.readFileSync(gradlePath, 'utf8');
if (!gradle.includes('signingConfigs')) {
  gradle = gradle.replace(/versionCode \d+/, 'versionCode Integer.parseInt(System.getenv("VERSION_CODE") ?: "1")')
    .replace(/versionName "[^"]*"/, 'versionName "1.0." + (System.getenv("VERSION_CODE") ?: "1")')
    .replace('    buildTypes {', `    signingConfigs {
        makatracker {
            storeFile file("../../keystore/makatracker.jks")
            storePassword System.getenv("KEYSTORE_PASSWORD")
            keyAlias "makatracker"
            keyPassword System.getenv("KEYSTORE_PASSWORD")
        }
    }
    buildTypes {
        debug {
            signingConfig signingConfigs.makatracker
        }`)
    .replace(/release \{\s*minifyEnabled true/, 'release {\n            signingConfig signingConfigs.makatracker\n            minifyEnabled false');
  fs.writeFileSync(gradlePath, gradle);
}
must(gradle.includes('signingConfig signingConfigs.makatracker\n            minifyEnabled false'), 'No se pudo configurar la firma en app/build.gradle');
console.log('✔ firma y versión');
