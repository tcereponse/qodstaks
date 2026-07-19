const http = require('http');

function sendInstructionsToTiger() {
    console.log('🐯 Attempting to send instructions to Tiger agent at 192.168.1.148:18789...');
    
    const instructions = `
Veuillez terminer le projet QOD v4. Voici les instructions détaillées :

1. ANALYSE DU PROJET ACTUEL :
   - Le projet est un monorepo nommé "qod-v4-monorepo"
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

    const postData = JSON.stringify({
        type: 'req',
        id: 'req-chat-' + Date.now(),
        method: 'chat.send',
        params: {
            sessionKey: 'main',
            message: instructions,
            idempotencyKey: require('crypto').randomUUID()
        }
    });

    const options = {
        hostname: '192.168.1.148',
        port: 18789,
        path: '/',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(postData)
        }
    };

    const req = http.request(options, (res) => {
        console.log(`Status: ${res.statusCode}`);
        res.on('data', (chunk) => {
            console.log(`Response: ${chunk}`);
        });
        res.on('end', () => {
            console.log('🎉 Instructions sent to Tiger agent successfully!');
        });
    });

    req.on('error', (e) => {
        console.error(`❌ Problem with request: ${e.message}`);
        console.log('💡 The Tiger agent may be using WebSocket protocol instead of HTTP POST');
    });

    req.write(postData);
    req.end();
}

// Execute the function
sendInstructionsToTiger();