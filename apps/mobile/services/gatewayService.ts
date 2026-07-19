import { TigerClient } from '@qodstaks/shared';
import axios from 'axios';

class GatewayService {
    private client: TigerClient;
    // Utilise l'IP locale de ton PC (détectée: 192.168.1.148) pour que le mobile puisse se connecter
    private baseUrl: string = process.env.EXPO_PUBLIC_API_URL || 'http://192.168.1.148:18789';

    constructor() {
        console.log("🐯 [GATEWAY] Initialisation via TigerClient sur:", this.baseUrl);
        this.client = new TigerClient({
            url: this.baseUrl
        });
    }

    async getStatus() {
        const response = await axios.get(`${this.baseUrl}/api/status`);
        return response.data;
    }

    async getProjects() {
        const response = await axios.get(`${this.baseUrl}/api/projects`);
        return response.data;
    }

    async getChatHistory() {
        const response = await axios.get(`${this.baseUrl}/api/chat/history`);
        return response.data;
    }

    async createNuclearProject(prompt: string) {
        const response = await axios.post(`${this.baseUrl}/api/nuclear/create`, {
            prompt
        });
        return response.data;
    }

    async transcribeAudio(base64Audio: string, mimeType: string) {
        const response = await axios.post(`${this.baseUrl}/api/audio/transcribe`, {
            audio: base64Audio,
            mimeType
        });
        return response.data;
    }

    sendChatRequest(message: string, model: string) {
        this.client.sendChatRequest(message, model);
    }

    sendIdeCommand(projectPath: string, ide: string) {
        this.client.sendCommand('open_ide', { path: projectPath, ide });
    }

    sendCommand(cmd: string, args: any = {}) {
        this.client.sendCommand(cmd, args);
    }

    onChatResponse(callback: (data: any) => void) {
        return this.client.on('chat:response', callback);
    }

    onLogs(callback: (data: any) => void) {
        return this.client.on('logs', callback);
    }
}

export const gatewayService = new GatewayService();
