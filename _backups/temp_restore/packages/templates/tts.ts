
import { GoogleGenAI, Modality } from "@google/genai";

/**
 * Service de synthèse vocale (TTS) pour les réponses de Tiger IA.
 */
export const generateSpeech = async (text: string) => {
  // Initialisation à chaque appel pour garantir l'utilisation de la clé API la plus récente
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });
    
    // Retourne les données audio encodées en base64
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  } catch (error) {
    console.error("Erreur de génération vocale (TTS):", error);
    return null;
  }
};
