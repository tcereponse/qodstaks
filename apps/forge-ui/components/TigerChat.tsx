import React, { useState, useEffect, useRef } from 'react';
import { Send, Zap, Loader2, MessageSquare, Bot, ArrowRight, Play, FileArchive, Plus, CheckCircle2 } from 'lucide-react';
import { ConversionResult } from '../types';
import { askTigerUnified } from '../services/tigerUnifiedService';

interface Message {
    id: string;
    text: string;
    sender: 'tiger' | 'user';
    timestamp: string;
}

interface TigerChatProps {
    result?: ConversionResult;
    projectName: string;
    onRestart: () => void;
    onStartBuild?: (projectPath: string, selectedModules?: string[]) => void;
}

export const TigerChat: React.FC<TigerChatProps> = ({ result, projectName, onRestart, onStartBuild }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isBuilding, setIsBuilding] = useState(false);
    const [buildComplete, setBuildComplete] = useState(false);
    const [filesCreated, setFilesCreated] = useState<string[]>([]);
    const [isTyping, setIsTyping] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const projectPath = result?.projectPath;
        const welcomeMsg: Message = {
            id: '1',
            text: projectPath
                ? `Salut ! Je suis Tiger 🐯. Le projet "${projectName}" a été forgé avec succès à :\n📁 ${projectPath}\n\nLes specs, blueprints et skills sont prêts. **Je lance immédiatement la construction du code source.** Surveille Retrofit pour voir les fichiers apparaître ! 🚀`
                : `Salut ! Je suis Tiger 🐯. Le projet "${projectName}" est prêt. J'active le Nuclear Protocol pour générer ton code source immédiatement.`,
            sender: 'tiger',
            timestamp: new Date().toLocaleTimeString()
        };
        setMessages([welcomeMsg]);
    }, [projectName, result?.projectPath]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const addMessage = (text: string, sender: 'tiger' | 'user') => {
        setMessages(prev => [...prev, {
            id: Date.now().toString(),
            text,
            sender,
            timestamp: new Date().toLocaleTimeString()
        }]);
    };

    const handleSend = async () => {
        if (!input.trim()) return;
        const userMsg = input;
        addMessage(userMsg, 'user');
        setInput('');
        setIsTyping(true);

        try {
            const reply = await askTigerUnified({
                message: userMsg,
                projectPath: result?.projectPath || ''
            });
            addMessage(reply, 'tiger');
        } catch (err) {
            console.error('[TIGER CHAT] Communication error:', err);
            addMessage("Ma liaison au noyau est perturbée, mais mon processeur analytique reste actif. 🐯⚡", 'tiger');
        } finally {
            setIsTyping(false);
        }
    };

    const handleStartConstruction = async () => {
        const projectPath = result?.projectPath;
        if (!projectPath) {
            addMessage('⚠️ Aucun chemin de projet détecté. Veuillez d\'abord forger un projet.', 'tiger');
            return;
        }

        setIsBuilding(true);
        addMessage('⚡ CONSTRUCTION INITIALISÉE ⚡\nJe lis le BLUEPRINT.md et génère le code source complet. Retrofit va se mettre à jour en temps réel !', 'tiger');

        // Notifier App.tsx pour basculer vers Retrofit + activer Live Sync + lancer le build API
        if (onStartBuild) {
            onStartBuild(projectPath);
        }
    };

    return (
        <div className="flex flex-col h-[600px] bg-slate-950/80 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-500">
            {/* Header Tiger */}
            <div className="bg-slate-900 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center border border-orange-500/50 shadow-lg shadow-orange-900/20">
                        <span className="text-xl">🐯</span>
                    </div>
                    <div>
                        <h3 className="text-white font-bold tracking-wide">TIGER AI ASSISTANT</h3>
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5">
                                <div className={`w-2 h-2 rounded-full ${isBuilding ? 'bg-orange-500 animate-pulse' : buildComplete ? 'bg-emerald-500' : 'bg-emerald-500 animate-pulse'}`} />
                                <span className={`text-[10px] font-bold uppercase tracking-widest ${isBuilding ? 'text-orange-400' : 'text-emerald-500'}`}>
                                    {isBuilding ? 'Building...' : buildComplete ? 'Build Complete' : 'Live Integration'}
                                </span>
                            </div>
                            {result?.projectPath && (
                                <div className="flex items-center gap-2 border-l border-slate-800 pl-3">
                                    <FileArchive size={12} className="text-indigo-400" />
                                    <span className="text-[10px] text-slate-400 font-mono truncate max-w-[200px]">
                                        {result.projectPath.split('\\').pop() || result.projectPath.split('/').pop()}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                <button
                    onClick={onRestart}
                    className="text-slate-500 hover:text-white text-xs font-bold uppercase tracking-widest transition-colors"
                >
                    New Project
                </button>
            </div>

            {/* Chat Messages */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-slate-800"
            >
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] flex gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                            <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm ${msg.sender === 'user' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-orange-400 border border-slate-700'}`}>
                                {msg.sender === 'user' ? 'U' : '🐯'}
                            </div>
                            <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${msg.sender === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-900/50 text-slate-200 border border-slate-800 rounded-tl-none'}`}>
                                <p className="whitespace-pre-wrap">{msg.text}</p>
                                <span className="text-[10px] opacity-40 mt-2 block text-right font-mono">{msg.timestamp}</span>
                            </div>
                        </div>
                    </div>
                ))}
                {isTyping && (
                    <div className="flex justify-start">
                        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl rounded-tl-none flex gap-1">
                            <div className="w-1.5 h-1.5 bg-slate-600 rounded-full animate-bounce" />
                            <div className="w-1.5 h-1.5 bg-slate-600 rounded-full animate-bounce [animation-delay:0.2s]" />
                            <div className="w-1.5 h-1.5 bg-slate-600 rounded-full animate-bounce [animation-delay:0.4s]" />
                        </div>
                    </div>
                )}
            </div>

            {/* Action Bar */}
            <div className="px-6 py-4 bg-slate-900/30 border-t border-slate-800/50 min-h-[80px] flex items-center justify-center">
                {buildComplete ? (
                    <div className="flex items-center gap-3 text-emerald-400">
                        <CheckCircle2 size={20} />
                        <span className="text-sm font-bold uppercase tracking-widest">
                            {filesCreated.length} fichiers générés — Visible dans Retrofit 🐯
                        </span>
                    </div>
                ) : isBuilding ? (
                    <div className="flex items-center gap-3 text-orange-400">
                        <Loader2 className="animate-spin" size={20} />
                        <span className="text-sm font-bold uppercase tracking-widest animate-pulse">
                            Tiger génère le code source...
                        </span>
                    </div>
                ) : (
                    <button
                        onClick={handleStartConstruction}
                        className="group relative flex items-center gap-3 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white px-8 py-3 rounded-xl font-black text-sm tracking-[0.2em] uppercase transition-all hover:-translate-y-1 shadow-xl shadow-orange-950/40"
                    >
                        <Play size={18} fill="currentColor" />
                        Start Build Protocol
                        <div className="absolute inset-0 bg-white/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                )}
            </div>

            {/* Input Area */}
            <div className="p-6 bg-slate-950 border-t border-slate-800/50">
                <div className="relative flex items-center gap-2">
                    <div className="relative flex-1">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            placeholder="Posez une question à Tiger..."
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-4 pr-14 py-4 text-slate-200 placeholder:text-slate-600 focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
                        />
                        <button
                            onClick={handleSend}
                            disabled={!input.trim()}
                            className={`absolute right-2 top-1/2 -translate-y-1/2 p-3 rounded-lg transition-all ${input.trim() ? 'bg-indigo-600 text-white hover:bg-indigo-500' : 'bg-slate-800 text-slate-600'}`}
                        >
                            <Send size={18} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
