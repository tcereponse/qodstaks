import React, { useMemo, useState } from 'react';
import {
    Wand2,
    Box,
    Database,
    ShieldCheck,
    Zap,
    ArrowRight,
    Terminal,
    Layers,
    Cpu,
    Activity,
    History,
    Loader2,
    CheckCircle2,
    AlertTriangle
} from 'lucide-react';

interface MasterDashboardProps {
    onNavigate: (tab: 'forge' | 'factory' | 'retrofit') => void;
    onProjectSelect: (path: string) => void;
    recentMissions: any[];
}

export const MasterDashboard: React.FC<MasterDashboardProps> = ({ onNavigate, onProjectSelect, recentMissions }) => {
    const [nuclearLoading, setNuclearLoading] = useState(false);


    const handleOpenAuditLogs = async () => {
        // Mode Nuclear Sync / Self-Repair manuel
        setNuclearLoading(true);
        try {
            const resp = await fetch('/api/folder-dialog?startPath=e:\\Qodstaks');
            const data = await resp.json();
            if (data.path) {
                onProjectSelect(data.path);
            }
        } catch (err: any) {
            console.error("Erreur dialogue dossier:", err);
        } finally {
            setNuclearLoading(false);
        }
    };

    return (
        <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
            <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">

                {/* Hero Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-12 border-b border-slate-800/50">
                    <div className="space-y-4">
                        <div className="inline-flex items-center gap-2 bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-full border border-indigo-500/20 text-[10px] font-black uppercase tracking-[0.2em]">
                            <Cpu size={14} className="animate-pulse" /> Industrial AI OS
                        </div>
                        <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-white">
                            QODSTAKS<span className="text-indigo-600">.</span>
                        </h1>
                        <p className="text-slate-400 text-lg max-w-xl font-medium leading-relaxed">
                            Système de fusion souverain. Conçevez, forgez et maintenez vos écosystèmes logiciels avec une précision chirurgicale.
                        </p>
                    </div>

                    <div className="flex flex-col items-end gap-3">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800 p-6 rounded-2xl space-y-2">
                                <div className="text-indigo-500 text-2xl font-black italic">6</div>
                                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Services Actifs</div>
                            </div>
                            <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800 p-6 rounded-2xl space-y-2">
                                <div className="text-emerald-500 text-2xl font-black italic">100%</div>
                                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Souveraineté</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Core Modules Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                    {/* Module 1: Forge Intelligence */}
                    <div
                        onClick={() => onNavigate('forge')}
                        className="group relative bg-slate-900/30 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-8 hover:border-indigo-500/50 transition-all cursor-pointer overflow-hidden active:scale-[0.98]"
                    >
                        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                            <Wand2 size={120} className="text-indigo-500" />
                        </div>
                        <div className="relative z-10 space-y-6">
                            <div className="bg-indigo-600/20 text-indigo-400 w-12 h-12 rounded-2xl flex items-center justify-center border border-indigo-500/30 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                                <Wand2 size={24} />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-2xl font-black text-white tracking-tight">AI Forge</h3>
                                <p className="text-slate-400 text-sm leading-relaxed">
                                    Générez des projets complets à partir de prompts naturels.
                                </p>
                            </div>
                            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-indigo-400 pt-4">
                                Lancer la forge <ArrowRight size={14} className="group-hover:translate-x-2 transition-transform" />
                            </div>
                        </div>
                    </div>

                    {/* Module 2: Spec Lab */}
                    <div
                        onClick={() => onNavigate('factory')}
                        className="group relative bg-slate-900/30 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-8 hover:border-emerald-500/50 transition-all cursor-pointer overflow-hidden active:scale-[0.98]"
                    >
                        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                            <Box size={120} className="text-emerald-500" />
                        </div>
                        <div className="relative z-10 space-y-6">
                            <div className="bg-emerald-600/20 text-emerald-400 w-12 h-12 rounded-2xl flex items-center justify-center border border-emerald-500/30 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                                <Box size={24} />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-2xl font-black text-white tracking-tight">Factory Tooling</h3>
                                <p className="text-slate-400 text-sm leading-relaxed">
                                    Transformez vos spécifications techniques en Delta-Skills réutilisables.
                                </p>
                            </div>
                            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-emerald-400 pt-4">
                                Accéder au Lab <ArrowRight size={14} className="group-hover:translate-x-2 transition-transform" />
                            </div>
                        </div>
                    </div>

                    {/* Module 3: Retro-fit Surgury */}
                    <div
                        onClick={() => onNavigate('retrofit')}
                        className="group relative bg-slate-900/30 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-8 hover:border-orange-500/50 transition-all cursor-pointer overflow-hidden active:scale-[0.98]"
                    >
                        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                            <Database size={120} className="text-orange-500" />
                        </div>
                        <div className="relative z-10 space-y-6">
                            <div className="bg-orange-600/20 text-orange-400 w-12 h-12 rounded-2xl flex items-center justify-center border border-orange-500/30 group-hover:bg-orange-600 group-hover:text-white transition-all">
                                <Database size={24} />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-2xl font-black text-white tracking-tight">Retro-fit ID</h3>
                                <p className="text-slate-400 text-sm leading-relaxed">
                                    Modifiez vos projets existants avec Tiger IA. Chirurgie du code en direct.
                                </p>
                            </div>
                            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-orange-400 pt-4">
                                Lancer la chirurgie <ArrowRight size={14} className="group-hover:translate-x-2 transition-transform" />
                            </div>
                        </div>
                    </div>

                </div>

                {/* Secondary Actions & Activity */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 pt-8">

                    {/* Recent Mission Log */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 text-white font-black text-xs uppercase tracking-[0.2em]">
                                <History size={18} className="text-slate-500" /> Journal d'Opérations (Tiger)
                            </div>
                        </div>

                        <div className="space-y-3">
                            {recentMissions.length > 0 ? (
                                recentMissions.slice(0, 5).map((m: any) => (
                                    <div key={m.id} className="bg-slate-900/20 border border-slate-800 p-4 rounded-2xl flex items-center justify-between hover:bg-slate-900/40 transition-colors group">
                                        <div className="flex items-center gap-4">
                                            <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse shadow-[0_0_10px_rgba(249,115,22,0.5)]" />
                                            <div>
                                                <div className="text-xs font-bold text-white group-hover:text-orange-400 transition-colors">{m.title}</div>
                                                <div className="text-[10px] text-slate-500 font-mono mt-1">{m.timestamp} • {m.scope?.[0]}</div>
                                            </div>
                                        </div>
                                        <div className="bg-slate-800/50 text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded text-slate-400">
                                            Success
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-12 border-2 border-dashed border-slate-800/50 rounded-3xl">
                                    <Activity size={32} className="mx-auto text-slate-700 mb-4" />
                                    <p className="text-slate-600 text-[10px] font-bold uppercase tracking-widest">Aucune mission détectée dans la zone .tiger</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* System Integrity (Nucleus) */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3 text-white font-black text-xs uppercase tracking-[0.2em]">
                            <ShieldCheck size={18} className="text-emerald-500" /> État Système
                        </div>

                        <div className="bg-gradient-to-br from-slate-900/80 to-indigo-950/20 border border-indigo-500/20 rounded-3xl p-8 space-y-6 shadow-2xl shadow-indigo-500/5">
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Nucleus Snapshots</span>
                                    <span className="text-xs text-white font-mono">124</span>
                                </div>
                                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                                    <div className="bg-indigo-600 h-full w-[75%] shadow-[0_0_10px_rgba(79,70,229,0.5)]" />
                                </div>
                            </div>

                            <div className="space-y-4 pt-4">
                                <div className="flex items-center gap-3">
                                    <div className="bg-emerald-500/20 text-emerald-500 p-2 rounded-lg border border-emerald-500/30">
                                        <ShieldCheck size={16} />
                                    </div>
                                    <div>
                                        <div className="text-[10px] text-white font-black uppercase tracking-widest">Protocol Nuclear-Sync</div>
                                        <div className="text-[9px] text-emerald-500/80 font-bold mt-1 tracking-wider uppercase">OPÉRATIONNEL</div>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={handleOpenAuditLogs}
                                className="w-full bg-slate-950/50 border border-slate-800/80 hover:border-indigo-500/50 hover:bg-slate-950 py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-white transition-all flex items-center justify-center gap-2 cursor-pointer"
                            >
                                {nuclearLoading ? <Loader2 size={14} className="animate-spin" /> : <Terminal size={14} />}
                                {nuclearLoading ? 'Ouverture...' : 'Nuclear Self-Repair'}
                            </button>
                        </div>
                    </div>

                </div>
            </div>

        </div >
    );
};
