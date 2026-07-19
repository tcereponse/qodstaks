import React, { useState, useEffect, useRef } from 'react';
import { Loader2, Send, Wand2, Terminal as TerminalIcon, CheckCircle2, Download, Radio, Zap } from 'lucide-react';
import { StackGallery } from './StackGallery';
import { FeatureCheckModal, detectFeaturesFromPrompt } from './FeatureCheckModal';
import { InspirationSelectorModal } from './InspirationSelectorModal';
import { ConversionConfig, ConversionResult, LogEntry } from '../types';
import { Dna, Target, Trash2 } from 'lucide-react';

interface ForgeViewProps {
    onForgeCompleted: (result: ConversionResult) => Promise<void>;
    config: ConversionConfig;
    onConfigChange: (config: ConversionConfig) => void;
    onLivePathDetected: (path: string) => void;
    stage: 'input' | 'proton' | 'ready' | 'factory' | 'complete';
    logs: LogEntry[];
    prompt: string;
    onPromptChange: (val: string) => void;
    onInitiateProtocol: (confirmedFeatures: string[]) => Promise<void>;
    onInitiateAtomicProtocol: (confirmedFeatures: string[]) => Promise<void>;
    progress?: number;
    inspirationSource?: { path: string; filters: string[] } | null;
    onInspirationChange?: (source: { path: string; filters: string[] } | null) => void;
}

export function ForgeView({
    onForgeCompleted,
    config,
    onConfigChange,
    onLivePathDetected,
    stage,
    logs,
    prompt,
    onPromptChange,
    onInitiateProtocol,
    onInitiateAtomicProtocol,
    progress = 0,
    inspirationSource,
    onInspirationChange
}: ForgeViewProps) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [showFeatureModal, setShowFeatureModal] = useState(false);
    const [isAtomic, setIsAtomic] = useState(false);
    const [showInspirationModal, setShowInspirationModal] = useState(false);

    const handleStartClick = (atomic: boolean = false) => {
        if (stage !== 'input' || !prompt.trim() || !config.projectName.trim()) return;
        setIsAtomic(atomic);
        // If any features detected OR prompt is non-trivial, show the manifest modal
        setShowFeatureModal(true);
    };

    const handleModalConfirm = (confirmedFeatures: string[], stackOverride?: string) => {
        setShowFeatureModal(false);
        // If the user picked a different stack in the recommendation step, apply it now
        if (stackOverride && stackOverride !== config.targetEngine) {
            onConfigChange({ ...config, targetEngine: stackOverride });
        }

        if (isAtomic) {
            onInitiateAtomicProtocol(confirmedFeatures);
        } else {
            onInitiateProtocol(confirmedFeatures);
        }
    };

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [logs]);

    // Mode direct folder actif

    return (
        <>
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">

                {/* Stage 1: Input & Protocol Initiation */}
                <div className="flex-1 flex flex-col min-h-0">
                    <div className={`flex-1 overflow-y-auto p-8 scrollbar-thin scrollbar-thumb-slate-800 transition-all duration-500 ${stage !== 'input' ? 'opacity-50 grayscale pointer-events-none scale-[0.98]' : ''}`}>
                        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                            <Radio className="text-red-500 animate-pulse" size={24} />
                            STADE 1 : NUCLEAR PROTOCOL
                        </h2>

                        <div className="space-y-6">
                            {/* Project Identity */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Project Identity</label>
                                <input
                                    type="text"
                                    value={config.projectName}
                                    onChange={(e) => onConfigChange({ ...config, projectName: e.target.value })}
                                    placeholder="PROJECT_NAME_X"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-indigo-400 font-mono text-lg focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all shadow-inner"
                                />
                            </div>

                            {/* Inspiration Selection */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Cross-Pollination (Optional Inspiration)</label>
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={() => setShowInspirationModal(true)}
                                        className={`
                                        flex items-center gap-3 px-6 py-3 rounded-xl border font-bold text-xs uppercase tracking-widest transition-all
                                        ${inspirationSource
                                                ? 'bg-indigo-600/20 border-indigo-500/50 text-indigo-400'
                                                : 'bg-slate-900/50 border-slate-800 text-slate-500 hover:text-slate-300 hover:border-slate-700'}
                                    `}
                                    >
                                        <Dna size={16} className={inspirationSource ? 'animate-pulse' : ''} />
                                        {inspirationSource ? 'Modifier l\'ADN' : 'Injecter un ADN source'}
                                    </button>

                                    {inspirationSource && (
                                        <div className="flex-1 flex items-center justify-between bg-indigo-500/5 border border-indigo-500/20 rounded-xl px-4 py-3 animate-in slide-in-from-left-2 overflow-hidden">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse shrink-0" />
                                                <div className="flex flex-col min-w-0">
                                                    <span className="text-[10px] font-black text-indigo-300 truncate tracking-tight">
                                                        {inspirationSource.path.split('\\').pop() || inspirationSource.path.split('/').pop()}
                                                    </span>
                                                    <div className="flex gap-1.5 mt-0.5">
                                                        {inspirationSource.filters.map(f => (
                                                            <span key={f} className="text-[8px] uppercase font-black text-indigo-500/70">{f === 'design' ? '🎨' : f === 'features' ? '⚙️' : f === 'services' ? '🔌' : '📁'}</span>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => onInspirationChange?.(null)}
                                                className="ml-3 text-slate-600 hover:text-red-400 transition-colors shrink-0"
                                                title="Supprimer l'inspiration"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Stack Gallery Integration */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Stack Engine & Architecture</label>
                                <StackGallery
                                    selectedId={config.targetEngine}
                                    isComplex={config.isComplex}
                                    onSelect={(id) => onConfigChange({ ...config, targetEngine: id })}
                                    onToggleComplexity={(isComplex) => onConfigChange({ ...config, isComplex })}
                                    onSelectWithComplexity={(id, isComplex) => onConfigChange({ ...config, targetEngine: id, isComplex })}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Nuclear Directives</label>
                                <textarea
                                    value={prompt}
                                    onChange={(e) => onPromptChange(e.target.value)}
                                    disabled={stage !== 'input'}
                                    placeholder="Entrez vos directives ici..."
                                    className="w-full h-32 bg-slate-950/80 border border-slate-700 rounded-xl p-4 text-slate-200 placeholder:text-slate-600 focus:ring-2 focus:ring-red-500/50 focus:border-red-500 outline-none transition-all resize-none shadow-inner"
                                />
                            </div>
                        </div>

                        <div className="mt-8 flex gap-4">
                            <button
                                onClick={() => handleStartClick(false)}
                                disabled={stage !== 'input' || !prompt.trim() || !config.projectName.trim()}
                                className={`
                                    flex-1 py-4 rounded-xl font-black text-xs tracking-[0.2em] uppercase flex items-center justify-center gap-2 transition-all
                                    ${stage !== 'input' || !prompt.trim() || !config.projectName.trim()
                                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                        : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800 hover:text-white shadow-xl shadow-black/20 hover:-translate-y-0.5'}
                                `}
                            >
                                <Download size={16} />
                                Specs Only
                            </button>
                            <button
                                onClick={() => handleStartClick(true)}
                                disabled={stage !== 'input' || !prompt.trim() || !config.projectName.trim()}
                                className={`
                                    flex-[2.5] py-4 rounded-xl font-black text-sm tracking-[0.2em] uppercase flex items-center justify-center gap-3 transition-all
                                    ${stage !== 'input' || !prompt.trim() || !config.projectName.trim()
                                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                        : 'bg-red-600 hover:bg-red-500 text-white shadow-xl shadow-red-900/20 hover:shadow-red-900/40 hover:-translate-y-0.5'}
                                `}
                            >
                                {stage === 'proton' ? (
                                    <>
                                        <Loader2 className="animate-spin" size={20} />
                                        {isAtomic ? 'Atomic Building...' : 'Protocol in progress...'}
                                    </>
                                ) : (
                                    <>
                                        <Zap size={18} fill="currentColor" className="text-yellow-400" />
                                        Atomic Generate & Build
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Progress Bar Section */}
                    {(stage !== 'input' && stage !== 'complete') && (
                        <div className="mx-8 mb-6 space-y-2 animate-in fade-in slide-in-from-top-2 duration-500">
                            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-indigo-400">
                                <span>Nuclear Chain in progress...</span>
                                <span className="text-xl italic">{progress}%</span>
                            </div>
                            <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800 p-0.5 shadow-inner">
                                <div
                                    className="h-full bg-gradient-to-r from-indigo-600 via-purple-500 to-emerald-400 rounded-full transition-all duration-700 ease-out shadow-[0_0_15px_rgba(79,70,229,0.5)]"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                            <div className="flex justify-between px-1">
                                <div className={`w-1 h-3 rounded-full transition-colors duration-500 ${progress > 10 ? 'bg-indigo-500' : 'bg-slate-800'}`} />
                                <div className={`w-1 h-3 rounded-full transition-colors duration-500 ${progress > 30 ? 'bg-indigo-500' : 'bg-slate-800'}`} />
                                <div className={`w-1 h-3 rounded-full transition-colors duration-500 ${progress > 50 ? 'bg-indigo-500' : 'bg-slate-800'}`} />
                                <div className={`w-1 h-3 rounded-full transition-colors duration-500 ${progress > 70 ? 'bg-indigo-500' : 'bg-slate-800'}`} />
                                <div className={`w-1 h-3 rounded-full transition-colors duration-500 ${progress > 90 ? 'bg-emerald-500' : 'bg-slate-800'}`} />
                            </div>
                        </div>
                    )}

                    {/* Terminal Pulse Logs */}
                    {(stage !== 'input') && (
                        <div className="bg-black/80 border border-slate-800 rounded-xl overflow-hidden font-mono text-sm shadow-2xl">
                            <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <TerminalIcon size={14} className="text-slate-500" />
                                    <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">Pulse Console - Status Logs</span>
                                </div>
                                <div className="flex gap-1.5">
                                    <div className="w-2.5 h-2.5 rounded-full bg-slate-800" />
                                    <div className="w-2.5 h-2.5 rounded-full bg-slate-800" />
                                    <div className="w-2.5 h-2.5 rounded-full bg-slate-800" />
                                </div>
                            </div>
                            <div
                                ref={scrollRef}
                                className="h-48 overflow-y-auto p-4 space-y-1.5 scrollbar-thin scrollbar-thumb-slate-800"
                            >
                                {logs.map((log, i) => (
                                    <div key={i} className="flex gap-3 animate-in fade-in slide-in-from-left-1">
                                        <span className="text-slate-600 shrink-0">[{log.timestamp}]</span>
                                        <span className={`
                  ${log.type === 'success' ? 'text-emerald-400' : ''}
                  ${log.type === 'error' ? 'text-red-400' : ''}
                  ${log.type === 'warning' ? 'text-amber-400' : ''}
                  ${log.type === 'info' ? 'text-indigo-300' : ''}
                `}>
                                            {log.type === 'success' ? '> ' : log.type === 'error' ? '! ' : '> '}
                                            {log.text}
                                        </span>
                                    </div>
                                ))}
                                {stage === 'proton' || stage === 'factory' ? (
                                    <div className="flex gap-2 text-indigo-400 animate-pulse">
                                        <span>&gt;</span>
                                        <div className="w-2 h-4 bg-indigo-400 mt-0.5" />
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    )}

                </div>

                {/* Stage 2 & 3: Consolidated in Stage 1 automatically */}
            </div>

            {/* Feature Manifest Modal */}
            {showFeatureModal && (
                <FeatureCheckModal
                    prompt={prompt}
                    currentStack={config.targetEngine}
                    onConfirm={handleModalConfirm}
                    onCancel={() => setShowFeatureModal(false)}
                />
            )}

            {showInspirationModal && (
                <InspirationSelectorModal
                    onSelect={(path) => {
                        onInspirationChange?.(path);
                        setShowInspirationModal(false);
                    }}
                    onClose={() => setShowInspirationModal(false)}
                />
            )}
        </>
    );
}
