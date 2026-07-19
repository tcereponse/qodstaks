'use strict';

const fs = require('fs');
const path = require('path');
const hooks = require('./hooks');
const { generateText } = require('../aiService');

/**
 * selfRepair.js
 * 
 * Analyse les erreurs TS et tente de les corriger via IA.
 * S'inscrit au hook AfterValidate.
 */

async function runSelfRepair(ctx) {
    const { buildPath, sseStream, phases } = ctx;
    const { sendLog, sendEvent } = require('./tigerOrchestrator');

    const validateRes = phases.validate?.result;
    if (!validateRes || validateRes.tsErrors === 0) return;

    sendLog(sseStream, `[SELF-REPAIR] 🔧 Détection de ${validateRes.tsErrors} erreurs TS. Tentative de réparation automatique...`);
    sendEvent(sseStream, 'self_repair', 'running', { message: 'Analyse et correction des erreurs...' });

    try {
        const errorDetails = validateRes.tsErrorDetails || [];
        // On traite les 3 premières erreurs pour éviter de boucler ou de consommer trop
        const topErrors = errorDetails.slice(0, 3);

        for (const error of topErrors) {
            // Format typique: "path/to/file.ts(line,col): error TSXXXX: message"
            const match = error.match(/^(.+?)\((\d+),(\d+)\): error (TS\d+): (.+)$/);
            if (!match) continue;

            const [_, relPath, line, col, code, msg] = match;
            const fullPath = path.join(buildPath, relPath);

            if (fs.existsSync(fullPath)) {
                sendLog(sseStream, `[SELF-REPAIR] 🛠️ Correction de ${relPath} (Erreur ${code})...`);

                const originalCode = fs.readFileSync(fullPath, 'utf8');
                const prompt = `ACT AS: Senior TypeScript Developer.
                FIX the following error in the code.
                
                FILE: ${relPath}
                ERROR: ${code} - ${msg} at line ${line}, col ${col}
                
                CODE:
                ${originalCode}
                
                OUTPUT: Return ONLY the full corrected code for the file. No markdown blocks.
                `;

                const fixedCode = await generateText(prompt, 4000, 0.2);
                if (fixedCode && fixedCode.length > 50) {
                    fs.writeFileSync(fullPath, fixedCode, 'utf8');
                    sendLog(sseStream, `[SELF-REPAIR] ✅ ${relPath} corrigé.`);
                }
            }
        }

        sendLog(sseStream, '[SELF-REPAIR] ✨ Session de réparation terminée. Un nouveau scan de validation est recommandé.');
        sendEvent(sseStream, 'self_repair', 'done', { message: 'Corrections appliquées.' });

    } catch (e) {
        sendLog(sseStream, `[SELF-REPAIR] ❌ Échec : ${e.message}`);
        sendEvent(sseStream, 'self_repair', 'error', { error: e.message });
    }
}

// Inscription au hook AfterValidate
hooks.register('AfterValidate', runSelfRepair, 500);

module.exports = { runSelfRepair };
