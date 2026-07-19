'use strict';

const fs = require('fs');
const path = require('path');
const { getMissingCriticalFiles, getStaticContent } = require('./criticalFiles');
const { readPackageJson } = require('./depValidator');

/**
 * auditEngine.js
 * 
 * Compare les specs (documentation forge) avec le projet construit (staks-build).
 * Produit un auditResult JSON structuré utilisé par le reste du pipeline.
 */

/**
 * Parse le contenu markdown pour extraire les chemins de fichiers.
 * Cherche les patterns : `path/to/file.ts`, - `path/to/file.ts`, - [ ] path/to/file.ts
 */
function extractFilesFromMarkdown(content) {
  const files = new Set();

  // Pattern 1: backtick inline code containing file paths
  const backtickPattern = /`([^`]+\.[a-z]{2,5})`/g;
  let match;
  while ((match = backtickPattern.exec(content)) !== null) {
    const p = match[1].trim();
    if (isFilePath(p)) files.add(normalizeFilePath(p));
  }

  // Pattern 2: - `path/file.ts` or - [ ] `path/file.ts`
  const listPattern = /^[-*]\s+(?:\[[ x]\]\s+)?`?([a-z/@][^\s`\n]+\.[a-z]{2,5})`?/gm;
  while ((match = listPattern.exec(content)) !== null) {
    const p = match[1].trim().replace(/[`"']/g, '');
    if (isFilePath(p)) files.add(normalizeFilePath(p));
  }

  return Array.from(files);
}

function isFilePath(s) {
  if (!s) return false;
  if (s.includes(' ') || s.includes('\n')) return false;
  if (!/\.[a-z]{2,5}$/i.test(s)) return false;
  if (s.startsWith('http') || s.startsWith('npm') || s.startsWith('//') || s.startsWith('data:')) return false;
  return true;
}

function normalizeFilePath(p) {
  return p.replace(/\\/g, '/').replace(/^[./]/, '');
}

/**
 * Parse index.html and extract all local file references (script src, link href).
 * Returns an array of relative file paths.
 */
function extractHtmlReferences(htmlContent) {
  const refs = new Set();
  // Match <script src="..."> and <link href="...">
  const patterns = [
    /<script[^>]+src=["']([^"']+)["']/gi,
    /<link[^>]+href=["']([^"']+)["']/gi,
  ];
  for (const rx of patterns) {
    let m;
    while ((m = rx.exec(htmlContent)) !== null) {
      const ref = m[1].trim();
      if (isFilePath(ref)) refs.add(normalizeFilePath(ref));
    }
  }
  return Array.from(refs);
}

/**
 * Scan récursif d'un répertoire → liste de chemins relatifs
 */
function scanDirectory(rootDir, currentDir, results = []) {
  if (!fs.existsSync(currentDir)) return results;
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);
    if (['node_modules', '.next', 'dist', '.git', '.turbo', 'coverage'].includes(entry.name)) continue;

    if (entry.isDirectory()) {
      scanDirectory(rootDir, fullPath, results);
    } else {
      const rel = path.relative(rootDir, fullPath).replace(/\\/g, '/');
      results.push(rel);
    }
  }

  return results;
}

/**
 * Détecte le stack depuis le package.json
 */
function detectStack(packageJson) {
  const deps = { ...(packageJson.dependencies || {}), ...(packageJson.devDependencies || {}) };

  if (deps['convex'] && deps['next']) return 'nextjs+convex';
  if (deps['@nestjs/core']) return 'turborepo-nest';
  if (deps['fastapi'] || deps['uvicorn']) return 'turborepo-python';
  if (deps['expo']) return 'expostack';
  if (deps['next']) return 'nextjs';
  if (deps['vite'] && deps['react']) return 'react-vite';
  if (deps['electron']) return 'electron';

  return 'unknown';
}

/**
 * Calcule le overlap entre fichiers attendus et fichiers existants.
 */
function computeOverlap(expected, actual) {
  const actualSet = new Set(actual.map(f => f.toLowerCase()));
  const actualRelPaths = actual.map(f => f.toLowerCase());

  const built = [];
  const missing = [];
  const misplaced = [];

  for (const exp of expected) {
    const expLower = exp.toLowerCase();
    const expFileName = path.basename(expLower);

    // Strict exact path match
    const hasExact = actualSet.has(expLower);

    // Misplaced match (filename matches but path doesn't)
    const misplacedPaths = actual.filter(a => {
      const aLower = a.toLowerCase();
      return aLower !== expLower && path.basename(aLower) === expFileName;
    });

    if (hasExact) {
      built.push(exp);
    } else if (misplacedPaths.length > 0) {
      missing.push(exp);
      misplaced.push({
        expected: exp,
        foundAt: misplacedPaths
      });
    } else {
      missing.push(exp);
    }
  }

  return { built, missing, misplaced };
}

/**
 * Point d'entrée principal de l'audit.
 * @param {string} specsPath - Dossier forge specs (ex: services/forge-backend/projects/xxx)
 * @param {string} buildPath - Dossier projet construit (ex: staks-build/xxx)
 * @returns {Object} auditResult
 */
async function run(specsPath, buildPath) {
  const result = {
    projectName: path.basename(buildPath),
    specsPath,
    buildPath,
    stack: 'unknown',
    timestamp: new Date().toISOString(),
    completionPercent: 0,
    totalExpected: 0,
    totalBuilt: 0,
    criticalMissing: [],
    misplacedFiles: [],
    phases: [],
    packageJsonIssues: {},
    hasEnvExample: false,
    hasEnvLocal: false,
    errors: [],
  };

  try {
    // 1. Read package.json
    let packageJson = {};
    try {
      packageJson = readPackageJson(buildPath);
      result.stack = detectStack(packageJson);
    } catch (e) {
      result.errors.push(`package.json: ${e.message}`);
    }

    // 2. Scan actual built files
    const actualFiles = scanDirectory(buildPath, buildPath);
    result.totalBuilt = actualFiles.length;

    // 3. Read IMPLEMENTATION_PLAN.md from specs
    const implPath = path.join(specsPath, 'specs', 'IMPLEMENTATION_PLAN.md');
    const implAlt = path.join(specsPath, 'implementation_plan.md');
    const implFile = fs.existsSync(implPath) ? implPath : (fs.existsSync(implAlt) ? implAlt : null);

    if (implFile) {
      const implContent = fs.readFileSync(implFile, 'utf8');

      // Parse by sections (## Phase N or ### N.x)
      const sections = implContent.split(/^#{2,3}\s+/m).filter(Boolean);

      for (const section of sections) {
        const lines = section.split('\n');
        const title = lines[0]?.trim() || 'Unknown';
        if (!title.match(/phase|foundation|schema|auth|widget|ai|dashboard|audio|notif|billing|job|mobile|admin|test/i)) {
          continue;
        }

        const expectedFiles = extractFilesFromMarkdown(section);
        if (expectedFiles.length === 0) continue;

        const { built, missing, misplaced } = computeOverlap(expectedFiles, actualFiles);

        result.phases.push({
          phase: title.slice(0, 60),
          expected: expectedFiles,
          built,
          missing,
          misplaced,
          status: missing.length === 0 ? 'complete' :
            built.length === 0 ? 'missing' : 'partial',
        });

        if (misplaced.length > 0) {
          result.misplacedFiles.push(...misplaced);
        }

        result.totalExpected += expectedFiles.length;
      }
    } else {
      result.errors.push('IMPLEMENTATION_PLAN.md non trouvé dans specs/');
    }

    // 4. Read nuclear_manifest.json if available
    const manifestPath = path.join(specsPath, 'nuclear_manifest.json');
    if (fs.existsSync(manifestPath)) {
      try {
        const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
        // Cross-reference with phases
      } catch (e) {
        result.errors.push(`nuclear_manifest.json: ${e.message}`);
      }
    }

    // 5. Detect critical missing files
    result.criticalMissing = getMissingCriticalFiles(packageJson, actualFiles);

    // 6. Package.json audit
    const { removePhantoms, fixVersions } = require('./phantomPackages');
    const { removed } = removePhantoms(packageJson.dependencies || {});
    const { removed: removedDev } = removePhantoms(packageJson.devDependencies || {});
    const { changes } = fixVersions(packageJson.dependencies || {});

    result.packageJsonIssues = {
      phantomPackages: [...removed, ...removedDev],
      badVersions: changes,
    };

    // 7. Env check
    result.hasEnvExample = fs.existsSync(path.join(buildPath, '.env.example'));
    result.hasEnvLocal = fs.existsSync(path.join(buildPath, '.env.local'));

    // 8b. HTML Reference Integrity Check (vanilla-web guard)
    // Parses index.html and verifies all local <script src> and <link href> targets exist.
    const htmlIndexPath = path.join(buildPath, 'index.html');
    if (fs.existsSync(htmlIndexPath)) {
      try {
        const htmlContent = fs.readFileSync(htmlIndexPath, 'utf8');
        const htmlRefs = extractHtmlReferences(htmlContent);
        const actualSet = new Set(actualFiles.map(f => f.toLowerCase()));
        for (const ref of htmlRefs) {
          const exists = actualSet.has(ref.toLowerCase()) ||
            actualFiles.some(a => a.toLowerCase().endsWith('/' + ref.toLowerCase()));
          if (!exists) {
            if (!result.criticalMissing.includes(ref)) {
              result.criticalMissing.push(ref);
            }
            result.errors.push(`index.html references missing file: ${ref}`);
          }
        }
        if (htmlRefs.length > 0) {
          const missingCount = result.errors.filter(e => e.startsWith('index.html references')).length;
          if (missingCount > 0) {
            result.errors.push(`[HTML Check] ${missingCount}/${htmlRefs.length} referenced files are missing from disk.`);
          }
        }
      } catch (e) {
        result.errors.push(`HTML reference check failed: ${e.message}`);
      }
    }

    // 9. Compute completion percentage
    const allMissing = result.phases.flatMap(p => p.missing);
    const allExpected = result.phases.flatMap(p => p.expected);
    if (allExpected.length > 0) {
      const builtCount = allExpected.length - allMissing.length;
      result.completionPercent = Math.round((builtCount / allExpected.length) * 100);
    } else {
      // Fallback: compare totalBuilt to a reference
      result.completionPercent = Math.min(100, Math.round((result.totalBuilt / 70) * 100));
    }

  } catch (e) {
    result.errors.push(`Audit error: ${e.message}`);
  }

  return result;
}

/**
 * Génère un résumé markdown du résultat d'audit.
 */
function formatAuditSummary(auditResult) {
  const lines = [
    `## Audit — ${auditResult.projectName}`,
    `**Stack :** ${auditResult.stack}  `,
    `**Complétion :** ${auditResult.completionPercent}% (${auditResult.totalBuilt} fichiers construits)  `,
    `**Fichiers critiques manquants :** ${auditResult.criticalMissing.length}  `,
    `**Packages fantômes :** ${auditResult.packageJsonIssues.phantomPackages?.length ?? 0}  `,
    '',
  ];

  if (auditResult.criticalMissing.length > 0) {
    lines.push('**Critiques à créer :**');
    for (const f of auditResult.criticalMissing) {
      lines.push(`- \`${f}\``);
    }
    lines.push('');
  }

  return lines.join('\n');
}

module.exports = { run, formatAuditSummary, scanDirectory, extractFilesFromMarkdown };
