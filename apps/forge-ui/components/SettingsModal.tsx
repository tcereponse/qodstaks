import React, { useState, useMemo, useEffect } from 'react';
import {
    Settings, X, Loader2, CheckCircle2, AlertTriangle,
    ShieldCheck, Terminal
} from 'lucide-react';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
    const [adminPassword, setAdminPassword] = useState('');
    const [adminToken, setAdminToken] = useState<string>(() => {
        try {
            return localStorage.getItem('qod_gateway_admin_token') || '';
        } catch {
            return '';
        }
    });

    const [auditContent, setAuditContent] = useState<string>('');
    const [auditLoading, setAuditLoading] = useState(false);
    const [auditError, setAuditError] = useState<string>('');

    const hasAdminToken = useMemo(() => Boolean(String(adminToken || '').trim()), [adminToken]);

    const readJsonOrText = async (resp: Response): Promise<any> => {
        const contentType = resp.headers.get('content-type') || '';
        const text = await resp.text();
        if (contentType.includes('application/json')) {
            try {
                return JSON.parse(text);
            } catch {
                return { success: false, error: text || 'Invalid JSON response' };
            }
        }
        return { success: false, error: text || `Non-JSON response (HTTP ${resp.status})` };
    };

    const formatAudit = (logs: any[]): string => {
        if (!Array.isArray(logs) || logs.length === 0) return 'No audit entries.';
        return logs.map((e: any) => {
            const ts = String(e.ts || '');
            const channel = String(e.channel || '');
            const kind = String(e.kind || '');
            const allowed = e.allowed ? 'ALLOW' : 'DENY';
            const role = e.role ? ` role=${String(e.role)}` : '';
            const user = e.requesterKeyHash ? ` user=${String(e.requesterKeyHash)}` : '';
            const reason = e.reason ? ` reason=${String(e.reason)}` : '';
            const api = e.apiKeyRefs ? ` api=${JSON.stringify(e.apiKeyRefs)}` : '';
            const payload = e.payload ? ` payload=${JSON.stringify(e.payload)}` : '';
            return `${ts} ${channel} ${allowed} ${kind}${role}${user}${api}${reason}${payload}`;
        }).join('\n');
    };

    const loadAudit = async (limit: number = 200) => {
        setAuditError('');
        setAuditContent('');
        const token = String(adminToken || '').trim();
        if (!token) {
            setAuditError('Admin token missing. Please login.');
            return;
        }

        setAuditLoading(true);
        try {
            const resp = await fetch(`/api/audit/actions?limit=${encodeURIComponent(String(limit))}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await readJsonOrText(resp);
            if (!resp.ok || !data?.success) {
                throw new Error(data?.error || `HTTP ${resp.status}`);
            }
            setAuditContent(formatAudit(data.logs || []));
        } catch (err: any) {
            setAuditError(String(err?.message || err || 'Failed to load audit logs'));
        } finally {
            setAuditLoading(false);
        }
    };

    const loginAdmin = async () => {
        setAuditError('');
        setAuditContent('');
        setAuditLoading(true);
        try {
            const resp = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password: adminPassword })
            });
            const data = await readJsonOrText(resp);
            if (!resp.ok || !data?.success || !data?.token) {
                throw new Error(data?.error || `HTTP ${resp.status}`);
            }
            const token = String(data.token || '');
            setAdminToken(token);
            try {
                localStorage.setItem('qod_gateway_admin_token', token);
            } catch {
                // ignore
            }
            await loadAudit();
        } catch (err: any) {
            setAuditError(String(err?.message || err || 'Login failed'));
        } finally {
            setAuditLoading(false);
        }
    };

    useEffect(() => {
        if (isOpen && hasAdminToken && !auditContent) {
            loadAudit();
        }
    }, [isOpen, hasAdminToken]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-slate-950 border border-slate-800 rounded-3xl w-full max-w-3xl max-h-[80vh] flex flex-col shadow-2xl shadow-indigo-500/10 scale-in-center">
                {/* Header */}
                <div className="flex items-center justify-between px-8 py-5 border-b border-slate-800 shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="bg-indigo-600/20 border border-indigo-500/30 p-2 rounded-lg">
                            <Settings size={16} className="text-indigo-400" />
                        </div>
                        <div>
                            <div className="text-white font-black text-sm uppercase tracking-widest">Settings</div>
                            <div className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Gateway · Action Audit Log</div>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-slate-500 hover:text-white transition-colors p-1 rounded-lg hover:bg-slate-800"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                    {!hasAdminToken && !auditLoading && (
                        <div className="space-y-4">
                            <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Admin Login</div>
                            <div className="flex gap-2">
                                <input
                                    type="password"
                                    value={adminPassword}
                                    onChange={(e) => setAdminPassword(e.target.value)}
                                    placeholder="NUCLEAR_ADMIN_PASSWORD"
                                    className="flex-1 bg-slate-900/40 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all font-mono"
                                />
                                <button
                                    onClick={loginAdmin}
                                    className="bg-indigo-600/30 border border-indigo-500/30 hover:bg-indigo-600/50 transition-all rounded-xl px-6 py-3 text-[10px] font-black uppercase tracking-widest text-indigo-200 shadow-lg shadow-indigo-900/20"
                                >
                                    Login
                                </button>
                            </div>
                            <div className="text-[10px] text-slate-600 font-bold uppercase tracking-widest flex items-center gap-2">
                                <ShieldCheck size={12} /> Local persistence enabled
                            </div>
                        </div>
                    )}

                    {hasAdminToken && !auditLoading && (
                        <div className="flex items-center justify-between pb-6">
                            <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest flex items-center gap-2">
                                <Terminal size={12} /> Latest system decisions
                            </div>
                            <button
                                onClick={() => loadAudit()}
                                className="bg-slate-950/50 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-950 transition-all rounded-xl px-3 py-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white shadow-sm"
                            >
                                Refresh Logs
                            </button>
                        </div>
                    )}

                    {auditLoading && (
                        <div className="flex flex-col items-center justify-center gap-4 py-16 text-slate-500">
                            <Loader2 size={24} className="animate-spin text-indigo-500" />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Sychronization in progress...</span>
                        </div>
                    )}

                    {auditError && (
                        <div className="flex items-start gap-4 bg-red-950/20 border border-red-500/20 rounded-2xl p-6 text-red-400 animate-in fade-in slide-in-from-top-2 duration-300">
                            <AlertTriangle size={20} className="shrink-0 mt-0.5 text-red-500" />
                            <div className="space-y-1">
                                <div className="text-[10px] font-black uppercase tracking-widest">Protocol Error</div>
                                <pre className="text-xs font-mono whitespace-pre-wrap break-words opacity-80">{auditError}</pre>
                            </div>
                        </div>
                    )}

                    {auditContent && !auditLoading && (
                        <div className="bg-slate-900/30 border border-slate-800/50 rounded-2xl overflow-hidden">
                            <pre className="text-[11px] font-mono text-slate-300 p-6 whitespace-pre-wrap break-words leading-relaxed custom-scrollbar max-h-[400px] overflow-y-auto Selección-Indigo">
                                {auditContent}
                            </pre>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-8 py-5 border-t border-slate-800 flex items-center justify-between shrink-0 bg-slate-900/10">
                    <div className="flex items-center gap-2">
                        {(!auditLoading && !auditError && auditContent) ? (
                            <>
                                <CheckCircle2 size={12} className="text-emerald-500" />
                                <span className="text-[10px] text-emerald-500/80 font-black uppercase tracking-widest">Integrity Validated</span>
                            </>
                        ) : (
                            <span className="text-[10px] text-slate-600 font-black uppercase tracking-widest">Waiting for Auth</span>
                        )}
                    </div>
                    <div className="text-[9px] text-slate-600 font-bold uppercase tracking-widest">
                        Nucleus v1.0.4
                    </div>
                </div>
            </div>
        </div>
    );
};
