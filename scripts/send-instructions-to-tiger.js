import { TigerClient } from './shared/index.ts';

async function sendInstructionsToTiger() {
    console.log('🐯 Connecting to Tiger agent...');
    
    // Create TigerClient instance with the provided URL
    const tigerClient = new TigerClient({
        url: 'http://192.168.1.148:18789',
        token: 'ee5e5a5c6d187635315a76859edc18eedb17b5c0fcaebad4',
        onConnect: () => {
            console.log('✅ Successfully connected to Tiger');
            
            // Send the project completion instructions to Tiger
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
            
            console.log('📤 Sending instructions to Tiger...');
            tigerClient.sendChatRequest(instructions, 'auto');
        },
        onMessage: (data) => {
            console.log('🐯 Tiger Response:', data);
        },
        onLogs: (data) => {
            console.log('📝 Tiger Logs:', data);
        }
    });
    
    console.log('🎉 Instructions sent to Tiger agent successfully!');
}

// Execute the function
sendInstructionsToTiger();