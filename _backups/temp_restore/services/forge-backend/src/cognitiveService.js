const fs = require('fs').promises;
const path = require('path');

class CognitiveService {
    /**
     * Met à jour le fichier MEMORY.md d'un projet
     * @param {string} projectPath 
     * @param {string} entry 
     */
    static async updateMemory(projectPath, entry) {
        const memoryPath = path.join(projectPath, 'MEMORY.md');
        const timestamp = new Date().toISOString().replace('T', ' ').split('.')[0];
        const formattedEntry = `\n### ${timestamp}\n- ${entry}\n`;

        try {
            let content = '';
            if (await this.fileExists(memoryPath)) {
                content = await fs.readFile(memoryPath, 'utf8');
            } else {
                content = `# MEMORY - ${path.basename(projectPath)}\n\nCe fichier trace l'évolution cognitive et les décisions majeures du projet.\n`;
            }

            content += formattedEntry;
            await fs.writeFile(memoryPath, content);
            console.log(`[Cognitive] Memory updated for ${projectPath}`);
            return { success: true };
        } catch (error) {
            console.error('[Cognitive] Failed to update memory:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Lit la mémoire pour injection dans le contexte IA
     */
    static async getMemorySummary(projectPath) {
        const memoryPath = path.join(projectPath, 'MEMORY.md');
        try {
            if (await this.fileExists(memoryPath)) {
                const content = await fs.readFile(memoryPath, 'utf8');
                // Retourne les 2000 derniers caractères pour le contexte
                return content.slice(-2000);
            }
            return "Aucune mémoire persistante trouvée.";
        } catch (e) {
            return "Erreur lors de la lecture de la mémoire.";
        }
    }

    /**
     * Simule un "Heartbeat" (Pouls) pour détecter des anomalies ou opportunités
     */
    static async runHeartbeat(projectPath) {
        const insights = [];
        try {
            const files = await fs.readdir(projectPath, { withFileTypes: true });

            for (const file of files) {
                const fullPath = path.join(projectPath, file.name);
                if (file.isDirectory()) {
                    // Vérifier si un dossier src existe dans les projets complexes
                    continue;
                }

                if (file.isFile() && (file.name.endsWith('.js') || file.name.endsWith('.ts') || file.name.endsWith('.tsx'))) {
                    const content = await fs.readFile(fullPath, 'utf8');
                    const stats = await fs.stat(fullPath);

                    // 1. Fichiers vides
                    if (stats.size === 0) {
                        insights.push({
                            type: 'warning',
                            message: `Le fichier \`${file.name}\` est vide.`,
                            action: 'generate_content'
                        });
                    }

                    // 2. Détection de TODOs
                    const todoCount = (content.match(/\/\/.*TODO|#.*TODO/gi) || []).length;
                    if (todoCount > 0) {
                        insights.push({
                            type: 'info',
                            message: `${todoCount} TODO(s) trouvés dans \`${file.name}\`.`,
                            action: 'refactor'
                        });
                    }

                    // 3. Détection de console.logs (Hygiène de code)
                    if (content.includes('console.log(') && !file.name.includes('test')) {
                        insights.push({
                            type: 'suggestion',
                            message: `\`${file.name}\` contient des console.log. Pense à les nettoyer pour la production.`,
                            action: 'clean'
                        });
                    }
                }
            }

            // Vérifier la présence des fichiers critiques Nucleus
            const coreFiles = ['README.md', 'package.json'];
            for (const cf of coreFiles) {
                if (!await this.fileExists(path.join(projectPath, cf))) {
                    insights.push({
                        type: 'critical',
                        message: `Le fichier vital \`${cf}\` est manquant à la racine.`,
                        action: 'scaffold'
                    });
                }
            }

            return {
                timestamp: Date.now(),
                healthScore: Math.max(0, 100 - (insights.length * 10)),
                insights: insights
            };
        } catch (error) {
            console.error('[Cognitive Heartbeat] Error:', error);
            return { healthScore: 0, insights: [], error: error.message };
        }
    }

    static async fileExists(p) {
        try { await fs.access(p); return true; } catch { return false; }
    }
}

module.exports = CognitiveService;
