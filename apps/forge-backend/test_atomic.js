const aiService = require('./src/aiService');

async function run() {
    try {
        console.log("Démarrage du test atomique direct...");
        const result = await aiService.forgeAtomicFlow("Un dashboard d'administration pour ecran+ avec des métriques et un canvas d'interaction.", null, [], {
            projectName: "ecran_plus_test_direct",
            targetEngine: "web-react-vite-heroui-canvas"
        });
        console.log("Résultat:", result);
    } catch (e) {
        console.error("Erreur fatale:", e);
    }
}

run();
