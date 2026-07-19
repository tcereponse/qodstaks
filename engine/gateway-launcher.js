/**
 * Gateway Launcher - Automatically start and manage Gateway
 */

import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import http from 'http';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class GatewayLauncher {
    constructor() {
        this.gatewayProcess = null;
        this.gatewayPort = 18789;
        this.gatewayHost = 'localhost';
    }

    /**
     * Check if Gateway is running
     */
    async checkGateway() {
        return new Promise((resolve) => {
            const req = http.get(`http://${this.gatewayHost}:${this.gatewayPort}/health`, (res) => {
                resolve(res.statusCode === 200 || res.statusCode === 401); // 401 is OK if not auth yet
            });

            req.on('error', () => {
                resolve(false);
            });

            req.setTimeout(2000, () => {
                req.destroy();
                resolve(false);
            });
        });
    }

    /**
     * Launch Gateway
     */
    async launchGateway() {
        console.log('\n🚀 Lancement du Gateway OpenClaw...\n');

        const gatewayCmd = path.join(__dirname, '..', 'gateway.cmd');

        // Launch Gateway in a new window using the existing .cmd file
        this.gatewayProcess = spawn('cmd.exe', ['/c', 'start', 'cmd.exe', '/k', gatewayCmd], {
            cwd: path.join(__dirname, '..'),
            detached: true,
            stdio: 'ignore'
        });

        this.gatewayProcess.unref();

        console.log('⏳ Attente du démarrage du Gateway...\n');
    }

    /**
     * Wait for Gateway to be ready
     */
    async waitForReady(maxAttempts = 30) {
        for (let i = 0; i < maxAttempts; i++) {
            const isReady = await this.checkGateway();

            if (isReady) {
                console.log('✅ Gateway prêt !\n');
                return true;
            }

            // Wait 1 second between attempts
            await new Promise(resolve => setTimeout(resolve, 1000));
        }

        throw new Error('Gateway n\'a pas démarré dans le temps imparti');
    }

    /**
     * Start Gateway (check if running, launch if needed, wait for ready)
     */
    async start() {
        console.log('🔍 Vérification du Gateway...\n');

        const isRunning = await this.checkGateway();

        if (isRunning) {
            console.log('✅ Gateway déjà en cours d\'exécution\n');
            return true;
        }

        // Launch Gateway
        await this.launchGateway();

        // Wait for ready
        await this.waitForReady();

        return true;
    }

    /**
     * Stop Gateway
     */
    stop() {
        if (this.gatewayProcess) {
            this.gatewayProcess.kill();
            this.gatewayProcess = null;
        }
    }
}
