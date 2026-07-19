'use strict';

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

/**
 * launchValidator.js
 * 
 * Vérifie que le projet est prêt à lancer sans le démarrer réellement.
 * - TypeScript check (tsc --noEmit)
 * - Variables d'env manquantes
 * - Commande de lancement détectée
 */

/**
 * Lance tsc --noEmit pour détecter les erreurs TypeScript.
 * @param {string} buildPath
 * @returns {{ errorCount: number, errors: string[], rawOutput: string }}
 */
function runTscCheck(buildPath) {
  const tsconfigPath = path.join(buildPath, 'tsconfig.json');
  if (!fs.existsSync(tsconfigPath)) {
    return { errorCount: 0, errors: [], rawOutput: 'No tsconfig.json found — skipping TS check' };
  }

  try {
    const output = execSync('npx tsc --noEmit --skipLibCheck 2>&1 || true', {
      cwd: buildPath,
      timeout: 60000,
      encoding: 'utf8',
      shell: true,
    });

    const lines = output.split('\n').filter(l => l.includes('error TS'));
    const errorCount = lines.length;

    return {
      errorCount,
      errors: lines.slice(0, 15), // top 15 errors
      rawOutput: output.slice(0, 2000),
    };
  } catch (e) {
    return {
      errorCount: -1,
      errors: [e.message],
      rawOutput: e.stdout || e.message,
    };
  }
}

/**
 * Détecte les variables d'env utilisées dans le code mais absentes du .env.local.
 * @param {string} buildPath
 * @returns {string[]} - Variables manquantes
 */
function detectMissingEnvVars(buildPath) {
  // Find all process.env.* references in source
  const usedVars = new Set();
  const extensions = ['.ts', '.tsx', '.js', '.jsx'];

  function scan(dir) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (['node_modules', '.next', 'dist', '.git'].includes(entry.name)) continue;
      const fp = path.join(dir, entry.name);
      if (entry.isDirectory()) { scan(fp); continue; }
      if (!extensions.includes(path.extname(entry.name))) continue;
      try {
        const content = fs.readFileSync(fp, 'utf8');
        const re = /process\.env\.([A-Z_][A-Z0-9_]*)/g;
        let m;
        while ((m = re.exec(content)) !== null) usedVars.add(m[1]);
      } catch (e) { /* skip */ }
    }
  }

  for (const dir of ['app', 'src', 'lib', 'convex', 'components', 'server']) {
    scan(path.join(buildPath, dir));
  }

  // Read current .env.local
  const definedVars = new Set();
  const envPath = path.join(buildPath, '.env.local');
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
      const t = line.trim();
      if (!t || t.startsWith('#')) continue;
      const eqIdx = t.indexOf('=');
      if (eqIdx > 0) definedVars.add(t.slice(0, eqIdx));
    }
  }

  const missing = [];
  for (const v of usedVars) {
    if (!definedVars.has(v)) missing.push(v);
  }

  return missing;
}

/**
 * Détecte la commande de lancement optimale pour le projet.
 * @param {string} buildPath
 * @returns {string}
 */
function detectLaunchCommand(buildPath) {
  try {
    const pkgPath = path.join(buildPath, 'package.json');
    if (!fs.existsSync(pkgPath)) return 'npm run dev';
    
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8').replace(/^\uFEFF/, ''));
    const scripts = pkg.scripts || {};
    
    // Prefer 'dev' script
    if (scripts.dev) {
      const hasPnpm = fs.existsSync(path.join(buildPath, 'pnpm-lock.yaml'));
      const hasBun = fs.existsSync(path.join(buildPath, 'bun.lockb'));
      const manager = hasPnpm ? 'pnpm' : hasBun ? 'bun' : 'npm';
      return `${manager} run dev`;
    }
    
    // Fallback
    if (scripts.start) return 'npm run start';
    if (scripts.serve) return 'npm run serve';
    
    return 'npm run dev';
  } catch (e) {
    return 'npm run dev';
  }
}

/**
 * Vérifie si Convex est requis et donne la commande additionnelle.
 * @param {string} buildPath
 * @returns {string|null}
 */
function getAdditionalCommands(buildPath) {
  try {
    const pkg = JSON.parse(
      fs.readFileSync(path.join(buildPath, 'package.json'), 'utf8').replace(/^\uFEFF/, '')
    );
    const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
    
    const commands = [];
    if (deps['convex']) commands.push('npx convex dev  # (terminal séparé)');
    
    return commands.length > 0 ? commands.join('\n') : null;
  } catch (e) {
    return null;
  }
}

/**
 * Validation complète pre-launch.
 * @param {string} buildPath
 * @returns {Object}
 */
async function check(buildPath) {
  const report = {
    tsErrors: 0,
    tsErrorDetails: [],
    missingEnvVars: [],
    launchCommand: 'npm run dev',
    additionalCommands: null,
    readyToLaunch: false,
    errors: [],
  };

  try {
    // TypeScript check (only if node_modules exists)
    const hasNodeModules = fs.existsSync(path.join(buildPath, 'node_modules'));
    if (hasNodeModules) {
      const tsResult = runTscCheck(buildPath);
      report.tsErrors = tsResult.errorCount;
      report.tsErrorDetails = tsResult.errors;
    } else {
      report.errors.push('node_modules absent — lancer npm install d\'abord');
    }

    // Env vars check
    report.missingEnvVars = detectMissingEnvVars(buildPath);

    // Launch command
    report.launchCommand = detectLaunchCommand(buildPath);
    report.additionalCommands = getAdditionalCommands(buildPath);

    // Ready to launch?
    const blockingEnvVars = report.missingEnvVars.filter(v =>
      // Only block on API keys, not optional vars
      v.includes('KEY') || v.includes('SECRET') || v.includes('URL') || v.includes('TOKEN')
    );
    
    report.readyToLaunch = (
      report.tsErrors < 30 &&
      blockingEnvVars.length === 0 &&
      hasNodeModules
    );

  } catch (e) {
    report.errors.push(e.message);
  }

  return report;
}

module.exports = { check, runTscCheck, detectMissingEnvVars, detectLaunchCommand };
