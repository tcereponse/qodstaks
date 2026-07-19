/**
 * Project Doctor - Auto-diagnose and fix project issues
 */

import fs from 'fs/promises';
import path from 'path';
import { spawn } from 'child_process';

export class ProjectDoctor {
    constructor() {
        this.issues = [];
        this.fixes = [];
    }

    /**
     * Diagnose project and auto-fix issues
     */
    async diagnoseAndFix(projectPath) {
        console.log('\n🔍 Diagnostic du projet...\n');

        this.issues = [];
        this.fixes = [];

        // 1. Check if project directory exists
        try {
            await fs.access(projectPath);
        } catch (error) {
            this.issues.push(`Le dossier n'existe pas: ${projectPath}`);
            console.log(`❌ ${this.issues[0]}\n`);
            return { success: false, issues: this.issues, fixes: this.fixes };
        }

        // 2. Check package.json
        const packageJsonPath = path.join(projectPath, 'package.json');
        let packageJson = null;

        try {
            const content = await fs.readFile(packageJsonPath, 'utf8');
            packageJson = JSON.parse(content);
        } catch (error) {
            // package.json doesn't exist or is invalid - this is OK for static HTML projects
            console.log(`⚠️  Pas de package.json trouvé (projet statique HTML ?)\n`);

            // Check for index.html for static projects
            try {
                await fs.access(path.join(projectPath, 'index.html'));
                console.log(`✅ Fichier index.html trouvé - projet statique HTML\n`);
                return { success: true, issues: [], fixes: [] };
            } catch {
                try {
                    await fs.access(path.join(projectPath, 'public', 'index.html'));
                    console.log(`✅ Fichier public/index.html trouvé\n`);
                    return { success: true, issues: [], fixes: [] };
                } catch (err) {
                    this.issues.push('package.json manquant ou invalide et pas de index.html trouvé');
                    return { success: false, issues: this.issues, fixes: this.fixes };
                }
            }
        }

        // 3. Check for start script
        if (!packageJson.scripts || !packageJson.scripts.start) {
            this.issues.push('Script "start" manquant dans package.json');
            await this.fixMissingStartScript(projectPath, packageJson);
        }

        // 4. Check for scripts directory if start script references it
        if (packageJson.scripts?.start?.includes('scripts/') ||
            packageJson.scripts?.dev?.includes('scripts/')) {
            const scriptsDir = path.join(projectPath, 'scripts');
            try {
                await fs.access(scriptsDir);
            } catch {
                this.issues.push('Dossier scripts/ manquant');
                await this.createScriptsDirectory(projectPath, packageJson);
            }
        }

        // 5. Check for dev.js if referenced
        if (packageJson.scripts?.start?.includes('scripts/dev.js') ||
            packageJson.scripts?.dev?.includes('scripts/dev.js')) {
            const devJsPath = path.join(projectPath, 'scripts', 'dev.js');
            try {
                await fs.access(devJsPath);
            } catch {
                this.issues.push('Fichier scripts/dev.js manquant');
                await this.createDevScript(projectPath);
            }
        }

        // 6. Check for node_modules
        const nodeModulesPath = path.join(projectPath, 'node_modules');
        try {
            await fs.access(nodeModulesPath);
        } catch {
            this.issues.push('Dépendances non installées (node_modules manquant)');
            this.fixes.push('⚠️  Exécutez "npm install" pour installer les dépendances');
        }

        // Summary
        if (this.issues.length > 0) {
            console.log('⚠️  Problèmes détectés :');
            this.issues.forEach(issue => console.log(`   - ${issue}`));
            console.log();
        }

        if (this.fixes.length > 0) {
            console.log('✅ Corrections appliquées :');
            this.fixes.forEach(fix => console.log(`   ${fix}`));
            console.log();
        }

        if (this.issues.length === 0) {
            console.log('✅ Aucun problème détecté\n');
        }

        return {
            success: true, // Always return success if we can fix or if it's a valid project
            issues: this.issues,
            fixes: this.fixes
        };
    }

    /**
     * Fix missing start script
     */
    async fixMissingStartScript(projectPath, packageJson) {
        // Detect project type
        const hasPublic = await this.directoryExists(path.join(projectPath, 'public'));
        const hasSrc = await this.directoryExists(path.join(projectPath, 'src'));

        let startCommand = 'node scripts/dev.js';

        // Check for common frameworks
        if (packageJson.dependencies?.react || packageJson.devDependencies?.react) {
            startCommand = 'react-scripts start';
        } else if (packageJson.dependencies?.vue || packageJson.devDependencies?.vue) {
            startCommand = 'vue-cli-service serve';
        } else if (packageJson.dependencies?.vite || packageJson.devDependencies?.vite) {
            startCommand = 'vite';
        } else if (packageJson.dependencies?.next) {
            startCommand = 'next dev';
        }

        // Add start script
        if (!packageJson.scripts) {
            packageJson.scripts = {};
        }
        packageJson.scripts.start = startCommand;

        // Save package.json
        const packageJsonPath = path.join(projectPath, 'package.json');
        await fs.writeFile(packageJsonPath, JSON.stringify(packageJson, null, 2), 'utf8');

        this.fixes.push(`✅ Ajouté script "start": "${startCommand}"`);
    }

    /**
     * Create scripts directory
     */
    async createScriptsDirectory(projectPath, packageJson) {
        const scriptsDir = path.join(projectPath, 'scripts');
        await fs.mkdir(scriptsDir, { recursive: true });
        this.fixes.push('✅ Créé dossier scripts/');
    }

    /**
     * Create dev.js script
     */
    async createDevScript(projectPath) {
        const devJsPath = path.join(projectPath, 'scripts', 'dev.js');

        const devJsContent = `/**
 * Development Server
 * Auto-generated by Project Doctor
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

const mimeTypes = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
    let filePath = path.join(PUBLIC_DIR, req.url === '/' ? 'index.html' : req.url);
    
    if (!filePath.startsWith(PUBLIC_DIR)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
    }
    
    const ext = path.extname(filePath);
    const contentType = mimeTypes[ext] || 'application/octet-stream';
    
    fs.readFile(filePath, (err, content) => {
        if (err) {
            if (err.code === 'ENOENT') {
                res.writeHead(404);
                res.end('404 Not Found');
            } else {
                res.writeHead(500);
                res.end('500 Internal Server Error');
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

server.listen(PORT, () => {
    console.log(\`\\n✅ Server started on http://localhost:\${PORT}\\n\`);
    
    const url = \`http://localhost:\${PORT}\`;
    const start = process.platform === 'win32' ? 'start' : 
                  process.platform === 'darwin' ? 'open' : 'xdg-open';
    
    spawn(start, [url], { shell: true, detached: true, stdio: 'ignore' }).unref();
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(\`\\n❌ Port \${PORT} is already in use!\\n\`);
    } else {
        console.error(\`\\n❌ Server error:\`, err.message, '\\n');
    }
    process.exit(1);
});

process.on('SIGINT', () => {
    console.log('\\n\\n👋 Shutting down...\\n');
    server.close(() => process.exit(0));
});
`;

        await fs.writeFile(devJsPath, devJsContent, 'utf8');
        this.fixes.push('✅ Créé scripts/dev.js');
    }

    /**
     * Check if directory exists
     */
    async directoryExists(dirPath) {
        try {
            const stats = await fs.stat(dirPath);
            return stats.isDirectory();
        } catch {
            return false;
        }
    }
}
