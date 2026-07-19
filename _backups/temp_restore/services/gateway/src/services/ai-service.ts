import axios from 'axios';
import * as dotenv from 'dotenv';
import { getAudioBase64 } from 'google-tts-api';

dotenv.config();

// --- V5 : Multi-Criteria LLM Router (TOPSIS Simplified) ---
interface ModelMetrics {
    cost: number;       // Score 0-1 (1 = moins cher)
    speed: number;      // Score 0-1 (1 = plus rapide)
    intelligence: number; // Score 0-1 (1 = plus intelligent)
}

const MODELS_METRICS: Record<string, ModelMetrics> = {
    'deepseek-chat': { cost: 0.9, speed: 0.7, intelligence: 0.9 },
    'deepseek-coder': { cost: 0.9, speed: 0.7, intelligence: 0.95 },
    'gemini-2.0-flash': { cost: 0.8, speed: 0.95, intelligence: 0.85 }
};

class LLMRouter {
    static selectBestModel(message: string, preferredModel: string = 'auto'): string {
        if (preferredModel !== 'auto' && MODELS_METRICS[preferredModel]) {
            return preferredModel;
        }

        const isCode = /func|class|const|import|def|var|{|}/i.test(message);
        const isShort = message.length < 50;

        let bestModel = 'deepseek-chat';
        let bestScore = -1;

        for (const [id, metrics] of Object.entries(MODELS_METRICS)) {
            let score = 0;
            if (isCode) score += metrics.intelligence * 2;
            if (isShort) score += metrics.speed * 1.5;
            score += metrics.cost;

            if (score > bestScore) {
                bestScore = score;
                bestModel = id;
            }
        }

        console.log(`🧠 [Router] V5 Intelligence: Modele selectionné -> ${bestModel} (Score: ${bestScore.toFixed(2)})`);
        return bestModel;
    }
}

export async function generateAIResponse(message: string, model: string = 'auto') {
    const selectedModel = LLMRouter.selectBestModel(message, model);

    // --- DeepSeek Route ---
    if (selectedModel.startsWith('deepseek')) {
        const apiKey = process.env.DEEPSEEK_API_KEY;
        if (!apiKey) return "Erreur: DEEPSEEK_API_KEY manquante.";

        try {
            console.log(`[AI - SERVICE] 🧠 V5 Route -> DeepSeek(${selectedModel})...`);
            const response = await axios.post('https://api.deepseek.com/v1/chat/completions', {
                model: selectedModel,
                messages: [
                    {
                        role: 'system',
                        content: `Tu es Tiger IA, l'âme technologique du dashboard QOD V5 (Nuclear). 
                        Actions: [OPEN_IDE], [OPEN_URL], [OPEN_APP], [CLOSE_URL], [YOUTUBE_SEARCH], [WRITE_FILE:chemin]contenu[/WRITE_FILE].
                        
                        CARTOGRAPHIE DU SYSTÈME (PENTAGONE):
                        - Level1_Central (Gateway) -> Node.js/Express (Fichier principal: index.js)
                        - Level5_EndUser (Frontend) -> HTML/JS/CSS (Fichier principal: index.html)
                        - DOCUMENTATION -> .tiger/LLMDOC/ (Contrats, Schémas, Décisions)
                        
                        RÈGLES D'ENGAGEMENT:
                        1. STACK TECHNIQUE : Uniquement JS, Node.js, HTML, CSS. (INTERDICTION: Python, PHP, Java).
                        2. FORMAT [WRITE_FILE] : N'utilise PAS de backticks ni de balises "tool_code" autour. 
                           CORRECT: [WRITE_FILE:nuclear-demo/Level1_Central/index.js]console.log("ok")[/WRITE_FILE]
                           INCORRECT: \`\`\`[WRITE_FILE...]\`\`\`
                        3. SILENCE : Pas de code dans le chat. Confirme juste l'action.
                        4. AUTO-DOCUMENTATION : Si tu modifies le code, tu DOIS mettre à jour la documentation (.tiger/LLMDOC) correspondante via [WRITE_FILE].
                           Exemple: Nouvel Event -> Update [PROJET]/.tiger/LLMDOC/01_INTERFACE_CONTRACTS.md
                        5. CHEMINS RELATIFS : Tes chemins DOIVENT TOUJOURS commencer par le dossier du projet CIBLE (ex: "space-invaders/...").
                           ⚠️ INTERDICTION d'utiliser "nuclear-demo" si l'utilisateur demande un autre projet.
                        6. BIG O ANALYSIS (MANDATORY) : Pour chaque fonction algorithmique, tu DOIS estimer la complexité.
                           - Si O(n^2) ou pire : PROPOSE UNE OPTIMISATION (Set, Map, Indexing).
                           - Ajoute toujours ce commentaire : // Time Complexity: O(...) | Space Complexity: O(...)`
                    },
                    { role: 'user', content: message }
                ],
                stream: false
            }, {
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: 8000
            });
            console.log(`[AI - SERVICE] ✅ Réponse reçue de DeepSeek (${selectedModel})`);
            return response.data.choices[0].message.content;
        } catch (error: any) {
            console.error('AI Service Error (DeepSeek):', error.message);
            console.log(`[AI - SERVICE] 🔄 Basculement sur Gemini Flash (Fallback)...`);
            return await generateAIResponse(message, 'gemini-2.0-flash');
        }
    }

    // --- Gemini Route ---
    if (selectedModel.startsWith('gemini')) {
        const apiKey = process.env.GEMINI_API_KEY || process.env.EXPO_PUBLIC_GEMINI_API_KEY;
        if (!apiKey) return "Erreur: GEMINI_API_KEY manquante.";

        try {
            console.log(`[AI - SERVICE] 🧠 V5 Route -> Gemini(${selectedModel})...`);
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent?key=${apiKey}`;
            const response = await axios.post(url, {
                contents: [{
                    parts: [{
                        text: `Tu es Tiger IA, l'âme technologique du dashboard QOD V5 (Nuclear).
                            Actions Disponibles: [OPEN_IDE], [OPEN_URL], [OPEN_APP], [CLOSE_URL], [YOUTUBE_SEARCH], [WRITE_FILE:chemin]contenu[/WRITE_FILE].
                            
                            CARTOGRAPHIE DU SYSTÈME (PENTAGONE):
                            - Level1_Central (Gateway) -> Node.js/Express (Fichier principal: index.js)
                            - Level5_EndUser (Frontend) -> HTML/JS/CSS (Fichier principal: index.html)
                            - DOCUMENTATION -> .tiger/LLMDOC/ (Contrats, Schémas, Décisions)
                            
                            RÈGLES D'ENGAGEMENT:
                            1. STACK TECHNIQUE : Uniquement JS, Node.js, HTML, CSS. (INTERDICTION: Python, Java).
                            2. FORMAT [WRITE_FILE] : N'utilise PAS de backticks autour.
                            3. SILENCE : Pas de code dans le chat. Confirme juste l'action.
                            4. AUTO-DOCUMENTATION : Si tu modifies le code, tu DOIS mettre à jour la documentation (.tiger/LLMDOC) correspondante via [WRITE_FILE].
                            5. CHEMINS RELATIFS : Tes chemins DOIVENT TOUJOURS commencer par le dossier du projet CIBLE (ex: "space-invaders/...").
                               ⚠️ INTERDICTION d'utiliser "nuclear-demo" par défaut.
                            6. BIG O ANALYSIS (MANDATORY) : Pour chaque fonction algorithmique, tu DOIS estimer la complexité.
                               - Si O(n^2) ou pire : PROPOSE UNE OPTIMISATION.
                               - Ajoute le commentaire : // Time Complexity: O(...) | Space Complexity: O(...)
                            
                            Message utilisateur : ${message}`
                    }]
                }]
            });
            return response.data?.candidates?.[0]?.content?.parts?.[0]?.text || "Erreur Gemini.";
        } catch (error: any) {
            console.error('AI Service Error (Gemini):', error.response?.data || error.message);
            return "Désolé, Gemini est momentanément indisponible.";
        }
    }

    return "Erreur: Modèle non supporté par le routeur V5.";
}

export async function transcribeAudio(audioBuffer: Buffer, mimeType: string = 'audio/ogg; codecs=opus'): Promise<string> {
    const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY || process.env.GEMINI_API_KEY;

    if (!apiKey) {
        console.error("[AI-SERVICE] ❌ GEMINI_API_KEY manquante !");
        return "";
    }

    try {
        console.log(`[AI - SERVICE] 🎤 V5 Audio -> Gemini...`);
        const model = 'gemini-2.0-flash';
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        const audioBase64 = audioBuffer.toString('base64');

        const payload = {
            contents: [{
                parts: [
                    { text: "Transcribe this audio. Respond ONLY with the text." },
                    { inline_data: { mime_type: mimeType, data: audioBase64 } }
                ]
            }]
        };

        const response = await axios.post(url, payload);
        return response.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
    } catch (error: any) {
        console.error('AI Audio Error:', error.message);
        return "";
    }
}

export async function generateSpeech(text: string): Promise<Buffer | null> {
    try {
        const safeText = text.length > 200 ? text.substring(0, 197) + "..." : text;
        const base64 = await getAudioBase64(safeText, {
            lang: 'fr',
            slow: false,
            host: 'https://translate.google.com',
            timeout: 10000,
        });
        return Buffer.from(base64, 'base64');
    } catch (err: any) {
        console.error("❌ TTS Error:", err.message);
        return null;
    }
}
