import React, { useState, useEffect } from 'react';
import { Key, Eye, EyeOff, Check, X, Loader2, ExternalLink, RefreshCw, Trash2 } from 'lucide-react';

const FORGE_URL = '';

interface Provider {
    id: string;
    name: string;
    envKey: string;
    description: string;
    website: string;
    icon: string;
    hasKey: boolean;
    maskedKey: string | null;
    prefix: string | null;
}

interface ApiKeyManagerProps {
    isOpen: boolean;
    onClose: () => void;
}

export const ApiKeyManager: React.FC<ApiKeyManagerProps> = ({ isOpen, onClose }) => {
    const [providers, setProviders] = useState<Provider[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState<string | null>(null);
    const [deleting, setDeleting] = useState<string | null>(null);
    const [inputs, setInputs] = useState<Record<string, string>>({});
    const [visible, setVisible] = useState<Record<string, boolean>>({});
    const [feedback, setFeedback] = useState<Record<string, 'ok' | 'error' | null>>({});

    const loadProviders = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${FORGE_URL}/api/keys`);
            const data = await res.json();
            if (data.providers) setProviders(data.providers);
        } catch (err) {
            console.error('[ApiKeyManager] Error loading providers:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isOpen) loadProviders();
    }, [isOpen]);

    const handleSave = async (providerId: string) => {
        const key = inputs[providerId]?.trim();
        if (!key) return;

        setSaving(providerId);
        try {
            const res = await fetch(`${FORGE_URL}/api/keys/${providerId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ apiKey: key })
            });
            if (res.ok) {
                setFeedback(f => ({ ...f, [providerId]: 'ok' }));
                setInputs(i => ({ ...i, [providerId]: '' }));
                await loadProviders();
            } else {
                const err = await res.json();
                console.error(err.error);
                setFeedback(f => ({ ...f, [providerId]: 'error' }));
            }
        } catch {
            setFeedback(f => ({ ...f, [providerId]: 'error' }));
        } finally {
            setSaving(null);
            setTimeout(() => setFeedback(f => ({ ...f, [providerId]: null })), 2000);
        }
    };

    const handleDelete = async (providerId: string) => {
        if (!confirm(`Supprimer la clé ${providerId} ?`)) return;
        setDeleting(providerId);
        try {
            await fetch(`${FORGE_URL}/api/keys/${providerId}`, { method: 'DELETE' });
            await loadProviders();
        } catch (err) {
            console.error(err);
        } finally {
            setDeleting(null);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-[680px] max-h-[80vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 flex items-center justify-center">
                            <Key size={16} className="text-amber-400" />
                        </div>
                        <div>
                            <h2 className="text-sm font-semibold text-white">API Key Manager</h2>
                            <p className="text-[11px] text-slate-500">Gérer les clés API des providers IA</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={loadProviders}
                            className="p-1.5 text-slate-500 hover:text-slate-300 hover:bg-slate-800 rounded-lg transition-all"
                            title="Rafraîchir"
                        >
                            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                        </button>
                        <button
                            onClick={onClose}
                            className="p-1.5 text-slate-500 hover:text-slate-300 hover:bg-slate-800 rounded-lg transition-all"
                        >
                            <X size={14} />
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="overflow-y-auto flex-1 p-4">
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 size={24} className="animate-spin text-slate-500" />
                        </div>
                    ) : (
                        <div className="grid gap-3">
                            {providers.map(provider => (
                                <div
                                    key={provider.id}
                                    className={`p-3 rounded-xl border transition-all ${provider.hasKey
                                            ? 'bg-emerald-500/5 border-emerald-500/20'
                                            : 'bg-slate-800/50 border-slate-700/50'
                                        }`}
                                >
                                    <div className="flex items-start gap-3">
                                        {/* Icon + Info */}
                                        <div className="flex items-center gap-2 flex-1 min-w-0">
                                            <span className="text-xl shrink-0">{provider.icon}</span>
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-medium text-white">{provider.name}</span>
                                                    {provider.hasKey && (
                                                        <span className="flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-full">
                                                            <Check size={9} /> Configuré
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-[10px] text-slate-500 truncate">{provider.description}</p>
                                                {provider.hasKey && provider.maskedKey && (
                                                    <p className="text-[10px] text-slate-600 font-mono mt-0.5">{provider.maskedKey}</p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center gap-1 shrink-0">
                                            <a
                                                href={provider.website}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="p-1.5 text-slate-600 hover:text-blue-400 transition-colors"
                                                title="Obtenir une clé"
                                            >
                                                <ExternalLink size={12} />
                                            </a>
                                            {provider.hasKey && (
                                                <button
                                                    onClick={() => handleDelete(provider.id)}
                                                    disabled={deleting === provider.id}
                                                    className="p-1.5 text-slate-600 hover:text-red-400 transition-colors disabled:opacity-40"
                                                    title="Supprimer"
                                                >
                                                    {deleting === provider.id
                                                        ? <Loader2 size={12} className="animate-spin" />
                                                        : <Trash2 size={12} />
                                                    }
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {/* Key Input */}
                                    <div className="flex items-center gap-2 mt-2">
                                        <div className="relative flex-1">
                                            <input
                                                type={visible[provider.id] ? 'text' : 'password'}
                                                placeholder={provider.hasKey ? 'Nouvelle clé (remplace l\'actuelle)...' : `${provider.prefix || ''}...`}
                                                value={inputs[provider.id] || ''}
                                                onChange={e => setInputs(i => ({ ...i, [provider.id]: e.target.value }))}
                                                onKeyDown={e => e.key === 'Enter' && inputs[provider.id] && handleSave(provider.id)}
                                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-amber-500/50 pr-8 font-mono"
                                            />
                                            <button
                                                onClick={() => setVisible(v => ({ ...v, [provider.id]: !v[provider.id] }))}
                                                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400"
                                            >
                                                {visible[provider.id] ? <EyeOff size={12} /> : <Eye size={12} />}
                                            </button>
                                        </div>
                                        <button
                                            onClick={() => handleSave(provider.id)}
                                            disabled={!inputs[provider.id] || saving === provider.id}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all disabled:opacity-40 ${feedback[provider.id] === 'ok'
                                                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                                    : feedback[provider.id] === 'error'
                                                        ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                                                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:border-amber-500/50'
                                                }`}
                                        >
                                            {saving === provider.id ? (
                                                <Loader2 size={12} className="animate-spin" />
                                            ) : feedback[provider.id] === 'ok' ? (
                                                <Check size={12} />
                                            ) : feedback[provider.id] === 'error' ? (
                                                <X size={12} />
                                            ) : (
                                                'Sauver'
                                            )}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-3 border-t border-slate-800 flex items-center justify-between">
                    <p className="text-[10px] text-slate-600">
                        Les clés sont stockées dans le fichier <code className="text-slate-500">.env</code> du projet
                    </p>
                    <button onClick={onClose} className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-lg transition-all">
                        Fermer
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ApiKeyManager;
