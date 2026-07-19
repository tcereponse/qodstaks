const fs = require('fs');
const path = require('path');

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function writeFileIfMissing(filePath, content) {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, content, 'utf8');
  }
}

function fixRollupNativePackage(rootDir) {
  const targetDirs = [
    path.join(rootDir, 'node_modules', '.pnpm', 'rollup@4.57.1', 'node_modules', '@rollup', 'rollup-win32-x64-msvc'),
    path.join(rootDir, 'node_modules', '.pnpm', '@rollup+rollup-win32-x64-msvc@4.57.1', 'node_modules', '@rollup', 'rollup-win32-x64-msvc')
  ];

  let fixedAny = false;

  for (const targetDir of targetDirs) {
    if (!fs.existsSync(targetDir)) continue;

    const nativeBinPath = path.join(targetDir, 'rollup.win32-x64-msvc.node');
    if (!fs.existsSync(nativeBinPath)) continue;

    const packageJsonPath = path.join(targetDir, 'package.json');
    const indexJsPath = path.join(targetDir, 'index.js');

    writeFileIfMissing(
      packageJsonPath,
      JSON.stringify(
        {
          name: '@rollup/rollup-win32-x64-msvc',
          version: '4.57.1',
          main: 'index.js'
        },
        null,
        2
      )
    );

    writeFileIfMissing(indexJsPath, "module.exports = require('./rollup.win32-x64-msvc.node');\n");

    fixedAny = true;
  }

  if (fixedAny) {
    console.log('[fix-rollup-native] Rollup native package patched.');
  } else {
    console.log('[fix-rollup-native] No patch needed.');
  }
}

const workspaceRoot = path.resolve(__dirname, '..');
fixRollupNativePackage(workspaceRoot);
