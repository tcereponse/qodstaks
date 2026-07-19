import React, { useState, useEffect, useRef } from 'react';

const API_BASE = (typeof window !== 'undefined' && window.location.port === '3000')
    ? 'http://localhost:18791'
    : '';

interface Props {
    isOpen: boolean;
    onClose: () => void;
}

type Step = 'idle' | 'loading' | 'installing' | 'healing' | 'launching' | 'live' | 'error';

const STEP_LABELS: Record<Step, string> = {
    idle: 'Prêt',
    loading: 'Initialisation...',
    installing: '📦 pnpm install en cours...',
    healing: '🔨 Tiger Healing — Réparation automatique...',
    launching: '🚀 Lancement du serveur de dev...',
    live: '✨ Projet Live !',
    error: '❌ Erreur détectée',
};

export function AutonomyModal({ isOpen, onClose }: Props) {
    const [projectPath, setProjectPath] = useState('');
    const [step, setStep] = useState<Step>('idle');
    const [logs, setLogs] = useState<string[]>([]);
    const [liveUrl, setLiveUrl] = useState<string | null>(null);
    const logsEndRef = useRef<HTMLDivElement>(null);
    const sseRef = useRef<EventSource | null>(null);

    // Auto-scroll logs
    useEffect(() => {
        logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [logs]);

    // Subscribe to build SSE stream to watch Phase 3 logs
    useEffect(() => {
        if (step === 'loading' || step === 'installing' || step === 'healing' || step === 'launching') {
            if (sseRef.current) return; // already connected
            const sse = new EventSource(`${API_BASE}/api/build/events`);
            sseRef.current = sse;

            sse.onmessage = (e) => {
                try {
                    const { text } = JSON.parse(e.data);
                    if (!text || text === 'heartbeat') return;

                    setLogs(prev => [...prev.slice(-100), text]);

                    // Detect step transitions from log messages
                    if (text.includes('[SHELL] Executing: pnpm install')) {
                        setStep('installing');
                    } else if (text.includes('[TIGER HEALING]')) {
                        setStep('healing');
                    } else if (text.includes('[SHELL] Launching pnpm dev')) {
                        setStep('launching');
                    } else if (text.includes('[LIVE] Project is running') || text.includes('localhost')) {
                        const urlMatch = text.match(/https?:\/\/localhost:\d+/);
                        if (urlMatch) setLiveUrl(urlMatch[0]);
                        setStep('live');
                    } else if (text.includes('[PHASE3]') && text.includes('Erreur')) {
                        setStep('error');
                    }
                } catch { /* ignore parse errors */ }
            };

            sse.onerror = () => {
                sse.close();
                sseRef.current = null;
            };

            return () => {
                sse.close();
                sseRef.current = null;
            };
        }

        return () => {
            if (sseRef.current) {
                sseRef.current.close();
                sseRef.current = null;
            }
        };
    }, [step]);

    // Reset when modal closes
    useEffect(() => {
        if (!isOpen) {
            setStep('idle');
            setLogs([]);
            setLiveUrl(null);
            if (sseRef.current) {
                sseRef.current.close();
                sseRef.current = null;
            }
        }
    }, [isOpen]);

    const handleLaunch = async () => {
        if (!projectPath.trim()) return;
        setStep('loading');
        setLogs([]);
        setLiveUrl(null);

        try {
            const res = await fetch(`${API_BASE}/api/v1/forge/phase3`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    projectPath: projectPath.trim(),
                    projectName: projectPath.trim().split(/[\\/]/).pop() || 'projet',
                }),
            });
            const data = await res.json();
            if (res.ok && data.success) {
                setLogs([`✅ ${data.message}`]);
                setStep('installing');
            } else {
                setLogs([`❌ Erreur: ${data.error || 'Réponse inattendue'}`]);
                setStep('error');
            }
        } catch (e: any) {
            setLogs([`❌ Connexion échouée: ${e.message}`]);
            setStep('error');
        }
    };

    if (!isOpen) return null;

    const isRunning = step === 'loading' || step === 'installing' || step === 'healing' || step === 'launching';

    const stepColor: Record<Step, string> = {
        idle: '#8892a4',
        loading: '#7c9eff',
        installing: '#e8a21a',
        healing: '#e86a1a',
        launching: '#4f6ef7',
        live: '#22c55e',
        error: '#ef4444',
    };

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'rgba(0,0,0,0.7)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            backdropFilter: 'blur(6px)',
            animation: 'fadeIn 0.2s ease',
        }}>
            <style>{`
                @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
                @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
                @keyframes spinRing { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>

            <div style={{
                background: '#0d1117',
                border: '1px solid #1e2533',
                borderRadius: '16px',
                width: '640px',
                maxHeight: '80vh',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                boxShadow: '0 24px 60px rgba(0,0,0,0.6)',
            }}>
                {/* Header */}
                <div style={{
                    padding: '20px 24px 16px',
                    borderBottom: '1px solid #1e2533',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                            width: 36, height: 36, borderRadius: '50%',
                            background: 'linear-gradient(135deg, #1a2340, #0d1117)',
                            border: '2px solid #4f6ef7',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 18,
                        }}>🐯</div>
                        <div>
                            <div style={{ fontSize: 15, fontWeight: 700, color: '#e2e8f0' }}>
                                Tiger Phase 3 — Zero-Touch Launch
                            </div>
                            <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                                Industrialise et lance un projet existant automatiquement
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} style={{
                        background: 'none', border: 'none', cursor: 'pointer',
                        color: '#64748b', fontSize: 20, lineHeight: 1,
                        padding: '4px 8px', borderRadius: 6,
                    }}>×</button>
                </div>

                {/* Body */}
                <div style={{ padding: '20px 24px', flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>

                    {/* Path input */}
                    <div>
                        <label style={{ fontSize: 12, color: '#64748b', letterSpacing: '0.05em', textTransform: 'uppercase', fontWeight: 600 }}>
                            Chemin du Projet
                        </label>
                        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                            <input
                                type="text"
                                value={projectPath}
                                onChange={e => setProjectPath(e.target.value)}
                                placeholder="E:\Qodstaks\staks-build\mon-projet"
                                disabled={isRunning}
                                style={{
                                    flex: 1, background: '#161b22',
                                    border: '1px solid #2d3748',
                                    borderRadius: 8, padding: '10px 14px',
                                    color: '#e2e8f0', fontSize: 13,
                                    outline: 'none',
                                    opacity: isRunning ? 0.6 : 1,
                                }}
                                onKeyDown={e => e.key === 'Enter' && !isRunning && handleLaunch()}
                            />
                        </div>
                        <div style={{ fontSize: 11, color: '#374151', marginTop: 6 }}>
                            Ex: <span style={{ color: '#4f6ef7' }}>E:\Qodstaks\staks-build\2026-03-02_fuite__react_vite</span>
                        </div>
                    </div>

                    {/* Status indicator */}
                    <div style={{
                        padding: '12px 16px',
                        background: '#0a0d12',
                        borderRadius: 10,
                        border: `1px solid ${stepColor[step]}33`,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                    }}>
                        {isRunning && (
                            <div style={{
                                width: 16, height: 16, borderRadius: '50%',
                                border: `2px solid ${stepColor[step]}33`,
                                borderTopColor: stepColor[step],
                                animation: 'spinRing 0.8s linear infinite',
                                flexShrink: 0,
                            }} />
                        )}
                        {step === 'live' && <span>✨</span>}
                        {step === 'error' && <span>❌</span>}
                        {step === 'idle' && <span style={{ fontSize: 14 }}>🎯</span>}
                        <span style={{ fontSize: 13, color: stepColor[step], fontWeight: 600 }}>
                            {STEP_LABELS[step]}
                        </span>
                        {step === 'live' && liveUrl && (
                            <a href={liveUrl} target="_blank" rel="noreferrer" style={{
                                marginLeft: 'auto', fontSize: 12, color: '#22c55e',
                                background: 'rgba(34,197,94,0.1)',
                                border: '1px solid rgba(34,197,94,0.3)',
                                padding: '3px 10px', borderRadius: 6,
                                textDecoration: 'none',
                            }}>Ouvrir →</a>
                        )}
                    </div>

                    {/* Pipeline steps */}
                    {step !== 'idle' && (
                        <div style={{ display: 'flex', gap: 4 }}>
                            {(['installing', 'healing', 'launching', 'live'] as Step[]).map((s, i) => {
                                const stepOrder: Step[] = ['loading', 'installing', 'healing', 'launching', 'live'];
                                const currentIdx = stepOrder.indexOf(step);
                                const sIdx = stepOrder.indexOf(s);
                                const isDone = currentIdx > sIdx;
                                const isActive = currentIdx === sIdx;
                                return (
                                    <div key={s} style={{
                                        flex: 1, height: 4, borderRadius: 2,
                                        background: isDone ? '#4f6ef7' : isActive ? stepColor[step] : '#1e2533',
                                        transition: 'background 0.4s ease',
                                        animation: isActive ? 'pulse 1s ease infinite' : 'none',
                                    }} />
                                );
                            })}
                        </div>
                    )}

                    {/* Logs */}
                    {logs.length > 0 && (
                        <div style={{
                            background: '#0a0d12',
                            border: '1px solid #1e2533',
                            borderRadius: 8,
                            padding: '12px 14px',
                            fontFamily: 'monospace',
                            fontSize: 11,
                            color: '#64748b',
                            maxHeight: 200,
                            overflowY: 'auto',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 2,
                        }}>
                            {logs.map((log, i) => (
                                <div key={i} style={{
                                    color: log.includes('✅') ? '#22c55e'
                                        : log.includes('❌') ? '#ef4444'
                                            : log.includes('HEALING') ? '#e86a1a'
                                                : log.includes('LIVE') ? '#7c9eff'
                                                    : '#64748b',
                                }}>
                                    {log}
                                </div>
                            ))}
                            <div ref={logsEndRef} />
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div style={{
                    padding: '16px 24px',
                    borderTop: '1px solid #1e2533',
                    display: 'flex',
                    gap: 8,
                    justifyContent: 'flex-end',
                }}>
                    <button onClick={onClose} style={{
                        padding: '9px 20px', borderRadius: 8,
                        border: '1px solid #2d3748', background: 'transparent',
                        color: '#8892a4', fontSize: 13, cursor: 'pointer',
                    }}>
                        Fermer
                    </button>
                    <button
                        onClick={handleLaunch}
                        disabled={isRunning || !projectPath.trim()}
                        style={{
                            padding: '9px 24px', borderRadius: 8, border: 'none',
                            background: isRunning || !projectPath.trim()
                                ? '#1e2533'
                                : 'linear-gradient(135deg, #3b5bdb, #4f6ef7)',
                            color: isRunning || !projectPath.trim() ? '#4a5568' : '#fff',
                            fontSize: 13, fontWeight: 700, cursor: isRunning || !projectPath.trim() ? 'not-allowed' : 'pointer',
                            display: 'flex', alignItems: 'center', gap: 6,
                            transition: 'all 0.2s ease',
                        }}
                    >
                        {isRunning ? (
                            <>
                                <div style={{
                                    width: 12, height: 12, borderRadius: '50%',
                                    border: '2px solid #4a5568',
                                    borderTopColor: '#7c9eff',
                                    animation: 'spinRing 0.8s linear infinite',
                                }} />
                                En cours...
                            </>
                        ) : '🚀 Lancer Phase 3'}
                    </button>
                </div>
            </div>
        </div>
    );
}
