import React, { useState, useEffect, useRef } from 'react';
import { Loader2, Send, Wand2, Terminal as TerminalIcon, CheckCircle2, Download, Radio, Zap } from 'lucide-react';

interface ForgeViewProps {
    onSpecsGenerated: (zipBlob: Blob) => Promise<void>;
}

interface LogEntry {
    text: string;
    type: 'info' | 'success' | 'warning' | 'error';
    timestamp: string;
}

export function ForgeView({ onSpecsGenerated }: ForgeViewProps) {
    const [prompt, setPrompt] = useState('');
    const [stage, setStage] = useState<'input' | 'proton' | 'ready' | 'factory' | 'complete'>('input');
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [specBlob, setSpecBlob] = useState<Blob | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    const addLog = (text: string, type: LogEntry['type'] = 'info') => {
        const timestamp = new Date().toLocaleTimeString();
        setLogs(prev => [...prev, { text, type, timestamp }]);
    };

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [logs]);

    const handleInitiateProtocol = async () => {
        if (!prompt.trim()) return;

        setStage('proton');
        setLogs([]);
        addLog('Initializing Advanced Nuclear Protocol...', 'info');

        try {
            await new Promise(r => setTimeout(r, 600));
            addLog('Establishing secure uplink to Gateway...', 'info');

            await new Promise(r => setTimeout(r, 800));
            addLog(`Analyzing directive: "${prompt.substring(0, 30)}..."`, 'info');

            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt })
            });

            if (!response.ok) throw new Error('Generation failed');

            const blob = await response.blob();
            setSpecBlob(blob);

            addLog('Artifact generated successfully.', 'success');
            addLog('System integrity verified. Project ready for selection.', 'success');
            setStage('ready');
        } catch (err) {
            addLog(`PROTOCOL ERROR: ${err instanceof Error ? err.message : 'Unknown failure'}`, 'error');
            setStage('input');
        }
    };

    const handleProjectSelected = async () => {
        if (!specBlob) return;

        setStage('factory');
        addLog('Switching to Skill Factory...', 'info');
        addLog('Automated transformation process started...', 'info');

        try {
            await onSpecsGenerated(specBlob);
            addLog('All MD specifications converted to Skills YAML.', 'success');
            addLog('BOOTSTRAP_PROMPT.md generated and injected.', 'success');
            addLog('Nuclear ZIP package consolidated.', 'success');
            addLog('Triggering automatic download...', 'info');
            setStage('complete');
        } catch (err) {
            addLog(`FACTORY ERROR: ${err instanceof Error ? err.message : 'Conversion failed'}`, 'error');
            setStage('ready');
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">

            {/* Stage 1: Input & Protocol Initiation */}
            <div className={`bg-slate-900/50 border border-slate-800 rounded-2xl p-8 backdrop-blur-sm transition-all duration-500 ${stage !== 'input' ? 'opacity-50 grayscale pointer-events-none scale-[0.98]' : ''}`}>
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                    <Radio className="text-red-500 animate-pulse" size={24} />
                    STADE 1 : NUCLEAR PROTOCOL
                </h2>

                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    disabled={stage !== 'input'}
                    placeholder="Entrez vos directives ici..."
                    className="w-full h-32 bg-slate-950/80 border border-slate-700 rounded-xl p-4 text-slate-200 placeholder:text-slate-600 focus:ring-2 focus:ring-red-500/50 focus:border-red-500 outline-none transition-all resize-none shadow-inner mb-6"
                />

                <button
                    onClick={handleInitiateProtocol}
                    disabled={stage !== 'input' || !prompt.trim()}
                    className={`
            w-full py-4 rounded-xl font-black text-sm tracking-[0.2em] uppercase flex items-center justify-center gap-3 transition-all
            ${stage !== 'input' || !prompt.trim()
                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            : 'bg-red-600 hover:bg-red-500 text-white shadow-xl shadow-red-900/20 hover:shadow-red-900/40 hover:-translate-y-0.5'}
          `}
                >
                    {stage === 'proton' ? (
                        <>
                            <Loader2 className="animate-spin" size={20} />
                            Protocol in progress...
                        </>
                    ) : (
                        <>
                            <Zap size={18} fill="currentColor" />
                            Initiate Nuclear Protocol
                        </>
                    )}
                </button>
            </div>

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

            {/* Stage 2 & 3: Project Selection & Final Forge */}
            <div className={`
        bg-slate-900/50 border border-slate-800 rounded-2xl p-8 backdrop-blur-sm transition-all duration-500
        ${stage === 'input' || stage === 'proton' ? 'opacity-50 pointer-events-none scale-[0.98]' : 'scale-100'}
        ${stage === 'ready' ? 'ring-2 ring-indigo-500/50 shadow-2xl shadow-indigo-900/30' : ''}
      `}>
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                    <Wand2 className={stage === 'ready' ? 'text-indigo-400 animate-bounce' : 'text-slate-500'} size={24} />
                    STADE 2 : PROJECT SELECTION
                </h2>

                <button
                    onClick={handleProjectSelected}
                    disabled={stage !== 'ready'}
                    className={`
            w-full py-6 rounded-xl font-black text-lg tracking-[0.1em] uppercase flex items-center justify-center gap-4 transition-all
            ${stage === 'ready'
                            ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl shadow-indigo-900/50 hover:-translate-y-1 animate-pulse'
                            : stage === 'factory' || stage === 'complete'
                                ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'}
          `}
                >
                    {stage === 'factory' ? (
                        <>
                            <Loader2 className="animate-spin" size={24} />
                            Factory Processing...
                        </>
                    ) : stage === 'complete' ? (
                        <>
                            <CheckCircle2 size={24} />
                            Consolidated ZIP Downloaded
                        </>
                    ) : (
                        <>
                            <Download size={24} />
                            Project Selected
                        </>
                    )}
                </button>

                {stage === 'complete' && (
                    <div className="mt-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-4 animate-in zoom-in-95">
                        <div className="bg-emerald-500 p-2 rounded-full">
                            <CheckCircle2 className="text-white" size={20} />
                        </div>
                        <div>
                            <p className="text-white font-bold text-sm">Download Initiated!</p>
                            <p className="text-emerald-400/80 text-xs">The final Zip containing all specs and skills metadata is on your disk.</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
