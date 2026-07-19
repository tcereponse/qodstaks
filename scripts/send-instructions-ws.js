const WebSocket = require('ws');

function sendInstructionsToTiger() {
    console.log('🐯 Connecting to Tiger agent via WebSocket at ws://192.168.1.148:18789...');

    // Connect to the Tiger agent
    const ws = new WebSocket('ws://192.168.1.148:18789');

    ws.on('open', function open() {
        console.log('✅ Connected to Tiger agent');

        // Send the authentication message
        const authMessage = {
            type: 'req',
            id: 'connect-' + Date.now(),
            method: 'connect',
            params: {
                minProtocol: 3,
                maxProtocol: 3,
                client: {
                    id: 'instruction-sender',
                    displayName: 'Instruction Sender',
                    version: '1.0.0',
                    platform: 'cli',
                    mode: 'webchat'
                },
                auth: { 
                    token: 'ee5e5a5c6d187635315a76859edc18eedb17b5c0fcaebad4' 
                },
                role: 'operator',
                scopes: ['operator.read', 'operator.write', 'operator.admin'],
                locale: 'fr-FR',
                userAgent: 'InstructionSender/1.0.0 (Windows)'
            }
        };

        console.log('📤 Sending authentication...');
        ws.send(JSON.stringify(authMessage));
    });

    ws.on('message', function incoming(data) {
        const message = JSON.parse(data.toString());
        console.log('📥 Received from Tiger:', message);

        // If authentication was successful, send instructions
        if (message.ok && message.method === 'connect') {
            console.log('✅ Authentication successful');
            
            const instructions = `
Veuillez terminer le projet QOD v4. Voici les instructions détaillées :

1. ANALYSE DU PROJET ACTUEL :
   - Le projet est un monorepo nomné "qod-v4-monorepo"
   - Il s'agit d'une plateforme d'assistance WhatsApp alimentée par l'IA
   - Les services principaux sont : gateway, mobile, spec-generator

2. TÂCHES À RÉALISER :
   - Finaliser l'intégration des services manquants
   - Assurer la synchronisation complète entre les différents services
   - Tester la communication complète entre le client mobile et le serveur
   - Valider la fonctionnalité de génération de spécifications
   - Documenter les fonctionnalités terminées

3. SPÉCIFICATIONS TECHNIQUES :
   - Utiliser le protocole de communication WebSocket
   - Implémenter la gestion des sessions utilisateur
   - Intégrer les services d'IA (Gemini, DeepSeek, etc.)
   - Assurer la persistance des données via Prisma
   - Mettre en place l'authentification sécurisée

4. VALIDATION FINALE :
   - Effectuer des tests complets de bout en bout
   - Vérifier la stabilité du service WhatsApp
   - Confirmer que toutes les fonctionnalités sont opérationnelles
   - Préparer le déploiement final
            `;

            console.log('📤 Sending instructions to Tiger...');
            
            // Send the instructions as a chat message
            const chatMessage = {
                type: 'req',
                id: 'req-chat-' + Date.now(),
                method: 'chat.send',
                params: {
                    sessionKey: 'main',
                    message: instructions,
                    idempotencyKey: require('crypto').randomUUID()
                }
            };
            
            ws.send(JSON.stringify(chatMessage));
        }
    });

    ws.on('error', function error(err) {
        console.error('❌ WebSocket error:', err.message);
    });

    ws.on('close', function close() {
        console.log('🔒 Connection to Tiger closed');
    });
}

// Execute the function
sendInstructionsToTiger();