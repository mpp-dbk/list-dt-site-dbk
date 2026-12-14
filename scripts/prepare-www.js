const fs = require('fs');
const path = require('path');

const root = __dirname + '/..';
const webDir = path.join(root, 'www');
const files = [
  'index.html',
  'backup-history.html',
  'backup-report.html',
  'manifest.webmanifest',
  'sw.js',
  'icon-192.png',
  'icon-512.png',
  'favicon-32.png',
  'apple-touch-icon.png'
];

fs.rmSync(webDir, { recursive: true, force: true });
fs.mkdirSync(webDir, { recursive: true });

for (const file of files) {
  const source = path.join(root, file);
  if (fs.existsSync(source)) {
    fs.copyFileSync(source, path.join(webDir, file));
  }
}

console.log('Prepared Capacitor web assets in www/');
