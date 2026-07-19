
import makeWASocket, {
    DisconnectReason,
    useMultiFileAuthState,
    fetchLatestBaileysVersion,
    WA_DEFAULT_EPHEMERAL,
    downloadMediaMessage
} from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import path from 'path';
import pino from 'pino';
import qrcode from 'qrcode-terminal';
import { generateAIResponse, transcribeAudio, generateSpeech } from './ai-service';
import { ProjectManager } from './project-manager';
import { WebService } from './web-service';
import { outboundFilter } from '../safety/outbound-filter';
import { inboundFilter } from '../safety/inbound-filter';
import { enforceChatGuards } from '../guards/enforce';
import { canExecuteAction, parseAndValidateUrl } from '../actions/action-policy';
import { recordActionDecision } from '../audit/recorders';
import axios from 'axios';

export class WhatsAppService {
    private sock: any;
    private projectManager: ProjectManager;
    private authPath: string = path.resolve(__dirname, '../../auth/whatsapp');
    private logger = pino({ level: 'silent' });
    private isReady: boolean = false;

    private webService: WebService;
    private io: any;
    private onNewMessage?: (msg: any) => void;

    constructor() {
        this.projectManager = new ProjectManager();
        this.webService = new WebService();
    }

    setSyncHandlers(io: any, onNewMessage: (msg: any) => void) {
        this.io = io;
        this.onNewMessage = onNewMessage;
    }

    async initialize() {
        console.log('🐯 [WHATSAPP] Initializing Tiger-Link...');

        const { state, saveCreds } = await useMultiFileAuthState(this.authPath);
        const { version } = await fetchLatestBaileysVersion();

        this.sock = makeWASocket({
            version,
            auth: state,
            logger: this.logger,
            browser: ['Tiger QOD V4', 'Chrome', '1.0.0']
        });

        this.sock.ev.on('creds.update', saveCreds);

        this.sock.ev.on('connection.update', (update: any) => {
            const { connection, lastDisconnect, qr } = update;

            if (qr) {
                console.log('🐯 [WHATSAPP] Scannez ce QR Code pour connecter votre Tiger :');
                qrcode.generate(qr, { small: true });
            }

            if (connection === 'close') {
                const error = lastDisconnect?.error;
                let reason = 'Raison inconnue';
                if (error && error instanceof Boom && error.output && error.output.statusCode) {
                    reason = `Code: ${error.output.statusCode}`;
                } else if (error && error.message) {
                    reason = error.message;
                }
                const shouldReconnect = (error as Boom)?.output?.statusCode !== DisconnectReason.loggedOut;
                console.log(`🐯 [WHATSAPP] Connexion fermée. Reconnexion... ${shouldReconnect ? 'oui' : 'non'} | Raison: ${reason}`);
                if (shouldReconnect) {
                    this.initialize();
                }
            } else if (connection === 'open') {
                console.log('🐯 [WHATSAPP] Tiger est CONNECTÉ ! Prêt à bondir.');
                this.isReady = true;
            }
        });

        this.sock.ev.on('messages.upsert', async (m: any) => {
            if (m.type !== 'notify') return;

            for (const msg of m.messages) {
                const from = msg.key.remoteJid;
                const isMe = msg.key.fromMe;

                const body = msg.message?.conversation ||
                    msg.message?.extendedTextMessage?.text ||
                    msg.message?.imageMessage?.caption ||
                    msg.message?.videoMessage?.caption ||
                    '';

                if (!body && !msg.message?.audioMessage) continue;

                console.log(`🐯 [WHATSAPP] Message reçu de ${from} (Moi: ${isMe}) : ${body.substring(0, 30)}...`);

                // On NE continue PAS si c'est nous, pour pouvoir tester sur soi-même
                await this.handleIncomingMessage(msg);
            }
        });
    }

    private async handleIncomingMessage(msg: any) {
        const from = msg.key.remoteJid;
        const requesterKey = `wa:${from}`;
        const isGroup = from.endsWith('@g.us');
        let body = msg.message?.conversation ||
            msg.message?.extendedTextMessage?.text ||
            msg.message?.imageMessage?.caption ||
            '';

        // 🎤 GESTION DES MESSAGES VOCAUX
        if (msg.message?.audioMessage) {
            console.log('🐯 [WHATSAPP] Message VOCAL reçu ! Téléchargement et transcription...');
            try {
                const buffer = await downloadMediaMessage(msg, 'buffer', {}, { logger: this.logger, reuploadRequest: this.sock.updateMediaMessage });
                const transcription = await transcribeAudio(buffer as Buffer);
                if (transcription) {
                    console.log(`🐯 [WHATSAPP] Vocal transcrit : "${transcription}"`);
                    body = transcription;
                    await this.sendMessage(from, `🐯 *Transcription :* _"${transcription}"_`);
                } else {
                    await this.sendMessage(from, "🐯 J'ai entendu ta voix, mais je n'ai pas réussi à décoder le message.");
                    return;
                }
            } catch (err) {
                console.error("🐯 [WHATSAPP] Erreur traitement vocal:", err);
                return;
            }
        }

        if (!body) return;
        console.log(`🐯 [WHATSAPP] Traitement du message [${isGroup ? 'GROUPE' : 'SOLO'}]: ${body}`);

        // 1. Command handling (!)
        if (body.startsWith('!')) {
            const command = body.slice(1).toLowerCase().trim();
            if (command === 'status') {
                await this.sendMessage(from, "🐯 *Tiger Core Status*\n\n✅ Système : Opérationnel\n🧠 IA : DeepSeek-V3 (Pontée)\n📱 Mobile : Connecté");
                return;
            }
        }

        const inbound = inboundFilter(body);
        const safeBody = inbound.text;

        // 🟢 SYNC UI: User Message
        if (this.onNewMessage && this.io) {
            const userMsg = {
                id: Date.now().toString(),
                role: 'user' as const,
                text: safeBody,
                timestamp: new Date(),
                source: 'whatsapp' as const
            };
            this.onNewMessage(userMsg);
            this.io.emit('chat:response', userMsg);
        }

        try {
            await this.sock.sendPresenceUpdate('composing', from);

            // 🟢 BRIDGE TO FORGE (BRAIN)
            const aiResponse = await this.askForgeIntelligence(safeBody, 'DeepSeek-V3');

            const filtered = outboundFilter(aiResponse);
            const aiResponseForUser = filtered.text;

            // 1. Envoyer la réponse TEXTE
            await this.sendMessage(from, aiResponseForUser);

            // 2. Envoyer la réponse VOCALE (si message entrant était vocal)
            if (msg.message?.audioMessage) {
                const speechBuffer = await generateSpeech(aiResponseForUser);
                if (speechBuffer) {
                    await this.sock.sendMessage(from, { audio: speechBuffer, mimetype: 'audio/mp4', ptt: true });
                }
            }

            // 🟢 SYNC UI: AI Response
            if (this.onNewMessage && this.io) {
                const aiMsg = {
                    id: (Date.now() + 1).toString(),
                    role: 'assistant' as const,
                    text: aiResponseForUser,
                    timestamp: new Date(),
                    source: 'whatsapp' as const
                };
                this.onNewMessage(aiMsg);
                this.io.emit('chat:response', aiMsg);
            }
        } catch (error) {
            console.error('🐯 [WHATSAPP] Error in intelligence flow:', error);
            await this.sendMessage(from, "🐯 Désolé, j'ai rencontré une difficulté technique. Je reste sur le coup !");
        }
    }

    private async askForgeIntelligence(message: string, preferredModel: string): Promise<string> {
        try {
            // Utilisation de 127.0.0.1 pour éviter les lenteurs de résolution 'localhost' sur Windows
            const response = await axios.post('http://127.0.0.1:18791/api/chat', {
                message,
                projectContext: { model: preferredModel, workMode: 'dev' }
            }, {
                timeout: 30000,
                headers: { 'Content-Type': 'application/json' }
            });

            return response.data.reply || response.data.response || "Silence du noyau.";
        } catch (err: any) {
            console.error(`🐯 [WHATSAPP][BRIDGE] Échec du pontage vers Forge-Backend:`, {
                message: err.message,
                status: err.response?.status,
                data: err.response?.data,
                code: err.code
            });
            console.warn(`[WHATSAPP][BRIDGE] Repli sur l'IA locale du Gateway...`);
            return await generateAIResponse(message, preferredModel);
        }
    }

    async sendMessage(to: string, text: string) {
        if (!this.isReady) return;
        await this.sock.sendMessage(to, { text });
    }
}
