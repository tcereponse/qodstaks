
import React, { useState } from 'react';
import { GatewayState, Project, Skill } from '../types';
import { TigerAgent, AgentTask } from '../agentService';

interface AgentScreenProps {
    gateway: GatewayState;
    projects: Project[];
    skills: Skill[];
}

const AgentScreen: React.FC<AgentScreenProps> = ({ gateway, projects, skills }) => {
    const [tasks, setTasks] = useState<AgentTask[]>([]);
    const [input, setInput] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const agent = new TigerAgent(projects, skills);

    const handleRunAgent = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isProcessing) return;

        setIsProcessing(true);
        const instruction = input;
        setInput('');

        // Pre-task UI feedback
        const newTask: AgentTask = {
            id: Date.now().toString(),
            type: 'analysis',
            status: 'running',
            description: instruction,
            progress: 30
        };
        setTasks(prev => [newTask, ...prev]);

        try {
            const result = await agent.processTask(instruction);
            setTasks(prev => prev.map(t => t.id === newTask.id ? result : t));
        } catch (error) {
            setTasks(prev => prev.map(t => t.id === newTask.id ? { ...t, status: 'failed' } : t));
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="p-4 space-y-6 pb-24">
            <div className="flex items-center justify-between bg-[#161B22] p-4 rounded-2xl border border-[#30363D] border-l-4 border-l-[#FF6B35]">
                <div>
                    <h2 className="text-sm font-bold text-white uppercase tracking-tight">Tiger Agent <span className="text-[#FF6B35]">v2.1</span></h2>
                    <p className="text-[10px] text-[#8B949E] font-mono">Powered by DeepSeek-V3 Brain</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-[#FF6B35]/10 flex items-center justify-center text-[#FF6B35]">
                    <i className="fa-solid fa-robot animate-pulse"></i>
                </div>
            </div>

            <form onSubmit={handleRunAgent} className="space-y-4">
                <div className="relative">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Instruct the autonomous agent... (e.g. 'Analyze my projects stack')"
                        className="w-full bg-[#0D1117] border border-[#30363D] rounded-xl p-4 text-xs text-[#C9D1D9] font-mono focus:border-[#FF6B35] focus:outline-none min-h-[100px]"
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || isProcessing}
                        className="absolute bottom-4 right-4 bg-[#FF6B35] text-white px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest shadow-lg active:scale-95 transition-all disabled:opacity-50"
                    >
                        {isProcessing ? 'Processing...' : 'Run Task'}
                    </button>
                </div>
            </form>

            <div className="space-y-4">
                <h3 className="text-[10px] font-bold text-[#8B949E] uppercase tracking-widest px-1">Task History</h3>
                {tasks.length === 0 && (
                    <div className="text-center py-12 border-2 border-dashed border-[#30363D] rounded-2xl">
                        <i className="fa-solid fa-clipboard-list text-[#30363D] text-3xl mb-4"></i>
                        <p className="text-[10px] text-[#484F58] font-mono uppercase">System idle. No tasks in queue.</p>
                    </div>
                )}
                {tasks.map(task => (
                    <div key={task.id} className="bg-[#161B22] border border-[#30363D] rounded-xl overflow-hidden animate-in fade-in slide-in-from-bottom-2">
                        <div className="p-4 border-b border-[#30363D] flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className={`w-2 h-2 rounded-full ${task.status === 'running' ? 'bg-[#F2C744] animate-pulse' : task.status === 'completed' ? 'bg-[#3FB950]' : 'bg-[#F85149]'}`}></div>
                                <span className="text-[10px] font-bold text-white uppercase truncate max-w-[200px]">{task.description}</span>
                            </div>
                            <span className="text-[8px] font-mono text-[#8B949E]">{task.id}</span>
                        </div>
                        <div className="p-4 bg-[#0D1117]/50">
                            {task.status === 'running' && (
                                <div className="space-y-2 py-4">
                                    <div className="flex justify-between text-[8px] uppercase font-bold text-[#8B949E]">
                                        <span>Neural Link Saturation</span>
                                        <span className="text-white">{task.progress}%</span>
                                    </div>
                                    <div className="h-1 bg-[#30363D] rounded-full overflow-hidden">
                                        <div className="h-full bg-[#FF6B35] animate-pulse" style={{ width: `${task.progress}%` }}></div>
                                    </div>
                                </div>
                            )}
                            {task.status === 'completed' && (
                                <div className="text-[11px] text-[#C9D1D9] font-mono leading-relaxed whitespace-pre-wrap">
                                    {task.result}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AgentScreen;
