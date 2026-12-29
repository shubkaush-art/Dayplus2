const fs = require('fs');
const path = require('path');

const androidRoot = path.join(__dirname, '..', 'android');
const mainRes = path.join(androidRoot, 'app', 'src', 'main', 'res');
const manifestPath = path.join(androidRoot, 'app', 'src', 'main', 'AndroidManifest.xml');

if (!fs.existsSync(manifestPath)) {
  console.error('Android project not found. Run "npx cap add android" first.');
  process.exit(1);
}

// 1. Copy custom alarm_chime.wav to android/app/src/main/res/raw/
const rawDir = path.join(mainRes, 'raw');
fs.mkdirSync(rawDir, { recursive: true });
const soundSrc = path.join(__dirname, '..', 'assets', 'alarm_chime.wav');
const soundDest = path.join(rawDir, 'alarm_chime.wav');
if (fs.existsSync(soundSrc)) {
  fs.copyFileSync(soundSrc, soundDest);
  console.log('[OK] Copied alarm_chime.wav to Android res/raw/');
}

// 2. Monochrome status-bar notification icon (ic_stat_daypulse.xml)
const drawableDir = path.join(mainRes, 'drawable');
fs.mkdirSync(drawableDir, { recursive: true });
const vectorXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M12,2C6.5,2 2,6.5 2,12s4.5,10 10,10 10,-4.5 10,-10S17.5,2 12,2zM12,20c-4.41,0 -8,-3.59 -8,-8s3.59,-8 8,-8 8,3.59 8,8 -3.59,8 -8,8z"/>
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M12.5,7H11v6l5.2,3.2 0.8,-1.3 -4.5,-2.7z"/>
</vector>
`;
fs.writeFileSync(path.join(drawableDir, 'ic_stat_daypulse.xml'), vectorXml, 'utf8');
console.log('[OK] Created ic_stat_daypulse.xml');

// 3. Inject required Android permissions
let manifest = fs.readFileSync(manifestPath, 'utf8');
const requiredPermissions = [
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.SCHEDULE_EXACT_ALARM',
  'android.permission.USE_EXACT_ALARM',
  'android.permission.VIBRATE',
  'android.permission.WAKE_LOCK',
  'android.permission.RECEIVE_BOOT_COMPLETED'
];

const toInsert = requiredPermissions
  .filter((perm) => !manifest.includes(perm))
  .map((perm) => `    <uses-permission android:name="${perm}" />`)
  .join('\n');

if (toInsert) {
  manifest = manifest.replace('<application', `${toInsert}\n\n    <application`);
  fs.writeFileSync(manifestPath, manifest, 'utf8');
  console.log('[OK] Injected Android alarm, vibration & notification permissions');
}
