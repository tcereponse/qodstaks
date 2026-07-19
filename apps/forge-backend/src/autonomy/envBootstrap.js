'use strict';

const fs = require('fs');
const path = require('path');
const { generateEnvContent, extractReplaceMeVars } = require('./envTemplates');
const { readPackageJson } = require('./depValidator');

/**
 * envBootstrap.js
 * 
 * Génère .env.local complet depuis :
 * 1. .env.example existant (si présent)
 * 2. Templates par service détecté dans package.json
 * 3. Variables process.env.* détectées dans le code source
 */

/**
 * Scan le code source pour trouver toutes les variables d'env utilisées.
 * @param {string} buildPath
 * @returns {Set<string>}
 */
function detectUsedEnvVars(buildPath) {
  const used = new Set();
  const extensions = ['.ts', '.tsx', '.js', '.jsx'];

  function scanDir(dir) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (['node_modules', '.next', 'dist', '.git'].includes(entry.name)) continue;
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        scanDir(fullPath);
      } else if (extensions.includes(path.extname(entry.name))) {
        try {
          const content = fs.readFileSync(fullPath, 'utf8');
          // Match process.env.VAR_NAME and NEXT_PUBLIC_VAR
          const envRegex = /process\.env\.([A-Z_][A-Z0-9_]*)/g;
          let match;
          while ((match = envRegex.exec(content)) !== null) {
            used.add(match[1]);
          }
        } catch (e) {
          // Skip
        }
      }
    }
  }

  const dirs = ['app', 'src', 'lib', 'components', 'convex', 'hooks', 'pages', 'server'];
  for (const dir of dirs) {
    scanDir(path.join(buildPath, dir));
  }

  return used;
}

/**
 * Lit les variables déjà définies dans un fichier .env
 * @param {string} envPath
 * @returns {Set<string>} - Noms des variables déjà définies
 */
function readExistingEnvVars(envPath) {
  const defined = new Set();
  if (!fs.existsSync(envPath)) return defined;
  const content = fs.readFileSync(envPath, 'utf8');
  const lines = content.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx > 0) {
        defined.add(trimmed.slice(0, eqIdx).trim());
      }
    }
  }
  return defined;
}

/**
 * Génère le fichier .env.local pour un projet.
 * Ne crée pas si .env.local existe déjà avec des vraies valeurs (pas que des REPLACE_ME).
 * @param {string} buildPath - Chemin absolu du projet
 * @returns {Object} - Rapport de génération
 */
async function generate(buildPath) {
  const report = {
    created: false,
    skipped: false,
    skipReason: null,
    detectedServices: [],
    replaceMeVars: [],
    errors: [],
  };

  try {
    const envLocalPath = path.join(buildPath, '.env.local');
    
    // Check if .env.local already has real values (not just REPLACE_ME)
    if (fs.existsSync(envLocalPath)) {
      const existing = fs.readFileSync(envLocalPath, 'utf8');
      const hasRealValues = existing
        .split('\n')
        .some(line => {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith('#')) return false;
          const eqIdx = trimmed.indexOf('=');
          if (eqIdx < 0) return false;
          const value = trimmed.slice(eqIdx + 1).trim();
          return value.length > 0 && !value.includes('REPLACE_ME') && value !== '';
        });

      if (hasRealValues) {
        report.skipped = true;
        report.skipReason = '.env.local existe déjà avec des valeurs réelles';
        return report;
      }
    }

    // Read package.json for service detection
    let packageJson;
    try {
      packageJson = readPackageJson(buildPath);
    } catch (e) {
      packageJson = {};
    }

    // Detect used env vars in source code
    const usedVars = detectUsedEnvVars(buildPath);

    // Generate content from templates
    const { content, detectedServices } = generateEnvContent(packageJson);
    report.detectedServices = detectedServices;

    // Append any used vars not already in generated content
    let finalContent = content;
    const alreadyInContent = new Set(
      content.match(/^([A-Z_][A-Z0-9_]*)=/gm)?.map(m => m.replace('=', '')) || []
    );

    const extraVars = [];
    for (const varName of usedVars) {
      if (!alreadyInContent.has(varName)) {
        extraVars.push(`${varName}=REPLACE_ME`);
      }
    }

    if (extraVars.length > 0) {
      finalContent += `\n# ─── Variables détectées dans le code ──────────────────────────────\n`;
      finalContent += extraVars.join('\n') + '\n';
    }

    // Write .env.local
    fs.writeFileSync(envLocalPath, finalContent, { encoding: 'utf8' });
    report.created = true;
    report.replaceMeVars = extractReplaceMeVars(finalContent);

  } catch (e) {
    report.errors.push(e.message);
  }

  return report;
}

/**
 * Retourne la liste des variables REPLACE_ME qui bloquent le lancement.
 * @param {string} buildPath
 * @returns {string[]}
 */
function getBlockingVars(buildPath) {
  const envLocalPath = path.join(buildPath, '.env.local');
  if (!fs.existsSync(envLocalPath)) return ['⚠️  .env.local ABSENT'];
  
  const content = fs.readFileSync(envLocalPath, 'utf8');
  const blocking = [];
  
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#') && trimmed.includes('REPLACE_ME')) {
      const varName = trimmed.split('=')[0];
      blocking.push(varName);
    }
  }
  
  return blocking;
}

module.exports = { generate, getBlockingVars, detectUsedEnvVars };
