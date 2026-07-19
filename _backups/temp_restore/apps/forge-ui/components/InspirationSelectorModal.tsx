import React, { useState, useEffect } from 'react';
import { X, Search, Database, Box, Zap, Loader2, ArrowRight, Dna, Check, Palette, Cpu, Globe, Layout } from 'lucide-react';

interface Project {
    id: string;
    name: string;
    path: string;
    stack: string;
    type: 'project' | 'build';
}

interface InspirationSource {
    path: string;
    filters: string[];
}

interface InspirationSelectorModalProps {
    onSelect: (source: InspirationSource | null) => void;
    onClose: () => void;
}

const FOCUS_OPTIONS = [
    { id: 'design', label: 'Design / UI', icon: Palette, desc: 'Styles, layouts, thèmes', color: 'text-pink-400' },
    { id: 'features', label: 'Fonctionnalités', icon: Cpu, desc: 'Logique métier, workflows', color: 'text-amber-400' },
    { id: 'services', label: 'Services / APIs', icon: Globe, desc: 'Connecteurs, backend logic', color: 'text-emerald-400' },
    { id: 'others', label: 'Architecture', icon: Layout, desc: 'Structure générale', color: 'text-sky-400' },
];

export const InspirationSelectorModal: React.FC<InspirationSelectorModalProps> = ({ onSelect, onClose }) => {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [selectedFilters, setSelectedFilters] = useState<string[]>(['design', 'features', 'services', 'others']);

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const response = await fetch('/api/list-projects');
                const data = await response.json();
                setProjects(data.projects || []);
            } catch (err) {
                console.error("Failed to fetch projects:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchProjects();
    }, []);

    const filteredProjects = projects.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.stack.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const toggleFilter = (id: string) => {
        setSelectedFilters(prev =>
            prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
        );
    };

    const handleConfirm = () => {
        if (selectedProject && selectedFilters.length > 0) {
            onSelect({ path: selectedProject.path, filters: selectedFilters });
        }
    };

    const getStackColor = (stack: string) => {
        if (stack.includes('react')) return 'text-sky-400 bg-sky-500/10 border-sky-500/30';
        if (stack.includes('vanilla')) return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
        if (stack.includes('python') || stack.includes('fastapi')) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
        return 'text-slate-400 bg-slate-500/10 border-slate-500/30';
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-300">
            <div className="bg-slate-950 border border-slate-800 rounded-[32px] w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl shadow-indigo-500/10 overflow-hidden">

                {/* Header */}
                <div className="px-8 py-6 border-b border-slate-800 flex items-center justify-between shrink-0 bg-slate-900/20">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-indigo-600/20 rounded-2xl flex items-center justify-center border border-indigo-500/30">
                            <Dna className="text-indigo-400" size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-white tracking-tight uppercase">
                                {selectedProject ? `Séquençage: ${selectedProject.name} ` : '🧬 Sources d\'ADN AI'}
                            </h2>
                            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-0.5">
                                {selectedProject ? 'Choisissez les axes d\'inspiration' : 'Sélectionnez un projet pour inspirer Tiger AI'}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-white transition-all"
                    >
                        <X size={24} />
                    </button>
                </div>

                {!selectedProject ? (
                    <>
                        {/* Search Bar */}
                        <div className="px-8 py-4 border-b border-slate-800 shrink-0 bg-slate-950">
                            <div className="relative group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-indigo-500 transition-colors" size={18} />
                                <input
                                    type="text"
                                    placeholder="Rechercher par nom ou stack..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl py-3 pl-12 pr-4 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
                                />
                            </div>
                        </div>

                        {/* Project Grid */}
                        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                            {loading ? (
                                <div className="h-full flex flex-col items-center justify-center gap-4 text-slate-500">
                                    <Loader2 className="animate-spin text-indigo-500" size={32} />
                                    <p className="text-xs font-black uppercase tracking-widest">Séquençage des projets en cours...</p>
                                </div>
                            ) : filteredProjects.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {filteredProjects.map((project) => (
                                        <div
                                            key={project.path}
                                            onClick={() => setSelectedProject(project)}
                                            className="group relative bg-slate-900/30 border border-slate-800 p-5 rounded-2xl hover:border-indigo-500/50 hover:bg-slate-900/60 transition-all cursor-pointer overflow-hidden active:scale-[0.98]"
                                        >
                                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                                <Dna size={80} className="text-indigo-500" />
                                            </div>

                                            <div className="relative z-10 space-y-4">
                                                <div className="flex items-center justify-between">
                                                    <div className={`text - [9px] font - black uppercase tracking - widest px - 2 py - 0.5 rounded - full border ${project.type === 'project' ? 'text-amber-400 border-amber-500/30 bg-amber-500/10' : 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'} `}>
                                                        {project.type}
                                                    </div>
                                                    <Zap className="text-slate-700 group-hover:text-indigo-500 transition-colors" size={14} />
                                                </div>

                                                <div>
                                                    <h3 className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors truncate">{project.name}</h3>
                                                    <div className="flex items-center gap-2 mt-2">
                                                        <div className={`text - [8px] font - black uppercase px - 2 py - 0.5 rounded border ${getStackColor(project.stack)} `}>
                                                            {project.stack}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-1 text-[8px] text-slate-500 font-mono truncate">
                                                    <ArrowRight size={10} /> {project.path.split('\\').slice(-2).join('\\')}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center gap-4 text-slate-600 text-center py-12">
                                    <Box size={48} className="opacity-20" />
                                    <div>
                                        <p className="text-sm font-bold text-slate-400">Aucun projet trouvé</p>
                                        <p className="text-[10px] uppercase tracking-widest mt-1">Essayez un autre terme ou vérifiez vos dossiers</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    /* Focus Selection Step */
                    <div className="flex-1 p-12 flex flex-col items-center justify-center animate-in slide-in-from-right-4 duration-300">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">
                            {FOCUS_OPTIONS.map((opt) => {
                                const Icon = opt.icon;
                                const isChecked = selectedFilters.includes(opt.id);
                                return (
                                    <div
                                        key={opt.id}
                                        onClick={() => toggleFilter(opt.id)}
                                        className={`
                                            group cursor - pointer p - 6 rounded - [24px] border transition - all flex items - center gap - 5
                                            ${isChecked
                                                ? 'bg-indigo-600/10 border-indigo-500/50 shadow-lg shadow-indigo-500/5'
                                                : 'bg-slate-900/30 border-slate-800 hover:border-slate-700'
                                            }
`}
                                    >
                                        <div className={`
w - 14 h - 14 rounded - 2xl flex items - center justify - center transition - all
                                            ${isChecked ? 'bg-indigo-600/20 text-white' : 'bg-slate-800/50 text-slate-500 group-hover:text-slate-300'}
`}>
                                            <Icon size={24} className={isChecked ? opt.color : ''} />
                                        </div>
                                        <div className="flex-1">
                                            <h4 className={`text - sm font - black uppercase tracking - tight ${isChecked ? 'text-white' : 'text-slate-400'} `}>
                                                {opt.label}
                                            </h4>
                                            <p className="text-[10px] text-slate-500 font-medium">{opt.desc}</p>
                                        </div>
                                        <div className={`
w - 6 h - 6 rounded - full border flex items - center justify - center transition - all
                                            ${isChecked ? 'bg-indigo-500 border-indigo-500' : 'border-slate-700'}
`}>
                                            {isChecked && <Check size={14} className="text-white" strokeWidth={4} />}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="mt-12 flex items-center gap-4">
                            <button
                                onClick={() => setSelectedProject(null)}
                                className="px-8 py-3 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors"
                            >
                                Retour
                            </button>
                            <button
                                onClick={handleConfirm}
                                disabled={selectedFilters.length === 0}
                                className={`
px - 10 py - 4 rounded - 2xl font - black uppercase tracking - [0.2em] text - [10px] transition - all
                                    ${selectedFilters.length > 0
                                        ? 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-xl shadow-indigo-600/20 active:scale-95'
                                        : 'bg-slate-800 text-slate-600 cursor-not-allowed'
                                    }
`}
                            >
                                Confirmer l'ADN cible
                            </button>
                        </div>
                    </div>
                )}

                {/* Footer */}
                <div className="px-8 py-5 border-t border-slate-800 bg-slate-900/10 flex items-center justify-between shrink-0">
                    <button
                        onClick={() => onSelect(null)}
                        className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-red-400 transition-colors"
                    >
                        Réinitialiser l'ADN d'inspiration
                    </button>
                    <div className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">
                        {!selectedProject ? `${filteredProjects.length} projets séquencés` : 'ADN sélectif prêt'}
                    </div>
                </div>
            </div>
        </div>
    );
};
