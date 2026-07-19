import React, { useState, useEffect } from 'react';
import { CheckSquare, Square, Zap, X, ChevronRight, AlertCircle, ArrowLeft, Loader2, Star } from 'lucide-react';

const BACKEND = 'http://localhost:18791';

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

interface StackRec {
    id: string;
    score: number;
    matchPct: number;
    idealCount: number;
    goodCount: number;
    hardCount: number;
    notNaturalCount: number;
}

// ─── Stack Labels ─────────────────────────────────────────────────────────────

const STACK_LABELS: Record<string, { label: string; icon: string }> = {
    'expostack':           { label: 'ExpoStack (Hono + tRPC)',       icon: '📦' },
    'expostack-ai':        { label: 'ExpoStack AI-Native',           icon: '🤖' },
    'expostack-realtime':  { label: 'ExpoStack Real-time',           icon: '⚡' },
    'expostack-offline':   { label: 'ExpoStack Offline-First',       icon: '📶' },
    'turborepo-nest':      { label: 'Turborepo (Next + Nest)',        icon: '🏗️' },
    'turborepo-python':    { label: 'Turborepo (Next + Python)',      icon: '🏗️' },
    't3-stack':            { label: 'T3 Stack (tRPC)',                icon: '🚀' },
    'solito':              { label: 'Solito (Expo + Next)',           icon: '🌌' },
    'react-native':        { label: 'React Native (Expo)',            icon: '📱' },
    'flutter':             { label: 'Flutter (Dart)',                 icon: '🐦' },
    'swiftui':             { label: 'iOS (SwiftUI)',                  icon: '🍎' },
    'kotlin':              { label: 'Android (Kotlin)',               icon: '🤖' },
    'vanilla-web':         { label: 'HTML/CSS/JS',                   icon: '🌐' },
    'astro':               { label: 'Astro',                         icon: '🚀' },
    'browser-ext':         { label: 'Extension Navigateur',          icon: '🧩' },
    'react-vite':          { label: 'React (Vite)',                  icon: '⚛️' },
    'nextjs':              { label: 'Next.js (App Router)',           icon: '▲' },
    'streamlit':           { label: 'Streamlit (AI/Data)',            icon: '📊' },
    'game-expostack':      { label: 'Game ExpoStack (WebGPU)',        icon: '🎮' },
    'electron':            { label: 'Electron',                      icon: '🖥️' },
    'tauri':               { label: 'Tauri (Rust)',                  icon: '🛡️' },
    'enterprise-pentagon': { label: 'Enterprise Pentagon (5-Level)',  icon: '🏗️' },
};

// ─── Feature Catalog ────────────────────────────────────────────────────────

export const FEATURE_CATALOG: FeatureItem[] = [
    { id: 'stripe',       label: 'Stripe Payments',           description: 'Checkout, subscriptions, invoices, webhooks',   icon: '💳', category: 'Paiements',  keywords: ['stripe','payment','billing','subscribe','subscription','checkout','invoice','card','paiement','abonnement'], matrixIds: ['stripe_checkout','stripe_recurring','stripe_connect'] },
    { id: 'auth',         label: 'Auth / SSO',                description: 'Login, register, OAuth, JWT, NextAuth',         icon: '🔐', category: 'Auth',       keywords: ['auth','authentication','login','register','oauth','sso','jwt','session','nextauth','connexion','inscription','mot de passe'], matrixIds: ['auth_email_password','auth_oauth','auth_passwordless','auth_2fa','auth_rbac','auth_sso_enterprise','session_management'] },
    { id: 'telegram',     label: 'Telegram Bot',              description: 'Notifications & commands via Telegram',         icon: '✈️', category: 'Notifs',     keywords: ['telegram','telegram bot'], matrixIds: ['telegram_bot'] },
    { id: 'discord',      label: 'Discord Integration',       description: 'Webhooks, bot commands, notifications',         icon: '🎮', category: 'Notifs',     keywords: ['discord','discord bot','discord webhook'], matrixIds: ['discord_webhook'] },
    { id: 'email',        label: 'Email (SendGrid/Resend)',    description: 'Transactional emails, templates',               icon: '📧', category: 'Notifs',     keywords: ['email','smtp','sendgrid','resend','mailgun','brevo','mail'], matrixIds: ['email_transactional'] },
    { id: 'push-notif',   label: 'Push Notifications',        description: 'FCM, APNS, Web Push, Expo notifications',       icon: '🔔', category: 'Notifs',     keywords: ['push notification','fcm','apns','web push','expo notification','notif'], matrixIds: ['push_notifications','in_app_notifications'] },
    { id: 'audio',        label: 'Audio / Transcription',     description: 'Voice recording, Whisper, speech-to-text',      icon: '🎙️', category: 'Média / IA', keywords: ['audio','voice','transcription','whisper','microphone','speech','recording','voix','enregistrement'], matrixIds: ['audio_transcription','voice_cloning'] },
    { id: 'image-gen',    label: 'Image Generation (AI)',     description: 'DALL-E, Midjourney, Stable Diffusion',          icon: '🎨', category: 'Média / IA', keywords: ['image gen','dall-e','dalle','midjourney','stable diffusion','generate image','ai image','génération image'], matrixIds: ['ai_image_gen'] },
    { id: 'ai-agent',     label: 'AI Agent / LLM',            description: 'GPT, Claude, Ollama, RAG, vector search',       icon: '🤖', category: 'Média / IA', keywords: ['ai agent','llm','gpt','claude','chatbot','openai','anthropic','ollama','rag','vector','embedding','agent ia','assistant'], matrixIds: ['llm_integration','rag_vector_search','embeddings_semantic','ai_moderation','ai_personalization'] },
    { id: 'widget-sdk',   label: 'Widget SDK / Embed',        description: 'Embeddable JS snippet, iframe, chat widget',    icon: '🧩', category: 'Widget',     keywords: ['widget','sdk','embed','snippet','iframe','chat widget','embeddable','livechat','live chat'], matrixIds: ['embeddable_widget','js_sdk','white_label'] },
    { id: 'r2-storage',   label: 'File Storage (R2 / S3)',    description: 'Upload, Cloudflare R2, AWS S3, CDN',            icon: '☁️', category: 'Infra',      keywords: ['r2','s3','upload','file upload','storage','bucket','cloudflare r2','aws s3','fichier','téléversement'], matrixIds: ['file_upload_s3','image_optimization','document_store'] },
    { id: 'realtime',     label: 'Real-time / WebSocket',     description: 'Socket.io, SSE, live sync, collaboration',      icon: '⚡', category: 'Infra',      keywords: ['realtime','real-time','websocket','socket.io','live','streaming','sse','temps réel','sync'], matrixIds: ['websocket_realtime','sse_streaming','collaborative_editing','presence_tracking','live_activity_feed'] },
    { id: 'cron',         label: 'Cron Jobs / Scheduler',     description: 'Periodic tasks, background jobs, queues',       icon: '⏰', category: 'Infra',      keywords: ['cron','cron job','scheduled','scheduler','periodic task','background job','queue','tâche planifiée'], matrixIds: ['cron_jobs','background_jobs'] },
    { id: 'multi-tenant', label: 'Multi-tenant / SaaS',       description: 'Organizations, workspaces, team plans',         icon: '🏢', category: 'Infra',      keywords: ['multi-tenant','multitenant','saas','organization','workspace','team plan','multi-locataire'], matrixIds: ['multi_tenant','org_workspaces','org_billing','org_invite'] },
    { id: 'admin-ui',     label: 'Admin Dashboard',           description: 'Backoffice, CMS, stats tables',                 icon: '📊', category: 'UI',         keywords: ['admin','dashboard','backoffice','back-office','admin panel','cms','administration','tableau de bord'], matrixIds: ['admin_dashboard','data_tables','charts_analytics'] },
    { id: 'mobile',       label: 'Mobile App (Expo)',         description: 'iOS / Android via React Native / Expo',         icon: '📱', category: 'Mobile',     keywords: ['mobile','expo','react native','ios','android','app mobile','application mobile'], matrixIds: ['deep_linking','offline_sync','biometric_auth','eas_build','camera_media'] },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function detectFeaturesFromPrompt(prompt: string): string[] {
    const lower = prompt.toLowerCase();
    return FEATURE_CATALOG
        .filter(f => f.keywords.some(kw => lower.includes(kw)))
        .map(f => f.id);
}

export function toMatrixIds(featureIds: string[]): string[] {
    const result: string[] = [];
    for (const fid of featureIds) {
        const item = FEATURE_CATALOG.find(f => f.id === fid);
        if (item) result.push(...item.matrixIds);
    }
    return [...new Set(result)];
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface FeatureCheckModalProps {
    prompt: string;
    currentStack?: string;
    onConfirm: (selectedFeatureIds: string[], stackOverride?: string) => void;
    onCancel: () => void;
}

// ─── Modal Component ─────────────────────────────────────────────────────────

export const FeatureCheckModal: React.FC<FeatureCheckModalProps> = ({ prompt, currentStack, onConfirm, onCancel }) => {
    const detectedIds = detectFeaturesFromPrompt(prompt);
    const [checked, setChecked] = useState<Record<string, boolean>>(() => {
        const init: Record<string, boolean> = {};
        FEATURE_CATALOG.forEach(f => { init[f.id] = detectedIds.includes(f.id); });
        return init;
    });

    const [step, setStep] = useState<'features' | 'stacks'>('features');
    const [recommendations, setRecommendations] = useState<StackRec[]>([]);
    const [loadingRecs, setLoadingRecs] = useState(false);
    const [selectedStack, setSelectedStack] = useState<string | undefined>(currentStack);

    const toggleAll = (val: boolean) => {
        const next: Record<string, boolean> = {};
        FEATURE_CATALOG.forEach(f => { next[f.id] = val; });
        setChecked(next);
    };

    const selectedIds = FEATURE_CATALOG.filter(f => checked[f.id]).map(f => f.id);
    const detectedCount = detectedIds.length;
    const selectedCount = selectedIds.length;
    const categories = Array.from(new Set(FEATURE_CATALOG.map(f => f.category)));

    const fetchRecommendations = async () => {
        setLoadingRecs(true);
        setStep('stacks');
        try {
            const matrixIds = toMatrixIds(selectedIds);
            const res = await fetch(`${BACKEND}/api/recommend-stacks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ featureIds: matrixIds.length > 0 ? matrixIds : ['auth_email_password'] }),
            });
            if (res.ok) {
                const data = await res.json();
                setRecommendations(data.stacks || []);
            }
        } catch {
            // backend unavailable – stay on step 1 silently
            setStep('features');
        } finally {
            setLoadingRecs(false);
        }
    };

    const handleConfirm = () => {
        const override = selectedStack !== currentStack ? selectedStack : undefined;
        onConfirm(selectedIds, override);
    };

    const matchColor = (pct: number) =>
        pct >= 75 ? 'bg-emerald-500' : pct >= 45 ? 'bg-yellow-500' : 'bg-red-500';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onCancel} />
            <div className="relative z-10 w-full max-w-2xl mx-4 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl shadow-black/60 flex flex-col max-h-[90vh]">

                {/* ── Header ── */}
                <div className="flex items-start justify-between p-6 border-b border-slate-800">
                    <div className="flex items-center gap-3">
                        {step === 'stacks' && (
                            <button onClick={() => setStep('features')} className="text-slate-500 hover:text-slate-300 transition-colors">
                                <ArrowLeft size={18} />
                            </button>
                        )}
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <Zap size={18} className="text-yellow-400" />
                                <h2 className="text-white font-black text-base uppercase tracking-widest">
                                    {step === 'features' ? 'Feature Manifest' : 'Stack Recommandés'}
                                </h2>
                                <span className="text-[9px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-500 font-black uppercase tracking-widest">
                                    {step === 'features' ? '1/2' : '2/2'}
                                </span>
                            </div>
                            <p className="text-slate-400 text-xs leading-relaxed max-w-md">
                                {step === 'features'
                                    ? detectedCount > 0
                                        ? <><span className="text-yellow-400 font-bold">{detectedCount} feature{detectedCount > 1 ? 's' : ''} détectée{detectedCount > 1 ? 's' : ''}</span> dans ton prompt. Vérifie et complète avant de lancer.</>
                                        : <>Aucune feature détectée. Coche manuellement ci-dessous.</>
                                    : <>Classement par compatibilité avec tes <span className="text-indigo-300 font-bold">{selectedCount} features</span> sélectionnées.</>
                                }
                            </p>
                        </div>
                    </div>
                    <button onClick={onCancel} className="text-slate-500 hover:text-slate-300 transition-colors ml-4">
                        <X size={20} />
                    </button>
                </div>

                {/* ── Step 1 : Features ── */}
                {step === 'features' && (
                    <>
                        {prompt.trim() && (
                            <div className="px-6 pt-4">
                                <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-400 font-mono line-clamp-2 italic">
                                    "{prompt.substring(0, 180)}{prompt.length > 180 ? '…' : ''}"
                                </div>
                            </div>
                        )}
                        <div className="px-6 pt-3 flex gap-2">
                            <button onClick={() => toggleAll(true)} className="text-[10px] px-2 py-1 rounded bg-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-700 transition-all font-bold uppercase tracking-wider">Tout cocher</button>
                            <button onClick={() => toggleAll(false)} className="text-[10px] px-2 py-1 rounded bg-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-700 transition-all font-bold uppercase tracking-wider">Tout décocher</button>
                        </div>
                        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5 scrollbar-thin scrollbar-thumb-slate-800">
                            {categories.map(cat => {
                                const items = FEATURE_CATALOG.filter(f => f.category === cat);
                                return (
                                    <div key={cat}>
                                        <div className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-600 mb-2 pb-1 border-b border-slate-800">{cat}</div>
                                        <div className="space-y-1">
                                            {items.map(feature => {
                                                const isDetected = detectedIds.includes(feature.id);
                                                const isChecked = checked[feature.id];
                                                return (
                                                    <button
                                                        key={feature.id}
                                                        onClick={() => setChecked(prev => ({ ...prev, [feature.id]: !prev[feature.id] }))}
                                                        className={`w-full flex items-center gap-3 text-left px-3 py-2.5 rounded-lg border transition-all
                                                            ${isChecked
                                                                ? 'bg-indigo-500/10 border-indigo-500/40 hover:bg-indigo-500/15'
                                                                : 'bg-slate-950/40 border-slate-800 hover:border-slate-700 hover:bg-slate-800/30'
                                                            }`}
                                                    >
                                                        <span className="text-xl flex-shrink-0">{feature.icon}</span>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex items-center gap-2">
                                                                <span className={`text-sm font-bold ${isChecked ? 'text-slate-100' : 'text-slate-400'}`}>{feature.label}</span>
                                                                {isDetected && (
                                                                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 font-black uppercase tracking-wider flex-shrink-0">Détecté</span>
                                                                )}
                                                            </div>
                                                            <p className="text-[11px] text-slate-500 truncate">{feature.description}</p>
                                                        </div>
                                                        <div className="flex-shrink-0">
                                                            {isChecked ? <CheckSquare size={18} className="text-indigo-400" /> : <Square size={18} className="text-slate-600" />}
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        <div className="p-6 border-t border-slate-800 flex items-center justify-between gap-4">
                            <div className="text-xs text-slate-500">
                                {selectedCount === 0
                                    ? <span className="flex items-center gap-1"><AlertCircle size={13} className="text-amber-400" /> Mode minimal</span>
                                    : <span><span className="text-indigo-300 font-bold">{selectedCount}</span> feature{selectedCount > 1 ? 's' : ''} sélectionnée{selectedCount > 1 ? 's' : ''}</span>
                                }
                            </div>
                            <div className="flex gap-3">
                                <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-bold text-slate-400 hover:text-slate-200 bg-slate-800 hover:bg-slate-700 transition-all">Annuler</button>
                                <button
                                    onClick={fetchRecommendations}
                                    className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-black uppercase tracking-widest bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/40 transition-all"
                                >
                                    Stacks recommandés
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    </>
                )}

                {/* ── Step 2 : Stack Recommendations ── */}
                {step === 'stacks' && (
                    <>
                        {loadingRecs ? (
                            <div className="flex-1 flex flex-col items-center justify-center gap-4 py-16">
                                <Loader2 size={32} className="text-indigo-400 animate-spin" />
                                <p className="text-slate-400 text-sm">Calcul des compatibilités…</p>
                            </div>
                        ) : (
                            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-2 scrollbar-thin scrollbar-thumb-slate-800">
                                {recommendations.slice(0, 8).map((rec, idx) => {
                                    const meta = STACK_LABELS[rec.id] ?? { label: rec.id, icon: '📦' };
                                    const isCurrent = rec.id === currentStack;
                                    const isSelected = rec.id === selectedStack;
                                    return (
                                        <button
                                            key={rec.id}
                                            onClick={() => setSelectedStack(rec.id)}
                                            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl border text-left transition-all
                                                ${isSelected
                                                    ? 'bg-indigo-500/15 border-indigo-500/50 shadow-sm shadow-indigo-900/30'
                                                    : 'bg-slate-950/40 border-slate-800 hover:border-slate-700 hover:bg-slate-800/30'
                                                }`}
                                        >
                                            <div className="flex-shrink-0 w-7 text-center">
                                                {idx === 0 ? <Star size={16} className="text-yellow-400 mx-auto" /> : <span className="text-xs text-slate-600 font-bold">#{idx + 1}</span>}
                                            </div>
                                            <span className="text-xl flex-shrink-0">{meta.icon}</span>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className={`text-sm font-bold ${isSelected ? 'text-slate-100' : 'text-slate-300'}`}>{meta.label}</span>
                                                    {isCurrent && <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-700 text-slate-400 font-black uppercase">Actuel</span>}
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                                        <div className={`h-full rounded-full transition-all ${matchColor(rec.matchPct)}`} style={{ width: `${rec.matchPct}%` }} />
                                                    </div>
                                                    <span className={`text-xs font-black flex-shrink-0 ${rec.matchPct >= 75 ? 'text-emerald-400' : rec.matchPct >= 45 ? 'text-yellow-400' : 'text-red-400'}`}>{rec.matchPct}%</span>
                                                </div>
                                                <div className="flex gap-3 mt-1">
                                                    {rec.idealCount > 0 && <span className="text-[10px] text-emerald-500">✓ {rec.idealCount} ideal</span>}
                                                    {rec.goodCount > 0 && <span className="text-[10px] text-blue-400">✓ {rec.goodCount} good</span>}
                                                    {rec.hardCount > 0 && <span className="text-[10px] text-red-400">✗ {rec.hardCount} hard</span>}
                                                </div>
                                            </div>
                                            <div className="flex-shrink-0">
                                                {isSelected ? <CheckSquare size={18} className="text-indigo-400" /> : <Square size={18} className="text-slate-700" />}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                        <div className="p-6 border-t border-slate-800 flex items-center justify-between gap-4">
                            <div className="text-xs text-slate-500">
                                {selectedStack && selectedStack !== currentStack
                                    ? <span className="text-amber-400 font-bold">Stack changé → {STACK_LABELS[selectedStack]?.label ?? selectedStack}</span>
                                    : <span>{selectedCount} feature{selectedCount > 1 ? 's' : ''} · stack inchangé</span>
                                }
                            </div>
                            <button
                                onClick={handleConfirm}
                                disabled={loadingRecs}
                                className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-black uppercase tracking-widest bg-red-600 hover:bg-red-500 disabled:opacity-40 text-white shadow-lg shadow-red-900/40 transition-all"
                            >
                                Valider &amp; Lancer la Forge
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};
