const fs = require('fs');
const path = require('path');

/**
 * TemplateManager handles the cloning and customization of project templates.
 * It transforms static blueprints into personalized project structures.
 */
class TemplateManager {
    constructor(templatesDir) {
        this.templatesDir = templatesDir;
    }

    /**
     * Instantiates a template by cloning it and applying dynamic replacements.
     * @param {string} templateId - The directory name of the template in templates/
     * @param {string} targetPath - The destination path for the new project
     * @param {Object} options - Customization options
     * @param {string} options.projectName - The name of the new project
     * @param {string} options.targetScope - The pnpm/npm scope (e.g., '@my-app')
     */
    async instantiateTemplate(templateId, targetPath, options = {}) {
        const { projectName = 'my-project', targetScope = '@qodstaks' } = options;
        const sourcePath = path.join(this.templatesDir, templateId);

        if (!fs.existsSync(sourcePath)) {
            throw new Error(`Template not found: ${templateId} at ${sourcePath}`);
        }

        console.log(`[TEMPLATE MANAGER] Instantiating ${templateId} to ${targetPath}...`);

        // 1. Recursive Copy
        this._copyRecursiveSync(sourcePath, targetPath);

        // 2. Dynamic Replacements
        this._applyReplacements(targetPath, {
            projectName,
            targetScope
        });

        console.log(`[TEMPLATE MANAGER] Successfully instantiated ${projectName} from ${templateId}`);
    }

    /**
     * Recursively copies a directory, excluding node_modules.
     */
    _copyRecursiveSync(src, dest) {
        if (!fs.existsSync(dest)) {
            fs.mkdirSync(dest, { recursive: true });
        }

        const entries = fs.readdirSync(src, { withFileTypes: true });

        for (const entry of entries) {
            const srcPath = path.join(src, entry.name);
            const destPath = path.join(dest, entry.name);

            if (entry.name === 'node_modules' || entry.name === '.git') continue;

            if (entry.isDirectory()) {
                this._copyRecursiveSync(srcPath, destPath);
            } else {
                fs.copyFileSync(srcPath, destPath);
            }
        }
    }

    /**
     * Walks through the target directory and applies string replacements to text files.
     */
    _applyReplacements(dir, { projectName, targetScope }) {
        const entries = fs.readdirSync(dir, { withFileTypes: true });

        for (const entry of entries) {
            const fullPath = path.join(dir, entry.name);

            if (entry.isDirectory()) {
                this._applyReplacements(fullPath, { projectName, targetScope });
            } else {
                // Only process text-based files
                const ext = path.extname(entry.name).toLowerCase();
                const textExtensions = ['.json', '.ts', '.tsx', '.js', '.jsx', '.md', '.html', '.yaml', '.yml', '.css', '.cjs', '.mjs'];

                if (textExtensions.includes(ext) || entry.name === 'pnpm-workspace.yaml') {
                    let content = fs.readFileSync(fullPath, 'utf8');

                    // Replace scope
                    content = content.replace(/@qodstaks\//g, `${targetScope}/`);

                    // Replace project name in package.json and titles
                    if (entry.name === 'package.json') {
                        try {
                            const pkg = JSON.parse(content);
                            if (pkg.name && pkg.name.startsWith('@qodstaks/')) {
                                pkg.name = pkg.name.replace('@qodstaks/', `${targetScope}/`);
                            } else if (pkg.name === '@qodstaks/template-name') {
                                pkg.name = `${targetScope}/${projectName}`;
                            }
                            content = JSON.stringify(pkg, null, 2);
                        } catch (e) {
                            // Fallback to simple replace if JSON is malformed or specialized
                            content = content.replace(/template-name/g, projectName);
                        }
                    } else {
                        content = content.replace(/template-name/g, projectName);
                    }

                    // Replace placeholders in ARCHITECTURE.md and titles
                    content = content.replace(/Qodstaks Template/g, `${projectName} Project`);

                    fs.writeFileSync(fullPath, content, 'utf8');
                }
            }
        }
    }
}

module.exports = TemplateManager;
