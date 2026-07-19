// ─── Types ───────────────────────────────────────────────────────────────────

export interface FeatureItem {
    id: string;
    label: string;
    description: string;
    icon: string;
    category: string;
    keywords: string[];
    matrixIds: string[];
}

export interface StackRec {
    id: string;
    score: number;
    matchPct: number;
    idealCount: number;
    goodCount: number;
    hardCount: number;
    notNaturalCount: number;
}

// ─── Stack Labels ─────────────────────────────────────────────────────────────

export const STACK_LABELS: Record<string, { label: string; icon: string }> = {
    'react-vite': { label: 'React Vite (SPA)', icon: '🎨' },
    'nextjs': { label: 'Next.js (SaaS)', icon: '▲' },
    'astro': { label: 'Astro (Content)', icon: '🚀' },
    'vanilla-web': { label: 'Vanilla Web', icon: '🌐' },
    'expostack': { label: 'ExpoStack (Mobile)', icon: '📱' },
    'solito': { label: 'Solito (Unified)', icon: '🌌' },
    'electron': { label: 'Electron', icon: '🖥️' },
    'tauri': { label: 'Tauri (Rust)', icon: '🛡️' },
    'streamlit': { label: 'Streamlit (AI/Data)', icon: '📊' },
    'enterprise': { label: 'Enterprise Monorepo', icon: '🏗️' },
};

// ─── Feature Catalog ────────────────────────────────────────────────────────

export const FEATURE_CATALOG: FeatureItem[] = [
    { id: 'stripe', label: 'Stripe Payments', description: 'Checkout, subscriptions, invoices, webhooks', icon: '💳', category: 'Paiements', keywords: ['stripe', 'payment', 'billing', 'subscribe', 'subscription', 'checkout', 'invoice', 'card', 'paiement', 'abonnement', 'argent', 'souscription'], matrixIds: ['stripe_checkout', 'stripe_recurring', 'stripe_connect'] },
    { id: 'auth', label: 'Auth / SSO', description: 'Login, register, OAuth, JWT, NextAuth', icon: '🔐', category: 'Auth', keywords: ['auth', 'authentication', 'login', 'register', 'oauth', 'sso', 'jwt', 'session', 'nextauth', 'connexion', 'inscription', 'mot de passe', 'social login', 'google login'], matrixIds: ['auth_email_password', 'auth_oauth', 'auth_passwordless', 'auth_2fa', 'auth_rbac', 'auth_sso_enterprise', 'session_management'] },
    { id: 'telegram', label: 'Telegram Bot', description: 'Notifications & commands via Telegram', icon: '✈️', category: 'Notifs', keywords: ['telegram', 'telegram bot', 't.me'], matrixIds: ['telegram_bot'] },
    { id: 'discord', label: 'Discord Integration', description: 'Webhooks, bot commands, notifications', icon: '🎮', category: 'Notifs', keywords: ['discord', 'discord bot', 'discord webhook', 'guilde'], matrixIds: ['discord_webhook'] },
    { id: 'email', label: 'Email (SendGrid/Resend)', description: 'Transactional emails, templates', icon: '📧', category: 'Notifs', keywords: ['email', 'smtp', 'sendgrid', 'resend', 'mailgun', 'brevo', 'mail', 'courriel', 'newsletter'], matrixIds: ['email_transactional'] },
    { id: 'push-notif', label: 'Push Notifications', description: 'FCM, APNS, Web Push, Expo notifications', icon: '🔔', category: 'Notifs', keywords: ['push notification', 'fcm', 'apns', 'web push', 'expo notification', 'notif', 'alerte mobile'], matrixIds: ['push_notifications', 'in_app_notifications'] },
    { id: 'audio', label: 'Audio / Transcription', description: 'Voice recording, Whisper, speech-to-text', icon: '🎙️', category: 'Média / IA', keywords: ['audio', 'voice', 'transcription', 'whisper', 'microphone', 'speech', 'recording', 'voix', 'enregistrement', 'stt', 'tts'], matrixIds: ['audio_transcription', 'voice_cloning'] },
    { id: 'image-gen', label: 'Image Generation (AI)', description: 'DALL-E, Midjourney, Stable Diffusion', icon: '🎨', category: 'Média / IA', keywords: ['image gen', 'dall-e', 'dalle', 'midjourney', 'stable diffusion', 'generate image', 'ai image', 'génération image', 'peindre', 'dessiner'], matrixIds: ['ai_image_gen'] },
    { id: 'ai-agent', label: 'AI Agent / LLM', description: 'GPT, Claude, Ollama, RAG, vector search', icon: '🤖', category: 'Média / IA', keywords: ['ai agent', 'llm', 'gpt', 'claude', 'chatbot', 'openai', 'anthropic', 'ollama', 'rag', 'vector', 'embedding', 'agent ia', 'assistant', 'intelligence artificielle', 'cerveau'], matrixIds: ['llm_integration', 'rag_vector_search', 'embeddings_semantic', 'ai_moderation', 'ai_personalization'] },
    { id: 'vector-db', label: 'Vector Database', description: 'Pinecone, Weaviate, Milvus, Supabase Vector', icon: '🧠', category: 'Média / IA', keywords: ['vector database', 'vector search', 'pinecone', 'weaviate', 'milvus', 'chroma', 'supabase vector', 'recherche vectorielle'], matrixIds: ['rag_vector_search'] },
    { id: 'widget-sdk', label: 'Widget SDK / Embed', description: 'Embeddable JS snippet, iframe, chat widget', icon: '🧩', category: 'Widget', keywords: ['widget', 'sdk', 'embed', 'snippet', 'iframe', 'chat widget', 'embeddable', 'livechat', 'live chat', 'intégration externe'], matrixIds: ['embeddable_widget', 'js_sdk', 'white_label'] },
    { id: 'r2-storage', label: 'File Storage (R2 / S3)', description: 'Upload, Cloudflare R2, AWS S3, CDN', icon: '☁️', category: 'Infra', keywords: ['r2', 's3', 'upload', 'file upload', 'storage', 'bucket', 'cloudflare r2', 'aws s3', 'fichier', 'téléversement', 'cdn', 'hébergement fichiers'], matrixIds: ['file_upload_s3', 'image_optimization', 'document_store'] },
    { id: 'realtime', label: 'Real-time / WebSocket', description: 'Socket.io, SSE, live sync, collaboration', icon: '⚡', category: 'Infra', keywords: ['realtime', 'real-time', 'websocket', 'socket.io', 'live', 'streaming', 'sse', 'temps réel', 'sync', 'collaboration'], matrixIds: ['websocket_realtime', 'sse_streaming', 'collaborative_editing', 'presence_tracking', 'live_activity_feed'] },
    { id: 'cron', label: 'Cron Jobs / Scheduler', description: 'Periodic tasks, background jobs, queues', icon: '⏰', category: 'Infra', keywords: ['cron', 'cron job', 'scheduled', 'scheduler', 'periodic task', 'background job', 'queue', 'tâche planifiée', 'automatique', 'intervalle'], matrixIds: ['cron_jobs', 'background_jobs'] },
    { id: 'multi-tenant', label: 'Multi-tenant / SaaS', description: 'Organizations, workspaces, team plans', icon: '🏢', category: 'Infra', keywords: ['multi-tenant', 'multitenant', 'saas', 'organization', 'workspace', 'team plan', 'multi-locataire', 'équipes', 'espaces de travail'], matrixIds: ['multi_tenant', 'org_workspaces', 'org_billing', 'org_invite'] },
    { id: 'admin-ui', label: 'Admin Dashboard', description: 'Backoffice, CMS, stats tables', icon: '📊', category: 'UI', keywords: ['admin', 'dashboard', 'backoffice', 'back-office', 'admin panel', 'cms', 'administration', 'tableau de bord', 'gestion', 'analytics'], matrixIds: ['admin_dashboard', 'data_tables', 'charts_analytics'] },
    { id: 'framer-motion', label: 'Framer Motion', description: 'Complex animations & interactions', icon: '🎬', category: 'UI', keywords: ['animation', 'framer motion', 'transition', 'mouvement', 'interactif'], matrixIds: ['data_tables'] },
    { id: 'mobile', label: 'Mobile App (Expo)', description: 'iOS / Android via React Native / Expo', icon: '📱', category: 'Mobile', keywords: ['mobile', 'expo', 'react native', 'ios', 'android', 'app mobile', 'application mobile', 'smartphone', 'tablette'], matrixIds: ['deep_linking', 'offline_sync', 'biometric_auth', 'eas_build', 'camera_media'] },
    { id: 'chrome-ext', label: 'Chrome Extension', description: 'Browser extensions for Chrome/Edge', icon: '🧩', category: 'Special', keywords: ['chrome extension', 'browser extension', 'manifest v3', 'extension navigateur'], matrixIds: ['js_sdk'] },
];
