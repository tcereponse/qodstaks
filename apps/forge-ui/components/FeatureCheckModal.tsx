import React, { useState, useEffect } from 'react';
import { CheckSquare, Square, Zap, X, ChevronRight, AlertCircle, ArrowLeft, Loader2, Star } from 'lucide-react';
import {
    FeatureItem,
    StackRec,
    STACK_LABELS,
    FEATURE_CATALOG
} from './FeatureConstants';

const BACKEND = ''; // Use relative paths to trigger Vite proxy (/api -> 18791)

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
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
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
        if (loadingRecs) return;
        setLoadingRecs(true);
        setErrorMessage(null);

        try {
            const matrixIds = toMatrixIds(selectedIds);
            const res = await fetch(`${BACKEND}/api/recommend-stacks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ featureIds: matrixIds.length > 0 ? matrixIds : ['auth_email_password'] })
            });

            if (!res.ok) {
                const errorText = await res.text();
                throw new Error(`Backend response error: ${res.status} - ${errorText}`);
            }

            const data = await res.json();
            setRecommendations(data.stacks || []);
            setStep('stacks'); // Only move to stacks if successful
        } catch (err: any) {
            console.error('Failed to fetch recommendations:', err);
            setErrorMessage("Impossible de contacter le moteur de recommandation. Veuillez vérifier que le serveur backend est lancé.");
            // We stay in 'features' step on error (errorMessage already renders there)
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
                            {errorMessage && (
                                <div className="p-4 mb-4 bg-red-500/10 border border-red-500/50 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
                                    <AlertCircle className="text-red-400 shrink-0 mt-0.5" size={18} />
                                    <div className="flex-1">
                                        <p className="text-red-200 text-sm font-bold">Erreur de recommandation</p>
                                        <p className="text-red-400/80 text-xs mt-1">{errorMessage}</p>
                                        <button
                                            onClick={fetchRecommendations}
                                            className="mt-3 text-[10px] font-black uppercase tracking-widest text-red-200 hover:text-white underline underline-offset-4"
                                        >
                                            Réessayer le calcul
                                        </button>
                                    </div>
                                </div>
                            )}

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
                                    disabled={loadingRecs}
                                    className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-black uppercase tracking-widest transition-all
                                        ${loadingRecs
                                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                            : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/40'}`}
                                >
                                    {loadingRecs ? (
                                        <>
                                            <Loader2 size={16} className="animate-spin" />
                                            Calcul...
                                        </>
                                    ) : (
                                        <>
                                            Stacks recommandés
                                            <ChevronRight size={16} />
                                        </>
                                    )}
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
