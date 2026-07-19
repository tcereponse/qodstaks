
import { GoogleGenAI, Modality, Type, LiveServerMessage } from "@google/genai";
import { generateDeepSeekResponse } from "./deepseekService";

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
  if (uiModel === 'DeepSeek-V3') {
    return await generateDeepSeekResponse(prompt);
  }

  // Always use process.env.API_KEY directly and create instance right before calling
  const ai = new GoogleGenAI({ apiKey: process.env.EXPO_PUBLIC_GEMINI_API_KEY as string });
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

export const generateSpeech = async (text: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.EXPO_PUBLIC_GEMINI_API_KEY as string });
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
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  } catch (error) {
    console.error("Speech Generation Error:", error);
    return null;
  }
};

// Manually implement base64 encoding/decoding as per guidelines
export function decodeBase64(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export function encodeBase64(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const createPcmBlob = (data: Float32Array) => {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encodeBase64(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
};

export const getLiveSession = (callbacks: any) => {
  // Always use process.env.API_KEY directly and create instance right before connecting
  const ai = new GoogleGenAI({ apiKey: process.env.EXPO_PUBLIC_GEMINI_API_KEY as string });
  return ai.live.connect({
    model: 'gemini-2.0-flash-exp',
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
