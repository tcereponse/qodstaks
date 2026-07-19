'use strict';

const path = require('path');
const fs = require('fs');
const { runAutonomyPipeline } = require('../services/forge-backend/src/autonomy/tigerOrchestrator');

/**
 * manual_self_repair.mjs
 * 
 * Usage: node scripts/manual_self_repair.mjs <project_path>
 */

async function main() {
    const projectPath = process.argv[2];

    if (!projectPath) {
        console.error('Usage: node scripts/manual_self_repair.mjs <project_path>');
        process.exit(1);
    }

    const absPath = path.resolve(projectPath);
    if (!fs.existsSync(absPath)) {
        console.error(`Erreur : Le chemin "${absPath}" n'existe pas.`);
        process.exit(1);
    }

    console.log(`[CLI] Démarrage du Self-Repair pour : ${absPath}`);

    // Détection des dossiers requis
    const specsPath = path.join(absPath, 'specs');
    let buildPath = null;

    // Tentative de détection du build path via le manifeste
    const manifestPath = path.join(absPath, 'nuclear_manifest.json');
    if (fs.existsSync(manifestPath)) {
        const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
        if (manifest.meta?.buildOutput) {
            buildPath = manifest.meta.buildOutput;
        }
    }

    // Fallback build path
    if (!buildPath || !fs.existsSync(buildPath)) {
        console.log('[CLI] Recherche du dossier de build dans staks-build...');
        const projectName = path.basename(absPath).toLowerCase().replace(/[^a-z0-9]/g, '_');
        const staksBuildRoot = path.join(__dirname, '..', 'staks-build');
        if (fs.existsSync(staksBuildRoot)) {
            const entries = fs.readdirSync(staksBuildRoot);
            const match = entries.find(e => e.toLowerCase().includes(projectName));
            if (match) buildPath = path.join(staksBuildRoot, match);
        }
    }

    if (!buildPath || !fs.existsSync(buildPath)) {
        console.error('Erreur : Impossible de localiser le code source construit (staks-build).');
        process.exit(1);
    }

    console.log(`[CLI] Specs: ${specsPath}`);
    console.log(`[CLI] Build: ${buildPath}`);

    const mockStream = {
        write: (data) => {
            try {
                const parsed = JSON.parse(data.toString().replace(/^data: /, ''));
                if (parsed.message) console.log(` >> ${parsed.message}`);
                if (parsed.text) console.log(` >> ${parsed.text}`);
            } catch (e) {
                // Pas du JSON SSE standard, on ignore ou on log brut
            }
        }
    };

    try {
        await runAutonomyPipeline(path.basename(absPath), specsPath, buildPath, mockStream);
        console.log('\n[CLI] ✅ Pipeline terminé avec succès.');
    } catch (e) {
        console.error(`\n[CLI] ❌ Erreur fatale : ${e.message}`);
        process.exit(1);
    }
}

main();
