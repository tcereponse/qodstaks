'use strict';

const fs = require('fs');
const path = require('path');

const auditEngine = require('./auditEngine');
const gapFiller = require('./gapFiller');
const depValidator = require('./depValidator');
const envBootstrap = require('./envBootstrap');
const launchValidator = require('./launchValidator');
const hooks = require('./hooks');
require('./retrofit'); // Register retrofit hooks
require('./selfRepair'); // Register self-repair hooks
require('./sopArchiver'); // Register SOP archive hook

/**
 * tigerOrchestrator.js
 * 
 * Chef d'orchestre du Post-Forge Autonomy Pipeline.
 * 
 * Séquence :
 *   1. AUDIT      — compare specs vs staks-build
 *   2. GAP_FILL   — crée les fichiers critiques manquants
 *   3. DEP_FIX    — corrige package.json + install
 *   4. ENV_BOOT   — génère .env.local
 *   5. VALIDATE   — tsc + env vars check
 *   6. REPORT     — écrit AUTONOMY_REPORT.md
 * 
 * Chaque phase émet des events SSE via sseStream (res.write).
 * Une phase en erreur n'arrête pas le pipeline.
 */

// ──────────────────────────────────────────────────────────
// SSE helpers
// ──────────────────────────────────────────────────────────

/**
 * Envoie un event SSE vers le frontend.
 * @param {import('http').ServerResponse} sseStream
 * @param {string} phase      - ex: 'audit', 'gap_fill', etc.
 * @param {'running'|'done'|'error'|'skip'} status
 * @param {object} data       - payload JSON libre
 */
function sendEvent(sseStream, phase, status, data = {}) {
  if (!sseStream || typeof sseStream.write !== 'function') return;
  try {
    const payload = JSON.stringify({
      type: 'autonomy',
      phase,
      status,
      ts: Date.now(),
      ...data,
    });
    sseStream.write(`data: ${payload}\n\n`);
  } catch (e) {
    /* stream may be closed */
  }
}

/**
 * Log simple envoyé comme 'log' SSE (compatible avec le frontend existant).
 */
function sendLog(sseStream, message) {
  if (!sseStream || typeof sseStream.write !== 'function') return;
  try {
    sseStream.write(`data: ${JSON.stringify({ type: 'log', message })}\n\n`);
  } catch (e) { /* ignore */ }
}

// ──────────────────────────────────────────────────────────
// Report builder
// ──────────────────────────────────────────────────────────

/** @param {{ name: string, specsPath: string, buildPath: string, phases: object }} ctx */
function buildReport(ctx) {
  const lines = [];
  const now = new Date().toLocaleString('fr-FR');

  lines.push(`# AUTONOMY_REPORT — ${ctx.name}`);
  lines.push(`> Généré le ${now} par Tiger Orchestrator\n`);
  lines.push('---\n');

  // ── AUDIT ──────────────────────────────────────────────
  const audit = ctx.phases.audit;
  if (audit?.result) {
    const r = audit.result;
    lines.push('## 1. Audit');
    lines.push(`- Stack détectée : **${r.stack || 'inconnu'}**`);
    lines.push(`- Fichiers attendus : ${r.audit?.expectedFiles || 0}`);
    lines.push(`- Fichiers construits : ${r.audit?.actualFiles || 0}`);
    lines.push(`- Complétion : **${r.audit?.completionPercent || 0}%**`);
    if (r.audit?.missingFiles?.length) {
      lines.push('\n**Fichiers manquants détectés :**');
      r.audit.missingFiles.forEach(f => lines.push(`  - \`${f}\``));
    }
    lines.push('');
  }

  // ── GAP FILL ──────────────────────────────────────────
  const gap = ctx.phases.gap;
  if (gap?.result) {
    const r = gap.result;
    lines.push('## 2. Gap Fill');
    if (r.filled?.length) lines.push(`- ✅ Fichiers créés (templates) : ${r.filled.join(', ')}`);
    if (r.filledByAI?.length) lines.push(`- 🤖 Fichiers créés (IA) : ${r.filledByAI.join(', ')}`);
    if (r.skipped?.length) lines.push(`- ⏭️ Ignorés (déjà présents) : ${r.skipped.join(', ')}`);
    if (r.failed?.length) lines.push(`- ❌ Échecs : ${r.failed.join(', ')}`);
    lines.push('');
  }

  // ── DEP FIX ─────────────────────────────────────────────
  const dep = ctx.phases.dep;
  if (dep?.result) {
    const r = dep.result;
    lines.push('## 3. Dépendances');
    if (r.phantomsRemoved?.length) lines.push(`- 🗑️ Paquets fantômes supprimés : \`${r.phantomsRemoved.join('`, `')}\``);
    if (r.versionsFixed?.length) lines.push(`- 🔧 Versions corrigées : ${r.versionsFixed.map(v => `\`${v.package}\` ${v.from} → ${v.to}`).join(', ')}`);
    if (r.packagesAdded?.length) lines.push(`- ➕ Paquets ajoutés : \`${r.packagesAdded.join('`, `')}\``);
    lines.push(`- Installation : ${r.installSuccess ? '✅ Succès' : '❌ Échec'} (${r.packageManager || 'npm'})`);
    lines.push('');
  }

  // ── ENV BOOTSTRAP ────────────────────────────────────────
  const env = ctx.phases.env;
  if (env?.result) {
    const r = env.result;
    lines.push('## 4. Variables d\'environnement');
    if (r.skipped) {
      lines.push('- ⏭️ .env.local existant avec vraies valeurs — ignoré');
    } else {
      lines.push(`- 📝 .env.local généré`);
      if (r.detectedServices?.length) lines.push(`- Services détectés : ${r.detectedServices.join(', ')}`);
      if (r.codeVarsAdded?.length) lines.push(`- Vars depuis le code : \`${r.codeVarsAdded.join('`, `')}\``);
      if (r.totalVars) lines.push(`- Total variables : ${r.totalVars}`);
    }
    lines.push('');
  }

  // ── VALIDATION ────────────────────────────────────────────
  const val = ctx.phases.validate;
  if (val?.result) {
    const r = val.result;
    lines.push('## 5. Validation');
    lines.push(`- TypeScript : **${r.tsErrors} erreur(s)**`);
    if (r.tsErrors > 0 && r.tsErrorDetails?.length) {
      lines.push('  <details><summary>Voir erreurs TS</summary>');
      r.tsErrorDetails.slice(0, 10).forEach(e => lines.push(`  \`${e}\``));
      lines.push('  </details>');
    }
    if (r.missingEnvVars?.length) {
      lines.push(`- ⚠️ Variables manquantes dans .env.local : \`${r.missingEnvVars.join('`, `')}\``);
    }
    lines.push(`- Prêt à lancer : **${r.readyToLaunch ? '✅ OUI' : '⚠️ NON'}**`);
    if (r.launchCommand) lines.push(`\n\`\`\`bash\n${r.launchCommand}\n\`\`\``);
    if (r.additionalCommands) lines.push(`\`\`\`bash\n${r.additionalCommands}\n\`\`\``);
    lines.push('');
  }

  // ── SUMMARY ──────────────────────────────────────────────
  lines.push('---\n## Résumé\n');
  const allStatuses = Object.entries(ctx.phases).map(([k, v]) => {
    const icon = v.status === 'done' ? '✅' : v.status === 'error' ? '❌' : '⏭️';
    return `| ${k.padEnd(12)} | ${icon} ${v.status} |`;
  });
  lines.push('| Phase        | Statut |');
  lines.push('|---|---|');
  lines.push(allStatuses.join('\n'));
  lines.push('');
  lines.push('> Pipeline terminé. Configurez les valeurs `REPLACE_ME` dans `.env.local` puis lancez le projet.');

  return lines.join('\n');
}

// ──────────────────────────────────────────────────────────
// Main Pipeline
// ──────────────────────────────────────────────────────────

/**
 * Lance le pipeline d'autonomie complet.
 * 
 * @param {string} projectName      - nom du projet (ex: "saas-convex")
 * @param {string} specsPath        - chemin absolu vers le dossier specs du projet
 * @param {string} buildPath        - chemin absolu vers staks-build/{projectName}
 * @param {import('http').ServerResponse} sseStream  - réponse SSE (res)
 * @returns {Promise<object>}       - résumé du rapport
 */
async function runAutonomyPipeline(projectName, specsPath, buildPath, sseStream) {
  sendLog(sseStream, `[AUTONOMY] Pipeline démarré pour "${projectName}"`);
  sendLog(sseStream, `[AUTONOMY] Build path: ${buildPath}`);

  const ctx = {
    name: projectName,
    specsPath,
    buildPath,
    sseStream,
    phases: {},
  };

  // Guard: build path must exist
  if (!fs.existsSync(buildPath)) {
    sendLog(sseStream, `[AUTONOMY] ⚠️  buildPath introuvable: ${buildPath} — pipeline annulé`);
    return { skipped: true, reason: 'buildPath not found' };
  }

  // ────────────────────────────────────────────────────────
  // PHASE 1 — AUDIT
  // ────────────────────────────────────────────────────────
  await hooks.trigger('BeforeAudit', ctx);
  sendEvent(sseStream, 'audit', 'running', { message: 'Comparaison specs vs build...' });
  sendLog(sseStream, '[AUTONOMY] Phase 1/5 — Audit...');
  let auditResult = null;
  try {
    auditResult = await auditEngine.run(specsPath, buildPath);
    ctx.phases.audit = { status: 'done', result: auditResult };
    sendEvent(sseStream, 'audit', 'done', {
      completionPercent: auditResult.audit?.completionPercent || 0,
      missingCount: auditResult.audit?.missingFiles?.length || 0,
      stack: auditResult.stack,
    });
    sendLog(sseStream, `[AUTONOMY] Audit: ${auditResult.audit?.completionPercent || 0}% complet — ${auditResult.audit?.missingFiles?.length || 0} fichiers manquants`);
    await hooks.trigger('AfterAudit', ctx);
  } catch (e) {
    ctx.phases.audit = { status: 'error', error: e.message };
    sendEvent(sseStream, 'audit', 'error', { error: e.message });
    sendLog(sseStream, `[AUTONOMY] ❌ Audit erreur: ${e.message}`);
  }

  // ────────────────────────────────────────────────────────
  // PHASE 2 — GAP FILL
  // ────────────────────────────────────────────────────────
  await hooks.trigger('BeforeGapFill', ctx);
  sendEvent(sseStream, 'gap_fill', 'running', { message: 'Création fichiers critiques manquants...' });
  sendLog(sseStream, '[AUTONOMY] Phase 2/5 — Gap Fill...');
  try {
    const missingFiles = auditResult?.audit?.missingFiles || [];
    const criticalMissing = auditResult?.criticalMissing || [];
    const allMissing = [...new Set([...criticalMissing, ...missingFiles])];

    const gapResult = await gapFiller.fill(buildPath, allMissing, auditResult);
    ctx.phases.gap = { status: 'done', result: gapResult };
    sendEvent(sseStream, 'gap_fill', 'done', {
      filled: gapResult.filled,
      filledByAI: gapResult.filledByAI,
      failed: gapResult.failed,
    });
    sendLog(sseStream, `[AUTONOMY] Gap Fill: ${gapResult.filled.length + gapResult.filledByAI.length} fichiers créés, ${gapResult.failed.length} échecs`);
    await hooks.trigger('AfterGapFill', ctx);
  } catch (e) {
    ctx.phases.gap = { status: 'error', error: e.message };
    sendEvent(sseStream, 'gap_fill', 'error', { error: e.message });
    sendLog(sseStream, `[AUTONOMY] ❌ Gap Fill erreur: ${e.message}`);
  }

  // ────────────────────────────────────────────────────────
  // PHASE 3 — DEP VALIDATOR
  // ────────────────────────────────────────────────────────
  await hooks.trigger('BeforeDepFix', ctx);
  sendEvent(sseStream, 'dep_fix', 'running', { message: 'Correction package.json + installation...' });
  sendLog(sseStream, '[AUTONOMY] Phase 3/5 — Dep Validator...');
  try {
    const depResult = await depValidator.fix(buildPath);
    ctx.phases.dep = { status: 'done', result: depResult };
    sendEvent(sseStream, 'dep_fix', 'done', {
      phantomsRemoved: depResult.phantomsRemoved,
      versionsFixed: depResult.versionsFixed?.length || 0,
      installSuccess: depResult.installSuccess,
      packageManager: depResult.packageManager,
    });
    const installLabel = depResult.installSuccess ? '✅' : '❌';
    sendLog(sseStream, `[AUTONOMY] Deps: ${depResult.phantomsRemoved?.length || 0} fantômes retirés, install ${installLabel} (${depResult.packageManager})`);
    await hooks.trigger('AfterDepFix', ctx);
  } catch (e) {
    ctx.phases.dep = { status: 'error', error: e.message };
    sendEvent(sseStream, 'dep_fix', 'error', { error: e.message });
    sendLog(sseStream, `[AUTONOMY] ❌ Dep Fix erreur: ${e.message}`);
  }

  // ────────────────────────────────────────────────────────
  // PHASE 4 — ENV BOOTSTRAP
  // ────────────────────────────────────────────────────────
  await hooks.trigger('BeforeEnvBoot', ctx);
  sendEvent(sseStream, 'env_boot', 'running', { message: 'Génération .env.local...' });
  sendLog(sseStream, '[AUTONOMY] Phase 4/5 — Env Bootstrap...');
  try {
    const envResult = await envBootstrap.generate(buildPath);
    ctx.phases.env = { status: 'done', result: envResult };
    sendEvent(sseStream, 'env_boot', 'done', {
      skipped: envResult.skipped,
      detectedServices: envResult.detectedServices,
      totalVars: envResult.totalVars,
    });
    if (envResult.skipped) {
      sendLog(sseStream, '[AUTONOMY] Env: .env.local existant préservé');
    } else {
      sendLog(sseStream, `[AUTONOMY] Env: .env.local généré (${envResult.totalVars || 0} vars, services: ${envResult.detectedServices?.join(', ') || 'aucun'})`);
    }
    await hooks.trigger('AfterEnvBoot', ctx);
  } catch (e) {
    ctx.phases.env = { status: 'error', error: e.message };
    sendEvent(sseStream, 'env_boot', 'error', { error: e.message });
    sendLog(sseStream, `[AUTONOMY] ❌ Env Bootstrap erreur: ${e.message}`);
  }

  // ────────────────────────────────────────────────────────
  // PHASE 5 — LAUNCH VALIDATOR
  // ────────────────────────────────────────────────────────
  await hooks.trigger('BeforeValidate', ctx);
  sendEvent(sseStream, 'validate', 'running', { message: 'Validation TypeScript + variables d\'env...' });
  sendLog(sseStream, '[AUTONOMY] Phase 5/5 — Launch Validator...');
  let validateResult = null;
  try {
    validateResult = await launchValidator.check(buildPath);
    ctx.phases.validate = { status: 'done', result: validateResult };
    sendEvent(sseStream, 'validate', 'done', {
      tsErrors: validateResult.tsErrors,
      missingEnvVars: validateResult.missingEnvVars,
      readyToLaunch: validateResult.readyToLaunch,
      launchCommand: validateResult.launchCommand,
      additionalCommands: validateResult.additionalCommands,
    });
    sendLog(sseStream, `[AUTONOMY] Validation: TS errors=${validateResult.tsErrors}, readyToLaunch=${validateResult.readyToLaunch}`);
    await hooks.trigger('AfterValidate', ctx);
  } catch (e) {
    ctx.phases.validate = { status: 'error', error: e.message };
    sendEvent(sseStream, 'validate', 'error', { error: e.message });
    sendLog(sseStream, `[AUTONOMY] ❌ Validator erreur: ${e.message}`);
  }

  // ────────────────────────────────────────────────────────
  // PHASE 6 — REPORT
  // ────────────────────────────────────────────────────────
  sendLog(sseStream, '[AUTONOMY] Génération du rapport...');
  let reportPath = null;
  try {
    const reportContent = buildReport(ctx);
    reportPath = path.join(specsPath, 'AUTONOMY_REPORT.md');
    fs.writeFileSync(reportPath, reportContent, 'utf8');
    sendLog(sseStream, `[AUTONOMY] 📄 Rapport écrit: ${reportPath}`);
  } catch (e) {
    sendLog(sseStream, `[AUTONOMY] ⚠️  Rapport non écrit: ${e.message}`);
  }

  // ────────────────────────────────────────────────────────
  // FINAL EVENT
  // ────────────────────────────────────────────────────────
  const readyToLaunch = validateResult?.readyToLaunch === true;
  const launchCommand = validateResult?.launchCommand || 'npm run dev';
  const additionalCmds = validateResult?.additionalCommands || null;

  ctx.readyToLaunch = readyToLaunch;
  ctx.launchCommand = launchCommand;
  ctx.additionalCommands = additionalCmds;
  ctx.reportPath = reportPath;

  await hooks.trigger('AfterPipeline', ctx);

  sendEvent(sseStream, 'complete', 'done', {
    readyToLaunch,
    launchCommand,
    additionalCommands: additionalCmds,
    reportPath,
    summary: {
      audit: ctx.phases.audit?.status,
      gap: ctx.phases.gap?.status,
      dep: ctx.phases.dep?.status,
      env: ctx.phases.env?.status,
      validate: ctx.phases.validate?.status,
    },
  });

  const icon = readyToLaunch ? '🚀' : '⚠️';
  sendLog(sseStream, `[AUTONOMY] ${icon} Pipeline terminé — ${readyToLaunch ? 'Projet prêt à lancer !' : 'Vérifiez les variables REPLACE_ME dans .env.local'}`);
  if (launchCommand) sendLog(sseStream, `[AUTONOMY] Commande: ${launchCommand}`);
  if (additionalCmds) sendLog(sseStream, `[AUTONOMY] Aussi: ${additionalCmds}`);

  return {
    projectName,
    readyToLaunch,
    launchCommand,
    reportPath,
    phases: ctx.phases,
  };
}

module.exports = { runAutonomyPipeline, buildReport, sendEvent, sendLog };
