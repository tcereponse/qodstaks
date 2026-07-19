'use strict';

const fs = require('fs');
const path = require('path');
const hooks = require('./hooks');
const { generateText } = require('../aiService');

/**
 * retrofit.js
 * 
 * Assure la cohérence entre le code généré (staks-build) et la documentation (specs).
 * S'inscrit au hook AfterGapFill.
 */

async function runRetrofit(ctx) {
    const { buildPath, specsPath, sseStream } = ctx;
    const { sendLog } = require('./tigerOrchestrator');

    sendLog(sseStream, '[RETROFIT] Démarrage de la synchronisation Code -> Doc...');

    try {
        // 1. Scanner les fichiers importants pour le contexte
        const importantFiles = [];
        const scanPaths = [
            'package.json',
            'convex/schema.ts',
            'src/index.ts',
            'app/layout.tsx',
            'api/index.ts'
        ];

        let contextCode = '';
        for (const p of scanPaths) {
            const fullPath = path.join(buildPath, p);
            if (fs.existsSync(fullPath)) {
                const content = fs.readFileSync(fullPath, 'utf8');
                contextCode += `// === FILE: ${p} ===\n${content.slice(0, 2000)}\n\n`;
            }
        }

        // 2. Générer une mise à jour de l'IMPLEMENTATION_PLAN réel
        sendLog(sseStream, '[RETROFIT] Génération du rapport de conformité IA...');
        const prompt = `ACT AS: Lead Architect. 
        TASK: Compare the generated code base with the original intent and provide a RETROFIT_REPORT.md.
        
        GENERATED CODE CONTEXT:
        ${contextCode}
        
        OUTPUT: Markdown format. Summarize the actual architecture delivered, list the key API endpoints found, and confirm the data model.
        `;

        const report = await generateText(prompt, 3000, 0.2);
        const reportPath = path.join(specsPath, 'RETROFIT_REPORT.md');
        fs.writeFileSync(reportPath, report, 'utf8');

        sendLog(sseStream, `[RETROFIT] ✅ Rapport de retrofit généré : ${reportPath}`);

    } catch (e) {
        sendLog(sseStream, `[RETROFIT] ❌ Erreur : ${e.message}`);
    }
}

// Inscription au hook
hooks.register('AfterGapFill', runRetrofit, 200);

module.exports = { runRetrofit };
