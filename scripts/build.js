const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');

execFileSync(process.execPath, ['--check', path.join(root, 'index.js')], {
  stdio: 'inherit',
});

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });
fs.copyFileSync(path.join(root, 'index.js'), path.join(dist, 'index.js'));

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const sourceHash = crypto
  .createHash('sha256')
  .update(fs.readFileSync(path.join(root, 'index.js')))
  .digest('hex');

const info = {
  name: pkg.name,
  version: pkg.version,
  dependency: `express@${pkg.dependencies.express}`,
  node: process.version,
  sourceSha256: sourceHash,
};

fs.writeFileSync(
  path.join(dist, 'build-info.json'),
  `${JSON.stringify(info, null, 2)}\n`
);

console.log('Build selesai: dist/index.js dan dist/build-info.json');
console.log(JSON.stringify(info));
