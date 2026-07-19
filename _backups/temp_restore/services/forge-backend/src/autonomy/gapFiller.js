'use strict';

const fs = require('fs');
const path = require('path');
const { getMissingCriticalFiles, getStaticContent } = require('./criticalFiles');
const { readPackageJson } = require('./depValidator');

/**
 * gapFiller.js
 * 
 * Crée les fichiers critiques manquants dans le projet forgé.
 * - Contenu statique pour les fichiers infra connus (middleware, cn, format...)
 * - Contenu AI-généré pour les fichiers métier (conversations, messages, websites...)
 */

/**
 * Écrit un fichier dans le projet, créant les répertoires au besoin.
 * @param {string} buildPath
 * @param {string} relativeFilePath - ex: 'lib/utils/cn.ts'
 * @param {string} content
 */
function writeFile(buildPath, relativeFilePath, content) {
  const fullPath = path.join(buildPath, relativeFilePath);
  const dir = path.dirname(fullPath);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(fullPath, content, { encoding: 'utf8' });
}

/**
 * Génère le contenu d'un fichier via AI.
 * @param {string} filePath - Chemin relatif du fichier à créer
 * @param {string} buildPath - Chemin du projet
 * @param {Object} context - Contexte supplémentaire (schema.ts, etc.)
 * @returns {Promise<string|null>}
 */
async function generateWithAI(filePath, buildPath, context) {
  // Try to import generateText from aiService
  let generateText;
  try {
    const aiService = require('../aiService');
    generateText = aiService.generateText;
  } catch (e) {
    return null;
  }

  // Build context from existing files
  const contextFiles = {};
  const contextPaths = [
    'convex/schema.ts',
    'convex/users.ts',
    'convex/tenants.ts',
    'package.json',
  ];

  for (const cp of contextPaths) {
    const fullPath = path.join(buildPath, cp);
    if (fs.existsSync(fullPath)) {
      try {
        contextFiles[cp] = fs.readFileSync(fullPath, 'utf8').slice(0, 3000);
      } catch (e) {
        // Skip
      }
    }
  }

  const contextStr = Object.entries(contextFiles)
    .map(([name, content]) => `// === ${name} ===\n${content}`)
    .join('\n\n');

  const prompt = `You are a senior TypeScript developer. Generate ONLY the file \`${filePath}\` — raw code, no explanation, no markdown code blocks.

PROJECT CONTEXT:
${contextStr}

TASK: Generate a complete, working TypeScript implementation of \`${filePath}\`.
- Follow the patterns from the existing files above
- Use the same conventions, table names, and types from schema.ts
- Include all necessary imports
- No placeholder comments like "// TODO" — real implementation only

Output only the raw TypeScript/JavaScript code for ${filePath}:`;

  try {
    const content = await generateText(prompt, 4000, 0.2);
    // Clean up any markdown wrappers the AI might add
    return content
      .replace(/^```(?:typescript|javascript|ts|js)?\n?/i, '')
      .replace(/\n?```$/i, '')
      .trim();
  } catch (e) {
    return null;
  }
}

/**
 * Remplit les fichiers critiques manquants.
 * @param {string} buildPath - Chemin absolu du projet
 * @param {string[]} missingFiles - Liste des fichiers à créer
 * @param {Object} auditResult - Résultat de l'audit (pour contexte)
 * @returns {Object} - Rapport
 */
async function fill(buildPath, missingFiles, auditResult = {}) {
  const report = {
    filled: [],
    filledByAI: [],
    failed: [],
    skipped: [],
  };

  let packageJson = {};
  try {
    packageJson = readPackageJson(buildPath);
  } catch (e) {
    // Continue without it
  }

  for (const filePath of missingFiles) {
    // Skip if file was created since audit ran
    const fullPath = path.join(buildPath, filePath);
    if (fs.existsSync(fullPath)) {
      report.skipped.push(filePath);
      continue;
    }

    try {
      // Try static content first
      const staticContent = getStaticContent(filePath, packageJson);
      
      if (staticContent) {
        writeFile(buildPath, filePath, staticContent);
        report.filled.push(filePath);
        continue;
      }

      // Fallback: AI generation for known convex patterns
      const needsAI = [
        'convex/conversations.ts',
        'convex/messages.ts',
        'convex/websites.ts',
        'convex/invitations.ts',
        'convex/memories.ts',
        'lib/realtime/subscriptions.ts',
        'lib/events/bus.ts',
        'lib/auth/permissions.ts',
      ].includes(filePath.replace(/\\/g, '/'));

      if (needsAI) {
        const aiContent = await generateWithAI(filePath, buildPath, auditResult);
        if (aiContent && aiContent.length > 100) {
          writeFile(buildPath, filePath, aiContent);
          report.filled.push(filePath);
          report.filledByAI.push(filePath);
        } else {
          report.failed.push({ file: filePath, reason: 'AI returned empty content' });
        }
      } else {
        report.failed.push({ file: filePath, reason: 'No static template and not in AI list' });
      }

    } catch (e) {
      report.failed.push({ file: filePath, reason: e.message });
    }
  }

  return report;
}

module.exports = { fill, writeFile, generateWithAI };
