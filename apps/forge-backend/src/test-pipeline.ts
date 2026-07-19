import { CognitivePipeline } from './services/cognitive-pipeline';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config();

async function runTest() {
    console.log('🐯 [TEST-PIPELINE] Démarrage du test d\'élite...');

    const testPrompt = "Créer un gestionnaire de tâches collaboratif nommé 'Nexus Task Manager' avec une stack Next.js, Supabase et une interface ultra-premium (glassmorphism, animations fluides).";

    try {
        const result = await CognitivePipeline.runElite(testPrompt, (step, output) => {
            console.log(`\n--- STEP COMPLETED: ${step.toUpperCase()} ---`);
            console.log(output);
        });

        console.log('\n==========================================');
        console.log('🐯 [TEST-PIPELINE] RÉSULTAT FINAL GÉNÉRÉ');
        console.log('==========================================\n');
        console.log(result.response);

        console.log('\n==========================================');
        console.log('🐯 [TEST-PIPELINE] AUDIT DU PIPELINE');
        console.log('==========================================');
        console.log(JSON.stringify(result.audit, null, 2));

    } catch (err) {
        console.error('❌ [TEST-PIPELINE] Échec du test :', err);
    }
}

runTest();
