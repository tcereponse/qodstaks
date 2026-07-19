import React, { useState, useEffect, useRef } from 'react';
import {
    Mic, MicOff, Loader2, Globe, Youtube, Monitor, Terminal,
    Key, BarChart2, MessageSquare, Wifi, WifiOff, Zap,
    ChevronDown, ChevronUp, X, Check, AlertCircle, Play, Volume2
} from 'lucide-react';

const FORGE_URL = '';  // Relative — forge-ui proxifies to forge-backend

// ── Types ──────────────────────────────────────────────────────
interface CacheStats {
    hits: number;
    misses: number;
    size: number;
    hitRate: string;
}

interface ActionBadge {
    id: number;
    type: string;
    payload: string;
    success: boolean;
    timestamp: string;
}

interface TigerCapabilitiesPanelProps {
    projectPath?: string;
    onMessageSend?: (msg: string) => void;
    className?: string;
}

// ── Sub-Component: Voice Recorder ──────────────────────────────
export const VoiceRecorder: React.FC<{ onTranscription: (text: string) => void }> = ({ onTranscription }) => {
    const [isRecording, setIsRecording] = useState(false);
    const [isTranscribing, setIsTranscribing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);

    const startRecording = async () => {
        setError(null);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
            mediaRecorderRef.current = mediaRecorder;
            chunksRef.current = [];

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) chunksRef.current.push(e.data);
            };

            mediaRecorder.onstop = async () => {
                stream.getTracks().forEach(t => t.stop());
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                await transcribeBlob(blob);
            };

            mediaRecorder.start(250);
            setIsRecording(true);
        } catch (err: any) {
            setError('Microphone non accessible: ' + err.message);
        }
    };

    const stopRecording = () => {
        mediaRecorderRef.current?.stop();
        setIsRecording(false);
        setIsTranscribing(true);
    };

    const transcribeBlob = async (blob: Blob) => {
        try {
            const arrayBuffer = await blob.arrayBuffer();
            const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
            const res = await fetch(`${FORGE_URL}/api/audio/transcribe`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ audio: base64, mimeType: 'audio/webm' })
            });
            const data = await res.json();
            if (data.transcription) {
                onTranscription(data.transcription);
            } else {
                setError('Transcription impossible. Réessayez.');
            }
        } catch (err: any) {
            setError('Erreur STT: ' + err.message);
        } finally {
            setIsTranscribing(false);
        }
    };

    return (
        <div className="flex items-center gap-2">
            <button
                id="tiger-voice-btn"
                onClick={isRecording ? stopRecording : startRecording}
                disabled={isTranscribing}
                className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${isRecording
                    ? 'bg-red-500/20 border border-red-500/50 text-red-400 animate-pulse'
                    : isTranscribing
                        ? 'bg-yellow-500/10 border border-yellow-500/30 text-yellow-400'
                        : 'bg-slate-800 border border-slate-700 text-slate-300 hover:border-purple-500/50 hover:text-purple-400'
                    }`}
            >
                {isTranscribing ? (
                    <Loader2 size={13} className="animate-spin" />
                ) : isRecording ? (
                    <MicOff size={13} />
                ) : (
                    <Mic size={13} />
                )}
                {isRecording ? 'Stop' : isTranscribing ? 'Transcription...' : 'Voix'}
                {isRecording && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                )}
            </button>
            {error && (
                <span className="text-red-400 text-[10px] flex items-center gap-1">
                    <AlertCircle size={11} /> {error}
                </span>
            )}
        </div>
    );
};

// ── Sub-Component: Quick Action Buttons ──────────────────────────
const QuickActions: React.FC<{ onAction: (msg: string) => void }> = ({ onAction }) => {
    const [ytQuery, setYtQuery] = useState('');
    const [urlInput, setUrlInput] = useState('');
    const [showYt, setShowYt] = useState(false);
    const [showUrl, setShowUrl] = useState(false);
    const [appInput, setAppInput] = useState('');
    const [showApp, setShowApp] = useState(false);
    const [loading, setLoading] = useState<string | null>(null);

    const doAction = async (type: string, payload: string) => {
        setLoading(type);
        try {
            if (type === 'yt') {
                await fetch(`${FORGE_URL}/api/actions/search-yt`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ query: payload })
                });
                setYtQuery(''); setShowYt(false);
            } else if (type === 'url') {
                await fetch(`${FORGE_URL}/api/actions/open-url`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ url: payload })
                });
                setUrlInput(''); setShowUrl(false);
            } else if (type === 'app') {
                await fetch(`${FORGE_URL}/api/actions/open-app`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ app: payload })
                });
                setAppInput(''); setShowApp(false);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(null);
        }
    };

    return (
        <div className="flex items-center gap-1.5 flex-wrap">
            {/* YouTube */}
            <div className="relative">
                <button
                    id="tiger-yt-btn"
                    onClick={() => { setShowYt(!showYt); setShowUrl(false); setShowApp(false); }}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] bg-red-500/10 border border-red-500/20 text-red-400 hover:border-red-500/50 transition-all"
                >
                    <Youtube size={12} /> YouTube
                </button>
                {showYt && (
                    <div className="absolute top-8 left-0 z-50 flex gap-1.5 bg-slate-900 border border-slate-700 rounded-lg p-2 shadow-xl min-w-[200px]">
                        <input
                            autoFocus
                            className="flex-1 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white outline-none"
                            placeholder="Rechercher..."
                            value={ytQuery}
                            onChange={e => setYtQuery(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && ytQuery && doAction('yt', ytQuery)}
                        />
                        <button
                            onClick={() => ytQuery && doAction('yt', ytQuery)}
                            disabled={!ytQuery || loading === 'yt'}
                            className="px-2 py-1 bg-red-500/20 text-red-400 rounded text-xs hover:bg-red-500/30 disabled:opacity-40"
                        >
                            {loading === 'yt' ? <Loader2 size={11} className="animate-spin" /> : <Play size={11} />}
                        </button>
                    </div>
                )}
            </div>

            {/* Open URL */}
            <div className="relative">
                <button
                    id="tiger-url-btn"
                    onClick={() => { setShowUrl(!showUrl); setShowYt(false); setShowApp(false); }}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] bg-blue-500/10 border border-blue-500/20 text-blue-400 hover:border-blue-500/50 transition-all"
                >
                    <Globe size={12} /> URL
                </button>
                {showUrl && (
                    <div className="absolute top-8 left-0 z-50 flex gap-1.5 bg-slate-900 border border-slate-700 rounded-lg p-2 shadow-xl min-w-[240px]">
                        <input
                            autoFocus
                            className="flex-1 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white outline-none"
                            placeholder="https://..."
                            value={urlInput}
                            onChange={e => setUrlInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && urlInput && doAction('url', urlInput)}
                        />
                        <button
                            onClick={() => urlInput && doAction('url', urlInput)}
                            disabled={!urlInput || loading === 'url'}
                            className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-xs hover:bg-blue-500/30 disabled:opacity-40"
                        >
                            {loading === 'url' ? <Loader2 size={11} className="animate-spin" /> : <Globe size={11} />}
                        </button>
                    </div>
                )}
            </div>

            {/* Open App */}
            <div className="relative">
                <button
                    id="tiger-app-btn"
                    onClick={() => { setShowApp(!showApp); setShowYt(false); setShowUrl(false); }}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] bg-green-500/10 border border-green-500/20 text-green-400 hover:border-green-500/50 transition-all"
                >
                    <Monitor size={12} /> App
                </button>
                {showApp && (
                    <div className="absolute top-8 left-0 z-50 flex gap-1.5 bg-slate-900 border border-slate-700 rounded-lg p-2 shadow-xl min-w-[200px]">
                        <input
                            autoFocus
                            className="flex-1 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white outline-none"
                            placeholder="Nom de l'app..."
                            value={appInput}
                            onChange={e => setAppInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && appInput && doAction('app', appInput)}
                        />
                        <button
                            onClick={() => appInput && doAction('app', appInput)}
                            disabled={!appInput || loading === 'app'}
                            className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs hover:bg-green-500/30 disabled:opacity-40"
                        >
                            {loading === 'app' ? <Loader2 size={11} className="animate-spin" /> : <Zap size={11} />}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

// ── Sub-Component: Cache Stats Widget ────────────────────────────
const CacheStatsWidget: React.FC = () => {
    const [stats, setStats] = useState<Record<string, CacheStats>>({});
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (!open) return;
        const load = async () => {
            try {
                const res = await fetch(`${FORGE_URL}/api/cache/stats`);
                const data = await res.json();
                if (data.caches) setStats(data.caches);
            } catch { }
        };
        load();
        const interval = setInterval(load, 5000);
        return () => clearInterval(interval);
    }, [open]);

    const totalHits = Object.values(stats).reduce((a, c) => a + (c.hits || 0), 0);
    const totalMisses = Object.values(stats).reduce((a, c) => a + (c.misses || 0), 0);
    const globalRate = totalHits + totalMisses > 0
        ? Math.round(totalHits / (totalHits + totalMisses) * 100)
        : 0;

    return (
        <div className="relative">
            <button
                id="tiger-cache-btn"
                onClick={() => setOpen(!open)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] transition-all ${open
                    ? 'bg-purple-500/20 border border-purple-500/40 text-purple-300'
                    : 'bg-slate-800 border border-slate-700 text-slate-400 hover:border-purple-500/30'
                    }`}
            >
                <BarChart2 size={12} />
                <span>Cache {globalRate > 0 ? `${globalRate}%` : ''}</span>
            </button>
            {open && (
                <div className="absolute right-0 top-8 z-50 bg-slate-900 border border-slate-700 rounded-lg p-3 shadow-xl min-w-[200px]">
                    <div className="text-[10px] text-slate-400 font-medium mb-2 flex items-center justify-between">
                        <span>Cache Stats</span>
                        <button onClick={() => setOpen(false)} className="text-slate-600 hover:text-slate-400">
                            <X size={11} />
                        </button>
                    </div>
                    {Object.entries(stats).map(([name, s]) => (
                        <div key={name} className="flex items-center justify-between py-0.5">
                            <span className="text-[10px] text-slate-500">{name}</span>
                            <span className="text-[10px] text-slate-300 font-mono">{s.hitRate} ({s.size})</span>
                        </div>
                    ))}
                    <button
                        onClick={async () => {
                            await fetch(`${FORGE_URL}/api/cache/clear`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
                        }}
                        className="mt-2 w-full text-[10px] text-red-400 hover:text-red-300 text-center py-1 border border-red-500/20 rounded hover:border-red-500/40 transition-all"
                    >
                        Tout vider
                    </button>
                </div>
            )}
        </div>
    );
};

// ── Sub-Component: WhatsApp Status Indicator ─────────────────────
const WhatsAppStatus: React.FC = () => {
    const [status, setStatus] = useState<{ connected: boolean; phone?: string; error?: string } | null>(null);

    useEffect(() => {
        const load = async () => {
            try {
                const res = await fetch(`${FORGE_URL}/api/whatsapp/status`);
                const data = await res.json();
                setStatus(data);
            } catch {
                setStatus({ connected: false, error: 'Non joignable' });
            }
        };
        load();
        const interval = setInterval(load, 30000);
        return () => clearInterval(interval);
    }, []);

    if (!status) return null;

    return (
        <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] border ${status.connected
            ? 'bg-green-500/10 border-green-500/20 text-green-400'
            : 'bg-slate-800 border-slate-700 text-slate-500'
            }`} title={status.connected ? `WhatsApp: ${status.phone || 'connecté'}` : 'WhatsApp: non connecté'}>
            {status.connected ? <Wifi size={12} /> : <WifiOff size={12} />}
            <span>WA</span>
        </div>
    );
};

// ── Main Component ───────────────────────────────────────────────
export const TigerCapabilitiesPanel: React.FC<TigerCapabilitiesPanelProps> = ({
    projectPath,
    onMessageSend,
    className = ''
}) => {
    const [recentActions, setRecentActions] = useState<ActionBadge[]>([]);
    const actionIdRef = useRef(0);

    const handleVoiceTranscription = (text: string) => {
        if (onMessageSend) onMessageSend(text);
    };

    return (
        <div id="tiger-capabilities-panel" className={`flex items-center gap-2 flex-wrap ${className}`}>
            {/* Voice Recorder */}
            <VoiceRecorder onTranscription={handleVoiceTranscription} />

            {/* Quick Actions */}
            <QuickActions onAction={(msg) => onMessageSend?.(msg)} />

            {/* Cache Stats */}
            <CacheStatsWidget />

            {/* WhatsApp Status */}
            <WhatsAppStatus />

            {/* Recent Actions Feed */}
            {recentActions.length > 0 && (
                <div className="flex items-center gap-1">
                    {recentActions.slice(-3).map(action => (
                        <span
                            key={action.id}
                            className={`px-2 py-0.5 rounded text-[10px] font-mono border animate-in fade-in duration-300 ${action.success
                                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                : 'bg-red-500/10 border-red-500/20 text-red-400'
                                }`}
                        >
                            {action.type}
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
};

export default TigerCapabilitiesPanel;
