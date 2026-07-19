/**
 * 🐯 TIGER BRIDGE (SupDesign Integrated)
 * Service unifié pour la communication entre l'UI React Native et le Cerveau Tiger.
 */
import axios from 'axios';

const FORGE_URL = 'http://127.0.0.1:18791';
const GATEWAY_URL = 'http://127.0.0.1:18789';

const TigerBridge = {
    /**
     * Envoie un message au cerveau central (Forge-Backend)
     */
    async askForge(message, projectPath, context = {}) {
        try {
            const response = await axios.post(`${FORGE_URL}/api/chat`, {
                message,
                projectPath,
                projectContext: {
                    ...context,
                    source: 'sup-dashboard',
                    workMode: 'dev'
                }
            });
            return response.data.reply;
        } catch (error) {
            console.error('🐯 [BRIDGE] Forge-Backend Error:', error.message);
            throw error;
        }
    },

    /**
     * Liste les fichiers d'un projet
     */
    async listFiles(rootPath) {
        try {
            const response = await fetch(`${FORGE_URL}/api/list-files?rootPath=${encodeURIComponent(rootPath)}`);
            return await response.json();
        } catch (error) {
            console.error('🐯 [BRIDGE] File Listing Error:', error.message);
            return [];
        }
    },

    /**
     * Déclenche un scan/audit de projet
     */
    async scanProject(rootPath) {
        try {
            const response = await axios.post(`${FORGE_URL}/api/scan`, { rootPath });
            return response.data;
        } catch (error) {
            console.error('🐯 [BRIDGE] Scan error:', error.message);
            throw error;
        }
    }
};

export default TigerBridge;
