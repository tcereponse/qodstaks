'use strict';

/**
 * 🐯 AudioService — STT + TTS pour Tiger IA
 * ================================================================
 * Mini Dor #4: Speech-to-Text + Text-to-Speech
 * Ported from QoD gateway/src/services/ai-service.ts
 *
 * STT: Google Gemini API (transcription audio → texte)
 * TTS: Google Text-to-Speech REST API (texte → MP3 buffer)
 *
 * Env vars requis:
 *   GEMINI_API_KEY — Pour STT via Gemini multimodal
 *   GOOGLE_TTS_KEY — Pour TTS (peut être même clé que Gemini)
 *
 * Exports:
 *   transcribeAudio(buffer, mimeType) — Buffer audio → string
 *   generateSpeech(text, voice)       — string → Buffer MP3
 *   AudioService                       — Classe complète
 */

const https = require('https');
const { AdaptiveCache } = require('./smartCache');

// Cache pour les synthèses vocales (évite de regénérer le même texte)
const ttsCache = new AdaptiveCache({ ttl: 3600, maxSize: 100, name: 'tts' });

// ── STT — Speech-to-Text via Gemini ────────────────────────────
/**
 * Transcrit un buffer audio en texte via Gemini multimodal.
 * @param {Buffer} audioBuffer
 * @param {string} mimeType  — ex: 'audio/mp4', 'audio/webm', 'audio/ogg'
 * @returns {Promise<string>}
 */
async function transcribeAudio(audioBuffer, mimeType = 'audio/mp4') {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.warn('[AudioService] ⚠️ GEMINI_API_KEY manquante — transcription désactivée');
        return null;
    }

    if (!audioBuffer || audioBuffer.length === 0) {
        console.warn('[AudioService] ⚠️ Buffer audio vide');
        return null;
    }

    console.log(`🎤 [AudioService] Transcription audio (${Math.round(audioBuffer.length / 1024)}KB, ${mimeType})...`);

    const audioBase64 = audioBuffer.toString('base64');
    const requestBody = JSON.stringify({
        contents: [{
            parts: [
                {
                    inlineData: {
                        mimeType: mimeType,
                        data: audioBase64
                    }
                },
                {
                    text: 'Transcris exactement ce message audio. Réponds uniquement avec le texte transcrit, sans commentaire. Si tu ne comprends pas, dis "Transcription impossible".'
                }
            ]
        }],
        generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 1024
        }
    });

    return new Promise((resolve) => {
        const options = {
            hostname: 'generativelanguage.googleapis.com',
            path: `/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(requestBody)
            }
        };

        const req = https.request(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const json = JSON.parse(data);
                    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
                    if (text && !text.includes('Transcription impossible')) {
                        console.log(`🎤 [AudioService] ✅ Transcription: "${text.slice(0, 80)}..."`);
                        resolve(text);
                    } else {
                        console.warn('[AudioService] ⚠️ Transcription vide ou échec');
                        resolve(null);
                    }
                } catch (e) {
                    console.error('[AudioService] ❌ Erreur parsing STT:', e.message);
                    resolve(null);
                }
            });
        });

        req.setTimeout(15000, () => {
            console.error('[AudioService] ⏱️ Timeout STT (15s)');
            req.destroy();
            resolve(null);
        });

        req.on('error', (e) => {
            console.error('[AudioService] ❌ Erreur réseau STT:', e.message);
            resolve(null);
        });

        req.write(requestBody);
        req.end();
    });
}

// ── TTS — Text-to-Speech via Google TTS ────────────────────────
/**
 * Génère du speech à partir d'un texte via Google Cloud TTS API.
 * @param {string} text     — Texte à synthétiser
 * @param {string} voice    — Voix à utiliser (défaut: fr-FR-Wavenet-B)
 * @returns {Promise<Buffer|null>}
 */
async function generateSpeech(text, voice = 'fr-FR-Wavenet-B') {
    const apiKey = process.env.GOOGLE_TTS_KEY || process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.warn('[AudioService] ⚠️ GOOGLE_TTS_KEY manquante — TTS désactivé');
        return null;
    }

    if (!text || text.trim().length === 0) return null;

    // Nettoyer le texte pour TTS (supprimer markdown, actions, etc.)
    const cleanText = text
        .replace(/\[[\w_]+:[^\]]*\]/g, '') // Supprime les actions Tiger
        .replace(/\*\*/g, '')
        .replace(/#+\s/g, '')
        .replace(/```[\s\S]*?```/g, '[code]')
        .replace(/`[^`]+`/g, '')
        .slice(0, 3000); // Limite à 3000 chars

    if (!cleanText.trim()) return null;

    // Cache check
    const cacheKey = `tts::${cleanText.slice(0, 100)}::${voice}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
        console.log(`⚡ [AudioService] TTS cache hit`);
        return cached;
    }

    console.log(`🔊 [AudioService] Génération TTS (${cleanText.length} chars, voice: ${voice})...`);

    const requestBody = JSON.stringify({
        input: { text: cleanText },
        voice: {
            languageCode: voice.split('-').slice(0, 2).join('-'),
            name: voice,
            ssmlGender: voice.includes('-B') ? 'MALE' : 'FEMALE'
        },
        audioConfig: {
            audioEncoding: 'MP3',
            speakingRate: 1.05,
            pitch: 0.0,
            volumeGainDb: 0.0
        }
    });

    return new Promise((resolve) => {
        const options = {
            hostname: 'texttospeech.googleapis.com',
            path: `/v1/text:synthesize?key=${apiKey}`,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(requestBody)
            }
        };

        const req = https.request(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const json = JSON.parse(data);
                    if (json.audioContent) {
                        const audioBuffer = Buffer.from(json.audioContent, 'base64');
                        ttsCache.set(cacheKey, audioBuffer);
                        console.log(`🔊 [AudioService] ✅ TTS généré: ${Math.round(audioBuffer.length / 1024)}KB`);
                        resolve(audioBuffer);
                    } else {
                        console.warn('[AudioService] ⚠️ TTS: Pas d\'audioContent dans la réponse', json.error?.message);
                        resolve(null);
                    }
                } catch (e) {
                    console.error('[AudioService] ❌ Erreur parsing TTS:', e.message);
                    resolve(null);
                }
            });
        });

        req.setTimeout(10000, () => {
            console.error('[AudioService] ⏱️ Timeout TTS (10s)');
            req.destroy();
            resolve(null);
        });

        req.on('error', (e) => {
            console.error('[AudioService] ❌ Erreur réseau TTS:', e.message);
            resolve(null);
        });

        req.write(requestBody);
        req.end();
    });
}

// ── AudioService Classe ─────────────────────────────────────────
class AudioService {
    /**
     * Traite un message audio complet:
     * 1. Télécharge / lit le buffer
     * 2. Transcrit (STT)
     * 3. Génère la réponse IA
     * 4. Synthétise audio de réponse (TTS)
     * @param {Buffer} audioBuffer
     * @param {string} mimeType
     * @param {Function} aiHandler  — async (text) => string
     */
    static async processVoiceMessage(audioBuffer, mimeType, aiHandler) {
        const startTime = Date.now();

        // 1. STT
        const transcription = await transcribeAudio(audioBuffer, mimeType);
        if (!transcription) {
            return {
                success: false,
                error: 'Transcription impossible',
                transcription: null,
                aiResponse: null,
                audioResponse: null
            };
        }

        // 2. IA Response
        let aiResponse = '';
        try {
            aiResponse = await aiHandler(transcription);
        } catch (err) {
            console.error('[AudioService] ❌ Erreur IA:', err.message);
            aiResponse = 'Une erreur est survenue lors du traitement de ta question.';
        }

        // 3. TTS
        const audioResponse = await generateSpeech(aiResponse);

        const latency = Date.now() - startTime;
        console.log(`🎙️ [AudioService] Pipeline complet en ${latency}ms`);

        return {
            success: true,
            transcription,
            aiResponse,
            audioBase64: audioResponse ? audioResponse.toString('base64') : null,
            latency
        };
    }

    /**
     * Valide un buffer audio (size, type)
     */
    static validateAudio(buffer, maxSizeMB = 10) {
        if (!buffer || !Buffer.isBuffer(buffer)) {
            return { valid: false, error: 'Buffer audio invalide' };
        }
        if (buffer.length === 0) {
            return { valid: false, error: 'Buffer audio vide' };
        }
        if (buffer.length > maxSizeMB * 1024 * 1024) {
            return { valid: false, error: `Taille max ${maxSizeMB}MB dépassée` };
        }
        return { valid: true };
    }
}

module.exports = {
    transcribeAudio,
    generateSpeech,
    AudioService
};
