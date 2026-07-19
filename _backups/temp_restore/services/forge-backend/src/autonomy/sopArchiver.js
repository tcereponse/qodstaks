'use strict';

const fs = require('fs');
const path = require('path');
const hooks = require('./hooks');

function sendLog(sseStream, message) {
  if (!sseStream || typeof sseStream.write !== 'function') return;
  try {
    sseStream.write(`data: ${JSON.stringify({ type: 'log', message })}\n\n`);
  } catch (e) {
  }
}

function toSlug(value) {
  return String(value || 'project')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80);
}

function stamp() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${yyyy}${mm}${dd}_${hh}${mi}${ss}`;
}

function phaseStatus(ctx, key) {
  return ctx?.phases?.[key]?.status || 'unknown';
}

function normalizeList(value) {
  if (Array.isArray(value)) return value.filter(Boolean).map((item) => String(item));
  return [];
}

function yesNo(value) {
  return value ? 'YES' : 'NO';
}

function statusIcon(status) {
  if (status === 'done') return '✅';
  if (status === 'running') return '⏳';
  if (status === 'error') return '❌';
  if (status === 'skip') return '⏭️';
  return '•';
}

function buildDocument(ctx) {
  const audit = ctx?.phases?.audit?.result || {};
  const gap = ctx?.phases?.gap?.result || {};
  const dep = ctx?.phases?.dep?.result || {};
  const env = ctx?.phases?.env?.result || {};
  const validate = ctx?.phases?.validate?.result || {};

  const missingEnvVars = normalizeList(validate.missingEnvVars);
  const tsErrorDetails = normalizeList(validate.tsErrorDetails);
  const criticalMissing = normalizeList(audit.criticalMissing || audit?.audit?.missingFiles);
  const gapFilled = normalizeList(gap.filled);
  const gapFilledByAI = normalizeList(gap.filledByAI);
  const gapFailed = normalizeList(gap.failed);
  const phantomsRemoved = normalizeList(dep.phantomsRemoved);
  const packagesAdded = normalizeList(dep.packagesAdded);
  const detectedServices = normalizeList(env.detectedServices);

  const tsErrors = Number.isFinite(validate.tsErrors) ? validate.tsErrors : 0;
  const completionPercent = Number.isFinite(audit?.audit?.completionPercent)
    ? audit.audit.completionPercent
    : 0;

  const phaseAuditStatus = phaseStatus(ctx, 'audit');
  const phaseGapStatus = phaseStatus(ctx, 'gap');
  const phaseDepStatus = phaseStatus(ctx, 'dep');
  const phaseEnvStatus = phaseStatus(ctx, 'env');
  const phaseValidateStatus = phaseStatus(ctx, 'validate');
  const hasPhaseError = [phaseAuditStatus, phaseGapStatus, phaseDepStatus, phaseEnvStatus, phaseValidateStatus].includes('error');

  const incidentSeverity = hasPhaseError
    ? 'HIGH'
    : (!ctx.readyToLaunch || tsErrors > 0 || missingEnvVars.length > 0)
      ? 'MEDIUM'
      : 'LOW';

  const lines = [];
  const triggerLabel = ctx?.archiveTrigger === 'manual'
    ? 'Archivage manuel depuis ÉTAT SYSTÈME (Retrofit).'
    : 'Exécution automatique du pipeline Post-Forge Autonomy depuis Qodstaks.';

  const generatedAt = new Date().toISOString();
  const incidentId = `SOP-${toSlug(ctx?.name || 'project')}-${stamp()}`;

  lines.push(`# SOP AUTO-ARCHIVE — ${ctx.name}`);
  lines.push('');
  lines.push('## Metadata');
  lines.push(`- Incident ID: ${incidentId}`);
  lines.push(`- Generated At: ${generatedAt}`);
  lines.push(`- Archive Trigger: ${ctx?.archiveTrigger === 'manual' ? 'MANUAL' : 'AUTOMATIC'}`);
  lines.push(`- Severity: ${incidentSeverity}`);
  lines.push(`- Project: ${ctx.name}`);
  lines.push(`- Build Path: ${ctx.buildPath}`);
  lines.push(`- Specs Path: ${ctx.specsPath}`);
  if (ctx.reportPath) lines.push(`- Autonomy Report: ${ctx.reportPath}`);
  lines.push('');

  lines.push('## Executive Summary');
  lines.push(`- ${triggerLabel}`);
  lines.push(`- readyToLaunch: ${ctx.readyToLaunch === true ? 'true' : 'false'}`);
  lines.push(`- Pipeline completion: ${completionPercent}%`);
  lines.push(`- Blocking env vars: ${missingEnvVars.length}`);
  lines.push(`- TypeScript errors: ${tsErrors}`);
  lines.push('');

  lines.push('## Pipeline Status Matrix');
  lines.push('| Phase | Status | Key Signal |');
  lines.push('|---|---|---|');
  lines.push(`| Audit | ${statusIcon(phaseAuditStatus)} ${phaseAuditStatus} | completion=${completionPercent}% ; criticalMissing=${criticalMissing.length} |`);
  lines.push(`| Gap Fill | ${statusIcon(phaseGapStatus)} ${phaseGapStatus} | filled=${gapFilled.length + gapFilledByAI.length} ; failed=${gapFailed.length} |`);
  lines.push(`| Dep Fix | ${statusIcon(phaseDepStatus)} ${phaseDepStatus} | installSuccess=${yesNo(dep.installSuccess)} ; pkgManager=${dep.packageManager || 'n/a'} |`);
  lines.push(`| Env Bootstrap | ${statusIcon(phaseEnvStatus)} ${phaseEnvStatus} | skipped=${yesNo(env.skipped)} ; totalVars=${env.totalVars || 0} |`);
  lines.push(`| Validate | ${statusIcon(phaseValidateStatus)} ${phaseValidateStatus} | tsErrors=${tsErrors} ; missingEnv=${missingEnvVars.length} |`);
  lines.push('');

  lines.push('## Technical Findings');
  lines.push('');
  lines.push('### Audit Findings');
  lines.push(`- Stack detected: ${audit.stack || 'unknown'}`);
  lines.push(`- Expected files: ${audit?.audit?.expectedFiles || 0}`);
  lines.push(`- Built files: ${audit?.audit?.actualFiles || 0}`);
  if (criticalMissing.length > 0) {
    lines.push('- Critical missing files:');
    criticalMissing.slice(0, 30).forEach((item) => lines.push(`  - ${item}`));
  } else {
    lines.push('- Critical missing files: none detected');
  }
  lines.push('');

  lines.push('### Gap Fill Findings');
  lines.push(`- Files created (template): ${gapFilled.length}`);
  lines.push(`- Files created (AI): ${gapFilledByAI.length}`);
  lines.push(`- Failures: ${gapFailed.length}`);
  if (gapFailed.length > 0) {
    gapFailed.slice(0, 20).forEach((item) => lines.push(`  - failed: ${item}`));
  }
  lines.push('');

  lines.push('### Dependency Findings');
  lines.push(`- Package manager used: ${dep.packageManager || 'n/a'}`);
  lines.push(`- Install success: ${yesNo(dep.installSuccess)}`);
  lines.push(`- Phantom packages removed: ${phantomsRemoved.length}`);
  lines.push(`- Packages added: ${packagesAdded.length}`);
  if (Array.isArray(dep.versionsFixed) && dep.versionsFixed.length > 0) {
    lines.push(`- Version fixes: ${dep.versionsFixed.length}`);
  }
  lines.push('');

  lines.push('### Environment Findings');
  lines.push(`- Existing env preserved: ${yesNo(env.skipped)}`);
  lines.push(`- Detected services: ${detectedServices.join(', ') || 'none'}`);
  lines.push(`- Total generated vars: ${env.totalVars || 0}`);
  lines.push('');

  lines.push('### Validation Findings');
  lines.push(`- TypeScript error count: ${tsErrors}`);
  lines.push(`- Missing env vars: ${missingEnvVars.length}`);
  lines.push(`- Recommended launch command: ${ctx.launchCommand || 'npm run dev'}`);
  if (ctx.additionalCommands) lines.push(`- Additional commands: ${ctx.additionalCommands}`);
  if (missingEnvVars.length > 0) {
    lines.push('- Missing env variables list:');
    missingEnvVars.slice(0, 50).forEach((item) => lines.push(`  - ${item}`));
  }
  if (tsErrorDetails.length > 0) {
    lines.push('- Top TypeScript errors:');
    tsErrorDetails.slice(0, 20).forEach((item) => lines.push(`  - ${item}`));
  }
  lines.push('');

  lines.push('## Root Cause Analysis');
  if (ctx.readyToLaunch && !hasPhaseError && tsErrors === 0 && missingEnvVars.length === 0) {
    lines.push('- System reached operational state with no critical blockers.');
    lines.push('- Residual risk considered low for local launch readiness.');
  } else {
    lines.push('- Project did not satisfy launch readiness gate after final validation.');
    if (hasPhaseError) {
      lines.push('- At least one autonomy phase ended with status=error.');
    }
    if (missingEnvVars.length > 0) {
      lines.push('- Required environment variables remain unresolved.');
    }
    if (tsErrors > 0) {
      lines.push('- TypeScript/static issues remain in codebase.');
    }
    if (dep.installSuccess === false) {
      lines.push('- Dependency installation did not complete successfully.');
    }
  }
  lines.push('');

  lines.push('## Corrective Actions Applied');
  lines.push('- Autonomy cycle executed: Audit -> Gap Fill -> Dep Fix -> Env Bootstrap -> Validate (+ hooks/self-repair when registered).');
  lines.push('- SOP archive emitted automatically for organizational memory.');
  lines.push(`- Launch command recommendation: ${ctx.launchCommand || 'npm run dev'}`);
  if (ctx.additionalCommands) lines.push(`- Additional command chain: ${ctx.additionalCommands}`);
  lines.push('');

  lines.push('## Verification Protocol');
  lines.push('1. Re-run ÉTAT SYSTÈME (Post-Forge Autonomy) and confirm all phases are done/no-error.');
  lines.push(`2. Execute launch command: ${ctx.launchCommand || 'npm run dev'}`);
  if (ctx.additionalCommands) {
    lines.push(`3. Execute additional command(s): ${ctx.additionalCommands}`);
    lines.push('4. Validate service health/ports and smoke-test primary user flow.');
  } else {
    lines.push('3. Validate service health/ports and smoke-test primary user flow.');
  }
  lines.push('');

  lines.push('## Prevention & Engineering Controls');
  lines.push('- Do not close project without final green autonomy cycle and validated launch smoke test.');
  lines.push('- Enforce milestone-level autonomy runs to prevent debt accumulation.');
  lines.push('- Keep SOP archive mandatory for every production-impacting issue and validated fix.');
  lines.push('- Reuse archived SOP patterns during bootstrap of new projects on same stack/domain.');
  lines.push('');

  lines.push('## Closure Decision');
  lines.push(`- Ready To Launch Gate: ${ctx.readyToLaunch ? 'PASS' : 'FAIL'}`);
  lines.push(`- Recommended Next Action: ${ctx.readyToLaunch ? 'Proceed to release checklist' : 'Run remediation loop and re-validate'}`);
  lines.push('');

  return lines.join('\n');
}

async function archiveAfterPipeline(ctx) {
  const workspaceRoot = path.resolve(__dirname, '..', '..', '..', '..');
  const sopRoot = path.join(workspaceRoot, 'SOPgenerateur');
  const solutionsDir = path.join(sopRoot, 'solutions_fournies');
  const errorsDir = path.join(sopRoot, 'erreurs_rencontrees');

  if (!fs.existsSync(sopRoot)) {
    sendLog(ctx?.sseStream, '[AUTONOMY][SOP] SOPgenerateur introuvable, archivage ignoré.');
    return;
  }

  const hasError = Object.values(ctx?.phases || {}).some((p) => p?.status === 'error');
  const targetDir = (!ctx?.readyToLaunch || hasError) ? errorsDir : solutionsDir;

  fs.mkdirSync(targetDir, { recursive: true });

  const filename = `${stamp()}_autonomy_${toSlug(ctx?.name)}.md`;
  const filePath = path.join(targetDir, filename);
  const content = buildDocument(ctx || {});

  fs.writeFileSync(filePath, content, 'utf8');
  sendLog(ctx?.sseStream, `[AUTONOMY][SOP] Archive écrite: ${filePath}`);

  return {
    filePath,
    targetDir,
    filename,
  };
}

hooks.register('AfterPipeline', archiveAfterPipeline, 200);

module.exports = { archiveAfterPipeline };
