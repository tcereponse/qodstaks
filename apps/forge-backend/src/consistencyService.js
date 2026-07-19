const fs = require('fs').promises;
const path = require('path');

/**
 * ConsistencyService - Diagnostic de projet et UI Doctor
 * Porté de QoD vers Qodstaks
 */
class ConsistencyService {
    /**
     * Analyse la cohérence d'un dossier projet complet
     */
    static async validateProject(projectPath) {
        const issues = [];
        try {
            const files = await this.getAllFiles(projectPath);

            for (const file of files) {
                const ext = path.extname(file).toLowerCase();

                // Scan HTML pour l'UI
                if (ext === '.html') {
                    const uiIssues = await this.validateUI(file, files, projectPath);
                    issues.push(...uiIssues);
                }

                // Scan JS/TS pour les TODOs
                if (['.js', '.ts', '.jsx', '.tsx'].includes(ext)) {
                    const todoIssues = await this.checkForTodos(file, projectPath);
                    issues.push(...todoIssues);
                }
            }
        } catch (error) {
            console.error('[ConsistencyService] Erreur audit:', error.message);
        }

        return issues;
    }

    /**
     * Récupère récursivement tous les fichiers (ignore node_modules et .git)
     */
    static async getAllFiles(dir) {
        const entries = await fs.readdir(dir, { withFileTypes: true });
        const files = await Promise.all(entries.map((res) => {
            const resPath = path.resolve(dir, res.name);
            if (res.name === 'node_modules' || res.name === '.git') return [];
            return res.isDirectory() ? this.getAllFiles(resPath) : Promise.resolve([resPath]);
        }));
        return files.flat();
    }

    /**
     * Valide l'UI (liens CSS, Tailwind, Premium)
     */
    static async validateUI(filePath, allFiles, projectPath) {
        const issues = [];
        const content = await fs.readFile(filePath, 'utf8');
        const lines = content.split('\n');

        // 1. Détection des liens CSS cassés
        const cssLinkRegex = /<link.*href=["']([^"']+\.css)["']/g;
        lines.forEach((line, index) => {
            let match;
            while ((match = cssLinkRegex.exec(line)) !== null) {
                const href = match[1];
                if (href.startsWith('http')) continue;

                const dir = path.dirname(filePath);
                const cssPath = href.startsWith('/') ? path.join(projectPath, href) : path.join(dir, href);
                const normalizedCssPath = path.normalize(cssPath);

                if (!allFiles.some(f => path.normalize(f) === normalizedCssPath)) {
                    issues.push({
                        file: path.relative(projectPath, filePath),
                        line: index + 1,
                        type: 'broken_css_link',
                        message: `Lien CSS mort : "${href}"`,
                        recommendation: `Le fichier CSS est introuvable. Tiger IA peut générer un style Premium.`
                    });
                }
            }
        });

        // 2. Détection d'interface basique
        const hasTailwind = content.includes('tailwindcss') || content.includes('cdn.tailwindcss.com');
        const hasPremiumClasses = content.includes('glass') || content.includes('gradient') || content.includes('flex') || content.includes('grid');

        if (!hasTailwind && !hasPremiumClasses && content.length > 500) {
            issues.push({
                file: path.relative(projectPath, filePath),
                line: 1,
                type: 'basic_ui',
                message: `L'interface semble très basique (manque de Tailwind ou design Premium).`,
                recommendation: `Appelez le skill 'ui_doctor' pour une refonte Premium automatique.`
            });
        }

        return issues;
    }

    /**
     * Recherche des TODOs
     */
    static async checkForTodos(filePath, projectPath) {
        const issues = [];
        const content = await fs.readFile(filePath, 'utf8');
        const lines = content.split('\n');

        lines.forEach((line, index) => {
            if (line.includes('TODO') || line.includes('FIXME')) {
                issues.push({
                    file: path.relative(projectPath, filePath),
                    line: index + 1,
                    type: 'todo_found',
                    message: `Tag incomplet trouvé : "${line.trim()}"`,
                    recommendation: `Finalisez l'implémentation pour éviter le code "plaintext".`
                });
            }
        });

        return issues;
    }
}

module.exports = ConsistencyService;
