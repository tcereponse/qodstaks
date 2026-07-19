/**
 * Project Launcher - Automatically launch projects in browser
 */

import { spawn } from 'child_process';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { ProjectDoctor } from '../skills/project-doctor/project-doctor.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class ProjectLauncher {
    constructor() {
        this.runningServers = new Map();
    }

    /**
     * Detect project type
     */
    async detectProjectType(projectPath) {
        try {
            const files = await fs.readdir(projectPath);

            // Check for package.json (Node.js/React/Vue/Angular)
            if (files.includes('package.json')) {
                const packageJson = JSON.parse(
                    await fs.readFile(path.join(projectPath, 'package.json'), 'utf8')
                );

                // Detect framework
                if (packageJson.dependencies?.react || packageJson.devDependencies?.react) {
                    return { type: 'react', port: 3000 };
                }
                if (packageJson.dependencies?.vue || packageJson.devDependencies?.vue) {
                    return { type: 'vue', port: 8080 };
                }
                if (packageJson.dependencies?.['@angular/core']) {
                    return { type: 'angular', port: 4200 };
                }
                if (packageJson.dependencies?.next) {
                    return { type: 'nextjs', port: 3000 };
                }
                if (packageJson.dependencies?.vite || packageJson.devDependencies?.vite) {
                    return { type: 'vite', port: 5173 };
                }
                if (packageJson.dependencies?.expo || packageJson.devDependencies?.expo) {
                    return { type: 'expo', port: 8081 };
                }

                return { type: 'node', port: 3000 };
            }

            // Check for composer.json (PHP/Laravel)
            if (files.includes('composer.json')) {
                if (files.includes('artisan')) {
                    return { type: 'laravel', port: 8000 };
                }
                return { type: 'php', port: 8000 };
            }

            // Check for Python
            if (files.includes('requirements.txt') || files.includes('pyproject.toml')) {
                if (files.includes('manage.py')) {
                    return { type: 'django', port: 8000 };
                }
                if (files.includes('app.py')) {
                    return { type: 'flask', port: 5000 };
                }
                return { type: 'python', port: 8000 };
            }

            // Check for static HTML
            if (files.includes('index.html')) {
                return { type: 'static', port: 8080 };
            }

            return { type: 'unknown', port: null };
        } catch (error) {
            throw new Error(`Impossible de détecter le type de projet: ${error.message}`);
        }
    }

    /**
     * Get launch command for project type
     */
    getLaunchCommand(projectType, projectPath) {
        const commands = {
            react: {
                install: 'npm install',
                start: 'npm start',
                shell: 'cmd.exe',
                args: ['/c']
            },
            vue: {
                install: 'npm install',
                start: 'npm run dev',
                shell: 'cmd.exe',
                args: ['/c']
            },
            angular: {
                install: 'npm install',
                start: 'ng serve',
                shell: 'cmd.exe',
                args: ['/c']
            },
            nextjs: {
                install: 'npm install',
                start: 'npm run dev',
                shell: 'cmd.exe',
                args: ['/c']
            },
            vite: {
                install: 'npm install',
                start: 'npm run dev',
                shell: 'cmd.exe',
                args: ['/c']
            },
            node: {
                install: 'npm install',
                start: 'npm start',
                shell: 'cmd.exe',
                args: ['/c']
            },
            laravel: {
                install: 'composer install',
                start: 'php artisan serve',
                shell: 'cmd.exe',
                args: ['/c']
            },
            php: {
                install: null,
                start: 'php -S localhost:8000',
                shell: 'cmd.exe',
                args: ['/c']
            },
            django: {
                install: 'pip install -r requirements.txt',
                start: 'python manage.py runserver',
                shell: 'cmd.exe',
                args: ['/c']
            },
            flask: {
                install: 'pip install -r requirements.txt',
                start: 'python app.py',
                shell: 'cmd.exe',
                args: ['/c']
            },
            static: {
                install: null,
                start: 'python -m http.server 8080',
                shell: 'cmd.exe',
                args: ['/c']
            },
            expo: {
                install: 'npm install',
                start: 'npx expo start --web',
                shell: 'cmd.exe',
                args: ['/c']
            }
        };

        return commands[projectType.type] || null;
    }

    /**
     * Launch project
     */
    async launchProject(projectPath, onLog = null) {
        try {
            // 🩺 STEP 1: Diagnose and auto-fix project issues
            if (onLog) onLog(`🩺 Diagnostic automatique du projet...`);
            const doctor = new ProjectDoctor();
            await doctor.diagnoseAndFix(projectPath);

            // Detect project type
            if (onLog) onLog(`🔍 Détection du type de projet...`);
            const projectType = await this.detectProjectType(projectPath);

            if (projectType.type === 'unknown') {
                throw new Error('Type de projet non reconnu.');
            }

            if (onLog) onLog(`✅ Type détecté : ${projectType.type.toUpperCase()}`);

            // Get launch command
            const command = this.getLaunchCommand(projectType, projectPath);

            if (!command) {
                throw new Error(`Commande de lancement non disponible pour ${projectType.type}`);
            }

            // Check if dependencies need to be installed
            if (command.install) {
                if (onLog) onLog(`📦 Vérification des dépendances...`);
                const needsInstall = await this.needsDependencyInstall(projectPath, projectType.type);

                if (needsInstall) {
                    if (onLog) onLog(`⏳ Installation des dépendances...`);
                    await this.runCommand(command.install, projectPath);
                    if (onLog) onLog(`✅ Dépendances installées`);
                }
            }

            // Launch server
            if (onLog) onLog(`🚀 Lancement du serveur...`);
            const serverProcess = this.startServer(command.start, projectPath, onLog);

            // Store running server
            this.runningServers.set(projectPath, {
                process: serverProcess,
                port: projectType.port,
                type: projectType.type
            });

            // Wait a bit
            await new Promise(resolve => setTimeout(resolve, 3000));

            // Open browser (optional if TUI is enough)
            const url = `http://localhost:${projectType.port}`;
            if (!onLog) { // Only open browser if not in TUI mode
                this.openBrowser(url);
            }

            if (onLog) onLog(`\n✅ Projet lancé avec succès !`);
            if (onLog) onLog(`📍 URL : ${url}`);
            if (onLog) onLog(`⚠️  Pour arrêter le serveur, utilisez Ctrl+C dans le terminal\n`);

            return {
                success: true,
                url,
                port: projectType.port,
                type: projectType.type
            };

        } catch (error) {
            throw new Error(`Erreur de lancement : ${error.message}`);
        }
    }

    /**
     * Check if dependencies need to be installed
     */
    async needsDependencyInstall(projectPath, projectType) {
        try {
            if (projectType === 'react' || projectType === 'vue' || projectType === 'node' || projectType === 'nextjs' || projectType === 'angular' || projectType === 'vite') {
                const nodeModulesPath = path.join(projectPath, 'node_modules');
                try {
                    await fs.access(nodeModulesPath);
                    return false; // node_modules exists
                } catch {
                    return true; // node_modules doesn't exist
                }
            }
            return false;
        } catch {
            return true;
        }
    }

    /**
     * Run command and wait for completion
     */
    runCommand(command, cwd) {
        return new Promise((resolve, reject) => {
            const process = spawn('cmd.exe', ['/c', command], {
                cwd,
                stdio: 'inherit'
            });

            process.on('close', (code) => {
                if (code === 0) {
                    resolve();
                } else {
                    reject(new Error(`Command failed with code ${code}`));
                }
            });

            process.on('error', reject);
        });
    }

    /**
     * Start server in background with optional log capturing
     */
    startServer(command, cwd, onLog = null) {
        if (onLog) {
            // Direct launch to capture logs
            const serverProcess = spawn('cmd.exe', ['/c', command], {
                cwd,
                detached: false,
                stdio: 'pipe'
            });

            serverProcess.stdout.on('data', (data) => onLog(data.toString()));
            serverProcess.stderr.on('data', (data) => onLog(data.toString()));

            return serverProcess;
        } else {
            // Classic launch in new window
            const serverProcess = spawn('cmd.exe', ['/c', 'start', 'cmd.exe', '/k', command], {
                cwd,
                detached: true,
                stdio: 'ignore'
            });
            serverProcess.unref();
            return serverProcess;
        }
    }

    /**
     * Open browser
     */
    openBrowser(url) {
        spawn('cmd.exe', ['/c', 'start', url], {
            detached: true,
            stdio: 'ignore'
        }).unref();
    }

    /**
     * Stop server
     */
    stopServer(projectPath) {
        const server = this.runningServers.get(projectPath);
        if (server && server.process) {
            server.process.kill();
            this.runningServers.delete(projectPath);
            return true;
        }
        return false;
    }

    /**
     * Get running servers
     */
    getRunningServers() {
        return Array.from(this.runningServers.entries()).map(([path, info]) => ({
            path,
            port: info.port,
            type: info.type,
            url: `http://localhost:${info.port}`
        }));
    }
}
