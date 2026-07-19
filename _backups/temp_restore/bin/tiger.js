#!/usr/bin/env node

const { spawn, exec, execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const readline = require('readline');
const http = require('http');
const os = require('os');

// --- CONFIGURATION DÉFINITIVE E:\QoD ---
const rootDir = "E:\\QoD";
const myPid = process.pid;
let authToken = null;

const args = process.argv.slice(2);
const command = args[0] || 'start';
const liveMode = args.includes('--live') || command === 'live';

function getLocalIp() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) return iface.address;
        }
    }
    return 'localhost';
}

function updateEnvWithIp(ip) {
    const envPath = path.join(rootDir, 'mobile', '.env.local');
    if (fs.existsSync(envPath)) {
        let content = fs.readFileSync(envPath, 'utf8');
        const newContent = content.replace(/EXPO_PUBLIC_API_URL=http:\/\/[0-9.]+:18789/g, `EXPO_PUBLIC_API_URL=http://${ip}:18789`)
            .replace(/OAUTH_SERVER_URL=http:\/\/[0-9.]+:18789/g, `OAUTH_SERVER_URL=http://${ip}:18789`);
        if (content !== newContent) fs.writeFileSync(envPath, newContent);
    }
}

function printBanner(ip) {
    process.stdout.write('\x1bc');
    console.log('\x1b[33m%s\x1b[0m', `
   🐯 TIGER INFINITY v5.0 [NUCLEAR ACTIVE]
   ========================================
   📍 ACCÈS RÉSEAU : http://${ip}:18789
   🚀 ÉTAT DU MOTEUR : OPÉRATIONNEL`);
}

function cleanupPorts() {
    [18789, 8084].forEach(port => {
        try {
            const stdout = execSync(`netstat -ano | findstr :${port}`, { stdio: ['pipe', 'pipe', 'ignore'] }).toString();
            stdout.split('\n').forEach(line => {
                const parts = line.trim().split(/\s+/);
                if (parts.length > 4) {
                    const pid = parts[parts.length - 1];
                    if (pid !== "0" && pid !== myPid.toString()) execSync(`taskkill /F /PID ${pid} /T 2>nul || ver > nul`);
                }
            });
        } catch (e) { }
    });
}

function setupAutostart() {
    const startupFolder = path.join(os.homedir(), 'AppData', 'Roaming', 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup');
    const shortcutPath = path.join(startupFolder, 'TigerLauncher.cmd');
    const cmdContent = `@echo off\ncd /d "${rootDir}"\nstart /min cmd /c "node cli/tiger.js daemon"`;
    fs.writeFileSync(shortcutPath, cmdContent);
    console.log(`✅ [AUTO-START] Raccourci créé dans: ${shortcutPath}`);
    console.log(`🚀 Tiger démarrera tout seul au prochain allumage du PC.`);
}

async function startInfinity(isDaemon = false) {
    const ip = getLocalIp();
    if (!isDaemon) printBanner(ip);

    updateEnvWithIp(ip);
    cleanupPorts();

    if (!isDaemon) console.log('📡 RÉVEIL DES SERVICES...');

    // Gateway & Spec-Generator (en arrière-plan)
    const gatewayPath = path.join(rootDir, 'gateway');
    const specPath = path.join(rootDir, 'spec-generator');
    exec(`start /min cmd /c \"cd /d ${gatewayPath} && npm run dev\"`);
    exec(`start /min cmd /c \"cd /d ${specPath} && npm run dev\"`);

    // Mobile (FENÊTRE VISIBLE pour le scan QR la première fois)
    const mobilePath = path.join(rootDir, 'mobile');
    console.log('📱 Lancement du service Mobile (Scan QR)...');
    exec(`start cmd /k \"cd /d ${mobilePath} && npx expo start --lan --port 8084\"`);

    // Mode Live (Localtunnel)
    if (liveMode) {
        console.log('🌍 [LIVE] Activation du tunnel mondial...');
        exec(`start /min cmd /c \"npx localtunnel --port 18789 --subdomain tiger-qod-v5\"`);
        console.log('✅ [LIVE] Votre Tiger sera accessible sur : https://tiger-qod-v5.loca.lt');
    }

    if (isDaemon) {
        console.log(`[DAEMON] Tiger tourne en arrière-plan (IP: ${ip})`);
        return;
    }

    console.log('\x1b[32m%s\x1b[0m', '\n💎 TIGER EST EN LIGNE ET SYNCHRONISÉ');
    console.log('-------------------------------------------');
    console.log(`🔗 DASHBOARD WEB : http://${ip}:8084`);
    console.log(`📱 EXPO GO (App) : exp://${ip}:8084`);
    console.log('-------------------------------------------');
    console.log('\x1b[33m📸 SCANNEZ LE QR CODE DANS LA NOUVELLE FENÊTRE POUR EXPO GO\x1b[0m\n');

    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, prompt: '\x1b[33mTIGER > \x1b[0m' });
    rl.prompt();

    // --- Système d'Authentification V5 ---
    async function login() {
        let attempts = 0;
        const maxAttempts = 30;

        while (attempts < maxAttempts) {
            attempts++;
            try {
                const success = await new Promise((resolve) => {
                    const loginData = JSON.stringify({ password: 'tiger-nuclear-2026' });
                    const req = http.request({
                        hostname: 'localhost',
                        port: 18789,
                        path: '/api/login',
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Content-Length': Buffer.byteLength(loginData)
                        }
                    }, (res) => {
                        let data = '';
                        res.on('data', (chunk) => data += chunk);
                        res.on('end', () => {
                            try {
                                const response = JSON.parse(data);
                                if (response.success) {
                                    authToken = response.token;
                                    console.log('✅ [AUTH] Connexion Nuclear établie.');
                                    resolve(true);
                                } else {
                                    resolve(false);
                                }
                            } catch (e) { resolve(false); }
                        });
                    });
                    req.on('error', () => resolve(false));
                    req.write(loginData);
                    req.end();
                });

                if (success) return true;

                if (attempts === 1) process.stdout.write('⏳ [AUTH] En attente du Gateway...');
                else process.stdout.write('.');

            } catch (err) { }
            await new Promise(resolve => setTimeout(resolve, 2000));
        }
        console.log('\n❌ [AUTH] Impossible de se connecter au Gateway.');
        return false;
    }

    login(); // Lancer en arrière plan

    // --- Système de Synchronisation Temps Réel (Polling léger) ---
    // Permet d'afficher les messages WhatsApp ou Mobile directement dans le CLI
    let lastHistoryId = 0;
    setInterval(() => {
        if (!authToken) return;
        const req = http.get({
            hostname: 'localhost',
            port: 18789,
            path: '/api/chat/history',
            headers: { 'Authorization': `Bearer ${authToken}` }
        }, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                try {
                    const history = JSON.parse(data);
                    if (!Array.isArray(history)) return;

                    history.forEach(msg => {
                        const msgId = Number(msg.id);
                        if (msgId > lastHistoryId) {
                            // On n'affiche pas nos propres messages utilisateur déjà affichés
                            const isLocalUser = msg.role === 'user' && !msg.source;
                            if (!isLocalUser) {
                                const sourceTag = msg.source ? `[\x1b[36m${msg.source.toUpperCase()}\x1b[0m] ` : '';
                                const color = msg.role === 'user' ? '\x1b[33m' : '\x1b[32m';
                                const roleName = msg.role === 'user' ? 'USER' : 'TIGER';

                                // On efface la ligne actuelle (prompt) pour écrire le message reçu
                                process.stdout.clearLine(0);
                                process.stdout.cursorTo(0);
                                console.log(`${sourceTag}${color}${roleName} >\x1b[0m ${msg.text}\n`);
                                rl.prompt(true);
                            }
                            lastHistoryId = msg.id;
                        }
                    });
                } catch (e) { }
            });
        }).on('error', () => { });
    }, 2000);

    rl.on('line', async (line) => {
        const input = line.trim();
        if (!input) { rl.prompt(); return; }

        if (input === 'stop' || input === 'exit') {
            cleanupPorts();
            process.exit(0);
        } else if (input === 'help') {
            console.log('\n🐯 COMMANDES TIGER :');
            console.log('-------------------');
            console.log('🚀 start      : Lancement standard');
            console.log('🌍 live       : Lancement avec accès mondial (Localtunnel)');
            console.log('🤖 autostart  : Configurer Tiger au démarrage du PC');
            console.log('🏗️ /nuclear   : Générer un nouveau projet via l\'IA (Nuclear Standard)');
            console.log('🛑 stop       : Arrêter tous les services');
            console.log('❓ help       : Afficher ce message\n');
        } else if (input === 'autostart') {
            setupAutostart();
        } else {
            if (!authToken) {
                console.log('\x1b[33m⏳ [AUTH] Pas encore prêt. Attendez la connexion Nuclear...\x1b[0m');
                rl.prompt();
                return;
            }

            if (input === '/nuclear') {
                console.log('\n\x1b[35m☢️ INITIALISATION DU MOTEUR NUCLEAR\x1b[0m');
                rl.question('\x1b[36m🏷️ NOM DU PROJET : \x1b[0m', (name) => {
                    rl.question('\x1b[36m🎯 VISION/OBJECTIF : \x1b[0m', async (goal) => {
                        console.log('\x1b[2m🐯 [AI] Forage du Blueprint et Scaffolding en cours...\x1b[0m');

                        try {
                            const postData = JSON.stringify({ prompt: `Projet: ${name}. Goal: ${goal}` });
                            const req = http.request({
                                hostname: 'localhost',
                                port: 18789,
                                path: '/api/nuclear/create',
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Content-Length': Buffer.byteLength(postData),
                                    'Authorization': `Bearer ${authToken}`
                                }
                            }, (res) => {
                                let data = '';
                                res.on('data', (chunk) => data += chunk);
                                res.on('end', () => {
                                    const result = JSON.parse(data);
                                    if (result.success) {
                                        console.log(`\n\x1b[32m✅ [SUCCESS] ${result.message}\x1b[0m\n`);
                                    } else {
                                        console.log(`\x1b[31m❌ [ERROR] ${result.error}\x1b[0m\n`);
                                    }
                                    rl.prompt();
                                });
                            });
                            req.on('error', (e) => {
                                console.log('\x1b[31m❌ Erreur de connexion au Gateway.\x1b[0m');
                                rl.prompt();
                            });
                            req.write(postData);
                            req.end();
                        } catch (e) {
                            console.log('\x1b[31m❌ Échec de la séquence Nuclear.\x1b[0m');
                            rl.prompt();
                        }
                    });
                });
                return;
            }

            console.log('\x1b[2m🐯 [AI] Envoi au Gateway (V5 Router)...\x1b[0m');

            // --- CONTEXT INJECTION (@files:path) ---
            let finalMessage = input;
            const fileRegex = /@files:([^\s]+)/g;
            let match;
            const filesToInject = [];

            while ((match = fileRegex.exec(input)) !== null) {
                filesToInject.push(match[1]);
            }

            if (filesToInject.length > 0) {
                console.log(`\x1b[36m📂 Injection de contexte (${filesToInject.length} fichiers)...\x1b[0m`);
                for (const relativePath of filesToInject) {
                    try {
                        const fullPath = path.join(rootDir, relativePath);
                        if (fs.existsSync(fullPath)) {
                            const content = fs.readFileSync(fullPath, 'utf8');
                            finalMessage += `\n\n--- FILE: ${relativePath} ---\n${content}\n--- END FILE ---\n`;
                        } else {
                            console.log(`\x1b[31m⚠️ Fichier introuvable: ${relativePath} (Ignoré)\x1b[0m`);
                        }
                    } catch (err) {
                        console.log(`\x1b[31m⚠️ Erreur lecture: ${relativePath} (${err.message})\x1b[0m`);
                    }
                }
            }

            const postData = JSON.stringify({ message: finalMessage, model: 'auto' });

            const req = http.request({
                hostname: 'localhost',
                port: 18789,
                path: '/api/chat',
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json; charset=utf-8',
                    'Content-Length': Buffer.byteLength(postData),
                    'Authorization': `Bearer ${authToken}`
                }
            }, (res) => {
                let data = '';
                res.on('data', (chunk) => data += chunk);
                res.on('end', () => {
                    try {
                        const response = JSON.parse(data);
                        if (response.success) {
                            console.log(`\n\x1b[32m🐯 TIGER >\x1b[0m ${response.response}\n`);
                        } else {
                            console.log(`\x1b[31m❌ Erreur Gateway: ${response.error}\x1b[0m`);
                        }
                    } catch (e) {
                        console.log('\x1b[31m❌ Erreur de réponse du Gateway.\x1b[0m');
                    }
                    rl.prompt();
                });
            });

            req.on('error', (e) => {
                console.log(`\x1b[31m❌ Impossible de contacter le Gateway (est-il lancé ?)\x1b[0m`);
                rl.prompt();
            });

            req.write(postData);
            req.end();
            return; // On attend la réponse avant de ré-afficher le prompt via le callback
        }
        rl.prompt();
    });
}

if (command === 'start') startInfinity();
else if (command === 'live') {
    startInfinity();
} else if (command === 'daemon') startInfinity(true);
else if (command === 'autostart') setupAutostart();
else if (command === 'help') {
    console.log('\n🐯 COMMANDES TIGER :');
    console.log('-------------------');
    console.log('🚀 start      : Lancement standard');
    console.log('🌍 live       : Lancement avec accès mondial (Localtunnel)');
    console.log('🤖 autostart  : Configurer Tiger au démarrage du PC');
    console.log('🏗️ /nuclear   : Générer un nouveau projet via l\'IA (Nuclear Standard)');
    console.log('🛑 stop       : Arrêter tous les services');
    console.log('❓ help       : Afficher ce message\n');
}
