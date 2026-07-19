const fs = require('fs');
const path = require('path');

/**
 * InspirationAuditor - Services d'Ingénierie Inverse pour Tiger AI
 * Permet d'analyser un projet pour en extraire l'essence technique.
 */
class InspirationAuditor {
    constructor(rootPath, filters = ['design', 'features', 'services', 'others']) {
        this.rootPath = rootPath;
        this.filters = Array.isArray(filters) && filters.length > 0 ? filters : ['design', 'features', 'services', 'others'];
    }

    /**
     * Effectue un audit complet du dossier d'inspiration.
     */
    async audit() {
        if (!fs.existsSync(this.rootPath)) {
            throw new Error(`Chemin d'inspiration introuvable : ${this.rootPath}`);
        }

        const summary = {
            projectName: path.basename(this.rootPath),
            structure: this.getTreeSummary(this.rootPath, 3),
            dependencies: this.getDependencies(),
            configFiles: this.getConfigFiles(),
            keyPatterns: await this.analyzeKeyPatterns()
        };

        return this.formatAsPrompt(summary);
    }

    getTreeSummary(dir, depth, currentLevel = 0) {
        if (depth < 0) return '';
        let result = '';
        try {
            const files = fs.readdirSync(dir, { withFileTypes: true });
            files.slice(0, 30).forEach(file => { // Limite pour éviter l'explosion de tokens
                const indent = '  '.repeat(currentLevel);
                if (file.isDirectory() && !['node_modules', '.git', 'dist', '.next'].includes(file.name)) {
                    result += `${indent}dir: ${file.name}/\n`;
                    result += this.getTreeSummary(path.join(dir, file.name), depth - 1, currentLevel + 1);
                } else if (file.isFile()) {
                    result += `${indent}file: ${file.name}\n`;
                }
            });
        } catch (e) {
            result += `Error reading ${dir}\n`;
        }
        return result;
    }

    getDependencies() {
        const pkgPath = path.join(this.rootPath, 'package.json');
        if (fs.existsSync(pkgPath)) {
            try {
                const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
                return {
                    mainDeps: pkg.dependencies || {},
                    devDeps: pkg.devDependencies || {}
                };
            } catch (e) {
                return 'Invalid package.json';
            }
        }
        return 'No package.json found';
    }

    getConfigFiles() {
        const targetConfigs = [
            'tailwind.config.js', 'tailwind.config.ts',
            'next.config.js', 'next.config.mjs',
            'vite.config.ts', 'tsconfig.json',
            'docker-compose.yml', 'nuclear_manifest.json'
        ];
        const found = [];
        targetConfigs.forEach(cfg => {
            if (fs.existsSync(path.join(this.rootPath, cfg))) {
                found.push(cfg);
            }
        });
        return found;
    }

    async analyzeKeyPatterns() {
        // Recherche de patterns spécifiques (ex: services/, components/, hooks/)
        const patterns = [];
        const dirs = fs.readdirSync(this.rootPath, { withFileTypes: true })
            .filter(f => f.isDirectory())
            .map(f => f.name);

        if (dirs.includes('services')) patterns.push('Service-oriented architecture detected');
        if (dirs.includes('components')) patterns.push('Component-based UI system detected');
        if (dirs.includes('nucleus')) patterns.push('Nucleus/Protocol Nuclear compatible structure');

        return patterns;
    }

    formatAsPrompt(data) {
        const hasFilter = (f) => this.filters.includes(f);

        let instructions = [];
        if (hasFilter('design')) {
            instructions.push("- DESIGN ACCURACY: Study CSS patterns, Tailwind usage, and UI component atomicity. Reproduce the visual 'feel' and layout density.");
        }
        if (hasFilter('features')) {
            instructions.push("- FUNCTIONAL LOGIC: Mimic the feature implementation style, complexity handling, and business workflows.");
        }
        if (hasFilter('services')) {
            instructions.push("- SERVICE INTEGRATION: Use same patterns for data fetching, API structure (FastAPI/Hono/Express), and external service connectors.");
        }
        if (hasFilter('others')) {
            instructions.push("- GLOBAL ARCHITECTURE: Follow the file organization, naming conventions, and project scaffolding rules.");
        }

        return `
### INSPIRATION PROJECT: ${data.projectName} ###
- Focus Channels: ${this.filters.join(', ')}
- Structure Summary (extracted):
${data.structure}

- Dependencies:
${JSON.stringify(data.dependencies, null, 2)}

- Identified Config Files: ${data.configFiles.join(', ')}
- Architectural Patterns: ${data.keyPatterns.join(', ')}

MANDATE: Analyze the provided inspiration project above with focus on:
${instructions.join('\n')}

Use the provided context to inform the creation of the NEW project. If a "pépites" (high-quality feature) is visible in the structure within the requested focus areas, provide a similar or improved implementation.
`;
    }
}

module.exports = InspirationAuditor;
