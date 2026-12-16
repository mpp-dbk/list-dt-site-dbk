const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const icon = path.join(root, 'icon-512.png');
const resources = path.join(root, 'android/app/src/main/res');
const densities = ['mipmap-mdpi', 'mipmap-hdpi', 'mipmap-xhdpi', 'mipmap-xxhdpi', 'mipmap-xxxhdpi'];

if (!fs.existsSync(resources)) {
  throw new Error('Android resources not found. Run "npx cap add android" first.');
}

for (const density of densities) {
  const directory = path.join(resources, density);
  if (!fs.existsSync(directory)) {
    throw new Error(`Android launcher icon directory not found: ${directory}`);
  }
  for (const name of ['ic_launcher.png', 'ic_launcher_round.png']) {
    fs.copyFileSync(icon, path.join(directory, name));
  }
}

const adaptiveIcons = path.join(resources, 'mipmap-anydpi-v26');
for (const name of ['ic_launcher.xml', 'ic_launcher_round.xml']) {
  const file = path.join(adaptiveIcons, name);
  if (fs.existsSync(file)) fs.unlinkSync(file);
}
