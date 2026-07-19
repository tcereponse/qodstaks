
import { GoogleGenAI, Modality, Type, LiveServerMessage } from "@google/genai";
import { decodeBase64, encodeBase64, decodeAudioData, createPcmBlob } from "./genererDeLaParole/audioUtils";
import { generateSpeech } from "./genererDeLaParole/tts";

// Ré-export des utilitaires pour maintenir la compatibilité avec ChatScreen.tsx
export { decodeBase64, encodeBase64, decodeAudioData, createPcmBlob, generateSpeech };

export const mapModelId = (uiModel: string): string => {
  const mapping: Record<string, string> = {
    'DeepSeek-V3': 'gemini-3-flash-preview',
    'GPT-4o': 'gemini-3-flash-preview',
    'Claude 3.5 Sonnet': 'gemini-3-pro-preview',
    'Gemini 3 Pro': 'gemini-3-pro-preview',
    'Llama 3.1 405B': 'gemini-3-pro-preview',
  };
  return mapping[uiModel] || 'gemini-3-flash-preview';
};

export const generateGatewayResponse = async (prompt: string, uiModel: string = 'DeepSeek-V3') => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  const modelId = mapModelId(uiModel);
  
  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        systemInstruction: `You are Tiger IA, the core intelligence of QOD (Quick Operations Dashboard). 
        You are currently simulating the persona of: ${uiModel}.
        You are part of the OpenCliw architecture, acting as a multi-LLM gateway.
        Commands:
        - /list: List current projects.
        - /map: Triggers a visual architecture map.
        - /check: Performs a status check on services.
        If the user asks for news or up-to-date info, always use Google Search.`,
        tools: [{ googleSearch: {} }]
      },
    });

    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.map((chunk: any) => chunk.web)
      .filter((web: any) => web && web.uri);

    return {
      text: response.text || "Communication timeout.",
      sources: sources || []
    };
  } catch (error: any) {
    console.error("Gateway Error:", error);
    return { text: "Gateway Error: Verify your API connection.", sources: [] };
  }
};

export const getLiveSession = (callbacks: any) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  return ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-12-2025',
    callbacks,
    config: {
      responseModalities: [Modality.AUDIO],
      outputAudioTranscription: {},
      inputAudioTranscription: {},
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }
      },
      systemInstruction: "You are Tiger IA, a helpful and technical AI assistant. Use a natural, friendly tone. You can control the user's projects and skills. Keep responses concise as this is a voice conversation."
    }
  });
};
