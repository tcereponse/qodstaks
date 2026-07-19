import React, { useState, useEffect } from 'react';
import { StackDefinition } from '../types';
import { Search, Filter, Cpu, Layers } from 'lucide-react';

const FALLBACK_STACKS: StackDefinition[] = [
    // ─── WEB ─────────────────────────────────────────────────────────────────
    { id: 'react-vite', label: 'React Vite (SPA)', icon: '🎨', desc: 'HeroUI + Canvas Engine (Pentagon)', category: 'web' },
    { id: 'next-trpc', label: 'Next.js (SaaS)', icon: '▲', desc: 'Fullstack tRPC + HeroUI + Database', category: 'web' },
    { id: 'astro', label: 'Astro (Content)', icon: '🚀', desc: 'Islands Architecture + HeroUI', category: 'web' },
    { id: 'vanilla', label: 'Vanilla Web', icon: '🌐', desc: 'HTML/CSS/JS + Canvas Engine', category: 'web' },
    // ─── MOBILE ───────────────────────────────────────────────────────────────
    { id: 'expo-stack', label: 'ExpoStack (Mobile)', icon: '📱', desc: 'Native Mobile + Hono + tRPC', category: 'mobile' },
    { id: 'solito', label: 'Solito (Unified)', icon: '🌌', desc: 'Next.js + Expo Shared Screens', category: 'mobile' },
    // ─── DESKTOP ─────────────────────────────────────────────────────────────
    { id: 'electron', label: 'Electron', icon: '🖥️', desc: 'Desktop App (Vite + React)', category: 'desktop' },
    { id: 'tauri', label: 'Tauri (Rust)', icon: '🛡️', desc: 'Lightweight Desktop (Rust backend)', category: 'desktop' },
    // ─── DATA / AI ───────────────────────────────────────────────────────────
    { id: 'streamlit', label: 'Streamlit (AI/Data)', icon: '📊', desc: 'Python Data-driven Apps', category: 'api' },
    // ─── ENTERPRISE ──────────────────────────────────────────────────────────
    { id: 'enterprise', label: 'Enterprise Monorepo', icon: '🏗️', desc: 'Turborepo + shared packages hub', category: 'enterprise' },
];



interface StackGalleryProps {
    selectedId: string;
    isComplex: boolean;
    onSelect: (id: string) => void;
    onToggleComplexity: (complex: boolean) => void;
    onSelectWithComplexity?: (id: string, isComplex: boolean) => void;
}

export const StackGallery: React.FC<StackGalleryProps> = ({
    selectedId,
    isComplex,
    onSelect,
    onToggleComplexity,
    onSelectWithComplexity
}) => {
    const [stacks, setStacks] = useState<StackDefinition[]>(FALLBACK_STACKS);
    const [filter, setFilter] = useState('');
    const [category, setCategory] = useState('all');

    useEffect(() => {
        let mounted = true;
        const loadStacks = async () => {
            try {
                let loaded: StackDefinition[] = [];

                const endpoints = ['/api/stacks'];
                let lastError: Error | null = null;

                for (const endpoint of endpoints) {
                    try {
                        const response = await fetch(endpoint);
                        if (!response.ok) throw new Error('Failed to load stacks');
                        const payload = await response.json();
                        loaded = Array.isArray(payload?.stacks) ? payload.stacks : [];
                        if (loaded.length > 0) break;
                    } catch (err) {
                        lastError = err instanceof Error ? err : new Error('Failed to load stacks');
                    }
                }

                if (loaded.length === 0) {
                    throw lastError || new Error('Failed to load stacks');
                }

                if (mounted) {
                    setStacks(loaded);
                    if (loaded.length > 0 && !loaded.some((s: StackDefinition) => s.id === selectedId)) {
                        onSelect(loaded[0].id);
                    }
                }
            } catch (e) {
                if (mounted) {
                    setStacks(FALLBACK_STACKS);
                    if (!FALLBACK_STACKS.some((s: StackDefinition) => s.id === selectedId)) {
                        onSelect(FALLBACK_STACKS[0].id);
                    }
                }
            }
        };
        loadStacks();
        return () => {
            mounted = false;
        };
    }, [onSelect, selectedId]);

    const availableCategories = ['all', ...Array.from(new Set(stacks.map(s => s.category || 'other')))];

    const filteredStacks = stacks.filter(s =>
        (category === 'all' || s.category === category) &&
        (s.label.toLowerCase().includes(filter.toLowerCase()) || s.desc.toLowerCase().includes(filter.toLowerCase()))
    );

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap gap-4 items-center justify-between">
                <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input
                        type="text"
                        placeholder="Rechercher une stack..."
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-300 focus:border-indigo-500 transition-all outline-none"
                    />
                </div>
                <div className="flex gap-2">
                    {availableCategories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setCategory(cat)}
                            className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${category === cat ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-500 hover:text-slate-300'}`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-800">
                {filteredStacks.map(stack => (
                    <div
                        key={stack.id}
                        onClick={() => onSelect(stack.id)}
                        className={`cursor-pointer p-4 rounded-xl border-2 transition-all hover:scale-[1.02] ${selectedId === stack.id ? 'border-indigo-500 bg-indigo-500/10 shadow-lg shadow-indigo-900/20' : 'border-slate-800 bg-slate-900/50 hover:border-slate-700'}`}
                    >
                        <div className="flex items-center gap-3 mb-2">
                            <span className="text-2xl">{stack.icon}</span>
                            <h4 className="font-bold text-slate-100">{stack.label}</h4>
                        </div>
                        <p className="text-xs text-slate-400 mb-4">{stack.desc}</p>

                        <div className="flex items-center justify-between">
                            <div className="flex gap-1">
                                <button
                                    onClick={(e) => { e.stopPropagation(); if (onSelectWithComplexity) { onSelectWithComplexity(stack.id, false); } else { onSelect(stack.id); onToggleComplexity(false); } }}
                                    className={`px-3 py-1 rounded text-[10px] font-black uppercase tracking-widest transition-all ${selectedId === stack.id && !isComplex ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-500'}`}
                                >
                                    Simple
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); if (onSelectWithComplexity) { onSelectWithComplexity(stack.id, true); } else { onSelect(stack.id); onToggleComplexity(true); } }}
                                    className={`px-3 py-1 rounded text-[10px] font-black uppercase tracking-widest transition-all ${selectedId === stack.id && isComplex ? 'bg-red-600 text-white shadow-lg shadow-red-900/50' : 'bg-slate-800 text-slate-500'}`}
                                >
                                    Pentagon
                                </button>
                            </div>
                            {selectedId === stack.id && <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
