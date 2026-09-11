const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const libDir = path.join(__dirname, '..', 'lib');

// Source extensions from the Expo/EAS Metro error in issue #375. That resolver
// tries `AppleButton` + these exts only — not AppleButton.ios.js / .android.js.
const expoWebSourceExts = [
  '.web.ts',
  '.ts',
  '.web.tsx',
  '.tsx',
  '.web.js',
  '.js',
  '.web.jsx',
  '.jsx',
  '.web.json',
  '.json',
  '.web.cjs',
  '.cjs',
  '.web.mjs',
  '.mjs',
  '.web.scss',
  '.scss',
  '.web.sass',
  '.sass',
  '.web.css',
  '.css',
];

function resolveWithExpoWebSourceExts(moduleName) {
  for (const ext of expoWebSourceExts) {
    const candidate = path.join(libDir, moduleName + ext);
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  const exact = path.join(libDir, moduleName);
  if (fs.existsSync(exact)) {
    return exact;
  }
  return null;
}

test('AppleButton resolves with Expo web Metro sourceExts (#375)', () => {
  const resolved = resolveWithExpoWebSourceExts('AppleButton');
  assert.ok(
    resolved,
    'Unable to resolve module ./AppleButton: none of the Expo web sourceExt candidates exist',
  );
  assert.equal(path.basename(resolved), 'AppleButton.js');
});

test('index.js still re-exports AppleButton from ./AppleButton', () => {
  const index = fs.readFileSync(path.join(libDir, 'index.js'), 'utf8');
  assert.match(index, /export \{ default as AppleButton \} from '\.\/AppleButton'/);
});
