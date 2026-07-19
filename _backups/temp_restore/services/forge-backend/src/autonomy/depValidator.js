'use strict';

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { removePhantoms, fixVersions, COMMONLY_MISSING } = require('./phantomPackages');

/**
 * depValidator.js
 * 
 * Lit, corrige et réinstalle les dépendances d'un projet forgé.
 * 1. Supprime les packages fantômes (inexistants sur npm)
 * 2. Corrige les versions invalides
 * 3. Détecte les packages manquants par scan d'imports
 * 4. Réécrit package.json proprement (UTF-8 sans BOM)
 * 5. Lance npm install --legacy-peer-deps
 */

/**
 * Lit et parse le package.json d'un projet.
 */
function readPackageJson(buildPath) {
  const pkgPath = path.join(buildPath, 'package.json');
  if (!fs.existsSync(pkgPath)) throw new Error(`package.json introuvable : ${pkgPath}`);
  const raw = fs.readFileSync(pkgPath, 'utf8').replace(/^\uFEFF/, ''); // strip BOM
  return JSON.parse(raw);
}

/**
 * Écrit le package.json proprement en UTF-8 via node écrit direct.
 * Évite les problèmes BOM/encoding de PowerShell Set-Content.
 */
function writePackageJson(buildPath, pkg) {
  const pkgPath = path.join(buildPath, 'package.json');
  const content = JSON.stringify(pkg, null, 2) + '\n';
  fs.writeFileSync(pkgPath, content, { encoding: 'utf8' });
}

/**
 * Scanne les fichiers source pour détecter les imports de packages non déclarés.
 * @returns {string[]} - Packages utilisés mais absents de package.json
 */
function detectMissingImports(buildPath, packageJson) {
  const allDeclared = new Set([
    ...Object.keys(packageJson.dependencies || {}),
    ...Object.keys(packageJson.devDependencies || {}),
  ]);

  const importedPackages = new Set();

  // Extensions à scanner
  const extensions = ['.ts', '.tsx', '.js', '.jsx'];
  
  function scanDir(dir) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name === 'node_modules' || entry.name === '.next' || entry.name === 'dist') continue;
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        scanDir(fullPath);
      } else if (extensions.includes(path.extname(entry.name))) {
        try {
          const content = fs.readFileSync(fullPath, 'utf8');
          // Match: from 'package', require('package'), from "package"
          const importRegex = /(?:import|require)\s*(?:\(['"](.*?)['"]\)|.*?from\s+['"](.*?)['"])/g;
          let match;
          while ((match = importRegex.exec(content)) !== null) {
            const pkg = match[1] || match[2];
            if (!pkg) continue;
            // Skip relative imports
            if (pkg.startsWith('.') || pkg.startsWith('/')) continue;
            // Extract package name (handle @scope/name and sub-paths)
            const pkgName = pkg.startsWith('@')
              ? pkg.split('/').slice(0, 2).join('/')
              : pkg.split('/')[0];
            if (pkgName && !pkgName.startsWith('node:')) {
              importedPackages.add(pkgName);
            }
          }
        } catch (e) {
          // Skip unreadable files
        }
      }
    }
  }

  // Scan src dirs
  for (const dir of ['app', 'src', 'lib', 'components', 'hooks', 'convex', 'pages']) {
    scanDir(path.join(buildPath, dir));
  }

  // Find missing declared
  const missing = [];
  for (const pkg of importedPackages) {
    if (!allDeclared.has(pkg)) {
      // Check if it's in COMMONLY_MISSING
      const knownVersion = COMMONLY_MISSING[pkg];
      if (knownVersion) {
        missing.push({ name: pkg, install: knownVersion });
      }
    }
  }

  return missing;
}

/**
 * Lance npm install dans un répertoire avec fallbacks.
 * @returns {{ success: boolean, output: string, packageManager: string }}
 */
function runInstall(buildPath) {
  // Determine package manager
  const hasPnpmLock = fs.existsSync(path.join(buildPath, 'pnpm-lock.yaml'));
  const hasYarnLock = fs.existsSync(path.join(buildPath, 'yarn.lock'));
  const hasBunLock = fs.existsSync(path.join(buildPath, 'bun.lockb'));

  const managers = [];
  if (hasPnpmLock) managers.push({ cmd: 'pnpm install', name: 'pnpm' });
  if (hasYarnLock) managers.push({ cmd: 'yarn install', name: 'yarn' });
  if (hasBunLock) managers.push({ cmd: 'bun install', name: 'bun' });
  managers.push({ cmd: 'npm install --legacy-peer-deps', name: 'npm' });

  let lastError = null;
  for (const { cmd, name } of managers) {
    try {
      const output = execSync(cmd, {
        cwd: buildPath,
        timeout: 180000, // 3 min
        encoding: 'utf8',
        stdio: 'pipe',
      });
      return { success: true, output, packageManager: name };
    } catch (e) {
      lastError = e;
      // Check for fatal errors (not just warnings)
      const errOutput = (e.stdout || '') + (e.stderr || '');
      if (errOutput.includes('E404') || errOutput.includes('ETARGET')) {
        // Retry with different approach won't help for missing packages
        continue;
      }
    }
  }

  return {
    success: false,
    output: lastError ? (lastError.stdout || '') + (lastError.stderr || '') : 'Unknown error',
    packageManager: 'npm',
  };
}

/**
 * Pipeline complet de validation et correction des dépendances.
 * @param {string} buildPath - Chemin absolu du projet
 * @returns {Object} - Rapport des corrections effectuées
 */
async function fix(buildPath) {
  const report = {
    phantomsRemoved: [],
    versionsFixed: [],
    packagesAdded: [],
    installSuccess: false,
    installOutput: '',
    packageManager: 'npm',
    errors: [],
  };

  try {
    let pkg = readPackageJson(buildPath);

    // Step 1: Remove phantoms from deps + devDeps
    const { cleaned: cleanedDeps, removed: removedDeps } = removePhantoms(pkg.dependencies || {});
    const { cleaned: cleanedDevDeps, removed: removedDevDeps } = removePhantoms(pkg.devDependencies || {});
    report.phantomsRemoved = [...removedDeps, ...removedDevDeps];
    pkg.dependencies = cleanedDeps;
    pkg.devDependencies = cleanedDevDeps;

    // Step 2: Fix bad versions
    const { corrected: correctedDeps, changes: depChanges } = fixVersions(pkg.dependencies);
    const { corrected: correctedDevDeps, changes: devDepChanges } = fixVersions(pkg.devDependencies);
    report.versionsFixed = [...depChanges, ...devDepChanges];
    pkg.dependencies = correctedDeps;
    pkg.devDependencies = correctedDevDeps;

    // Step 3: Detect missing imports
    const missingImports = detectMissingImports(buildPath, pkg);
    for (const { name, install } of missingImports) {
      // Parse version from install string like "stripe@^14.0.0"
      const version = install.split('@').slice(-1)[0];
      pkg.dependencies[name] = `^${version}`;
      report.packagesAdded.push(name);
    }

    // Step 4: Ensure eslint-config-next matches next version  
    if (pkg.dependencies?.next && pkg.devDependencies?.['eslint-config-next']) {
      const nextVersion = pkg.dependencies.next.replace(/[\^~]/, '');
      pkg.devDependencies['eslint-config-next'] = nextVersion;
    }

    // Step 5: Write corrected package.json
    writePackageJson(buildPath, pkg);

    // Step 6: npm install
    const installResult = runInstall(buildPath);
    report.installSuccess = installResult.success;
    report.installOutput = installResult.output;
    report.packageManager = installResult.packageManager;

  } catch (e) {
    report.errors.push(e.message);
  }

  return report;
}

module.exports = { fix, readPackageJson, writePackageJson, runInstall, detectMissingImports };
